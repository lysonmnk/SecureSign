"use client";

import React, { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Check, KeyRound, Search, ShieldCheck } from "lucide-react";
import type { PublicKeyRecord } from "@/types/api";
import type { PublicECJwk } from "@/types/crypto";
import type { PublicKeyTrustStatus, VerificationReport } from "@/types/signature";
import { readFileAsUint8Array } from "@/lib/crypto/hash";
import { parsePublicJwkJson } from "@/lib/crypto/key-import-export";
import { formatFingerprintShort } from "@/lib/crypto/fingerprint";
import { verifyDocumentSignature } from "@/lib/crypto/verification";
import { listPublicKeys } from "@/lib/api/keys";
import { saveVerificationReport } from "@/lib/api/verification";
import { useApp } from "@/components/providers/app-provider";
import { PortalIllustration, type PortalMood } from "@/components/art/portal-illustration";
import { SecureSignMascot, type MascotMood } from "@/components/mascots/securesign-mascot";
import { DocumentDropzone } from "@/components/signing/document-dropzone";
import { VerificationResult } from "@/components/verification/verification-result";
import { GlassButton } from "@/components/ui/arcade-button";
import { GlassCard, GlassPanel } from "@/components/ui/arcade-card";
import { PixelBadge, PixelStatus } from "@/components/ui/pixel-badge";

