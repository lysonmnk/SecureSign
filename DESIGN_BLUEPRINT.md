# SecureSign — Master Design Blueprint (v2 · Apple HIG Pro)
**Apple HIG × Spatial Depth × 6-Technique Purposeful Motion × Client-Side Cybersecurity Craft**

> Disusun menggunakan **`apple-design`** (Design Improvement Mode & WCAG `contrast.mjs`), **`apple-hig`** (`sidebars.md`, `materials.md`, `motion.md`, `accessibility.md`, `typography.md`), **`impeccable`** (disiplin *Persuade* vs *Operate*), dan **`ponytail`** (nol kode mati & nol dependency bloat).

---

## 1. Tesis Desain & Identitas Visual
- **Inti Produk:** SecureSign adalah platform tanda tangan digital dan verifikasi keaslian dokumen berbasis **Web Crypto API (SHA-256 + ECDSA P-256 + AES-256-GCM + PBKDF2)** di mana *private key* dan dokumen asli **tidak pernah keluar dari browser**.
- **Arah Visual:** **Precision Cryptographic Studio ala macOS Sequoia / iOS 26 Pro** — dalam, tenang, berpresisi tinggi, dan berwibawa. **0% maskot, 0% voxel, 0% audio arcade, 0% hero promosi generik.**
- **Dua Signature Element Khas SecureSign** (yang membuat produk ini tak mungkin tertukar dengan template SaaS biasa):
  1. **Cryptographic Verification Seal (`/verification`):** Segel vektor geometris presisi (cincin konsentris dengan *hash tick marks* + status `VALID` / `INVALID` / `INDETERMINATE`) yang melakukan **Morph** halus *hanya setelah* Web Crypto API mengembalikan hasil verifikasi aktual.
  2. **Local-Only Cryptographic Trust Pill (Top Command Bar):** Pill status kompak yang memperlihatkan engine lokal Web Crypto aktif + counter kunci di RAM vault secara live dengan **Rolling Number** & **Morph** status.

---

## 2. Arsitektur 2-Layer Apple Liquid Glass & Spatial Depth
Mengikuti `materials.md › Liquid Glass` (*"Don't use Liquid Glass in the content layer"*) dan `sidebars.md › Best practices`:

```mermaid
flowchart TB
  subgraph L3["Layer 3 — Floating Interaction Layer (Elevated Liquid Glass)"]
    M["Confirmation Modals · Revoke/Sign Dialogs · Popovers · Toast Stack"]
  end
  subgraph L2["Layer 2 — Functional Navigation Layer (Regular Liquid Glass)"]
    S["Collapsible macOS Sidebar (248px <-> 72px) · Top Command Bar (56px) · Mobile Sheet"]
  end
  subgraph L1["Layer 1 — Content Layer (Solid / High-Opacity — NO Clear Glass)"]
    C["Command Center · Key Vault · Signing Studio 2-Pane · Verification · Inspector · History · Settings"]
  end
  subgraph L0["Layer 0 — Spatial Canvas (Static Ambient Depth)"]
    B["Deep Graphite (#0A0D14) / Cool Platinum (#F3F5F9) + Subtle Static Radial Light"]
  end
  L3 --> L2 --> L1 --> L0
```

| Layer | Material | Spesifikasi CSS *(Skill suggestion)* | Fallback Aksesibilitas Wajib |
| :--- | :--- | :--- | :--- |
| **Layer 0: Canvas** | Solid + radial light statis tipis (`4–7%`) | Tidak ada animasi latar; scroll mulus 60fps | Statis penuh |
| **Layer 1: Content** | Solid surface + hairline `1px` border | Dark `#121722` / Light `#FFFFFF` (elevated `#182030` / `#F8FAFC`) | `prefers-contrast: more` menaikkan opacity border ke `28–35%` |
| **Layer 2: Functional** | Regular Liquid Glass | `rgba(18,23,34,0.78)` dark / `rgba(255,255,255,0.78)` light + `backdrop-filter: blur(24px) saturate(150%)` + `1px` top specular hairline | `prefers-reduced-transparency: reduce` → solid `98%` tanpa blur |
| **Layer 3: Floating** | Elevated Liquid Glass | `84%` fill + `blur(28px)` + ambient shadow lembut + `<dialog>` native `overscroll-behavior: contain` | `prefers-reduced-transparency: reduce` → solid `100%` |

---

## 3. Token Warna Dual-Theme (Terverifikasi `contrast.mjs` ≥ 4.83:1)
Default awal otomatis mengikuti `prefers-color-scheme` sistem (`dark-mode.md › Best practices`), dengan pilihan manual **System / Light / Dark** tetap tersedia di Settings & Top Bar.

