import type { Metadata } from "next";
import { AppProvider } from "@/components/providers/app-provider";
import "./globals.css";

export const metadata: Metadata = {
  title: "SecureSign — Pixel Glass Digital Document Signing & Verification",
  description:
    "Platform tanda tangan digital dan verifikasi keaslian dokumen berbasis Web Crypto API (SHA-256 & ECDSA P-256).",
};

const themeInitScript = `
(function() {
  try {
    var stored = localStorage.getItem('securesign_theme');
    var theme = stored === 'light' || stored === 'dark' ? stored : 'light';
    document.documentElement.dataset.theme = theme;
    var meta = document.querySelector('meta[name="color-scheme"]');
    if (meta) meta.setAttribute('content', stored === 'light' || stored === 'dark' ? stored : 'light');
  } catch (e) {
    document.documentElement.dataset.theme = 'light';
  }
})();
`;

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="id"
      data-theme="light"
      suppressHydrationWarning
    >
      <head>
        <meta name="color-scheme" content="light" />
        <script dangerouslySetInnerHTML={{ __html: themeInitScript }} />
      </head>
      <body className="min-h-screen antialiased">
        <AppProvider>{children}</AppProvider>
      </body>
    </html>
  );
}
