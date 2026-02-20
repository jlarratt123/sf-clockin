"use client";

import { ClockIn } from "@/data/seed-clockins";
import { timeAgo } from "@/lib/utils";
import Tag from "@/components/ui/Tag";
import Link from "next/link";
import { dgens } from "@/data/users";

export default function ClockInCard({ clockIn, compact }: { clockIn: ClockIn; compact?: boolean }) {
  const user = dgens.find((d) => d.id === clockIn.userId);
  const avatar = user?.avatar || "🍻";
  const withText = clockIn.dgenNames.length > 0 ? ` with ${clockIn.dgenNames.join(", ")}` : "";

  return (
    <div className={`${compact ? "" : "border-b border-[var(--border-light)]"} py-4`}>
      <div className="flex items-start gap-3">
        <div className="w-10 h-10 rounded-full bg-[var(--bg-secondary)] flex items-center justify-center text-lg shrink-0">
          {avatar}
        </div>
        <div className="flex-1 min-w-0">
          <p className="text-[14px] leading-[1.4]">
            <span className="font-semibold">{clockIn.userName}</span>
            <span className="text-[var(--text-secondary)]">{withText} at </span>
            <Link href={`/bar/${clockIn.barId}`} className="font-semibold text-[var(--accent)]">
              {clockIn.barName}
            </Link>
          </p>
          <p className="text-[12px] text-[var(--text-tertiary)] mt-1">{timeAgo(clockIn.timestamp)} · {clockIn.drinks} {clockIn.drinks === 1 ? "drink" : "drinks"}</p>
          {clockIn.caption && (
            <p className="text-[14px] text-[var(--text-secondary)] mt-2 leading-relaxed">&ldquo;{clockIn.caption}&rdquo;</p>
          )}
          {!compact && (
            <div className="mt-3 rounded-2xl bg-[var(--bg-secondary)] h-40 flex items-center justify-center">
              <span className="text-3xl opacity-20">📸</span>
            </div>
          )}
          <div className="flex gap-1.5 mt-2.5">
            {clockIn.tags.slice(0, 3).map((t) => <Tag key={t} label={t} />)}
          </div>
        </div>
      </div>
    </div>
  );
}