### A. Dark Mode — Deep Graphite / Midnight Slate
| Peran Token | Nilai | Pasangan Uji | Rasio WCAG (`Computed`) |
| :--- | :--- | :--- | :--- |
| `--bg-canvas` | `#0A0D14` | Primary `#F5F7FB` / `#0A0D14` | **18.12:1** ✅ |
| `--bg-surface` | `#121722` | Primary `#F5F7FB` / `#121722` | **16.72:1** ✅ |
| `--bg-elevated` | `#182030` | Secondary `#A4B1C6` / `#121722` | **8.27:1** ✅ |
| `--text-muted` | `#8494AD` | Muted `#8494AD` / `#121722` | **5.82:1** ✅ |
| `--accent-fill` (Primary Btn) | `#2563EB` | White `#FFFFFF` / `#2563EB` | **5.17:1** ✅ |
| `--accent-text` (Link/Icon) | `#60A5FA` | Link `#60A5FA` / `#121722` | **7.05:1** ✅ |
| `--status-valid` | `#34D399` | Text `#34D399` / `#121722` | **9.33:1** ✅ |
| `--status-invalid` | `#FB7185` | Text `#FB7185` / `#121722` | **6.66:1** ✅ |
| `--status-indeterminate` | `#FBBF24` | Text `#FBBF24` / `#121722` | **10.74:1** ✅ |
| `--destructive-fill` | `#DC2626` | White `#FFFFFF` / `#DC2626` | **4.83:1** ✅ |

### B. Light Mode — macOS Cool Platinum / Frosted Alabaster
| Peran Token | Nilai | Pasangan Uji | Rasio WCAG (`Computed`) |
| :--- | :--- | :--- | :--- |
| `--bg-canvas` | `#F3F5F9` | Primary `#0F172A` / `#F3F5F9` | **16.36:1** ✅ |
| `--bg-surface` | `#FFFFFF` | Primary `#0F172A` / `#FFFFFF` | **17.85:1** ✅ |
| `--text-secondary` | `#334155` | Secondary `#334155` / `#FFFFFF` | **10.35:1** ✅ |
| `--text-muted` | `#526075` | Muted `#526075` / `#FFFFFF` | **6.39:1** ✅ |
| `--accent-fill` (Primary Btn) | `#0066CC` | White `#FFFFFF` / `#0066CC` | **5.57:1** ✅ |
| `--accent-text` (Link/Icon) | `#0066CC` | Link `#0066CC` / `#FFFFFF` | **5.57:1** ✅ |
| `--status-valid` | `#047857` | Text `#047857` / `#FFFFFF` | **5.48:1** ✅ |
| `--status-invalid` | `#BE123C` | Text `#BE123C` / `#FFFFFF` | **6.29:1** ✅ |
| `--status-indeterminate` | `#B45309` | Text `#B45309` / `#FFFFFF` | **5.02:1** ✅ |
| `--destructive-fill` | `#C81E3A` | White `#FFFFFF` / `#C81E3A` | **5.67:1** ✅ |

---

## 4. Tipografi, Spacing, Radius & Lantai Aksesibilitas
- **Hanya 2 Font Resmi via `next/font/google` di `src/app/layout.tsx`:**
  1. **`Inter`** (`400, 500, 600, 700`, `--font-sans`, fallback `-apple-system, BlinkMacSystemFont, "SF Pro Text", sans-serif`) — seluruh UI, heading, body.
  2. **`JetBrains Mono`** (`400, 500, 600`, `--font-mono`) — khusus SHA-256, `r`/`s`, JWK `x`/`y`, RFC 7638 fingerprint, timestamp, dan angka metrik (`font-variant-numeric: tabular-nums`).
- **Skala Tipografi *(mengacu `tokens.md`)*:**
  - Page Title: `28px` (`1.75rem`, Semibold, tracking `-0.025em`, leading `1.2`)
  - Section Title: `18px–20px` (`1.125rem–1.25rem`, Semibold, tracking `-0.015em`)
  - Card Title: `15px–16px` (`0.9375rem–1rem`, Semibold)
  - Body: `14px–15px` (`0.875rem–0.9375rem`, Regular, leading `1.55`)
  - Metadata / Badge Floor: **`12px` (`0.75rem`) minimum** — 0 teks `8px–10px`.
- **Radius Konsentris:** Shell/Modal `20px` · Card `14px` · Button/Input `10px` · Pill/Segmented thumb `8px–9999px`.
- **Wajib Aksesibilitas:**
  - Global focus ring: `:focus-visible { outline: 2px solid var(--accent-ring); outline-offset: 2px; }` (`accessibility.md › Speech`).
  - Mobile hit target: minimal `44 × 44 px` (`buttons.md › Best practices`).
  - Maksimal **1–2 prominent button per view** (`buttons.md › Style`).

---

