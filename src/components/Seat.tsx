/** A seat at the table: a soft token stamped with a pattern drawn from the wallet address. */
function hash(str: string): number[] {
  const out: number[] = [];
  let h = 2166136261;
  for (let i = 0; i < 24; i++) {
    h ^= str.charCodeAt(i % str.length) + i * 31;
    h = Math.imul(h, 16777619) >>> 0;
    out.push(h & 0xff);
  }
  return out;
}

const YES_TINTS = ["#ece9ff", "#e3e0ff", "#f0eeff"];
const NO_TINTS = ["#ffefd9", "#ffe6c4", "#fff3e3"];

export function Seat({
  address,
  side,
  size = 34,
  title,
  muted = false,
  winner = false,
}: {
  address: string;
  side: "yes" | "no";
  size?: number | string;
  title?: string;
  muted?: boolean;
  winner?: boolean;
}) {
  const b = hash(address);
  const cells: { x: number; y: number }[] = [];
  for (let y = 0; y < 4; y++) {
    for (let x = 0; x < 2; x++) {
      if (b[y * 2 + x] % 3 !== 0) {
        cells.push({ x, y });
        cells.push({ x: 3 - x, y });
      }
    }
  }
  const yes = side === "yes";
  const ink = muted ? "var(--void)" : yes ? "var(--accent)" : "var(--no-ink)";
  const tint = muted ? "#eeebe6" : (yes ? YES_TINTS : NO_TINTS)[b[5] % 3];
  const rot = (b[10] % 4) * 90;
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 40 40"
      role={title === "" ? undefined : "img"}
      aria-hidden={title === "" ? true : undefined}
      aria-label={title === "" ? undefined : (title ?? `${yes ? "Yes" : "No"} seat`)}
      className="shrink-0 overflow-visible"
      style={{ filter: "drop-shadow(0 4px 8px rgba(22,20,43,0.14))" }}
    >
      {winner && (yes ? <circle cx="20" cy="20" r="21.5" fill="none" stroke={ink} strokeWidth="1.5" strokeDasharray="2 3" /> : <rect x="-1.5" y="-1.5" width="43" height="43" rx="13" fill="none" stroke={ink} strokeWidth="1.5" strokeDasharray="2 3" />)}
      {yes ? (
        <circle cx="20" cy="20" r="18.5" fill={tint} stroke="#fff" strokeWidth="3" />
      ) : (
        <rect x="1.5" y="1.5" width="37" height="37" rx="11" fill={tint} stroke="#fff" strokeWidth="3" />
      )}
      <g transform={`rotate(${rot} 20 20) translate(11.5 11.5)`}>
        {cells.map((c, i) => (
          <rect key={i} x={c.x * 4.25} y={c.y * 4.25} width="3.6" height="3.6" rx={yes ? 1.8 : 0.8} fill={ink} />
        ))}
      </g>
    </svg>
  );
}
