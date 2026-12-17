"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { AnimatePresence, motion } from "motion/react";
import { ArrowRight, Eye, EyeOff, Lock, ShieldCheck } from "lucide-react";
import { loginAccount } from "@/lib/api/auth";
import { ApiRequestError } from "@/lib/api/client";
import { useApp } from "@/components/providers/app-provider";
import { EllipticCurveArt } from "@/components/crypto-art/elliptic-curve-art";
import { SecureSignMark } from "@/components/crypto-art/securesign-mark";
import { ControlsBar } from "@/components/layout/controls-bar";
import { Button } from "@/components/ui/button";
import { SurfaceCard } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { APPLE_EASE, EXIT_FAST, INSTANT_TRANSITION, useMotionAllowed } from "@/lib/motion/presets";

export default function LoginPage() {
  const router = useRouter();
  const { setAuthenticatedUser, t, locale, pushToast } = useApp();
  const motionAllowed = useMotionAllowed();
  const isEn = locale === "en";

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
      pushToast({
        tone: "success",
        title: isEn ? "Signed in" : "Berhasil masuk",
        description: payload.user.full_name,
      });
      router.push("/dashboard");
    } catch (err) {
      setError(err instanceof ApiRequestError ? err.message : t.auth.loginFailed);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="relative flex min-h-screen flex-col overflow-hidden text-[var(--text-primary)]">
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 flex items-center justify-center overflow-hidden"
      >
        <div
          className="absolute h-[380px] w-[540px] rounded-full opacity-20 blur-3xl"
          style={{
            background:
              "radial-gradient(circle at 38% 44%, rgba(61, 93, 255, 0.52), rgba(80, 219, 236, 0.2) 52%, rgba(215, 74, 199, 0.12) 74%, transparent 88%)",
          }}
        />
        <EllipticCurveArt className="relative w-[min(1000px,95vw)] text-[var(--text-primary)] opacity-75" />
      </div>

      <header className="liquid-glass-functional sticky top-0 z-20 border-b">
        <div className="mx-auto flex h-14 max-w-5xl items-center justify-between gap-3 px-4 sm:px-6">
          <Link href="/" className="flex items-center gap-2.5">
            <SecureSignMark className="h-8 w-8" />
            <span className="text-sm font-semibold tracking-[-0.02em]">SecureSign</span>
          </Link>
          <ControlsBar compact layoutPrefix="login" />
        </div>
      </header>

      <main className="relative z-10 mx-auto flex w-full max-w-md flex-1 flex-col justify-center px-4 py-10 sm:px-6">
        <motion.div
          initial={motionAllowed ? { opacity: 0, y: 10 } : false}
          animate={{ opacity: 1, y: 0 }}
          transition={motionAllowed ? { duration: 0.26, ease: APPLE_EASE } : INSTANT_TRANSITION}
        >
          <SurfaceCard elevated specular className="p-6 sm:p-8">
            <div className="space-y-1.5 border-b border-[var(--border-subtle)] pb-5">
              <h1 className="text-2xl font-semibold tracking-[-0.025em] text-[var(--text-primary)]">
                {isEn ? "Sign in to SecureSign" : "Masuk ke SecureSign"}
              </h1>
              <p className="text-sm text-[var(--text-secondary)]">
                {isEn
                  ? "Access your registered public keys, signature records, and audit history."
                  : "Akses direktori public key, catatan tanda tangan, dan riwayat verifikasi Anda."}
              </p>
            </div>

            <form onSubmit={handleSubmit} className="mt-6 space-y-4">
              <AnimatePresence>
                {error && (
                  <motion.div
                    key="login-error"
                    role="alert"
                    initial={motionAllowed ? { opacity: 0, y: -4 } : false}
                    animate={{ opacity: 1, y: 0 }}
                    exit={motionAllowed ? { opacity: 0, y: -4 } : undefined}
                    transition={motionAllowed ? EXIT_FAST : INSTANT_TRANSITION}
                    className="rounded-[10px] border border-[var(--status-invalid-border)] bg-[var(--status-invalid-bg)] px-3.5 py-2.5 text-xs font-medium text-[var(--status-invalid)]"
                  >
                    {error}
                  </motion.div>
                )}
              </AnimatePresence>

              <Input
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

              <Input
                id="login-password"
                name="password"
                type={showPassword ? "text" : "password"}
                label={t.auth.password}
                placeholder={t.auth.passwordPlaceholder}
                autoComplete="current-password"
                enterKeyHint="done"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                rightSlot={
                  <button
                    type="button"
                    onClick={() => setShowPassword((prev) => !prev)}
                    aria-label={showPassword ? t.auth.hidePassword : t.auth.showPassword}
                    className="flex h-9 w-9 items-center justify-center rounded-[8px] text-[var(--text-muted)] transition-colors hover:text-[var(--text-primary)] cursor-pointer"
                  >
                    {showPassword ? (
                      <EyeOff className="h-4 w-4" aria-hidden="true" />
                    ) : (
                      <Eye className="h-4 w-4" aria-hidden="true" />
                    )}
                  </button>
                }
              />

              <Button
                type="submit"
                variant="primary"
                size="lg"
                loading={submitting}
                loadingLabel={isEn ? "Signing in…" : "Memproses…"}
                rightIcon={<ArrowRight className="h-4 w-4" />}
                className="mt-2 w-full"
              >
                {t.common.signIn}
              </Button>
            </form>

            <div className="mt-6 space-y-3 border-t border-[var(--border-subtle)] pt-5 text-xs">
              <div className="flex flex-wrap items-center justify-between gap-2 text-[var(--text-secondary)]">
                <span>
                  {isEn ? "New to SecureSign?" : "Belum punya akun?"}{" "}
                  <Link href="/register" className="font-semibold text-[var(--accent-text)] hover:underline">
                    {t.auth.createAccountLink}
                  </Link>
                </span>
                <Link
                  href="/verification"
                  className="inline-flex items-center gap-1 font-medium text-[var(--status-valid)] hover:underline"
                >
                  <ShieldCheck className="h-3.5 w-3.5" aria-hidden="true" />
                  {t.auth.verifyWithoutLogin}
                </Link>
              </div>
              <p className="flex items-center gap-1.5 text-[var(--text-muted)]">
                <Lock className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                <span>{t.auth.loginSideNote}</span>
              </p>
            </div>
          </SurfaceCard>
        </motion.div>
      </main>
    </div>
  );
}
