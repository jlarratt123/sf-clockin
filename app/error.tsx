"use client";

export default function Error({ error, reset }: { error: Error; reset: () => void }) {
  return (
    <div className="flex-1 flex flex-col items-center justify-center px-8">
      <p className="text-3xl mb-3">😵</p>
      <h2 className="text-[18px] font-bold mb-1">Something went wrong</h2>
      <p className="text-[13px] text-[var(--text-tertiary)] text-center mb-6">
        {error.message || "An unexpected error occurred"}
      </p>
      <button
        onClick={reset}
        className="px-6 py-2.5 bg-[var(--accent)] text-white text-[14px] font-semibold rounded-full active:opacity-90"
      >
        Try Again
      </button>
    </div>
  );
}