## 5. Sistem Interaksi & Motion Lengkap (Memaksimalkan 6 Teknik)
Seluruh 6 teknik dibangun menggunakan **`motion` (`motion/react` v15)** yang sudah terpasang di `package.json` lewat satu modul terpusat `src/lib/motion/presets.ts` + komponen primitif reusable (`SegmentedControl`, `RollingNumber`, `MorphActionButton`, `VerificationSeal`, `MotionModal`).

### A. Motion Tokens & Kurva Apple
| Preset | Konfigurasi | Dipakai Untuk |
| :--- | :--- | :--- |
| `APPLE_EASE` | `[0.32, 0.72, 0, 1]` | Sidebar collapse, panel reveal, drawer, layout reflow |
| `SPRING_SNAPPY` | `{ type: "spring", stiffness: 460, damping: 36, mass: 0.75 }` | Shared Element (`layoutId`) active pills & segmented controls |
| `SPRING_MORPH` | `{ type: "spring", stiffness: 360, damping: 30, mass: 0.85 }` | Verification Seal morph, button state morph, vault pill morph |
| `EXIT_FAST` | `{ duration: 0.16, ease: [0.4, 0, 1, 1] }` | Modal exit, toast exit, cleared file / deleted row exit |
| `STAGGER_TIGHT` | `staggerChildren: 0.038` (cap max 8 item) | KPI cards, Crypto Inspector blocks, baris awal list |

### B. Peta Penempatan Maksimal 6 Teknik Interaksi di Seluruh Halaman

| Teknik | Komponen Reusable | Penempatan Konkret di SecureSign | Aturan Presisi & Aksesibilitas |
| :--- | :--- | :--- | :--- |
| **1. Shared Element (`layoutId`)** | `<SegmentedControl />`, `<SidebarNav />` | 1. **Sidebar Active Pill** (`sidebar-active-pill`) bergeser halus antar menu.<br>2. **Language Switcher `ID \| EN`** (`locale-thumb`) di Top Bar & Settings.<br>3. **Theme Switcher `System \| Light \| Dark`** (`theme-thumb`) di Settings.<br>4. **Filter `/keys`** (`All \| Active \| Revoked`) & **Tab Kunci `/keys`** (`Local Vault \| Public Directory`).<br>5. **Tab Sumber Kunci `/verification`** (`Directory \| Paste JWK`).<br>6. **Toggle Format `/inspector`** (`Hex \| Base64`) & **Filter `/history`** (`All \| Signed \| Verified \| Failed \| Keys`). | Menggunakan `SPRING_SNAPPY`; setiap grup memiliki `layoutId` unik agar tidak melompat lintas grup; dapat dibatalkan kapan saja (*interruptible*). |
| **2. Morph** | `<VerificationSeal />`, `<MorphActionButton />`, `<CopyButton />`, `<VaultTrustPill />` | 1. **Cryptographic Verification Seal (`/verification`):** Idle neutral ring → Verifying progress ring → Morph presisi ke segel `VALID` / `INVALID` / `INDETERMINATE` **hanya setelah Web Crypto API selesai**.<br>2. **Tombol Sign (`/signing`):** Morph mulus *Sign Locally → Hashing SHA-256 → Signing ECDSA → Signed* dengan width & ikon teranimasi di tempat.<br>3. **Tombol Copy (di `/keys`, `/signing`, `/verification`, `/inspector`):** Ikon `Copy` morph halus ke `Check` + label *"Copied"* lalu kembali (`180ms`).<br>4. **Vault Trust Pill (Top Bar):** Morph halus saat kunci masuk/keluar RAM vault (`0 Keys → 1 Key in RAM`). | Transisi terjadi *in-place* (tanpa pindah posisi) sesuai `motion.md › Providing feedback`. Tidak ada animasi sukses sebelum operasi kriptografi nyata selesai. |
| **3. Stagger** | `<StaggerGroup />`, `<StaggerItem />` | 1. **4 KPI Cards `/dashboard`** (`38ms` per kartu, total `< 160ms`).<br>2. **4 Blok Kriptografi `/inspector`** (SHA-256 → `r`/`s` → Public Key `x,y` → RFC 7638 Fingerprint) saat signature baru dimuat.<br>3. **Daftar Kartu/Baris Awal di `/keys` & `/history`** (dibatasi maksimal 8 item pertama; item ke-9+ muncul instan tanpa delay).<br>4. **Kartu Ringkasan Modul di `/modules`** (6 modul arsitektur). | Hanya dijalankan saat mount / data batch baru masuk (bukan tiap re-render), durasi total selalu `< 240ms`, offset vertikal mikro (`y: 8px → 0`). |
| **4. Layout Animation (`layout`)** | `layout="position"` & `layout` | 1. **Collapsible macOS Sidebar (`248px ↔ 72px`)** & main workspace reflow.<br>2. **Filter & Live Search di `/keys` & `/history`:** baris tersisa merapat halus (`layout="position"`).<br>3. **Signing Studio (`/signing`):** Dropzone berubah mulus ke panel Document Preview + metadata saat file dipilih.<br>4. **Progressive Disclosure / Accordion:** buka/tutup detail raw JWK di `/keys` & `/inspector`, serta munculnya **inline validation error** di semua form (`/login`, `/register`, `/signing`, `/settings`). | Gunakan `layout="position"` pada wrapper teks agar teks tidak pernah melar/distorsi; bungkus grup terkait dengan `<LayoutGroup>`. |
| **5. Rolling Numbers** | `<RollingNumber />` (`tabular-nums`) | 1. **4 KPI Command Center (`/dashboard`):** *Active Keys*, *Signed Documents*, *Verifications*, dan *Valid Rate (%)* saat data `fetchDashboardSummary()` masuk/berubah.<br>2. **Counter RAM Vault** di Top Bar (`0 → 1`).<br>3. **Jumlah Item Hasil Filter** di `/keys` & `/history` (mis. `12 Keys` → `4 Active`).<br>4. **Ukuran File Dokumen** (`KB / MB`) di `/signing` & `/verification`. | Wajib `font-variant-numeric: tabular-nums` + durasi `320ms–420ms`. **Dilarang** untuk string hex SHA-256 / fingerprint / `r` / `s` (nilai kriptografi harus langsung tampil eksak). |
| **6. Exit Animation (`AnimatePresence`)** | `<MotionModal />`, `<ToastStack />`, `<AnimatePresence mode="popLayout">` | 1. **Confirmation Modals** (*Revoke Key*, *Remove Key from RAM*, *Revoke Session*): masuk `scale 0.96 → 1` + fade, keluar `scale 1 → 0.96` + fade (`160ms`).<br>2. **Mobile Navigation Drawer (`< 1024px`)** + backdrop blur keluar mulus searah kebalikan masuknya.<br>3. **Toast Notifications & Inline Alert Banners:** slide + fade keluar bersih saat ditutup.<br>4. **Clear Dokumen (`/signing`, `/verification`, `/inspector`) & Revoke Session (`/settings`):** elemen mengecil/memudar sebelum elemen bawah merapat via `mode="popLayout"`. | Arah keluar selalu konsisten dengan arah masuk (`motion.md › Providing feedback`), durasi keluar `150–180ms` agar terasa responsif. |

