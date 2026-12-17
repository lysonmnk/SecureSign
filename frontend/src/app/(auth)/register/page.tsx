"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { AnimatePresence, motion } from "motion/react";
import { ArrowRight, Eye, EyeOff, Lock } from "lucide-react";
import { registerAccount } from "@/lib/api/auth";
import { ApiRequestError } from "@/lib/api/client";
import { useApp } from "@/components/providers/app-provider";
import { EllipticCurveArt } from "@/components/crypto-art/elliptic-curve-art";
import { SecureSignMark } from "@/components/crypto-art/securesign-mark";
import { ControlsBar } from "@/components/layout/controls-bar";
import { Button } from "@/components/ui/button";
import { SurfaceCard } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { APPLE_EASE, EXIT_FAST, INSTANT_TRANSITION, useMotionAllowed } from "@/lib/motion/presets";

export default function RegisterPage() {
  const router = useRouter();
  const { setAuthenticatedUser, t, locale, pushToast } = useApp();
  const motionAllowed = useMotionAllowed();
  const isEn = locale === "en";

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
      pushToast({
        tone: "success",
        title: isEn ? "Account created" : "Akun berhasil dibuat",
        description: payload.user.full_name,
      });
      router.push("/dashboard");
    } catch (err) {
      setError(err instanceof ApiRequestError ? err.message : t.auth.registerFailed);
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
          <ControlsBar compact layoutPrefix="register" />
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
                {isEn ? "Create account" : "Buat akun baru"}
              </h1>
              <p className="text-sm text-[var(--text-secondary)]">
                {isEn
                  ? "Register to publish public keys and maintain an auditable signing history."
                  : "Daftar untuk mendaftarkan public key dan menyimpan riwayat penandatanganan."}
              </p>
            </div>

            <form onSubmit={handleSubmit} className="mt-6 space-y-4">
              <AnimatePresence>
                {error && (
                  <motion.div
                    key="reg-error"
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

              <Input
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

              <Input
                id="register-password"
                name="new-password"
                type={showPassword ? "text" : "password"}
                label={t.auth.password}
                placeholder={t.auth.newPasswordPlaceholder}
                hint={t.auth.passwordHint}
                autoComplete="new-password"
                enterKeyHint="done"
                minLength={8}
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
                loadingLabel={isEn ? "Creating account…" : "Membuat akun…"}
                rightIcon={<ArrowRight className="h-4 w-4" />}
                className="mt-2 w-full"
              >
                {t.common.register}
              </Button>
            </form>

            <div className="mt-6 space-y-3 border-t border-[var(--border-subtle)] pt-5 text-xs">
              <p className="text-[var(--text-secondary)]">
                {t.auth.alreadyRegistered}{" "}
                <Link href="/login" className="font-semibold text-[var(--accent-text)] hover:underline">
                  {t.auth.signInLink}
                </Link>
              </p>
              <p className="flex items-center gap-1.5 text-[var(--text-muted)]">
                <Lock className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                <span>{t.auth.registerSideNote}</span>
              </p>
            </div>
          </SurfaceCard>
        </motion.div>
      </main>
    </div>
  );
}