export default function VerificationPage() {
  const router = useRouter();
  const { user, setInspectedSignature, t, pushToast, playSound } = useApp();

  const [docFile, setDocFile] = useState<File | null>(null);
  const [sigFile, setSigFile] = useState<File | null>(null);
  const [sigText, setSigText] = useState("");

  const [keyMode, setKeyMode] = useState<"directory" | "manual">("directory");
  const [directoryKeys, setDirectoryKeys] = useState<PublicKeyRecord[]>([]);
  const [keySearch, setKeySearch] = useState("");
  const [selectedKeyId, setSelectedKeyId] = useState<number | null>(null);
  const [manualJwkText, setManualJwkText] = useState("");

  const [verifying, setVerifying] = useState(false);
  const [completedStageIdx, setCompletedStageIdx] = useState(-1);
  const [error, setError] = useState<string | null>(null);
  const [report, setReport] = useState<VerificationReport | null>(null);

  useEffect(() => {
    listPublicKeys({ q: keySearch.trim() || undefined })
      .then((list) => {
        setDirectoryKeys(list);
        if (list.length > 0 && selectedKeyId === null) {
          setSelectedKeyId(list[0].id);
        }
      })
      .catch(() => setDirectoryKeys([]));
  }, [keySearch, selectedKeyId]);

  const handleSignatureFileSelected = async (file: File | null) => {
    setSigFile(file);
    setReport(null);
    if (!file) {
      setSigText("");
      return;
    }
    setSigText(await file.text());
  };

  const portalMood: PortalMood = report
    ? report.status === "VALID"
      ? "valid"
      : report.status === "INVALID"
        ? "invalid"
        : "indeterminate"
    : "idle";

  const golemMood: MascotMood = verifying
    ? "working"
    : report?.status === "VALID"
      ? "celebrating"
      : report?.status === "INVALID" || report?.status === "INDETERMINATE" || error
        ? "warning"
        : "idle";

  const handleStartVerification = async () => {
    setError(null);
    setReport(null);

    if (!docFile) {
      setError(t.verification.errNoDoc);
      return;
    }
    if (!sigText.trim()) {
      setError(t.verification.errNoSig);
      return;
    }

    let trustedPublicJwk: PublicECJwk;
    let trustStatus: PublicKeyTrustStatus;
    let matchedKeyId: number | null = null;

    if (keyMode === "directory") {
      const selectedRecord = directoryKeys.find((k) => k.id === selectedKeyId);
      if (!selectedRecord) {
        setError(t.verification.errNoKey);
        return;
      }
      trustedPublicJwk = selectedRecord.public_jwk;
      trustStatus = selectedRecord.status;
      matchedKeyId = selectedRecord.id;
    } else {
      try {
        trustedPublicJwk = parsePublicJwkJson(manualJwkText);
        trustStatus = "UNREGISTERED";
      } catch (err) {
        setReport({
          status: "INDETERMINATE",
          mathematicalValid: false,
          hashMatches: false,
          selectedKeyMatchesSignatureKey: false,
          publicKeyTrustStatus: "UNREGISTERED",
          failureCode: "INVALID_PUBLIC_KEY",
          reasons: [err instanceof Error ? err.message : "Invalid public JWK JSON."],
          documentName: docFile.name,
          actualSha256: "",
          actualSha256Base64: "",
          expectedSha256: "",
          selectedFingerprint: "",
          signatureFingerprint: "",
          claimedSignerName: "",
          claimedSignerEmail: "",
          claimedSignedAt: "",
        });
        return;
      }
    }

    setVerifying(true);
    setCompletedStageIdx(0);
    try {
      const fileBytes = await readFileAsUint8Array(docFile);
      setCompletedStageIdx(1);

      const result = await verifyDocumentSignature({
        fileBytes,
        fileName: docFile.name,
        signatureJsonText: sigText,
        trustedPublicJwk,
        publicKeyTrustStatus: trustStatus,
      });
      setCompletedStageIdx(4);
      setReport(result);

      if (result.signatureFile) {
        setInspectedSignature(result.signatureFile);
      }

      playSound(result.status === "VALID" ? "verifyValid" : "verifyInvalid");
      pushToast({
        tone: result.status === "VALID" ? "success" : "error",
        title: t.status[result.status],
        description: result.documentName,
      });

      if (user) {
        try {
          await saveVerificationReport({
            public_key_id: matchedKeyId,
            document_name: result.documentName,
            expected_sha256: result.expectedSha256,
            actual_sha256: result.actualSha256,
            result: result.status,
            failure_code: result.failureCode,
          });
        } catch {
          // keep genuine local verification result visible
        }
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unexpected verification error.");
    } finally {
      setVerifying(false);
    }
  };

  return (
    <div className="space-y-6 pt-3">
      {/* Compact Overflowing Crystal Header: Giant 3D Shield Portal (168px) + Oversized Golden Guardian Golem (240px) */}
      <div className="group relative mt-2 overflow-visible rounded-3xl p-5 sm:p-6">
        <div
          aria-hidden="true"
          className="glass-crystal-shell bg-gradient-to-r from-[#45DDF5]/18 via-transparent to-[#9C6AFF]/14"
        />
        <div className="relative z-10 flex flex-col gap-5 lg:flex-row lg:items-center lg:justify-between">
          <div className="flex items-center gap-4">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="/images/props/voxel-shield-portal.png"
              alt="3D Voxel Verification Shield and Portal"
              className="animate-float-gentle -my-8 -ml-2 hidden h-36 w-36 shrink-0 object-contain drop-shadow-[0_18px_24px_rgba(3,10,24,0.48)] sm:block lg:h-42 lg:w-42"
            />
            <div>
              <div className="flex flex-wrap items-center gap-2.5">
                <h1 className="voxel-page-title">
                  {t.verification.title}
                </h1>
                <PixelBadge tone="purple">{t.verification.badge}</PixelBadge>
              </div>
              <p className="mt-1.5 max-w-lg text-sm text-[var(--text-secondary)]">
                {t.verification.subtitle}
              </p>
            </div>
          </div>
          <div className="relative lg:-my-10">
            <SecureSignMascot
              character="golden-golem"
              mood={golemMood}
              size="xl"
              className="max-w-lg"
            />
          </div>
        </div>
      </div>

      {/* Portal Centerpiece Banner */}
      <GlassCard accent="purple" className="p-5 sm:p-6">
        <div className="grid items-center gap-6 md:grid-cols-12">
          <div className="flex justify-center md:col-span-4">
            <PortalIllustration mood={portalMood} compact />
          </div>
          <div className="space-y-3 md:col-span-8">
            <h2 className="font-display-heading text-xl font-extrabold text-[var(--text-primary)]">
              {t.verification.checkpointTitle}
            </h2>
            <p className="text-sm leading-relaxed text-[var(--text-secondary)]">
              {t.verification.checkpointDesc}
            </p>
            <div className="grid grid-cols-1 gap-1.5 pt-1 sm:grid-cols-2">
              {t.verification.stages.map((stage, idx) => {
                const done = completedStageIdx >= idx;
                return (
                  <div
                    key={stage}
                    className={`flex items-center gap-2 font-mono text-[11px] ${
                      done ? "text-[var(--status-valid)]" : "text-[var(--text-muted)]"
                    }`}
                  >
                    <span
                      className={`flex h-4 w-4 items-center justify-center rounded-sm border ${
                        done
                          ? "border-[var(--status-valid)] bg-[var(--status-valid)] text-[#070B18]"
                          : "border-[var(--glass-border)] bg-[var(--bg-secondary)]/60"
                      }`}
                    >
                      {done ? <Check className="h-3 w-3 stroke-[3]" /> : idx + 1}
                    </span>
                    <span>{stage}</span>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </GlassCard>

      {error && (
        <div
          role="alert"
          className="rounded-xl border border-[var(--status-invalid)] bg-[var(--status-invalid-bg)] px-4 py-3 text-sm text-[var(--status-invalid)]"
        >
          {error}
        </div>
      )}

      {/* Three Clearly Separated Glass Input Panels */}
      <div className="grid gap-5 lg:grid-cols-3">
        <GlassPanel title={t.verification.input1Title} accent="blue">
          <DocumentDropzone
            label={t.verification.input1Label}
            compact
            selectedFile={docFile}
            onFileSelected={(f) => {
              setDocFile(f);
              setReport(null);
            }}
          />
        </GlassPanel>

        <GlassPanel title={t.verification.input2Title} accent="purple">
          <DocumentDropzone
            label={t.verification.input2Label}
            compact
            accept=".json"
            acceptedTags={[".JSON"]}
            helperText={t.verification.input2Helper}
            selectedFile={sigFile}
            onFileSelected={handleSignatureFileSelected}
          />
          <div className="mt-3">
            <label
              htmlFor="sig-json-paste"
              className="block font-mono text-[10px] uppercase text-[var(--text-muted)]"
            >
              {t.verification.pasteSigLabel}
            </label>
            <textarea
              id="sig-json-paste"
              rows={3}
              value={sigText}
              onChange={(e) => {
                setSigText(e.target.value);
                setReport(null);
              }}
              placeholder='{"format":"securesign-signature","version":1,...}'
              style={{ background: "var(--glass-input-bg)" }}
              className="mt-1 w-full rounded-xl border border-[var(--glass-border)] p-2.5 font-mono text-[11px] text-[var(--accent-cyan)] placeholder:text-[var(--text-muted)] focus:border-[var(--accent-cyan)] focus:outline-none"
            />
          </div>
        </GlassPanel>

        <GlassPanel title={t.verification.input3Title} accent="gold">
          <div className="mb-3 flex gap-2">
            <GlassButton
              variant={keyMode === "directory" ? "gold" : "secondary"}
              size="sm"
              onClick={() => setKeyMode("directory")}
              className="flex-1"
            >
              {t.verification.directoryTab}
            </GlassButton>
            <GlassButton
              variant={keyMode === "manual" ? "cyan" : "secondary"}
              size="sm"
              onClick={() => setKeyMode("manual")}
              className="flex-1"
            >
              {t.verification.manualTab}
            </GlassButton>
          </div>

          {keyMode === "directory" ? (
            <div className="space-y-2.5">
              <div className="relative">
                <Search
                  className="pointer-events-none absolute top-1/2 left-2.5 h-3.5 w-3.5 -translate-y-1/2 text-[var(--text-muted)]"
                  aria-hidden="true"
                />
                <input
                  type="search"
                  placeholder={t.verification.filterKeysPlaceholder}
                  value={keySearch}
                  onChange={(e) => setKeySearch(e.target.value)}
                  style={{ background: "var(--glass-input-bg)" }}
                  className="h-9 w-full rounded-xl border border-[var(--glass-border)] pr-2.5 pl-8 text-xs text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:border-[var(--accent-cyan)] focus:outline-none"
                />
              </div>

              <div className="max-h-52 space-y-2 overflow-y-auto pr-1">
                {directoryKeys.length === 0 ? (
                  <p className="glass-surface-subtle rounded-xl p-3 text-xs text-[var(--text-muted)]">
                    {t.verification.noDirKeys}
                  </p>
                ) : (
                  directoryKeys.map((k) => {
                    const selected = selectedKeyId === k.id;
                    return (
                      <button
                        key={k.id}
                        type="button"
                        onClick={() => setSelectedKeyId(k.id)}
                        className={`w-full rounded-xl border p-2.5 text-left transition-colors cursor-pointer ${
                          selected
                            ? "glass-surface-elevated border-[#FFD15A]"
                            : "glass-surface-subtle hover:border-[var(--accent-cyan)]"
                        }`}
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span className="truncate font-display-heading text-xs font-bold text-[var(--text-primary)]">
                            <KeyRound className="mr-1 inline h-3 w-3 text-[var(--accent-gold)]" />
                            {k.key_name}
                          </span>
                          <PixelStatus status={k.status} />
                        </div>
                        <code className="mt-1 block font-mono text-[10px] text-[var(--accent-cyan)]">
                          {formatFingerprintShort(k.fingerprint_sha256)}
                        </code>
                      </button>
                    );
                  })
                )}
              </div>
            </div>
          ) : (
            <div className="space-y-1.5">
              <label
                htmlFor="manual-public-jwk"
                className="block font-mono text-[10px] uppercase text-[var(--text-secondary)]"
              >
                {t.verification.manualJwkLabel}
              </label>
              <textarea
                id="manual-public-jwk"
                rows={7}
                value={manualJwkText}
                onChange={(e) => setManualJwkText(e.target.value)}
                placeholder='{"kty":"EC","crv":"P-256","x":"...","y":"..."}'
                style={{ background: "var(--glass-input-bg)" }}
                className="w-full rounded-xl border border-[var(--glass-border)] p-2.5 font-mono text-[11px] text-[var(--accent-cyan)] placeholder:text-[var(--text-muted)] focus:border-[var(--accent-cyan)] focus:outline-none"
              />
              <p className="text-[11px] text-[var(--text-muted)]">{t.verification.manualJwkNote}</p>
            </div>
          )}
        </GlassPanel>
      </div>

      {/* Action Bar */}
      <div className="flex justify-center">
        <GlassButton
          variant="cyan"
          size="lg"
          pixelText
          loading={verifying}
          leftIcon={<ShieldCheck className="h-5 w-5" />}
          onClick={handleStartVerification}
          className="w-full max-w-md"
        >
          {t.verification.startButton}
        </GlassButton>
      </div>

      {/* Verdict */}
      {report && (
        <VerificationResult
          report={report}
          onInspectCrypto={() => router.push("/inspector")}
        />
      )}
    </div>
  );
}