> **Guardrail Reduced Motion Mutlak (`accessibility.md › Cognitive`):** Hook terpusat `useMotionAllowed()` membaca `useReducedMotion()` **DAN** `reducedMotionOverride` (`data-reduced-motion="true"`). Jika aktif, semua 6 teknik langsung beralih ke durasi `0s` / fade singkat `≤ 100ms` tanpa pergeseran posisi atau skala.

---

## 5B. Creative Direction & Bespoke Cryptographic Aesthetics
> **Prinsip Kreatif (`apple-design › Craft` + `impeccable`):** Menghapus maskot/voxel **bukan** berarti membuat UI abu-abu dingin yang membosankan. Keindahan SecureSign lahir dari **instrumen presisi, optik cahaya hardware Apple Pro, dan geometri asli kriptografi (kurva eliptik P-256, chunk hash SHA-256, dan segel integritas)** — berani & artistik pada *focal moments*, tetap tenang & tajam pada ruang kerja (*Operate*).

### 6 Sentuhan Estetika & Kreatif yang Akan Membuat SecureSign Terasa Luar Biasa

| # | Sentuhan Kreatif & Estetik | Bagian Paling Bagus untuk Dipasang | Detail Eksekusi & Nilai Fungsional |
| :--- | :--- | :--- | :--- |
| **A** | **Optical Specular Rim & Sculpted Depth** *(Cahaya Hardware Apple Pro)* | • Product Entry Portal (`/`)<br>• Collapsible Sidebar & Top Command Bar<br>• Elevated Panels di `/dashboard`, `/signing`, `/verification` | Garis kilau *specular hairline* `1px` di tepi atas kaca (`linear-gradient(90deg, transparent, rgba(255,255,255,0.24), transparent)`), *ambient light pool* lembut yang statis di belakang kartu fokus utama, dan bayangan berlapis halus (*multi-stop soft shadow*) sehingga tiap permukaan terasa seperti kaca & aluminium presisi. |
| **B** | **Elliptic-Curve P-256 Architectural Line Art** *(Seni Vektor Matematika Asli)* | • Latar halus **Product Entry Portal (`/`)**<br>• Bingkai arsitektural di **`/login` & `/register`** | Ilustrasi SVG *ultra-fine hairline* dari kurva eliptik asli (`y² = x³ - 3x + b`) + garis singgung titik `Q` + grid koordinat halus (opacity `10–16%`, statis & bebas distraksi). **100% orisinal**, berakar langsung pada algoritma SecureSign, nol maskot, dan terasa seperti poster pameran desain Apple Pro. |
| **C** | **Chronograph-Grade Verification Seal** *(Signature Hero Moment)* | • Result Stage **`/verification`**<br>• Mini-seal saat sukses menandatangani di **`/signing`** | Segel vektor 3-lapis bergaya instrumen presisi (cincin derajat konsentris + busur progres optik + medali kaca tengah) yang melakukan **Morph** halus dari *Standby* → *Verifying* → *Locked Integrity Seal* (`VALID` emerald / `INVALID` crimson / `INDETERMINATE` amber) hanya setelah hasil aktual Web Crypto API diterima. |
| **D** | **Deterministic Key Fingerprint Glyph** *(Visual Identicon Kriptografi)* | • Setiap kartu kunci di **Key Vault (`/keys`)**<br>• Blok Public Key di **Crypto Inspector (`/inspector`)** | Emblem geometris mungil (`36×36 px`, SVG presisi monokrom/kobalt) yang **dihasilkan secara deterministik dari byte asli RFC 7638 SHA-256 fingerprint kunci tersebut**. Cantik secara estetik **sekaligus fungsional**: pengguna bisa langsung mengenali apakah dua public key identik hanya dalam sekali pandang! |
| **E** | **Tactile Document Stage & Inspector Split** *(Studio Kertas × Optik Digital)* | • **`/signing` (Signing Studio)**<br>• **`/verification` (Document Preview)** | Dokumen yang diunggah diletakkan di atas kanvas *recessed studio tray* dengan elevasi kertas lembut, didampingi panel Inspector kanan bergaya Xcode/Preview macOS. Begitu proses signing selesai, muncul **Signed Integrity Ribbon** bersegel di tepi bawah dokumen — memberi sensasi fisik "dokumen baru saja disegel secara kriptografis". |
| **F** | **Editorial Hash Grouping & Micro-Rhythm** *(Keindahan Tipografi Teknis)* | • Live SHA-256 di **`/signing`**<br>• Perbandingan Expected vs Actual di **`/verification`**<br>• Nilai `r`, `s`, `Q`, Fingerprint di **`/inspector`**<br>• Timeline rail di **`/history`** | Alih-alih menumpuk 64 karakter hex mentah yang melelahkan mata, tampilkan digest dalam **blok optik 8-karakter terstruktur** (`9f86d081 · 884c7d65 · …`) dengan kontras ritmis halus dan highlight otomatis jika ada byte yang tidak cocok saat verifikasi — menjadikan data teknis yang rumit terasa sangat rapi, editorial, dan mudah dipindai. |

