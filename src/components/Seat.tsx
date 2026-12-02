/** A seat at the table: a small hand-stamped glyph derived from the wallet address. */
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

export function Seat({
  address,
  side,
  size = 34,
  title,
}: {
  address: string;
  side: "yes" | "no";
  size?: number;
  title?: string;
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
  const ink = side === "yes" ? "var(--accent)" : "var(--bone)";
  const rot = (b[10] % 4) * 90;
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 40 40"
      role="img"
      aria-label={title ?? `${side === "yes" ? "Yes" : "No"} seat`}
      className="shrink-0 drop-shadow-[0_2px_6px_rgba(0,0,0,0.6)]"
    >
      <circle cx="20" cy="20" r="19" fill="#1b1815" stroke={ink} strokeWidth="1.6" />
      <g transform={`rotate(${rot} 20 20) translate(11.5 11.5)`}>
        {cells.map((c, i) => (
          <rect key={i} x={c.x * 4.25} y={c.y * 4.25} width="3.6" height="3.6" rx="1" fill={ink} opacity={0.92} />
        ))}
      </g>
    </svg>
  );
}
