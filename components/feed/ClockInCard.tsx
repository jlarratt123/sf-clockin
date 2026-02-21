"use client";

import { FeedClockIn } from "@/lib/queries";
import { timeAgo } from "@/lib/utils";
import Tag from "@/components/ui/Tag";
import Link from "next/link";

export default function ClockInCard({ clockIn, compact }: { clockIn: FeedClockIn; compact?: boolean }) {
  const withText = clockIn.companions.length > 0
    ? ` with ${clockIn.companions.map((c) => c.name).join(", ")}`
    : "";

  return (
    <div className={`${compact ? "" : "border-b border-[var(--border-light)]"} py-4`}>
      <div className="flex items-start gap-3">
        {clockIn.userAvatar ? (
          <img src={clockIn.userAvatar} alt="" className="w-10 h-10 rounded-full object-cover shrink-0" />
        ) : (
          <div className="w-10 h-10 rounded-full bg-[var(--bg-secondary)] flex items-center justify-center text-[14px] font-bold shrink-0">
            {clockIn.userName.charAt(0)}
          </div>
        )}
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
          {clockIn.photoUrl && !compact && (
            <div className="mt-3 rounded-2xl overflow-hidden">
              <img src={clockIn.photoUrl} alt="" className="w-full h-40 object-cover" />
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