### Perintah Kreatif & Estetika Siap Pakai (Creative Directive)
Tambahkan blok perintah ini sebagai standar wajib saat mengeksekusi setiap batch:

> **CREATIVE & AESTHETIC DIRECTIVE (APPLE PRO CRYPTOGRAPHIC CRAFT):**
> 1. Jangan membuat tampilan "minimalis kosong" yang dingin dan generik. Hadirkan **keindahan optik dan presisi instrumen** lewat pencahayaan *specular hairline* 1px, kedalaman 2-layer yang terasa disentuh cahaya, dan komposisi asimetris yang terukur.
> 2. Semua elemen artistik harus **berakar pada kriptografi SecureSign** (kurva eliptik P-256 *hairline*, *Deterministic Key Fingerprint Glyph* dari byte RFC 7638, *Chronograph Verification Seal*, *Grouped 8-char SHA-256 Editorial Typography*, dan *Tactile Document Stage*). Dilarang menambahkan dekorasi acak yang tidak memiliki makna produk.
> 3. **Alokasikan keberanian estetika secara cerdas:**
>    - **Tinggi (Signature Beauty):** `/` Entry Portal, `/verification` Seal Stage, `/signing` Document Studio, dan `/keys` Key Cards (dengan Fingerprint Glyph).
>    - **Tenang & Tajam (High-Focus Craft):** `/inspector`, `/history`, `/settings`, `/login`, `/register` — keindahan hadir lewat proporsi tipografi, *whitespace*, ritme grid, dan mikro-interaksi 6 teknik motion.
> 4. Setiap elemen estetik wajib tunduk pada lantai aksesibilitas: kontras teks ≥ 4.5:1 (`contrast.mjs`), fokus keyboard jelas, dan ramah `prefers-reduced-motion` + `prefers-reduced-transparency`.

---

## 6. Wireframe & Spesifikasi Lengkap Seluruh 11 Route

### 1. `/` — Product Entry Portal (Tanpa Hero Promosi)
- **Mode:** Tenang, eksklusif, langsung fungsional.
- **Isi:** Top bar minimalis (`SecureSign` + `Local Web Crypto` status pill + `ID|EN` + `Theme`). Di tengah: **Elevated Spatial Card** tunggal berisi emblem segel geometris presisi, headline singkat (*"Client-Side Digital Signing & Verification"*), 2 aksi sejajar (**Open Workspace / Sign In** sebagai primary prominent + **Verify Document** sebagai secondary tanpa login), serta 4 baris spesifikasi arsitektur bersih (*Private Key: Browser Only · Hash: SHA-256 Raw Bytes · Signature: ECDSA P-256 · Key Protection: AES-256-GCM*).

