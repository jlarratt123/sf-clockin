"use client";

function Ring({ label, value, max, color, size, emoji }: { label: string; value: number; max: number; color: string; size: number; emoji: string }) {
  const sw = 6;
  const r = (size - sw) / 2;
  const c = 2 * Math.PI * r;
  const off = c * (1 - Math.min(value / max, 1));

  return (
    <div className="flex flex-col items-center gap-2">
      <div className="relative" style={{ width: size, height: size }}>
        <svg width={size} height={size} className="-rotate-90">
          <circle cx={size/2} cy={size/2} r={r} fill="none" stroke="#f0f0f2" strokeWidth={sw} />
          <circle cx={size/2} cy={size/2} r={r} fill="none" stroke={color} strokeWidth={sw} strokeLinecap="round"
            strokeDasharray={c} strokeDashoffset={off} className="ring-animated"
            style={{ "--ring-circumference": c, "--ring-offset": off } as React.CSSProperties} />
        </svg>
        <div className="absolute inset-0 flex flex-col items-center justify-center">
          <span className="text-xl">{emoji}</span>
          <span className="text-[15px] font-bold mt-0.5">{value}</span>
        </div>
      </div>
      <span className="text-[11px] text-[var(--text-tertiary)] font-medium">{label}</span>
    </div>
  );
}

export default function RingsDisplay() {
  return (
    <div className="flex justify-around py-5">
      <Ring label="Drinks" value={23} max={50} color="#1B8A6B" size={100} emoji="🍻" />
      <Ring label="Bars" value={12} max={40} color="#7B61FF" size={100} emoji="📍" />
      <Ring label="D-gens" value={8} max={12} color="#FF5733" size={100} emoji="👥" />
    </div>
  );
}
