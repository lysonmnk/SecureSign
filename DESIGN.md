# SecureSign — Pixel Glass Arcade Universe Design System

## Visual Balance
- 40% Premium Glassmorphism (`backdrop-filter: blur(22px) saturate(145%)`, luminous borders, inner specular highlights, ambient colored shadows)
- 25% Pixel Arcade & retro-tech micro-accents (`Silkscreen` labels, pixel corner ticks, tactile buttons)
- 20% 12 Original 3D Voxel Mascots (`frontend/public/images/mascots/*.webp`) with reactive moods & click-to-help speech bubbles
- 15% Clean dark/light cybersecurity dashboard typography & hierarchy

## Color System
- **Dark Mode (Default):** `#070B18`, `#0C1425`, `#111D31`, `#192941`, cyan `#45DDF5`, blue `#428FFF`, violet `#9C6AFF`, pink `#FF69AA`, lime `#C9F34A`, gold `#FFD15A`, text `#F5F7FF` / `#ABB9CF` / `#71809C`.
- **Light Mode:** `#EDF3FC`, `#E4EDF9`, frosted white glass `rgba(255,255,255,0.82)`, text `#17233C` / `#435470`, border `rgba(55,88,140,0.18)`.
- **Statuses (Icon + Text + Color):** VALID, INVALID, INDETERMINATE, ACTIVE, REVOKED, UNREGISTERED, PROCESSING, SUCCESS.

## Typography
- Headings: `Oxanium`
- Body: `Inter`
- Cryptographic values: `JetBrains Mono`
- Short pixel labels: `Silkscreen`

## Localization
- Centralized dictionaries in `frontend/src/i18n/dictionaries/{id,en}.ts`
- Default: Bahasa Indonesia (`id`), instant switch to English (`en`) via `ID / EN` control without page reload.