### 2. `/login` & `/register` — Authentication
- **Layout:** Centered elevated surface card (`max-w-[440px]`) di atas spatial canvas dengan back link bersih ke `/` dan kontrol `ID|EN` + `Theme`.
- **Interaksi:** Inline validation dengan **Layout Animation** halus di bawah field, toggle show/hide password (`44×44 px` di mobile), tombol submit memakai **Morph** state (*Sign In → Authenticating…*), error banner memakai **Exit Animation**.

### 3. Shell Navigasi `(dashboard)/layout.tsx` (Desktop `lg+` & Mobile `< 1024px`)
```text
DESKTOP / LAPTOP (lg: >= 1024px) — Collapsible macOS Liquid Glass Sidebar
+----------------------+------------------------------------------------------+
| [Shield] SecureSign  | Breadcrumb / Page Title    [1 in RAM] [ID|EN] [Theme]|
| [Collapse <<]        +------------------------------------------------------+
|                      |                                                      |
| WORKSPACE            |  MAIN CONTENT WORKSPACE (Solid Content Layer)        |
| [●] Overview         |  max-w-[1440px], fluid padding, zero horizontal clip |
|     Key Vault        |                                                      |
|     Sign Document    |                                                      |
|     Verify           |                                                      |
|                      |                                                      |
| INSPECTION           |                                                      |
|     Crypto Inspector |                                                      |
|     Activity History |                                                      |
|     Architecture     |                                                      |
|                      |                                                      |
| ACCOUNT              |                                                      |
|     Settings         |                                                      |
+----------------------+------------------------------------------------------+

MOBILE (< 1024px) — Top Liquid Glass Bar (56px) + Slide-Over Navigation Sheet
+------------------------------------+
| [Menu 44px] SecureSign  [ID|EN][☀] |  <-- Functional Glass Bar
+------------------------------------+
| Page Title + Primary Action        |  <-- Single-column stacked cards
| [  Content Cards (100% width)   ]  |      All buttons/inputs min 44px high
+------------------------------------+
```
*(Mengikuti `sidebars.md › macOS`: maksimal 2 level hierarki dengan group label ringkas, tidak ada aksi kritis di pojok bawah sidebar, bisa collapse `248px ↔ 72px` dengan tooltip pada icon rail.)*

### 4. `/dashboard` — Command Center
- **Header:** Judul halaman + 1 tombol prominent (`Sign Document`) + 1 secondary (`Verify Document`). Jika belum login, banner info tenang (bukan alert agresif) dengan tombol Sign In.
- **Row 1 (4 KPI Cards):** *Active Keys*, *Signed Documents*, *Total Verifications*, *Valid Rate %* — **Stagger** saat mount + **Rolling Numbers** (`tabular-nums`).
- **Row 2 (Split 7 : 5):**
  - Kiri: **Recent Activity Feed** (maks. 6 aktivitas terbaru dengan status badge ikon+teks, nama dokumen, timestamp monospace, link ke `/history`).
  - Kanan: **Security Posture & Quick Actions** (status RAM vault lokal, 3 aksi cepat ke `/keys`, `/signing`, `/verification`, dan ringkasan invariant kriptografi).

### 5. `/keys` — Secure Key Vault
- **Header:** Judul + 2 aksi utama (`Generate ECDSA Keypair` prominent + `Import .sskey` secondary).
- **Toolbar:** **Segmented Control (`layoutId`)** untuk switch *Local RAM Vault* vs *Public Key Directory* + filter status (*All / Active / Revoked*) + live search input + **Rolling Number** jumlah kunci tampil.
- **Daftar Kunci:** Kartu bersih ber-**Layout Animation (`layout="position"`)** & **Stagger** awal; menampilkan nama kunci, status badge (`ACTIVE` / `REVOKED`), algoritma `ECDSA P-256`, RFC 7638 fingerprint monospace + **Copy Morph Button**, progressive disclosure detail JWK publik (`layout`), dan aksi kontekstual (*Export `.sskey`*, *Register to Directory*, *Revoke* / *Remove from RAM*).
- **Confirmation Modal (`AnimatePresence`):** Konfirmasi eksplisit sebelum *Revoke Public Key* atau *Remove from RAM*.

