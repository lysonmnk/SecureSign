"use client";

import React, { useCallback, useEffect, useMemo, useState } from "react";
import { AnimatePresence, LayoutGroup, motion } from "motion/react";
import {
  Ban,
  Download,
  KeyRound,
  Plus,
  Trash2,
  Upload,
} from "lucide-react";
import type { PublicKeyRecord } from "@/types/api";
import { generateEcdsaKeyPair } from "@/lib/crypto/key-generation";
import {
  decryptSskeyToPrivateJwk,
  DEFAULT_PBKDF2_ITERATIONS,
  encryptPrivateJwkToSskey,
} from "@/lib/crypto/key-encryption";
import {
  extractPublicJwk,
  parseEncryptedSskeyJson,
  parsePublicJwkJson,
} from "@/lib/crypto/key-import-export";
import { computePublicKeyFingerprint } from "@/lib/crypto/fingerprint";
import { listPublicKeys, registerPublicKey, revokePublicKey } from "@/lib/api/keys";
import { isAbortError } from "@/lib/api/client";
import { downloadJsonFile } from "@/lib/utils/format";
import { useApp } from "@/components/providers/app-provider";
import { FingerprintGlyph } from "@/components/crypto-art/fingerprint-glyph";
import { HashBlocks } from "@/components/crypto-art/hash-blocks";
import {
  CredentialPassCard,
  CredentialPassDetailOverlay,
} from "@/components/keys/credential-pass-card";
import { MorphSearchInput } from "@/components/motion/morph-search";
import { RollingNumber } from "@/components/motion/rolling-number";
import { SegmentedControl } from "@/components/motion/segmented-control";
import { MetaBadge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { EmptyState, Skeleton, SurfaceCard } from "@/components/ui/card";
import { ModalDialog } from "@/components/ui/dialog";
import { Input, Textarea } from "@/components/ui/input";
import {
  EXIT_FAST,
  INSTANT_TRANSITION,
  useMotionAllowed,
} from "@/lib/motion/presets";

/**
 * Secure Key Vault (/keys)
 * Deterministic RFC 7638 Fingerprint Glyphs, Shared-Element segmented filters,
 * Layout-animated list filtering, and explicit confirmation modals.
 */
export default function KeysPage() {
  const {
    user,
    localVaultKeys,
    addLocalVaultKey,
    removeLocalVaultKey,
    locale,
    t,
    pushToast,
  } = useApp();
  const isEn = locale === "en";
  const motionAllowed = useMotionAllowed();

  const [keys, setKeys] = useState<PublicKeyRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [scope, setScope] = useState<"mine" | "directory">("mine");
  const [statusFilter, setStatusFilter] = useState<"ALL" | "ACTIVE" | "REVOKED">("ALL");
  const [searchQuery, setSearchQuery] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");
  const [expandedKeyId, setExpandedKeyId] = useState<number | null>(null);
  const [detailTicket, setDetailTicket] = useState<PublicKeyRecord | null>(null);

  useEffect(() => {
    const timer = setTimeout(() => setDebouncedSearch(searchQuery), 250);
    return () => clearTimeout(timer);
  }, [searchQuery]);

  // Modals
  const [genOpen, setGenOpen] = useState(false);
  const [importOpen, setImportOpen] = useState(false);
  const [registerJwkOpen, setRegisterJwkOpen] = useState(false);
  const [revokeTarget, setRevokeTarget] = useState<PublicKeyRecord | null>(null);
  const [removeRamTarget, setRemoveRamTarget] = useState<{
    fingerprint: string;
    keyName: string;
  } | null>(null);

  // Generate Key Form
  const [genName, setGenName] = useState("");
  const [genPassword, setGenPassword] = useState("");
  const [genAutoRegister, setGenAutoRegister] = useState(true);
  const [genWorking, setGenWorking] = useState(false);
  const [genError, setGenError] = useState<string | null>(null);

  // Import .sskey Form
  const [importFileText, setImportFileText] = useState("");
  const [importFileName, setImportFileName] = useState("");
  const [importKeyName, setImportKeyName] = useState("");
  const [importPassword, setImportPassword] = useState("");
  const [importAutoRegister, setImportAutoRegister] = useState(true);
  const [importWorking, setImportWorking] = useState(false);
  const [importError, setImportError] = useState<string | null>(null);

  // Register Standalone Public JWK Form
  const [regKeyName, setRegKeyName] = useState("");
  const [regJwkText, setRegJwkText] = useState("");
  const [regWorking, setRegWorking] = useState(false);
  const [regError, setRegError] = useState<string | null>(null);

  const [revoking, setRevoking] = useState(false);

  const loadKeys = useCallback(
    async (signal?: AbortSignal) => {
      setLoading(true);
      setError(null);
      try {
        const effectiveMine = scope === "mine" && Boolean(user);
        const data = await listPublicKeys(
          {
            mine: effectiveMine,
            status: statusFilter === "ALL" ? undefined : statusFilter,
            q: debouncedSearch.trim() || undefined,
          },
          { signal }
        );
        setKeys(data);
      } catch (err) {
        if (!isAbortError(err)) {
          setError(err instanceof Error ? err.message : "Failed to load public keys.");
        }
      } finally {
        if (!signal?.aborted) setLoading(false);
      }
    },
    [scope, statusFilter, debouncedSearch, user]
  );

  const handleToggleExpand = useCallback((id: number) => {
    setExpandedKeyId((prev) => (prev === id ? null : id));
  }, []);

  const handleOpenDetail = useCallback((record: PublicKeyRecord) => {
    setDetailTicket(record);
  }, []);

  const handleRequestRevoke = useCallback((record: PublicKeyRecord) => {
    setRevokeTarget(record);
  }, []);

  useEffect(() => {
    if (!user && scope === "mine") {
      setScope("directory");
      return;
    }
    const controller = new AbortController();
    void loadKeys(controller.signal);
    return () => controller.abort();
  }, [loadKeys, user, scope]);

  useEffect(() => {
    if (typeof window === "undefined") return;
    const params = new URLSearchParams(window.location.search);
    const action = params.get("action");
    if (action === "generate") {
      setGenError(null);
      setGenOpen(true);
    } else if (action === "import") {
      setImportError(null);
      setImportOpen(true);
    }
    if (window.location.hash === "#public-keys") {
      setScope("directory");
    }
  }, []);

  const localVaultByFingerprint = useMemo(() => {
    const map = new Map<string, (typeof localVaultKeys)[number]>();
    for (const item of localVaultKeys) {
      map.set(item.fingerprint.toLowerCase(), item);
    }
    return map;
  }, [localVaultKeys]);

  const handleGenerateKey = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setGenError(null);
    if (genName.trim().length < 2) {
      setGenError(
        isEn
          ? "Enter a descriptive key name (at least 2 characters)."
          : "Masukkan nama kunci minimal 2 karakter."
      );
      return;
    }
    if (genPassword.length < 8) {
      setGenError(
        isEn
          ? "Encryption passphrase must be at least 8 characters."
          : "Sandi enkripsi minimal 8 karakter."
      );
      return;
    }

    setGenWorking(true);
    try {
      const bundle = await generateEcdsaKeyPair();
      const sskey = await encryptPrivateJwkToSskey(
        bundle.privateJwk,
        genPassword,
        DEFAULT_PBKDF2_ITERATIONS
      );

      let registeredId: number | undefined;
      if (genAutoRegister && user) {
        const reg = await registerPublicKey({
          key_name: genName.trim(),
          public_jwk: bundle.publicJwk,
        });
        registeredId = reg.id;
      }

      addLocalVaultKey({
        id: bundle.fingerprint,
        keyName: genName.trim(),
        fingerprint: bundle.fingerprint,
        publicJwk: bundle.publicJwk,
        sskey,
        createdAt: new Date().toISOString(),
        backendPublicKeyId: registeredId,
      });

      const safeSlug =
        genName
          .trim()
          .toLowerCase()
          .replace(/[^a-z0-9]+/g, "-")
          .replace(/(^-|-$)/g, "") || "securesign-key";
      downloadJsonFile(`${safeSlug}.sskey`, sskey);

      setGenOpen(false);
      setGenName("");
      setGenPassword("");
      pushToast({
        tone: "success",
        title: isEn ? "Keypair generated & downloaded" : "Pasangan kunci dibuat & diunduh",
        description: `${genName.trim()} (${safeSlug}.sskey)`,
      });
      await loadKeys();
    } catch (err) {
      setGenError(err instanceof Error ? err.message : "Failed to generate key pair.");
    } finally {
      setGenWorking(false);
    }
  };

  const handleImportSskey = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setImportError(null);
    if (!importFileText.trim()) {
      setImportError(isEn ? "Select a .sskey file first." : "Pilih file .sskey terlebih dahulu.");
      return;
    }
    if (!importPassword) {
      setImportError(
        isEn
          ? "Enter the .sskey decryption passphrase to verify integrity."
          : "Masukkan sandi dekripsi .sskey untuk memverifikasi integritas."
      );
      return;
    }

    setImportWorking(true);
    try {
      const sskey = parseEncryptedSskeyJson(importFileText);
      const privateJwk = await decryptSskeyToPrivateJwk(sskey, importPassword);
      const publicJwk = extractPublicJwk(privateJwk);
      const fingerprint = await computePublicKeyFingerprint(publicJwk);
      const finalName =
        importKeyName.trim() || importFileName.replace(/\.sskey$/i, "") || "Imported Key";

      let registeredId: number | undefined;
      if (importAutoRegister && user) {
        try {
          const reg = await registerPublicKey({
            key_name: finalName,
            public_jwk: publicJwk,
          });
          registeredId = reg.id;
        } catch (regErr) {
          const msg = regErr instanceof Error ? regErr.message : "";
          if (!msg.toLowerCase().includes("already registered")) {
            throw regErr;
          }
        }
      }

      addLocalVaultKey({
        id: fingerprint,
        keyName: finalName,
        fingerprint,
        publicJwk,
        sskey,
        createdAt: new Date().toISOString(),
        backendPublicKeyId: registeredId,
      });

      setImportOpen(false);
      setImportFileText("");
      setImportFileName("");
      setImportKeyName("");
      setImportPassword("");
      pushToast({
        tone: "success",
        title: isEn ? "Key imported to RAM vault" : "Kunci dimuat ke brankas RAM",
        description: `${finalName} (${fingerprint.slice(0, 12)}…)`,
      });
      await loadKeys();
    } catch (err) {
      setImportError(err instanceof Error ? err.message : "Failed to import .sskey file.");
    } finally {
      setImportWorking(false);
    }
  };

  const handleRegisterStandaloneJwk = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setRegError(null);
    if (!user) {
      setRegError(
        isEn
          ? "Sign in first to register a public key in the directory."
          : "Masuk terlebih dahulu untuk mendaftarkan public key ke direktori."
      );
      return;
    }
    setRegWorking(true);
    try {
      const publicJwk = parsePublicJwkJson(regJwkText);
      await registerPublicKey({
        key_name: regKeyName.trim(),
        public_jwk: publicJwk,
      });
      setRegisterJwkOpen(false);
      setRegKeyName("");
      setRegJwkText("");
      pushToast({
        tone: "success",
        title: isEn ? "Public key registered" : "Public key terdaftar",
      });
      await loadKeys();
    } catch (err) {
      setRegError(err instanceof Error ? err.message : "Failed to register public JWK.");
    } finally {
      setRegWorking(false);
    }
  };

  const handleConfirmRevoke = async () => {
    if (!revokeTarget) return;
    setRevoking(true);
    try {
      await revokePublicKey(revokeTarget.id);
      pushToast({
        tone: "info",
        title: isEn ? "Public key revoked" : "Public key dicabut",
        description: revokeTarget.key_name,
      });
      setRevokeTarget(null);
      await loadKeys();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to revoke public key.");
    } finally {
      setRevoking(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
        <div className="min-w-0 max-w-xl space-y-1">
          <h1 className="text-2xl font-semibold tracking-[-0.025em] text-[var(--text-primary)] sm:text-[28px]">
            {isEn ? "Key Vault" : "Brankas Kunci"}
          </h1>
          <p className="text-sm text-[var(--text-secondary)]">
            {isEn
              ? "Generate ECDSA P-256 keypairs locally, manage encrypted .sskey backups, and browse the public key directory."
              : "Buat pasangan kunci ECDSA P-256 di browser, kelola cadangan .sskey terenkripsi, dan telusuri direktori public key."}
          </p>
        </div>

        <div className="flex shrink-0 flex-wrap items-center gap-2 sm:flex-nowrap">
          <Button
            variant="secondary"
            size="md"
            leftIcon={<Upload className="h-4 w-4" />}
            onClick={() => {
              setImportError(null);
              setImportOpen(true);
            }}
          >
            {isEn ? "Import .sskey" : "Impor .sskey"}
          </Button>
          <Button
            variant="primary"
            size="md"
            leftIcon={<Plus className="h-4 w-4" />}
            onClick={() => {
              setGenError(null);
              setGenOpen(true);
            }}
          >
            {isEn ? "Generate Keypair" : "Buat Pasangan Kunci"}
          </Button>
        </div>
      </div>

      {/* Local RAM Vault Strip (when local keys exist in current browser tab) */}
      <AnimatePresence>
        {localVaultKeys.length > 0 && (
          <motion.div
            initial={motionAllowed ? { opacity: 0, y: -6 } : false}
            animate={{ opacity: 1, y: 0 }}
            exit={motionAllowed ? { opacity: 0, y: -6 } : undefined}
            transition={motionAllowed ? EXIT_FAST : INSTANT_TRANSITION}
          >
            <SurfaceCard specular className="p-5">
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[var(--border-subtle)] pb-3.5">
                <div className="flex items-center gap-2">
                  <KeyRound className="h-4 w-4 text-[var(--status-valid)]" aria-hidden="true" />
                  <h2 className="text-sm font-semibold text-[var(--text-primary)]">
                    {isEn ? "In-Memory Browser Vault" : "Brankas Memori Browser (RAM)"}
                  </h2>
                  <MetaBadge tone="valid" mono>
                    <RollingNumber value={localVaultKeys.length} />
                  </MetaBadge>
                </div>
                <p className="text-xs text-[var(--text-muted)]">
                  {isEn
                    ? "Cleared automatically when this tab closes. Export .sskey to keep."
                    : "Otomatis bersih saat tab ditutup. Simpan file .sskey untuk cadangan."}
                </p>
              </div>

              <div className="mt-3.5 grid gap-3 md:grid-cols-2">
                <AnimatePresence mode="popLayout">
                  {localVaultKeys.map((entry) => (
                    <motion.div
                      key={entry.fingerprint}
                      layout={motionAllowed ? "position" : undefined}
                      exit={motionAllowed ? { opacity: 0, scale: 0.96 } : undefined}
                      transition={motionAllowed ? EXIT_FAST : INSTANT_TRANSITION}
                      className="surface-recessed flex items-center justify-between gap-3 rounded-[12px] p-3.5"
                    >
                      <div className="flex min-w-0 items-center gap-3">
                        <FingerprintGlyph
                          fingerprint={entry.fingerprint}
                          status="LOCAL"
                          size={38}
                        />
                        <div className="min-w-0">
                          <p className="truncate text-sm font-semibold text-[var(--text-primary)]">
                            {entry.keyName}
                          </p>
                          <p className="truncate font-mono text-xs text-[var(--text-muted)]">
                            {entry.fingerprint.slice(0, 16)}…
                          </p>
                        </div>
                      </div>

                      <div className="flex shrink-0 items-center gap-1.5">
                        <Button
                          variant="secondary"
                          size="sm"
                          leftIcon={<Download className="h-3.5 w-3.5" />}
                          onClick={() =>
                            downloadJsonFile(
                              `${entry.keyName.toLowerCase().replace(/[^a-z0-9]+/g, "-") || "key"}.sskey`,
                              entry.sskey
                            )
                          }
                        >
                          .sskey
                        </Button>
                        <button
                          type="button"
                          onClick={() =>
                            setRemoveRamTarget({
                              fingerprint: entry.fingerprint,
                              keyName: entry.keyName,
                            })
                          }
                          aria-label={isEn ? "Remove from RAM" : "Hapus dari RAM"}
                          className="flex h-9 w-9 items-center justify-center rounded-[9px] border border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--text-muted)] transition-colors hover:border-[var(--status-invalid-border)] hover:text-[var(--status-invalid)] cursor-pointer"
                        >
                          <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                        </button>
                      </div>
                    </motion.div>
                  ))}
                </AnimatePresence>
              </div>
            </SurfaceCard>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Filter & Search Toolbar */}
      <div
        id="public-keys"
        className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between"
      >
        <div className="flex flex-wrap items-center gap-2.5">
          {user && (
            <SegmentedControl
              layoutId="keys-scope-thumb"
              ariaLabel={isEn ? "Key scope" : "Cakupan kunci"}
              value={scope}
              onChange={setScope}
              options={[
                { value: "mine", label: isEn ? "My Keys" : "Kunci Saya" },
                { value: "directory", label: isEn ? "Public Directory" : "Direktori Publik" },
              ]}
            />
          )}

          <SegmentedControl
            layoutId="keys-status-thumb"
            ariaLabel={isEn ? "Key status filter" : "Filter status kunci"}
            value={statusFilter}
            onChange={setStatusFilter}
            options={[
              { value: "ALL", label: isEn ? "All" : "Semua" },
              { value: "ACTIVE", label: t.status.ACTIVE },
              { value: "REVOKED", label: t.status.REVOKED },
            ]}
          />
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <MorphSearchInput
            value={searchQuery}
            onChange={setSearchQuery}
            placeholder={isEn ? "Search key name or fingerprint…" : "Cari nama kunci atau fingerprint…"}
            compactPlaceholder={isEn ? "Search keys…" : "Cari kunci…"}
            ariaLabel={isEn ? "Search public keys" : "Cari public key"}
            clearLabel={isEn ? "Clear search" : "Hapus pencarian"}
          />

          {user && (
            <Button
              variant="subtle"
              size="sm"
              onClick={() => {
                setRegError(null);
                setRegisterJwkOpen(true);
              }}
            >
              {isEn ? "Register JWK" : "Daftarkan JWK"}
            </Button>
          )}

          <MetaBadge tone="neutral" mono>
            <RollingNumber value={keys.length} /> {isEn ? "keys" : "kunci"}
          </MetaBadge>
        </div>
      </div>

      {error && (
        <div
          role="alert"
          className="rounded-[12px] border border-[var(--status-invalid-border)] bg-[var(--status-invalid-bg)] px-4 py-3 text-sm text-[var(--status-invalid)]"
        >
          {error}
        </div>
      )}

      {/* Key Inventory List — Compact Scalloped Pocket Ticket Grid (2 cols tablet, 3 cols laptop, 4 cols desktop) */}
      {loading ? (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          <Skeleton className="h-[340px] w-full rounded-[18px]" />
          <Skeleton className="h-[340px] w-full rounded-[18px]" />
          <Skeleton className="h-[340px] w-full rounded-[18px]" />
          <Skeleton className="h-[340px] w-full rounded-[18px]" />
        </div>
      ) : keys.length === 0 ? (
        <EmptyState
          icon={<KeyRound className="h-5 w-5" />}
          title={isEn ? "No public keys found" : "Belum ada public key"}
          description={
            isEn
              ? "Generate a new ECDSA P-256 keypair or adjust your filter criteria."
              : "Buat pasangan kunci ECDSA P-256 baru atau ubah filter pencarian Anda."
          }
          action={
            <Button variant="primary" size="sm" onClick={() => setGenOpen(true)}>
              {isEn ? "Generate Keypair" : "Buat Pasangan Kunci"}
            </Button>
          }
        />
      ) : (
        <LayoutGroup id="keys-directory-grid">
          <div className="grid items-start gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            <AnimatePresence mode="popLayout">
              {keys.map((record, idx) => {
                const inRam = localVaultByFingerprint.has(
                  record.fingerprint_sha256.toLowerCase()
                );
                const isOwner = Boolean(user && record.user_id === user.id);
                const expanded = expandedKeyId === record.id;

                return (
                  <CredentialPassCard
                    key={record.id}
                    record={record}
                    index={idx}
                    inRam={inRam}
                    isOwner={isOwner}
                    expanded={expanded}
                    isEn={isEn}
                    activeLabel={t.status.ACTIVE}
                    revokedLabel={t.status.REVOKED}
                    onToggleExpand={handleToggleExpand}
                    onOpenDetail={handleOpenDetail}
                    onRequestRevoke={handleRequestRevoke}
                  />
                );
              })}
            </AnimatePresence>
          </div>

          {/* Apple Wallet Shared Element Detail Overlay */}
          <CredentialPassDetailOverlay
            record={detailTicket}
            inRam={
              detailTicket
                ? localVaultByFingerprint.has(detailTicket.fingerprint_sha256.toLowerCase())
                : false
            }
            isOwner={Boolean(user && detailTicket && detailTicket.user_id === user.id)}
            isEn={isEn}
            activeLabel={t.status.ACTIVE}
            revokedLabel={t.status.REVOKED}
            onClose={() => setDetailTicket(null)}
            onRequestRevoke={(rec) => setRevokeTarget(rec)}
          />
        </LayoutGroup>
      )}

      {/* Modal 1: Generate ECDSA P-256 Keypair */}
      <ModalDialog
        open={genOpen}
        onClose={() => !genWorking && setGenOpen(false)}
        title={isEn ? "Generate ECDSA P-256 Keypair" : "Buat Pasangan Kunci ECDSA P-256"}
        description={
          isEn
            ? "Private key is generated in your browser and encrypted with AES-256-GCM before downloading as .sskey."
            : "Private key dibuat di browser dan dienkripsi dengan AES-256-GCM sebelum diunduh sebagai .sskey."
        }
      >
        <form id="generate-key-form" onSubmit={handleGenerateKey} className="space-y-4">
          {genError && (
            <div
              role="alert"
              className="rounded-[10px] border border-[var(--status-invalid-border)] bg-[var(--status-invalid-bg)] px-3.5 py-2.5 text-xs font-medium text-[var(--status-invalid)]"
            >
              {genError}
            </div>
          )}

          <Input
            label={isEn ? "Key Label" : "Nama Kunci"}
            placeholder={isEn ? "e.g. Academic Thesis Signing Key" : "mis. Kunci Penandatanganan Skripsi"}
            required
            value={genName}
            onChange={(e) => setGenName(e.target.value)}
          />

          <Input
            type="password"
            label={isEn ? "Encryption Passphrase (.sskey)" : "Sandi Enkripsi (.sskey)"}
            placeholder="••••••••••••"
            hint={
              isEn
                ? "Minimum 8 characters. Used for PBKDF2-HMAC-SHA-256 key derivation — cannot be recovered if lost."
                : "Minimal 8 karakter. Digunakan untuk derivasi PBKDF2-HMAC-SHA-256 — tidak dapat dipulihkan jika lupa."
            }
            required
            minLength={8}
            value={genPassword}
            onChange={(e) => setGenPassword(e.target.value)}
          />

          {user && (
            <label className="flex items-center gap-2.5 text-xs text-[var(--text-secondary)] cursor-pointer">
              <input
                type="checkbox"
                checked={genAutoRegister}
                onChange={(e) => setGenAutoRegister(e.target.checked)}
                className="h-4 w-4 rounded accent-[var(--accent-fill)]"
              />
              <span>
                {isEn
                  ? "Automatically register public key in SecureSign directory"
                  : "Daftarkan public key secara otomatis ke direktori SecureSign"}
              </span>
            </label>
          )}

          <div className="flex justify-end gap-2 pt-2">
            <Button variant="secondary" onClick={() => setGenOpen(false)} disabled={genWorking}>
              {t.common.cancel}
            </Button>
            <Button
              type="submit"
              variant="primary"
              loading={genWorking}
              loadingLabel={isEn ? "Generating…" : "Membuat…"}
            >
              {isEn ? "Generate & Download .sskey" : "Buat & Unduh .sskey"}
            </Button>
          </div>
        </form>
      </ModalDialog>

      {/* Modal 2: Import .sskey */}
      <ModalDialog
        open={importOpen}
        onClose={() => !importWorking && setImportOpen(false)}
        title={isEn ? "Import Encrypted .sskey" : "Impor File .sskey Terenkripsi"}
        description={
          isEn
            ? "Verify your .sskey passphrase locally and load the encrypted bundle into browser RAM."
            : "Verifikasi sandi .sskey secara lokal dan muat kunci terenkripsi ke memori RAM browser."
        }
      >
        <form onSubmit={handleImportSskey} className="space-y-4">
          {importError && (
            <div
              role="alert"
              className="rounded-[10px] border border-[var(--status-invalid-border)] bg-[var(--status-invalid-bg)] px-3.5 py-2.5 text-xs font-medium text-[var(--status-invalid)]"
            >
              {importError}
            </div>
          )}

          <div className="space-y-1.5">
            <label className="block text-xs font-medium text-[var(--text-secondary)]">
              {isEn ? "Encrypted Key File (.sskey / .json)" : "File Kunci Terenkripsi (.sskey / .json)"}
            </label>
            <input
              type="file"
              accept=".sskey,.json"
              onChange={async (e) => {
                const file = e.target.files?.[0];
                if (!file) return;
                setImportFileName(file.name);
                setImportFileText(await file.text());
              }}
              className="block w-full rounded-[10px] border border-[var(--border-default)] bg-[var(--glass-input-bg)] px-3 py-2 text-xs text-[var(--text-secondary)] file:mr-3 file:rounded-[7px] file:border-0 file:bg-[var(--bg-subtle)] file:px-3 file:py-1.5 file:text-xs file:font-medium file:text-[var(--text-primary)]"
            />
          </div>

          <Input
            label={isEn ? "Display Name (Optional)" : "Nama Tampilan (Opsional)"}
            placeholder={importFileName.replace(/\.sskey$/i, "") || "Primary Signing Key"}
            value={importKeyName}
            onChange={(e) => setImportKeyName(e.target.value)}
          />

          <Input
            type="password"
            label={isEn ? "Passphrase" : "Sandi Dekripsi"}
            placeholder="••••••••••••"
            required
            value={importPassword}
            onChange={(e) => setImportPassword(e.target.value)}
          />

          {user && (
            <label className="flex items-center gap-2.5 text-xs text-[var(--text-secondary)] cursor-pointer">
              <input
                type="checkbox"
                checked={importAutoRegister}
                onChange={(e) => setImportAutoRegister(e.target.checked)}
                className="h-4 w-4 rounded accent-[var(--accent-fill)]"
              />
              <span>
                {isEn
                  ? "Register public key to directory if not yet listed"
                  : "Daftarkan public key ke direktori jika belum terdaftar"}
              </span>
            </label>
          )}

          <div className="flex justify-end gap-2 pt-2">
            <Button variant="secondary" onClick={() => setImportOpen(false)} disabled={importWorking}>
              {t.common.cancel}
            </Button>
            <Button
              type="submit"
              variant="primary"
              loading={importWorking}
              loadingLabel={isEn ? "Decrypting…" : "Memverifikasi…"}
            >
              {isEn ? "Verify & Load to RAM" : "Verifikasi & Muat"}
            </Button>
          </div>
        </form>
      </ModalDialog>

      {/* Modal 3: Register Standalone Public JWK */}
      <ModalDialog
        open={registerJwkOpen}
        onClose={() => !regWorking && setRegisterJwkOpen(false)}
        title={isEn ? "Register Standalone Public JWK" : "Daftarkan Public JWK"}
        description={
          isEn
            ? "Publish an ECDSA P-256 public key JSON (without private 'd' parameter) to the directory."
            : "Publikasikan public key ECDSA P-256 dalam format JWK (tanpa parameter privat 'd') ke direktori."
        }
      >
        <form onSubmit={handleRegisterStandaloneJwk} className="space-y-4">
          {regError && (
            <div
              role="alert"
              className="rounded-[10px] border border-[var(--status-invalid-border)] bg-[var(--status-invalid-bg)] px-3.5 py-2.5 text-xs font-medium text-[var(--status-invalid)]"
            >
              {regError}
            </div>
          )}

          <Input
            label={isEn ? "Key Label" : "Nama Kunci"}
            required
            value={regKeyName}
            onChange={(e) => setRegKeyName(e.target.value)}
          />

          <Textarea
            label="Public JWK JSON"
            rows={6}
            required
            className="font-mono text-xs"
            placeholder='{"kty":"EC","crv":"P-256","x":"...","y":"..."}'
            value={regJwkText}
            onChange={(e) => setRegJwkText(e.target.value)}
          />

          <div className="flex justify-end gap-2 pt-2">
            <Button variant="secondary" onClick={() => setRegisterJwkOpen(false)} disabled={regWorking}>
              {t.common.cancel}
            </Button>
            <Button type="submit" variant="primary" loading={regWorking}>
              {isEn ? "Register Public Key" : "Daftarkan Public Key"}
            </Button>
          </div>
        </form>
      </ModalDialog>

      {/* Modal 4: Explicit Revoke Public Key Confirmation */}
      <ModalDialog
        open={Boolean(revokeTarget)}
        onClose={() => !revoking && setRevokeTarget(null)}
        title={isEn ? "Revoke Public Key?" : "Cabut Public Key?"}
        description={
          isEn
            ? "Revoking marks this public key as REVOKED permanently in the directory. Future verifications using this key will report a revoked status."
            : "Pencabutan menandai public key ini sebagai REVOKED secara permanen di direktori. Verifikasi berikutnya akan menampilkan status kunci dicabut."
        }
        footer={
          <>
            <Button variant="secondary" onClick={() => setRevokeTarget(null)} disabled={revoking}>
              {t.common.cancel}
            </Button>
            <Button
              variant="destructive"
              loading={revoking}
              loadingLabel={isEn ? "Revoking…" : "Mencabut…"}
              onClick={() => void handleConfirmRevoke()}
            >
              {isEn ? "Revoke Key Permanently" : "Cabut Kunci Permanen"}
            </Button>
          </>
        }
      >
        {revokeTarget && (
          <div className="surface-recessed flex items-start gap-3 rounded-[12px] p-3.5 text-xs">
            <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-[8px] border border-[var(--status-invalid-border)] bg-[var(--status-invalid-bg)] text-[var(--status-invalid)]">
              <Ban className="h-4 w-4" aria-hidden="true" />
            </span>
            <div className="min-w-0 flex-1 space-y-1.5">
              <p className="font-semibold text-[var(--text-primary)]">{revokeTarget.key_name}</p>
              <HashBlocks value={revokeTarget.fingerprint_sha256} />
            </div>
          </div>
        )}
      </ModalDialog>

      {/* Modal 5: Explicit Remove Key from Browser RAM Confirmation */}
      <ModalDialog
        open={Boolean(removeRamTarget)}
        onClose={() => setRemoveRamTarget(null)}
        title={isEn ? "Remove Key from Browser Memory?" : "Hapus Kunci dari Memori Browser?"}
        description={
          isEn
            ? "Make sure you have saved the .sskey backup file before clearing it from this tab."
            : "Pastikan Anda sudah menyimpan file cadangan .sskey sebelum menghapusnya dari memori tab ini."
        }
        footer={
          <>
            <Button variant="secondary" onClick={() => setRemoveRamTarget(null)}>
              {t.common.cancel}
            </Button>
            <Button
              variant="destructive"
              onClick={() => {
                if (removeRamTarget) {
                  removeLocalVaultKey(removeRamTarget.fingerprint);
                  setRemoveRamTarget(null);
                }
              }}
            >
              {isEn ? "Remove from RAM" : "Hapus dari RAM"}
            </Button>
          </>
        }
      >
        {removeRamTarget && (
          <div className="surface-recessed space-y-1.5 rounded-[10px] p-3.5 text-xs">
            <p className="font-semibold text-[var(--text-primary)]">{removeRamTarget.keyName}</p>
            <p className="font-mono text-[var(--text-muted)]">{removeRamTarget.fingerprint}</p>
          </div>
        )}
      </ModalDialog>
    </div>
  );
}
