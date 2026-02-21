import Link from "next/link";

export default function NotFound() {
  return (
    <div className="flex-1 flex flex-col items-center justify-center px-8">
      <p className="text-3xl mb-3">🍺</p>
      <h2 className="text-[18px] font-bold mb-1">Page not found</h2>
      <p className="text-[13px] text-[var(--text-tertiary)] text-center mb-6">
        This page doesn&apos;t exist. Maybe it&apos;s at the bar?
      </p>
      <Link
        href="/map"
        className="px-6 py-2.5 bg-[var(--accent)] text-white text-[14px] font-semibold rounded-full active:opacity-90"
      >
        Go to Map
      </Link>
    </div>
  );
}