### 6. `/signing` — Signing Studio (2-Pane Workspace)
- **Kiri (~58% — Document Canvas):**
  - Dropzone dokumen (`.pdf`, `.docx`, `.png`, `.jpg`, `.txt`). Begitu file dipilih, **Layout Animation** beralih mulus ke **Native Lightweight Document Preview**:
    - `.png` / `.jpg` / `.jpeg` → `<img>` preview bersih dengan aspek rasio terjaga.
    - `.txt` → `<pre>` monospace scrollable dengan batas aman.
    - `.pdf` → native browser `<object>` / `<iframe>` dari `URL.createObjectURL` (dibersihkan pada unmount/clear).
    - `.docx` → kartu metadata dokumen terstruktur (tanpa dependency berat & tanpa tombol zoom palsu!).
  - Footer kanvas: nama file, **Rolling Number** ukuran file, badge `Raw File Bytes (Unmodified)`, tombol Clear (**Exit Animation**).
- **Kanan (~42% — Cryptographic Inspector & Sign Panel):**
  1. Step indicator ringkas 3 tahap (Document → Key & Passphrase → Sign).
  2. Pemilih kunci (RAM vault atau upload `.sskey`) + input passphrase AES-256-GCM (inline validation + toggle eye).
  3. **Live SHA-256 Digest** (computed langsung saat file dipilih) + **Copy Morph Button**.
  4. Tombol **Morph**: *Sign Document Locally* → progres aktual Web Crypto → hasil detached signature (Download `.sig.json` + tombol *Open in Inspector*).

### 7. `/verification` — Verification Experience + Cryptographic Seal
- **Kiri (Verification Inputs):** 3 langkah terstruktur — (1) Upload Dokumen Asli, (2) Upload/Paste Detached Signature `.json`, (3) Sumber Public Key via **Segmented Control (`layoutId`)**: *Public Key Directory* (lookup otomatis by fingerprint) atau *Paste Public JWK*.
- **Kanan (Verification Result Stage):**
  - **Cryptographic Verification Seal (Morph):** Idle → Verifying → Morph ke `VALID` (hijau emerald), `INVALID` (merah crimson), atau `INDETERMINATE` (amber) **hanya setelah Web Crypto API selesai**.
  - Perbandingan berdampingan `Expected SHA-256` vs `Actual SHA-256` (monospace + highlight cocok/tidak cocok), status kunci di directory (`ACTIVE` / `REVOKED` / `UNREGISTERED`), kode penyebab jika gagal, dan tombol *Inspect Signature Details*.

### 8. `/inspector` — Technical Transparency
- **Input Bar:** Dropzone `.sig.json` atau paste JSON + tombol Clear (**Exit Animation**), plus dukungan langsung dari `inspectedSignature` (ketika diklik dari `/signing` atau `/verification`).
- **Format Switcher:** **Segmented Control (`layoutId`)** `Hex | Base64`.
- **4 Blok Teknis (Stagger saat signature dimuat):**
  1. Document Metadata & SHA-256 Digest
  2. ECDSA P-256 Signature (`r` 32B, `s` 32B, IEEE-P1363 64B)
  3. Public Key `Q` (`kty`, `crv`, `x`, `y`)
  4. RFC 7638 Key Fingerprint
  — Setiap nilai punya tombol **Copy Morph** dan progressive disclosure JSON mentah (`layout`).

### 9. `/history` — Activity History & Audit Log
- **Filter Bar:** **Segmented Control (`layoutId`)** (`All | Signed | Verified | Failed | Keys`) + search input + **Rolling Number** total log.
- **Timeline / Table:** Daftar rapi dengan **Layout Animation (`layout="position"`)**, badge status semantik (ikon+teks+warna), metadata dokumen & timestamp monospace, pagination bersih, loading skeleton, dan empty state dengan CTA langsung ke `/signing`.

### 10. `/modules` — Cryptographic Architecture Overview
- Menggantikan panggung Clear Glass & 6 Folder raksasa (`Folder.tsx` 2.249 baris) dengan halaman ringkas **6 Modul Arsitektur SecureSign** dalam grid bersih ber-**Stagger** + badge spesifikasi (`Web Crypto · ECDSA P-256 · SHA-256 · AES-256-GCM`) yang masing-masing mengarah langsung ke halamannya, sehingga route `/modules` tetap bekerja tanpa *broken link*.

### 11. `/settings` — macOS-Style Grouped Settings
- Pengelompokan tenang ala macOS System Settings (`max-w-[820px]`):
  1. **Profile:** Edit nama lengkap + inline feedback (`AnimatePresence`).
  2. **Appearance & Accessibility:** **Segmented Control (`layoutId`)** *System | Light | Dark*, **Segmented Control** *ID | EN*, dan toggle **Reduce Motion** (`data-reduced-motion`). *(Opsi Volume/Sound arcade dihapus total).*
  3. **Active Sessions:** Daftar sesi login dengan badge *Current Session*, tombol **Revoke** + confirmation dialog + **Exit Animation** saat sesi dicabut.

---

## 7. Peta File: Dibangun, Diubah, Dihapus, & Dilindungi

