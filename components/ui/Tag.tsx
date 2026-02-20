"use client";

export default function Tag({ label, size = "sm" }: { label: string; size?: "sm" | "md" }) {
  const s = size === "md" ? "px-2.5 py-[3px] text-[11px]" : "px-2 py-[2px] text-[10px]";
  return (
    <span className={`inline-block rounded-full font-medium text-[var(--text-secondary)] bg-[var(--bg-tertiary)] ${s}`}>
      {label}
    </span>
  );
}
