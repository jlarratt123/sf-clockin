"use client";

import { supabase } from "@/lib/supabase";
import { useAuth } from "@/lib/auth-context";
import { useRouter } from "next/navigation";
import { useEffect } from "react";
import Link from "next/link";

export default function LoginPage() {
  const { user, loading } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (!loading && user) router.replace("/map");
  }, [user, loading, router]);

  const signInWithGoogle = async () => {
    await supabase.auth.signInWithOAuth({
      provider: "google",
      options: { redirectTo: `${window.location.origin}/auth/callback` },
    });
  };

  const signInWithApple = async () => {
    await supabase.auth.signInWithOAuth({
      provider: "apple",
      options: { redirectTo: `${window.location.origin}/auth/callback` },
    });
  };

  if (loading) {
    return (
      <div className="flex-1 flex items-center justify-center">
        <p className="text-[var(--text-tertiary)]">Loading...</p>
      </div>
    );
  }

  return (
    <div className="flex-1 flex flex-col items-center justify-center px-8 bg-[var(--bg)]">
      <div className="text-center mb-10">
        <div className="text-5xl mb-4">🍻</div>
        <h1 className="text-[28px] font-bold tracking-tight">SF Clock-In</h1>
        <p className="text-[14px] text-[var(--text-secondary)] mt-2">Clock in at SF bars with your friends</p>
      </div>

      <div className="w-full max-w-[300px] space-y-3">
        <button
          onClick={signInWithApple}
          className="w-full flex items-center justify-center gap-3 py-3.5 bg-black text-white font-semibold text-[15px] rounded-full active:opacity-90 transition-opacity"
        >
          <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor"><path d="M17.05 20.28c-.98.95-2.05.88-3.08.4-1.09-.5-2.08-.53-3.23 0-1.44.66-2.2.47-3.06-.4C3.79 16.17 4.36 9.02 8.93 8.76c1.23.06 2.09.69 2.81.73.99-.2 1.94-.77 3.01-.7 1.28.1 2.24.58 2.87 1.49-2.63 1.57-2.01 5.02.37 5.98-.46 1.2-.67 1.77-1.26 2.82-.98 1.74-2.36 3.47-4.08 3.5-.85.01-1.42-.45-2.47-.47-1.09-.02-1.7.49-2.6.5-1.72.03-3.03-1.59-4.01-3.33C2.4 16.62 1.29 11.98 3.13 8.81c1.24-2.13 3.46-3.43 5.85-3.47 1.15-.02 2.27.58 2.99.58s2.07-.72 3.49-.61c.59.02 2.27.24 3.35 1.81-2.95 1.71-2.48 6.08.42 7.25-.53 1.45-1.18 2.88-2.18 3.91z"/></svg>
          Continue with Apple
        </button>

        <button
          onClick={signInWithGoogle}
          className="w-full flex items-center justify-center gap-3 py-3.5 bg-white border border-[var(--border)] text-[var(--text)] font-semibold text-[15px] rounded-full active:opacity-90 transition-opacity"
        >
          <svg width="18" height="18" viewBox="0 0 24 24"><path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92a5.06 5.06 0 01-2.2 3.32v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.1z"/><path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"/><path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"/><path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"/></svg>
          Continue with Google
        </button>
      </div>

      <p className="text-[11px] text-[var(--text-tertiary)] mt-8 text-center leading-relaxed">
        By continuing, you agree to our{" "}
        <Link href="/terms" className="underline">Terms of Service</Link>
        <br />and{" "}
        <Link href="/privacy" className="underline">Privacy Policy</Link>
      </p>
    </div>
  );
}