| Kategori | Daftar File |
| :--- | :--- |
| **Dilindungi 100% (Haram Dirusak)** | `backend/**`, `frontend/src/lib/crypto/*`, `frontend/src/lib/api/*`, `frontend/src/types/*`, `infra/docker-compose.yml` |
| **Dibangun Baru / Direfaktor Inti** | `DESIGN.md`, `src/lib/motion/presets.ts`, `src/components/motion/{rolling-number,segmented-control,verification-seal,stagger}.tsx`, `src/components/crypto-art/{elliptic-curve-art,fingerprint-glyph,hash-blocks}.tsx`, `src/components/ui/{button,card,input,dialog,badge,skeleton,empty-state,copy-button}.tsx`, `src/components/layout/{app-shell,sidebar,topbar,controls-bar}.tsx`, `src/app/layout.tsx`, `src/app/globals.css`, `src/components/providers/app-provider.tsx` (hapus sound, pertahankan auth/theme/locale/vault/toasts/reducedMotion), `src/i18n/dictionaries/{id,en}.ts`, seluruh 11 `page.tsx`. |
| **Dihapus Bersih (Zero Dead Code)** | `public/images/{mascots,world,missions,props,cards}/**`, `src/lib/audio/arcade-sound.ts`, `src/components/{CircularCarousel,FlipCard,Folder}.{tsx,css}`, `src/components/art/{pixel-background,pixel-icons,portal-illustration,securesign-block-wordmark}.tsx`, `src/components/mascots/securesign-mascot.tsx`, `src/components/dashboard/{featured-mission-carousel,game-platform-sections,game-stat-card,ruang-modul-flip-card,securesign-module-folder}.tsx`, `src/components/ui/safe-voxel-image.tsx`, `src/components/layout/{arcade-navbar,arcade-sidebar}.tsx` (setelah migrasi penuh ke shell baru & 0 broken imports). |

---

## 8. Pembaruan Nada Copywriting Bilingual (`id.ts` & `en.ts`)
Mengikuti `writing.md › Getting started` (*"Match your tone to the context"*):

| Konteks | Copy Lama (Game/Arcade) | Copy Baru (Apple Pro Cybersecurity) |
| :--- | :--- | :--- |
| Auth CTA | *"Player Access"* / *"Akses Pemain"* | *"Sign In"* / *"Masuk Akun"* |
| Dashboard Feed | *"Umpan Misi"* / *"Mission Feed"* | *"Aktivitas Terbaru"* / *"Recent Activity"* |
| Signing Progress | *"Misi Penandatanganan"* | *"Alur Penandatanganan"* / *"Signing Workflow"* |
| Modules | *"Ruang Modul"* | *"Arsitektur Modul"* / *"Module Directory"* |
| Empty State | *"Belum ada quest..."* | *"Belum ada aktivitas. Mulai dengan menandatangani atau memverifikasi dokumen."* |

---

## 9. Rencana Eksekusi 3 Batch & Gerbang Verifikasi

1. **Batch 1 — Foundation, Motion Primitives & Navigation Shell:**
   - Update `DESIGN.md`, `layout.tsx` (`Inter` + `JetBrains Mono` via `next/font/google` + `prefers-color-scheme`), `globals.css` (tokens Light/Dark, 2-layer glass, `:focus-visible`, `prefers-reduced-transparency`, `prefers-contrast`).
   - Bangun `src/lib/motion/presets.ts` + primitif 6 teknik interaksi (`SegmentedControl`, `RollingNumber`, `VerificationSeal`, `StaggerGroup`, `CopyButton`, `MotionModal`).
   - Bangun UI kit inti + `AppShell` (collapsible macOS sidebar `248px ↔ 72px` + mobile drawer) + bersihkan `AppProvider` dari audio arcade.
   - **Gerbang Verifikasi Batch 1:** `contrast.mjs` (semua token Light & Dark ≥ 4.5:1) + `npm run typecheck`.

2. **Batch 2 — Core Product Pages (6 Route):**
   - Redesign `/`, `/login`, `/register`, `/dashboard`, `/keys`, `/signing` (termasuk native lightweight preview) + perbarui copy `id.ts` & `en.ts`.
   - **Gerbang Verifikasi Batch 2:** `npm run typecheck` + `npm test` (`vitest run` untuk seluruh unit test kriptografi).

3. **Batch 3 — Remaining Pages (5 Route), Full Cleanup & QA:**
   - Redesign `/verification` (dengan Morph **Cryptographic Verification Seal**), `/inspector`, `/history`, `/modules`, `/settings`.
   - Hapus bersih seluruh maskot, gambar voxel, `arcade-sound.ts`, dan komponen game/arcade tak terpakai.
   - **Gerbang Verifikasi Akhir:** `npm run typecheck`, `npm run lint`, `npm test`, `npm run build`, `contrast.mjs`, dan uji tampilan + interaksi responsif (desktop & mobile) di browser live.
