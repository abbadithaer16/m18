import type { DoorStyleId, HandleTypeId, LayoutId, WorktopKind } from "./types";

const stroke = { fill: "none", stroke: "currentColor", strokeWidth: 1.6, strokeLinejoin: "round" as const };

/** Top view of the cabinet runs, matching the 3D (side runs on the left wall). */
export function LayoutIcon({ id }: { id: LayoutId }) {
  return (
    <svg viewBox="0 0 48 40" width="48" height="40" aria-hidden="true">
      <rect x="4" y="4" width="40" height="32" rx="1.5" {...stroke} strokeOpacity={0.25} />
      <rect x="4" y="4" width="40" height="9" fill="currentColor" />
      {id !== "I" && <rect x="4" y="13" width="9" height="23" fill="currentColor" />}
      {id === "U" && <rect x="35" y="13" width="9" height="23" fill="currentColor" />}
    </svg>
  );
}

export function DoorIcon({ id }: { id: DoorStyleId }) {
  return (
    <svg viewBox="0 0 40 48" width="34" height="42" aria-hidden="true">
      <rect x="6" y="3" width="28" height="42" rx="1" {...stroke} />
      {id === "shaker" && <rect x="11.5" y="8.5" width="17" height="31" rx="0.5" {...stroke} />}
      <rect x="28.5" y="10" width="2" height="9" rx="1" fill="currentColor" />
    </svg>
  );
}

export function HandleIcon({ id }: { id: HandleTypeId }) {
  return (
    <svg viewBox="0 0 40 48" width="34" height="42" aria-hidden="true">
      <rect x="6" y={id === "gola" ? 11 : 3} width="28" height={id === "gola" ? 34 : 42} rx="1" {...stroke} />
      {id === "bar" && <rect x="26" y="9" width="3" height="16" rx="1.5" fill="currentColor" />}
      {id === "knob" && <circle cx="27.5" cy="12" r="2.6" fill="currentColor" />}
      {id === "gola" && <path d="M4 4.5h32M8 8h24" {...stroke} />}
    </svg>
  );
}

/** Small drawn swatch for each worktop material (no image files). */
export function WorktopSwatch({ kind, color }: { kind: WorktopKind; color: string }) {
  return (
    <svg viewBox="0 0 64 40" width="64" height="40" aria-hidden="true" className="rounded-sm">
      <rect width="64" height="40" fill={color} />
      {kind === "marble" && (
        <path d="M-2 30 C 12 24, 18 28, 30 18 S 50 8, 66 4 M20 40 C 26 33, 36 32, 40 26" fill="none" stroke="#8d8a86" strokeWidth="0.9" strokeOpacity="0.7" />
      )}
      {kind === "granite" &&
        [6, 14, 22, 31, 39, 47, 55, 10, 27, 44, 59, 18, 36, 51].map((x, i) => (
          <circle key={i} cx={x} cy={(i * 13) % 37 + 2} r={i % 3 === 0 ? 0.9 : 0.6} fill={i % 5 === 0 ? "#d9d9dc" : "#5b5c60"} />
        ))}
      {kind === "concrete" &&
        [8, 19, 33, 46, 57, 26, 51].map((x, i) => (
          <circle key={i} cx={x} cy={(i * 11) % 34 + 4} r="0.9" fill="#6f6d69" fillOpacity="0.7" />
        ))}
      {kind === "wood" && (
        <path d="M0 8 Q 32 5 64 9 M0 17 Q 30 14 64 18 M0 27 Q 34 24 64 28 M0 35 Q 28 33 64 36" fill="none" stroke="#7d5a38" strokeWidth="0.8" strokeOpacity="0.55" />
      )}
    </svg>
  );
}

/** WhatsApp glyph (Simple Icons, CC0). */
export function WhatsAppGlyph({ className = "size-5" }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={className} aria-hidden="true" fill="currentColor">
      <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z" />
    </svg>
  );
}
