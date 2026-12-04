/* Shared look for link-preview images (rendered by next/og, so plain inline styles only). */
export const OG_SIZE = { width: 1200, height: 630 };
const C = { bg: "#FBF7F0", ink: "#16142B", muted: "#55526A", accent: "#4B3AE8", no: "#C9700C", noInk: "#8A4A0B", line: "#E6DFD3", surface: "#FFFFFF" };

function Mark({ size = 56 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 32 32">
      <circle cx="16" cy="16" r="11" fill={C.surface} stroke={C.ink} strokeWidth="2" />
      <circle cx="16" cy="16" r="4" fill={C.ink} />
      <circle cx="4" cy="16" r="3.4" fill={C.accent} stroke={C.bg} strokeWidth="1.5" />
      <rect x="24.6" y="12.6" width="6.8" height="6.8" rx="1.8" fill={C.no} stroke={C.bg} strokeWidth="1.5" />
    </svg>
  );
}

export function OgCard({ eyebrow, title, yes, no, footer }: { eyebrow: string; title: string; yes?: number; no?: number; footer: string }) {
  const total = (yes ?? 0) + (no ?? 0);
  const yp = total ? Math.round(((yes ?? 0) / total) * 100) : 50;
  const size = title.length > 90 ? 50 : title.length > 60 ? 60 : 72;
  return (
    <div style={{ width: "100%", height: "100%", display: "flex", flexDirection: "column", justifyContent: "space-between", background: C.bg, padding: "64px 72px", color: C.ink, fontFamily: "Geist" }}>
      <div style={{ display: "flex", alignItems: "center", gap: 16 }}>
        <Mark />
        <div style={{ display: "flex", fontSize: 40, fontWeight: 700, letterSpacing: -1.5 }}>
          fair<span style={{ color: C.accent }}>table</span>
        </div>
        <div style={{ display: "flex", marginLeft: "auto", fontSize: 24, color: C.muted, border: `2px solid ${C.line}`, borderRadius: 999, padding: "8px 20px", background: C.surface }}>{eyebrow}</div>
      </div>
      <div style={{ display: "flex", fontSize: size, fontWeight: 700, lineHeight: 1.05, letterSpacing: -2, maxWidth: 1050 }}>{title}</div>
      <div style={{ display: "flex", flexDirection: "column", gap: 18 }}>
        {total > 0 ? (
          <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
            <div style={{ display: "flex", justifyContent: "space-between", fontSize: 30, fontWeight: 700 }}>
              <span style={{ color: C.accent }}>Yes {yp}%</span>
              <span style={{ color: C.noInk }}>No {100 - yp}%</span>
            </div>
            <div style={{ display: "flex", height: 22, borderRadius: 999, overflow: "hidden", background: C.line }}>
              <div style={{ width: `${yp}%`, background: C.accent }} />
              <div style={{ width: `${100 - yp}%`, background: C.no }} />
            </div>
          </div>
        ) : null}
        <div style={{ display: "flex", fontSize: 26, color: C.muted }}>{footer}</div>
      </div>
    </div>
  );
}
