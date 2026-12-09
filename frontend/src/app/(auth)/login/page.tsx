"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowRight, Eye, EyeOff, ShieldCheck } from "lucide-react";
import { loginAccount } from "@/lib/api/auth";
import { ApiRequestError } from "@/lib/api/client";
import { useApp } from "@/components/providers/app-provider";
import { PixelBackground } from "@/components/art/pixel-background";
import { PixelShieldMark } from "@/components/art/pixel-icons";
import { SecureSignBlockWordmark, VoxelBlockText } from "@/components/art/securesign-block-wordmark";
import { ControlsBar } from "@/components/layout/controls-bar";
import { GlassButton } from "@/components/ui/arcade-button";
import { GlassInput } from "@/components/ui/arcade-input";
import { PixelBadge } from "@/components/ui/pixel-badge";

export default function LoginPage() {
  const router = useRouter();
  const { setAuthenticatedUser, t, pushToast } = useApp();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setError(null);
    setSubmitting(true);
    try {
      const payload = await loginAccount({ email, password });
      setAuthenticatedUser(payload.user);
      pushToast({ tone: "success", title: t.auth.loginTitle, description: payload.user.full_name });
      router.push("/dashboard");
    } catch (err) {
      setError(err instanceof ApiRequestError ? err.message : t.auth.loginFailed);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="relative isolate flex min-h-screen flex-col items-center justify-center px-4 py-8 sm:px-6 lg:px-8">
      <PixelBackground variant="subtle" />

      <div className="glass-surface relative z-10 mb-6 flex w-full max-w-6xl items-center justify-between gap-4 rounded-2xl px-4 py-3 sm:px-5">
        <Link href="/" className="flex min-w-0 items-center gap-2.5">
          <PixelShieldMark className="h-8 w-8 shrink-0 sm:h-9 sm:w-9" />
          <SecureSignBlockWordmark size="brand" as="span" align="left" />
        </Link>
        <ControlsBar />
      </div>

      <main className="relative z-10 grid w-full max-w-6xl items-stretch gap-5 sm:gap-7 lg:grid-cols-12">
        <section className="relative isolate hidden min-h-[520px] flex-col items-center justify-center overflow-hidden rounded-3xl p-7 text-center lg:col-span-5 lg:flex">
          <div aria-hidden="true" className="glass-crystal-shell" />
          <div className="relative z-10 flex flex-col items-center">
            <PixelBadge tone="cyan" pixel>{t.common.cryptoTag}</PixelBadge>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="/images/props/voxel-shield-portal.png"
              alt="SecureSign Verification Shield"
              className="animate-float-gentle my-6 h-52 w-52 object-contain drop-shadow-[0_18px_24px_rgba(3,10,24,0.45)] xl:h-60 xl:w-60"
            />
            <p className="max-w-sm rounded-2xl bg-white/25 px-5 py-3 text-sm leading-relaxed text-[var(--text-primary)] backdrop-blur-sm">
              {t.auth.loginSideNote}
            </p>
          </div>
        </section>

        <section className="relative isolate overflow-hidden rounded-3xl p-5 sm:p-8 lg:col-span-7 lg:p-10">
          <div aria-hidden="true" className="glass-crystal-shell" />
          <div className="relative z-10">
          <div className="flex items-center justify-between gap-3 border-b border-white/25 pb-5">
            <div>
              <VoxelBlockText text={t.auth.loginTitle} as="h1" size="section" tone="lime" align="left" />
              <p className="mt-2 text-sm text-[var(--text-secondary)]">
                {t.auth.loginSubtitle}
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
              id="login-email"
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
                  htmlFor="login-password"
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
                id="login-password"
                name="password"
                type={showPassword ? "text" : "password"}
                autoComplete="current-password"
                enterKeyHint="done"
                required
                placeholder={t.auth.passwordPlaceholder}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                style={{ background: "var(--glass-input-bg)" }}
                className="w-full rounded-xl border border-[var(--glass-border)] px-3.5 py-2.5 text-sm text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:border-[var(--accent-cyan)] focus:outline-none"
              />
            </div>

            <GlassButton
              type="submit"
              variant="lime"
              size="lg"
              pixelText
              loading={submitting}
              rightIcon={<ArrowRight className="h-4 w-4" />}
              className="w-full"
            >
              {t.auth.loginButton}
            </GlassButton>
          </form>

          <div className="mt-6 flex flex-wrap items-center justify-between gap-2 border-t border-[var(--glass-border)] pt-4 text-xs text-[var(--text-secondary)]">
            <span>
              {t.auth.newOperator}{" "}
              <Link href="/register" className="font-semibold text-[var(--accent-cyan)] hover:underline">
                {t.auth.createAccountLink}
              </Link>
            </span>
            <Link
              href="/verification"
              className="inline-flex items-center gap-1 font-medium text-[var(--accent-lime)] hover:underline"
            >
              <ShieldCheck className="h-3.5 w-3.5" aria-hidden="true" />
              {t.auth.verifyWithoutLogin}
            </Link>
          </div>
          </div>
        </section>
      </main>
    </div>
  );
}
