import type { Metadata } from "next";
import { AppProvider } from "@/components/providers/app-provider";
import "./globals.css";

export const metadata: Metadata = {
  title: "SecureSign — Client-Side Digital Document Signing & Verification",
  description:
    "Platform tanda tangan digital dan verifikasi keaslian dokumen berbasis Web Crypto API (SHA-256 & ECDSA P-256).",
};

const themeInitScript = `
(function() {
  try {
    var stored = localStorage.getItem('securesign_theme');
    var pref = stored === 'light' || stored === 'dark' ? stored : 'system';
    var prefersDark = window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches;
    var resolved = pref === 'system' ? (prefersDark ? 'dark' : 'light') : pref;
    document.documentElement.dataset.theme = resolved;
    var meta = document.querySelector('meta[name="color-scheme"]');
    if (meta) meta.setAttribute('content', pref === 'system' ? 'light dark' : pref);
  } catch (e) {
    document.documentElement.dataset.theme = 'dark';
  }
})();
`;

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="id" data-theme="dark" suppressHydrationWarning>
      <head>
        <meta name="color-scheme" content="light dark" />
        <script dangerouslySetInnerHTML={{ __html: themeInitScript }} />
      </head>
      <body className="min-h-screen antialiased selection:bg-[var(--selection-bg)] selection:text-[var(--text-primary)]">
        <AppProvider>{children}</AppProvider>
      </body>
    </html>
  );
}
