# SecureSign — Apple HIG Pro × Vibrant Aurora × Digital Credential Pass

## Philosophy
- **Spatial Precision (2-Layer Apple Liquid Glass):** Strictly separates **Content Layer** (100% solid high-contrast surfaces with 1px optical specular top rim for documents, keys, hashes, tables, and forms) from **Functional & Floating Layer** (Regular Liquid Glass `blur(24px) saturate(150%)` for collapsible macOS sidebar, top command bar, dialogs, and toasts, with full `prefers-reduced-transparency` and `prefers-contrast` fallbacks).
- **Vibrant Aurora Liquid Identity:** Six dark-core multi-radial CSS Aurora gradients inspired by Apple Intelligence / macOS Pro optical refraction — applied selectively to `<AuroraSquircle />` module badges, `<SecureSignMark />`, Apple Wallet–style Digital Credential Passes, `<VerificationSeal />`, and subtle static auth/entry halos. Zero neon/RGB clutter, zero mascots, zero voxel/arcade assets.
- **Cryptographic Craft:** Authentic visual artifacts derived from the underlying Web Crypto operations: P-256 elliptic curve hairline art, deterministic RFC 7638 `FingerprintGlyph`, chronograph `<VerificationSeal />`, grouped 8-char SHA-256 `HashBlocks`, and restrained syntax-tinted `<JwkSyntaxView />`.

## Centralized Color Tokens (`frontend/src/app/globals.css`)
- **Dark Mode (Deep Graphite / Near-Black Foundation — WCAG AA Verified):**
  - Canvas `#090B10` · Secondary `#0D1119` · Surface `#141923` · Elevated `#1B2230` · Subtle `#202939` · Recessed `#0B0F17`
  - Text Primary `#F5F7FC` · Secondary `#A4B1C6` · Muted `#8494AD`
  - Primary Action Button `#3D5DFF` (`#FFFFFF` text) · Accent Link `#69A9FF` · Focus Ring `#69D8FF`
  - Status: Valid `#42F49B` · Invalid/Revoked `#FF6E5C` · Indeterminate `#FBBF24` · Destructive Fill `#DC2626` (`#FFFFFF` text)
  - JWK Syntax on `#0B0F17`: Key `#69D8FF` · String `#42F49B` · Braces `#8494AD`
- **Light Mode (macOS Cool Platinum / Frosted Alabaster — WCAG AA Verified):**
  - Canvas `#F3F5F9` · Secondary `#EBEEF5` · Surface `#FFFFFF` · Elevated `#F8FAFC` · Recessed `#EEF1F6`
  - Text Primary `#0F172A` · Secondary `#334155` · Muted `#526075`
  - Primary Action Button `#0066CC` (`#FFFFFF` text) · Accent Link `#0066CC`
  - Status: Valid `#047857` · Invalid/Revoked `#BE123C` · Indeterminate `#B45309` · Destructive Fill `#C81E3A` (`#FFFFFF` text)
- **6 Dark-Core Aurora Liquid Gradient Tokens (Pure CSS Multi-Radial, 0 Extra Libraries):**
  1. `--aurora-electric-blue`: Product Entry `/`, Signing Studio, Active Nav, Seal *Verifying*, `<SecureSignMark />`
  2. `--aurora-emerald-pulse`: Verification Seal `VALID`, Signed Integrity Ribbon, Active Credential accent
  3. `--aurora-solar-ember`: Verification Seal `INVALID`, Revoked Credential accent, Revoke confirmation icon, Settings module squircle
  4. `--aurora-magenta-aura`: Crypto Inspector module, Public Key `Q(x, y)` identity accent
  5. `--aurora-liquid-spectrum`: Activity History module, subtle static entry/auth optical halo
  6. `--aurora-electric-lime`: Key Vault module squircle & rare high-priority emphasis (never used as body text)

## Key Signature Components
- `<AuroraSquircle />` (`src/components/crypto-art/aurora-squircle.tsx`): 5-layer optical rounded-square icon (`rounded-[12px]`, dark base → multi-radial aurora → top specular highlight → subtle inner shadow → 1px rim border).
- **Digital Credential Pass** (`src/app/(dashboard)/keys/page.tsx` + `.pass-divider`): Apple Wallet–inspired key pass with 3px Aurora top trim, `<AuroraSquircle />` emblem, semicircular notch & dashed hairline `.pass-divider`, solid recessed `HashBlocks` fingerprint + `FingerprintGlyph`, progressive disclosure `<JwkSyntaxView />`, and Solar Ember Revoke confirmation dialog.
- `<VerificationSeal />` (`src/components/motion/verification-seal.tsx`): Morphs smoothly between Electric Blue (`verifying`), Emerald Pulse (`VALID`), Solar Ember (`INVALID`), and Amber (`INDETERMINATE`) strictly after actual Web Crypto API verification completes.

## Typography
- Native Apple HIG system font stack (deterministic offline cold builds; renders SF Pro on Apple platforms and Segoe UI / Cascadia Mono on Windows):
  - **UI & Body:** `-apple-system, BlinkMacSystemFont, "SF Pro Text", "Segoe UI", system-ui, sans-serif`
  - **Cryptographic Values & Tabular Data:** `ui-monospace, "SF Mono", "Cascadia Mono", Menlo, Consolas, monospace` (`tabular-nums`)
- Minimum text floor: `12px` (`0.75rem`).

## Motion & Interaction (`motion/react`)
- 6 purposeful techniques governed by `src/lib/motion/presets.ts` and `useMotionAllowed()`:
  1. **Shared Element (`layoutId`):** Sidebar active pill & all `SegmentedControl` thumbs.
  2. **Morph:** `VerificationSeal` (Aurora optical core morph), `CopyButton`, `MorphActionButton`, `VaultTrustPill`, JWK disclosure.
  3. **Stagger:** Tight 38ms stagger (capped at 8 items) on KPI cards, Inspector blocks, and initial lists.
  4. **Layout Animation:** Collapsible macOS sidebar (`248px <-> 72px`), live-filtered lists, document dropzone-to-preview reflow, Digital Credential Pass JWK expansion (no gradient stretching).
  5. **Rolling Numbers:** `tabular-nums` spring counter for dashboard KPIs, vault counts, filter totals, and file sizes (never hex hashes).
  6. **Exit Animation (`AnimatePresence`):** Modals, mobile drawer, toasts, cleared files, and revoked sessions.
- Zero continuous large blur animation and zero infinite gradient rotation.

## Accessibility Floor
- Global `:focus-visible` ring (`2px solid var(--accent-ring)`, `outline-offset: 2px`).
- Mobile touch targets `>= 44x44 px`.
- Full support for `prefers-color-scheme`, `prefers-reduced-motion`, `prefers-reduced-transparency`, and `prefers-contrast: more`.
- Bilingual `ID / EN` dictionaries in `src/i18n/dictionaries/{id,en}.ts`.
