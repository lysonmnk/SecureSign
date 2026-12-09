"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowRight, Eye, EyeOff } from "lucide-react";
import { registerAccount } from "@/lib/api/auth";
import { ApiRequestError } from "@/lib/api/client";
import { useApp } from "@/components/providers/app-provider";
import { PixelBackground } from "@/components/art/pixel-background";
import { PixelShieldMark } from "@/components/art/pixel-icons";
import { SecureSignBlockWordmark, VoxelBlockText } from "@/components/art/securesign-block-wordmark";
import { ControlsBar } from "@/components/layout/controls-bar";
import { GlassButton } from "@/components/ui/arcade-button";
import { GlassCard } from "@/components/ui/arcade-card";
import { GlassInput } from "@/components/ui/arcade-input";

export default function RegisterPage() {
  const router = useRouter();
  const { setAuthenticatedUser, t, pushToast } = useApp();

  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setError(null);
    if (password.length < 8) {
      setError(t.auth.passwordTooShort);
      return;
    }

    setSubmitting(true);
    try {
      const payload = await registerAccount({
        full_name: fullName,
        email,
        password,
      });
      setAuthenticatedUser(payload.user);
      pushToast({ tone: "success", title: t.auth.registerTitle, description: payload.user.full_name });
      router.push("/dashboard");
    } catch (err) {
      setError(err instanceof ApiRequestError ? err.message : t.auth.registerFailed);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="relative isolate flex min-h-screen flex-col items-center justify-center px-4 py-12">
      <PixelBackground variant="subtle" />

      <div className="relative z-10 mb-6 flex w-full max-w-4xl items-center justify-between gap-4">
        <Link href="/" className="flex items-center gap-2.5">
          <PixelShieldMark className="h-9 w-9" />
          <SecureSignBlockWordmark size="brand" as="span" align="left" />
        </Link>
        <ControlsBar />
      </div>

      <div className="relative z-10 grid w-full max-w-4xl items-center gap-8 lg:grid-cols-12">
        <div className="hidden flex-col items-center justify-center lg:col-span-5 lg:flex">
          <div className="glass-surface flex flex-col items-center rounded-3xl p-6 text-center">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="/images/props/voxel-key.png"
              alt="SecureSign Cryptographic Key"
              className="animate-float-gentle h-48 w-48 object-contain drop-shadow-[0_18px_24px_rgba(3,10,24,0.45)]"
            />
            <p className="mt-4 text-xs leading-relaxed text-[var(--text-secondary)]">
              {t.auth.registerSideNote}
            </p>
          </div>
        </div>

        <GlassCard elevated accent="purple" className="p-6 sm:p-8 lg:col-span-7">
          <div className="flex items-center justify-between gap-3 border-b border-[var(--glass-border)] pb-4">
            <div>
              <VoxelBlockText text={t.auth.registerTitle} as="h1" size="section" tone="cyan" align="left" />
              <p className="mt-2 text-sm text-[var(--text-secondary)]">
                {t.auth.registerSubtitle}
              </p>
            </div>
            <PixelShieldMark className="h-10 w-10 shrink-0" />
          </div>

          <form onSubmit={handleSubmit} className="mt-6 space-y-5">
            {error && (
              <div
                role="alert"
                className="rounded-xl border border-[var(--status-invalid)] bg-[var(--status-invalid-bg)] px-3.5 py-2.5 text-sm text-[var(--status-invalid)]"
              >
                {error}
              </div>
            )}

            <GlassInput
              id="register-fullname"
              name="full_name"
              type="text"
              label={t.auth.fullName}
              placeholder={t.auth.fullNamePlaceholder}
              autoComplete="name"
              enterKeyHint="next"
              minLength={2}
              maxLength={150}
              required
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
            />

            <GlassInput
              id="register-email"
              name="email"
              type="email"
              label={t.auth.email}
              placeholder={t.auth.emailPlaceholder}
              autoComplete="username"
              spellCheck={false}
              enterKeyHint="next"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />

            <div className="space-y-1.5">
              <div className="flex items-center justify-between">
                <label
                  htmlFor="register-password"
                  className="block font-display-heading text-xs font-semibold uppercase tracking-wider text-[var(--text-secondary)]"
                >
                  {t.auth.password}
                </label>
                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  className="inline-flex items-center gap-1 font-mono text-[11px] text-[var(--accent-cyan)] hover:underline cursor-pointer"
                >
                  {showPassword ? (
                    <>
                      <EyeOff className="h-3.5 w-3.5" aria-hidden="true" />
                      {t.auth.hidePassword}
                    </>
                  ) : (
                    <>
                      <Eye className="h-3.5 w-3.5" aria-hidden="true" />
                      {t.auth.showPassword}
                    </>
                  )}
                </button>
              </div>
              <input
                id="register-password"
                name="new-password"
                type={showPassword ? "text" : "password"}
                autoComplete="new-password"
                enterKeyHint="done"
                minLength={8}
                required
                placeholder={t.auth.newPasswordPlaceholder}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                style={{ background: "var(--glass-input-bg)" }}
                className="w-full rounded-xl border border-[var(--glass-border)] px-3.5 py-2.5 text-sm text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:border-[var(--accent-cyan)] focus:outline-none"
              />
              <p className="text-xs text-[var(--text-muted)]">{t.auth.passwordHint}</p>
            </div>

            <GlassButton
              type="submit"
              variant="cyan"
              size="lg"
              pixelText
              loading={submitting}
              rightIcon={<ArrowRight className="h-4 w-4" />}
              className="w-full"
            >
              {t.auth.registerButton}
            </GlassButton>
          </form>

          <div className="mt-6 border-t border-[var(--glass-border)] pt-4 text-xs text-[var(--text-secondary)]">
            {t.auth.alreadyRegistered}{" "}
            <Link href="/login" className="font-semibold text-[var(--accent-lime)] hover:underline">
              {t.auth.signInLink}
            </Link>
          </div>
        </GlassCard>
      </div>
    </div>
  );
}
