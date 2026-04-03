import { useState, useEffect } from "react";
import { getCurrentUser } from "../lib/auth";
import { isFeaturedSkill } from "../lib/featured-skills";

interface SkillGateProps {
  skillSlug: string;
  children: React.ReactNode;
}

/**
 * SkillGate — React island that soft-gates skill content for anonymous users.
 *
 * Behavior:
 *  - Logged in: renders children normally (gate is invisible)
 *  - Anonymous + featured skill: renders children normally
 *  - Anonymous + non-featured skill: blurs children with a "Sign in" overlay
 *  - Default (before mount): blurred to prevent flash of ungated content
 */
export default function SkillGate({ skillSlug, children }: SkillGateProps) {
  const [authChecked, setAuthChecked] = useState(false);
  const [isAuthenticated, setIsAuthenticated] = useState(false);

  useEffect(() => {
    let cancelled = false;

    async function checkAuth() {
      const user = await getCurrentUser();
      if (cancelled) return;
      setIsAuthenticated(!!user);
      setAuthChecked(true);
    }

    checkAuth();
    return () => { cancelled = true; };
  }, []);

  const featured = isFeaturedSkill(skillSlug);

  // If featured, always show content immediately (no auth check needed)
  if (featured) {
    return <>{children}</>;
  }

  // Before auth check completes, show blurred to prevent flash of ungated content
  if (!authChecked) {
    return (
      <div className="relative">
        <div
          style={{ filter: "blur(8px)", userSelect: "none", pointerEvents: "none" }}
        >
          {children}
        </div>
      </div>
    );
  }

  // Authenticated: show content normally
  if (isAuthenticated) {
    return <>{children}</>;
  }

  // Anonymous + non-featured: show blurred content with overlay
  return (
    <div className="relative">
      <div
        style={{ filter: "blur(8px)", userSelect: "none", pointerEvents: "none" }}
        aria-hidden="true"
      >
        {children}
      </div>
      <div className="absolute inset-0 flex items-center justify-center bg-white/60 dark:bg-slate-950/70 backdrop-blur-sm rounded-lg">
        <div className="text-center px-6 py-8">
          <svg
            className="mx-auto h-10 w-10 text-slate-400 dark:text-slate-500"
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
            strokeWidth={1.5}
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              d="M16.5 10.5V6.75a4.5 4.5 0 10-9 0v3.75m-.75 11.25h10.5a2.25 2.25 0 002.25-2.25v-6.75a2.25 2.25 0 00-2.25-2.25H6.75a2.25 2.25 0 00-2.25 2.25v6.75a2.25 2.25 0 002.25 2.25z"
            />
          </svg>
          <p className="mt-3 text-sm font-medium text-slate-700 dark:text-slate-300">
            Sign in to access all skills
          </p>
          <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
            Free forever — no credit card required
          </p>
          <a
            href="/auth/signin"
            className="mt-4 inline-flex items-center gap-2 rounded-lg bg-gradient-to-r from-cyan-500 to-teal-500 px-5 py-2.5 text-sm font-semibold text-white shadow-sm transition-all hover:from-cyan-400 hover:to-teal-400 hover:shadow-md hover:shadow-cyan-500/20 active:scale-95"
          >
            Sign In Free
          </a>
          <p className="mt-2 text-xs text-slate-400 dark:text-slate-500">
            Open source · Physician-reviewed
          </p>
        </div>
      </div>
    </div>
  );
}
