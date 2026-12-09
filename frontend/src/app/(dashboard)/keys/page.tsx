"use client";

import React, { useCallback, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import {
  ChevronLeft,
  ChevronRight,
  Download,
  KeyRound,
  Plus,
  Search,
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
import { downloadJsonFile } from "@/lib/utils/format";
import { useApp } from "@/components/providers/app-provider";
import { KeyInventoryCard } from "@/components/keys/key-inventory-card";
import { VoxelBlockText } from "@/components/art/securesign-block-wordmark";
import { SecureSignMascot, type MascotMood } from "@/components/mascots/securesign-mascot";
import { GlassButton } from "@/components/ui/arcade-button";
import { GlassCard, GlassPanel } from "@/components/ui/arcade-card";
import { GlassModal } from "@/components/ui/arcade-dialog";
import { GlassDropdown, GlassInput } from "@/components/ui/arcade-input";
import { PixelBadge } from "@/components/ui/pixel-badge";

export default function KeysPage() {
  const { user, localVaultKeys, addLocalVaultKey, t, pushToast, playSound } = useApp();

  const [keys, setKeys] = useState<PublicKeyRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [justGenerated, setJustGenerated] = useState(false);

  const [scope, setScope] = useState<"mine" | "directory">("mine");
  const [statusFilter, setStatusFilter] = useState<"ALL" | "ACTIVE" | "REVOKED">("ALL");
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedIndex, setSelectedIndex] = useState(0);
  const [hasExplicitSelection, setHasExplicitSelection] = useState(false);

  // Modals
  const [genOpen, setGenOpen] = useState(false);
  const [importOpen, setImportOpen] = useState(false);
  const [registerJwkOpen, setRegisterJwkOpen] = useState(false);
  const [revokeTarget, setRevokeTarget] = useState<PublicKeyRecord | null>(null);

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

  const loadKeys = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const effectiveMine = scope === "mine" && Boolean(user);
      const data = await listPublicKeys({
        mine: effectiveMine,
        status: statusFilter === "ALL" ? undefined : statusFilter,
        q: searchQuery.trim() || undefined,
      });
      setKeys(data);
      setSelectedIndex((prev) => (data.length === 0 ? 0 : Math.min(prev, data.length - 1)));
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to load public keys.");
    } finally {
      setLoading(false);
    }
  }, [scope, statusFilter, searchQuery, user]);

  useEffect(() => {
    if (!user && scope === "mine") {
      setScope("directory");
      return;
    }
    void loadKeys();
  }, [loadKeys, user, scope]);

  // Honor deep-link actions from interactive Module Folders (/keys?action=generate | import or #public-keys)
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

  const featuredKey = keys[selectedIndex] ?? null;

  const pigMood: MascotMood =
    genWorking || importWorking
      ? "working"
      : justGenerated
        ? "celebrating"
        : error || revokeTarget
          ? "warning"
          : "idle";

  const handleGenerateKey = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setGenError(null);
    if (genName.trim().length < 2) {
      setGenError("Enter a descriptive key name (at least 2 characters).");
      return;
    }
    if (genPassword.length < 8) {
      setGenError("Encryption passphrase must be at least 8 characters.");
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
      setJustGenerated(true);
      playSound("keygen");
      const msg = `${genName.trim()} (${safeSlug}.sskey)`;
      setNotice(msg);
      pushToast({ tone: "success", title: t.keys.title, description: msg });
      await loadKeys();
    } catch (err) {
      playSound("error");
      setGenError(err instanceof Error ? err.message : "Failed to generate key pair.");
    } finally {
      setGenWorking(false);
    }
  };

  const handleImportSskey = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setImportError(null);
    if (!importFileText.trim()) {
      setImportError("Select a .sskey file first.");
      return;
    }
    if (!importPassword) {
      setImportError("Enter the .sskey decryption password to verify integrity.");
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
      setJustGenerated(true);
      const msg = `${finalName} (${fingerprint.slice(0, 12)}...)`;
      setNotice(msg);
      pushToast({ tone: "success", title: t.keys.importPrivate, description: msg });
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
      setRegError("Sign in first to register a public key in the directory.");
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
      pushToast({ tone: "success", title: t.keys.registerPublicJwk });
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
        title: t.status.REVOKED,
        description: revokeTarget.key_name,
      });
      setRevokeTarget(null);
      await loadKeys();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to revoke public key.");
      setRevokeTarget(null);
    } finally {
      setRevoking(false);
    }
  };

  const handleExportLocalSskey = (fp: string) => {
    const entry = localVaultByFingerprint.get(fp.toLowerCase());
    if (!entry) return;
    const slug = entry.keyName.toLowerCase().replace(/[^a-z0-9]+/g, "-") || "securesign-key";
    downloadJsonFile(`${slug}.sskey`, entry.sskey);
    playSound("download");
  };

  return (
    <div className="space-y-6 pt-3">
      {/* Compact Overflowing Crystal Header: Giant 3D Golden Key (168px) + Oversized Key Vault Pig (240px) */}
      <div className="group relative mt-2 overflow-visible rounded-3xl p-5 sm:p-6">
        <div
          aria-hidden="true"
          className="glass-crystal-shell bg-gradient-to-r from-[#FFD15A]/18 via-transparent to-[#45DDF5]/12"
        />
        <div className="relative z-10 flex flex-col gap-5 lg:flex-row lg:items-center lg:justify-between">
          <div className="flex items-center gap-4">
            {/* Giant 3D Golden Voxel Key breaking gently out the top-left rim */}
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="/images/props/voxel-key.png"
              alt="3D Golden Voxel Key"
              className="animate-float-gentle -my-8 -ml-2 hidden h-36 w-36 shrink-0 object-contain drop-shadow-[0_18px_24px_rgba(3,10,24,0.48)] sm:block lg:h-44 lg:w-44"
            />
            <div className="space-y-2">
              <VoxelBlockText text={t.keys.title} as="h1" size="page" tone="gold" align="left" />
              <p className="max-w-lg text-sm text-[var(--text-secondary)]">{t.keys.subtitle}</p>
              <div className="flex flex-wrap gap-2 pt-1">
                <GlassButton
                  variant="gold"
                  size="sm"
                  pixelText
                  leftIcon={<Plus className="h-4 w-4" />}
                  onClick={() => {
                    setGenError(null);
                    setGenOpen(true);
                  }}
                >
                  {t.keys.generateNew}
                </GlassButton>
                <GlassButton
                  variant="cyan"
                  size="sm"
                  pixelText
                  leftIcon={<Upload className="h-4 w-4" />}
                  onClick={() => {
                    setImportError(null);
                    setImportOpen(true);
                  }}
                >
                  {t.keys.importPrivate}
                </GlassButton>
                {user && (
                  <GlassButton
                    variant="secondary"
                    size="sm"
                    leftIcon={<KeyRound className="h-4 w-4" />}
                    onClick={() => {
                      setRegError(null);
                      setRegisterJwkOpen(true);
                    }}
                  >
                    {t.keys.registerPublicJwk}
                  </GlassButton>
                )}
              </div>
            </div>
          </div>

          <div className="relative lg:-my-10">
            <SecureSignMascot
              character="key-vault-pig"
              mood={pigMood}
              size="xl"
              className="max-w-lg"
            />
          </div>
        </div>
      </div>

      {notice && (
        <div
          role="status"
          className="rounded-xl border border-[var(--status-valid)] bg-[var(--status-valid-bg)] px-4 py-3 text-sm text-[var(--text-primary)]"
        >
          {notice}
        </div>
      )}

      {error && (
        <div
          role="alert"
          className="rounded-xl border border-[var(--status-invalid)] bg-[var(--status-invalid-bg)] px-4 py-3 text-sm text-[var(--status-invalid)]"
        >
          {error}
        </div>
      )}

      {/* State-Aware Featured Identity Showcase / Compact Horizontal Empty State */}
      <GlassPanel
        title={
          loading
            ? t.keys.showcaseTitle
            : !featuredKey
              ? t.keys.showcaseEmptyTitle
              : hasExplicitSelection
                ? t.keys.showcaseSelectedTitle
                : t.keys.showcaseTitle
        }
        subtitle={featuredKey ? t.keys.showcaseSub : undefined}
        accent="gold"
        headerRight={
          keys.length > 1 ? (
            <div className="flex items-center gap-2">
              <GlassButton
                variant="secondary"
                size="sm"
                aria-label={t.common.prev}
                onClick={() => {
                  setHasExplicitSelection(true);
                  setSelectedIndex((prev) => (prev - 1 + keys.length) % keys.length);
                }}
              >
                <ChevronLeft className="h-4 w-4" />
              </GlassButton>
              <span className="font-mono text-xs text-[var(--accent-gold)]">
                {selectedIndex + 1} / {keys.length}
              </span>
              <GlassButton
                variant="secondary"
                size="sm"
                aria-label={t.common.next}
                onClick={() => {
                  setHasExplicitSelection(true);
                  setSelectedIndex((prev) => (prev + 1) % keys.length);
                }}
              >
                <ChevronRight className="h-4 w-4" />
              </GlassButton>
            </div>
          ) : undefined
        }
      >
        {loading ? (
          <div className="py-6 text-center font-mono text-xs text-[var(--text-secondary)]">
            {t.keys.loadingKeys}
          </div>
        ) : featuredKey ? (
          <KeyInventoryCard
            keyRecord={featuredKey}
            featured
            hasLocalSskey={localVaultByFingerprint.has(featuredKey.fingerprint_sha256.toLowerCase())}
            isOwner={Boolean(user && featuredKey.user_id === user.id)}
            onExportSskey={() => handleExportLocalSskey(featuredKey.fingerprint_sha256)}
            onRevoke={() => setRevokeTarget(featuredKey)}
          />
        ) : (
          /* Compact Horizontal 2-Column Empty State (Left: 3D Golden Cryptographic Key | Right: Copy + Primary/Secondary CTAs) */
          <div className="glass-surface-subtle relative flex flex-col items-center gap-6 overflow-visible rounded-2xl border-dashed px-6 py-5 md:flex-row md:items-center md:justify-between">
            <div className="flex shrink-0 items-center justify-center">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src="/images/props/voxel-key.png"
                alt="3D Golden Cryptographic Key"
                className="animate-float-gentle -my-2 h-36 w-36 object-contain drop-shadow-[0_16px_22px_rgba(3,10,24,0.44)] sm:h-40 sm:w-40"
              />
            </div>

            <div className="min-w-0 flex-1 space-y-2.5 text-center md:text-left">
              <h3 className="font-display-heading text-xl font-bold uppercase tracking-wide text-[var(--text-primary)] sm:text-2xl">
                {t.keys.emptyTitle}
              </h3>
              <p className="max-w-xl text-sm leading-relaxed text-[var(--text-secondary)]">
                {t.keys.emptyDesc}
              </p>
              <div className="flex flex-wrap justify-center gap-2.5 pt-1 md:justify-start">
                <GlassButton
                  variant="gold"
                  size="sm"
                  pixelText
                  leftIcon={<Plus className="h-4 w-4" />}
                  onClick={() => {
                    setGenError(null);
                    setGenOpen(true);
                  }}
                >
                  {t.keys.generateNew}
                </GlassButton>
                {scope === "mine" ? (
                  <GlassButton
                    variant="cyan"
                    size="sm"
                    pixelText
                    onClick={() => {
                      setScope("directory");
                      setHasExplicitSelection(false);
                    }}
                  >
                    {t.keys.exploreDirectory}
                  </GlassButton>
                ) : !user ? (
                  <Link href="/login">
                    <GlassButton variant="secondary" size="sm">
                      {t.common.signIn}
                    </GlassButton>
                  </Link>
                ) : null}
              </div>
            </div>
          </div>
        )}
      </GlassPanel>

      {/* Local In-Memory .sskey Vault */}
      {localVaultKeys.length > 0 && (
        <GlassPanel
          title={t.keys.localVaultTitle}
          subtitle={t.keys.localVaultSub}
          accent="lime"
        >
          <div className="grid gap-3 md:grid-cols-2">
            {localVaultKeys.map((entry) => (
              <div
                key={entry.fingerprint}
                className="glass-surface-subtle flex flex-wrap items-center justify-between gap-3 rounded-xl p-3.5"
              >
                <div className="min-w-0">
                  <div className="flex items-center gap-2">
                    <span className="truncate font-display-heading text-sm font-bold text-[var(--text-primary)]">
                      {entry.keyName}
                    </span>
                    <PixelBadge tone="lime">{t.keys.encryptedTag}</PixelBadge>
                  </div>
                  <code className="mt-1 block truncate font-mono text-[11px] text-[var(--accent-cyan)]">
                    {entry.fingerprint}
                  </code>
                </div>
                <GlassButton
                  variant="secondary"
                  size="sm"
                  leftIcon={<Download className="h-3.5 w-3.5" />}
                  onClick={() => handleExportLocalSskey(entry.fingerprint)}
                >
                  {t.keys.exportSskey}
                </GlassButton>
              </div>
            ))}
          </div>
        </GlassPanel>
      )}

      {/* Inventory Grid */}
      <GlassPanel
        id="public-keys"
        title={scope === "mine" ? t.keys.myKeys : t.keys.directory}
        subtitle={t.keys.showcaseSub}
        accent="blue"
        className="scroll-mt-24"
      >
        <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-2">
            {user && (
              <GlassButton
                variant={scope === "mine" ? "lime" : "secondary"}
                size="sm"
                onClick={() => setScope("mine")}
              >
                {t.keys.myKeys}
              </GlassButton>
            )}
            <GlassButton
              variant={scope === "directory" ? "cyan" : "secondary"}
              size="sm"
              onClick={() => setScope("directory")}
            >
              {t.keys.directory}
            </GlassButton>

            <GlassDropdown
              aria-label="Filter status"
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value as "ALL" | "ACTIVE" | "REVOKED")}
            >
              <option value="ALL">{t.keys.allStatuses}</option>
              <option value="ACTIVE">{t.keys.activeOnly}</option>
              <option value="REVOKED">{t.keys.revokedOnly}</option>
            </GlassDropdown>
          </div>

          <div className="relative w-full sm:w-72">
            <Search
              className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-[var(--text-muted)]"
              aria-hidden="true"
            />
            <input
              type="search"
              placeholder={t.keys.searchPlaceholder}
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              style={{ background: "var(--glass-input-bg)" }}
              className="h-9 w-full rounded-xl border border-[var(--glass-border)] pr-3 pl-9 text-xs text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:border-[var(--accent-cyan)] focus:outline-none"
            />
          </div>
        </div>

        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {keys.map((keyItem, idx) => (
            <KeyInventoryCard
              key={keyItem.id}
              keyRecord={keyItem}
              selected={idx === selectedIndex}
              onSelect={() => {
                setSelectedIndex(idx);
                setHasExplicitSelection(true);
              }}
            />
          ))}
        </div>
      </GlassPanel>

      {/* Modals */}
      <GlassModal
        open={genOpen}
        onClose={() => setGenOpen(false)}
        title={t.keys.genDialogTitle}
        subtitle={t.keys.genDialogSub}
      >
        <form onSubmit={handleGenerateKey} className="space-y-4">
          {genError && (
            <div role="alert" className="rounded-xl border border-[var(--status-invalid)] bg-[var(--status-invalid-bg)] p-3 text-xs text-[var(--status-invalid)]">
              {genError}
            </div>
          )}

          <GlassInput
            id="gen-key-name"
            label={t.keys.keyNameLabel}
            placeholder={t.keys.keyNamePlaceholder}
            required
            autoFocus
            value={genName}
            onChange={(e) => setGenName(e.target.value)}
          />

          <GlassInput
            id="gen-key-password"
            type="password"
            label={t.keys.passphraseLabel}
            placeholder={t.keys.passphrasePlaceholder}
            autoComplete="new-password"
            required
            value={genPassword}
            onChange={(e) => setGenPassword(e.target.value)}
            hint={t.keys.passphraseHint}
          />

          {user && (
            <label className="flex items-center gap-2.5 text-xs text-[var(--text-secondary)] cursor-pointer">
              <input
                type="checkbox"
                checked={genAutoRegister}
                onChange={(e) => setGenAutoRegister(e.target.checked)}
                className="h-4 w-4 accent-[#C9F34A]"
              />
              {t.keys.autoRegisterLabel}
            </label>
          )}

          <div className="flex justify-end gap-2.5 pt-2">
            <GlassButton variant="secondary" onClick={() => setGenOpen(false)}>
              {t.common.cancel}
            </GlassButton>
            <GlassButton type="submit" variant="gold" loading={genWorking} pixelText>
              {t.keys.genSubmit}
            </GlassButton>
          </div>
        </form>
      </GlassModal>

      <GlassModal
        open={importOpen}
        onClose={() => setImportOpen(false)}
        title={t.keys.importDialogTitle}
        subtitle={t.keys.importDialogSub}
      >
        <form onSubmit={handleImportSskey} className="space-y-4">
          {importError && (
            <div role="alert" className="rounded-xl border border-[var(--status-invalid)] bg-[var(--status-invalid-bg)] p-3 text-xs text-[var(--status-invalid)]">
              {importError}
            </div>
          )}

          <div className="space-y-1.5">
            <label
              htmlFor="import-sskey-file"
              className="block font-display-heading text-xs font-semibold uppercase tracking-wider text-[var(--text-secondary)]"
            >
              {t.keys.sskeyFileLabel}
            </label>
            <input
              id="import-sskey-file"
              type="file"
              accept=".sskey,.json"
              onChange={async (e) => {
                const file = e.target.files?.[0];
                if (!file) return;
                setImportFileName(file.name);
                setImportFileText(await file.text());
                if (!importKeyName) {
                  setImportKeyName(file.name.replace(/\.sskey$/i, ""));
                }
              }}
              style={{ background: "var(--glass-input-bg)" }}
              className="w-full rounded-xl border border-[var(--glass-border)] p-2.5 text-xs text-[var(--text-secondary)] file:mr-3 file:rounded-lg file:border-0 file:bg-[#428FFF] file:px-3 file:py-1 file:text-xs file:font-semibold file:text-white"
            />
          </div>

          <GlassInput
            id="import-key-name"
            label={t.keys.importLabelInput}
            placeholder="Imported Signing Key"
            value={importKeyName}
            onChange={(e) => setImportKeyName(e.target.value)}
          />

          <GlassInput
            id="import-key-password"
            type="password"
            label={t.keys.importPassLabel}
            placeholder={t.keys.passphrasePlaceholder}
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
                className="h-4 w-4 accent-[#45DDF5]"
              />
              {t.keys.importAutoReg}
            </label>
          )}

          <div className="flex justify-end gap-2.5 pt-2">
            <GlassButton variant="secondary" onClick={() => setImportOpen(false)}>
              {t.common.cancel}
            </GlassButton>
            <GlassButton type="submit" variant="cyan" loading={importWorking} pixelText>
              {t.keys.importSubmit}
            </GlassButton>
          </div>
        </form>
      </GlassModal>

      <GlassModal
        open={registerJwkOpen}
        onClose={() => setRegisterJwkOpen(false)}
        title={t.keys.regJwkTitle}
        subtitle={t.keys.regJwkSub}
      >
        <form onSubmit={handleRegisterStandaloneJwk} className="space-y-4">
          {regError && (
            <div role="alert" className="rounded-xl border border-[var(--status-invalid)] bg-[var(--status-invalid-bg)] p-3 text-xs text-[var(--status-invalid)]">
              {regError}
            </div>
          )}
          <GlassInput
            id="reg-jwk-name"
            label={t.keys.keyNameLabel}
            placeholder="Partner Verification Key"
            required
            value={regKeyName}
            onChange={(e) => setRegKeyName(e.target.value)}
          />
          <div className="space-y-1.5">
            <label
              htmlFor="reg-jwk-json"
              className="block font-display-heading text-xs font-semibold uppercase tracking-wider text-[var(--text-secondary)]"
            >
              Public JWK JSON
            </label>
            <textarea
              id="reg-jwk-json"
              rows={6}
              required
              placeholder='{"kty":"EC","crv":"P-256","x":"...","y":"..."}'
              value={regJwkText}
              onChange={(e) => setRegJwkText(e.target.value)}
              style={{ background: "var(--glass-input-bg)" }}
              className="w-full rounded-xl border border-[var(--glass-border)] p-3 font-mono text-xs text-[var(--accent-cyan)] placeholder:text-[var(--text-muted)] focus:border-[var(--accent-cyan)] focus:outline-none"
            />
          </div>
          <div className="flex justify-end gap-2.5">
            <GlassButton variant="secondary" onClick={() => setRegisterJwkOpen(false)}>
              {t.common.cancel}
            </GlassButton>
            <GlassButton type="submit" variant="primary" loading={regWorking} pixelText>
              {t.keys.regJwkSubmit}
            </GlassButton>
          </div>
        </form>
      </GlassModal>

      <GlassModal
        open={Boolean(revokeTarget)}
        onClose={() => setRevokeTarget(null)}
        title={t.keys.revokeDialogTitle}
        subtitle={t.keys.revokeDialogSub}
      >
        {revokeTarget && (
          <div className="space-y-4">
            <GlassCard subtle accent="pink" className="p-3.5 text-xs">
              <p className="font-display-heading text-sm font-bold text-[var(--text-primary)]">
                {revokeTarget.key_name}
              </p>
              <code className="mt-1 block break-all font-mono text-[11px] text-[var(--status-revoked)]">
                {revokeTarget.fingerprint_sha256}
              </code>
            </GlassCard>
            <div className="flex justify-end gap-2.5">
              <GlassButton variant="secondary" autoFocus onClick={() => setRevokeTarget(null)}>
                {t.keys.keepActive}
              </GlassButton>
              <GlassButton variant="danger" loading={revoking} onClick={handleConfirmRevoke}>
                {t.keys.confirmRevoke}
              </GlassButton>
            </div>
          </div>
        )}
      </GlassModal>
    </div>
  );
}
