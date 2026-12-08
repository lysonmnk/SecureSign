import React from "react";

export function PixelShieldMark({ className = "h-8 w-8" }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 16 16"
      fill="none"
      shapeRendering="crispEdges"
      className={className}
      aria-hidden="true"
    >
      {/* Outer pixel shield border */}
      <path
        d="M3 1h10v1h1v6h-1v3h-1v2h-2v1H9v1H7v-1H6v-1H4v-2H3V8H2V2h1V1z"
        fill="#41DDF5"
      />
      {/* Dark navy inner shield */}
      <path
        d="M4 2h8v1h1v5h-1v2h-1v2H9v1H7v-1H5v-2H4V8H3V3h1V2z"
        fill="#0D1424"
      />
      {/* Arcade blue left bevel */}
      <path d="M4 3h4v9H7v-1H5v-2H4V3z" fill="#192D55" />
      {/* Pixel lime checkmark / cryptographic crest */}
      <path d="M5 7h2v2h1V8h1V7h1V6h2v2h-1v1h-1v1H9v1H7v-1H6V9H5V7z" fill="#C8F542" />
      {/* Gold crown glint */}
      <rect x="7" y="2" width="2" height="1" fill="#FFD34F" />
    </svg>
  );
}

export function PixelKeyArt({ className = "h-10 w-10" }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 16 16"
      fill="none"
      shapeRendering="crispEdges"
      className={className}
      aria-hidden="true"
    >
      {/* Key bow */}
      <rect x="2" y="4" width="5" height="6" fill="#FFD34F" />
      <rect x="1" y="5" width="7" height="4" fill="#FFD34F" />
      <rect x="3" y="6" width="3" height="2" fill="#0D1424" />
      {/* Highlight */}
      <rect x="2" y="5" width="1" height="2" fill="#FFF3B8" />
      {/* Shaft */}
      <rect x="7" y="6" width="8" height="2" fill="#FFB547" />
      <rect x="7" y="6" width="8" height="1" fill="#FFD34F" />
      {/* Teeth */}
      <rect x="11" y="8" width="1" height="3" fill="#FFB547" />
      <rect x="13" y="8" width="2" height="2" fill="#FFB547" />
      {/* Cyan crypto spark */}
      <rect x="13" y="3" width="1" height="1" fill="#41DDF5" />
      <rect x="14" y="4" width="1" height="1" fill="#C8F542" />
    </svg>
  );
}

export function PixelDocumentArt({ className = "h-10 w-10" }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 16 16"
      fill="none"
      shapeRendering="crispEdges"
      className={className}
      aria-hidden="true"
    >
      <path d="M3 1h7v1h1v1h1v1h1v11H3V1z" fill="#41DDF5" />
      <path d="M4 2h5v3h3v9H4V2z" fill="#121C30" />
      <path d="M9 2h1v1h1v1H9V2z" fill="#258BFF" />
      <rect x="5" y="6" width="5" height="1" fill="#A9B6CC" />
      <rect x="5" y="8" width="6" height="1" fill="#71809C" />
      <rect x="5" y="10" width="4" height="1" fill="#71809C" />
      {/* Pixel seal */}
      <rect x="9" y="10" width="2" height="2" fill="#C8F542" />
    </svg>
  );
}

/**
 * Original deterministic pixel-art cryptographic avatar crest derived from a public key fingerprint.
 * Used on Key Vault character-selection cards (inspired by Ref C without any copyrighted character art).
 */
export function PixelAvatarCrest({
  fingerprint,
  status = "ACTIVE",
  className = "h-16 w-16",
}: {
  fingerprint: string;
  status?: "ACTIVE" | "REVOKED";
  className?: string;
}) {
  const palette =
    status === "REVOKED"
      ? ["#FF7373", "#FF5968", "#7A2934", "#FFD34F"]
      : ["#41DDF5", "#258BFF", "#9865F7", "#C8F542", "#FFD34F", "#FF65AB"];

  const seed = (fingerprint || "0123456789abcdef").toLowerCase();
  const primary = palette[parseInt(seed.slice(0, 2), 16) % palette.length] || "#41DDF5";
  const secondary = palette[parseInt(seed.slice(2, 4), 16) % palette.length] || "#FFD34F";

  const cells: Array<{ x: number; y: number; fill: string }> = [];
  for (let row = 0; row < 5; row++) {
    for (let col = 0; col < 3; col++) {
      const idx = (row * 3 + col) % seed.length;
      const nibble = parseInt(seed[idx] || "0", 16);
      if (nibble % 2 === 1) {
        const fill = nibble > 9 ? secondary : primary;
        cells.push({ x: 3 + col * 2, y: 3 + row * 2, fill });
        if (col < 2) {
          cells.push({ x: 3 + (4 - col) * 2, y: 3 + row * 2, fill });
        }
      }
    }
  }

  return (
    <svg
      viewBox="0 0 16 16"
      fill="none"
      shapeRendering="crispEdges"
      className={className}
      aria-hidden="true"
    >
      <rect x="1" y="1" width="14" height="14" fill="#0D1424" />
      <rect x="1" y="1" width="14" height="1" fill={primary} opacity="0.7" />
      <rect x="1" y="14" width="14" height="1" fill={primary} opacity="0.7" />
      <rect x="1" y="1" width="1" height="14" fill={primary} opacity="0.7" />
      <rect x="14" y="1" width="1" height="14" fill={primary} opacity="0.7" />
      {cells.map((c, i) => (
        <rect key={i} x={c.x} y={c.y} width="2" height="2" fill={c.fill} />
      ))}
    </svg>
  );
}
