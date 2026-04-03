import { useState, useEffect } from "react";
import { getCurrentUser } from "../lib/auth";
import { FEATURED_SKILLS, isFeaturedSkill } from "../lib/featured-skills";

interface Props {
  totalSkills: number;
}

/**
 * SkillGridGate — React island that gates the skills grid for anonymous users.
 *
 * Non-featured cards are server-rendered with the `skill-gated` class which
 * applies CSS blur by default. This component:
 *  - Authenticated: removes `skill-gated` from all cards (un-blurs).
 *  - Anonymous: keeps `skill-gated` (already blurred) and adds overlay CTAs.
 *
 * Rendered with `client:load` on the skills index page.
 */
export default function SkillGridGate({ totalSkills }: Props) {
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

  // Apply/remove gating on skill cards based on auth state
  useEffect(() => {
    if (!authChecked) return;

    const grid = document.getElementById("skills-grid");
    if (!grid) return;

    const cards = grid.querySelectorAll<HTMLElement>("a[href]");

    if (isAuthenticated) {
      // Authenticated: remove server-side blur class from all cards
      cards.forEach((card) => {
        card.classList.remove("skill-gated");

        // Clean up any overlays that may exist from a previous anonymous state
        const overlay = card.querySelector("[data-gate-overlay]");
        if (overlay) overlay.remove();

        card.removeEventListener("click", handleGatedClick);
      });
    } else {
      // Anonymous: ensure skill-gated class stays and add overlay CTAs
      cards.forEach((card) => {
        const isFeatured = card.getAttribute("data-featured") === "true";

        if (!isFeatured) {
          // Ensure blur class is present (should already be from server render)
          card.classList.add("skill-gated");
          card.style.position = "relative";
          card.style.overflow = "hidden";

          // Only add overlay if not already present
          if (!card.querySelector("[data-gate-overlay]")) {
            const overlay = document.createElement("div");
            overlay.setAttribute("data-gate-overlay", "true");
            overlay.className =
              "absolute inset-x-0 bottom-0 flex flex-col items-center justify-center bg-gradient-to-t from-white via-white/95 to-transparent dark:from-slate-900 dark:via-slate-900/95 py-5 px-3 text-center";
            overlay.innerHTML = `
              <span class="inline-flex items-center gap-1.5 rounded-lg bg-cyan-50 dark:bg-cyan-950/50 border border-cyan-200 dark:border-cyan-800 px-3 py-2 text-xs font-medium text-cyan-700 dark:text-cyan-300">
                <svg class="h-3.5 w-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
                  <path stroke-linecap="round" stroke-linejoin="round" d="M13.5 10.5V6.75a4.5 4.5 0 119 0v3.75M3.75 21.75h10.5a2.25 2.25 0 002.25-2.25v-6.75a2.25 2.25 0 00-2.25-2.25H3.75a2.25 2.25 0 00-2.25 2.25v6.75a2.25 2.25 0 002.25 2.25z" />
                </svg>
                Sign in free to unlock
              </span>
              <span class="mt-1.5 text-[10px] text-slate-400 dark:text-slate-500">
                No credit card · Open source · Free forever
              </span>
            `;
            card.appendChild(overlay);

            // Prevent navigation for gated cards
            card.addEventListener("click", handleGatedClick);
          }
        }
      });
    }

    // Cleanup: remove overlays and reset inline styles on unmount
    return () => {
      if (!grid) return;
      const allCards = grid.querySelectorAll<HTMLElement>("a[href]");

      allCards.forEach((card) => {
        const overlay = card.querySelector("[data-gate-overlay]");
        if (overlay) overlay.remove();

        card.style.position = "";
        card.style.overflow = "";
        card.removeEventListener("click", handleGatedClick);
      });
    };
  }, [authChecked, isAuthenticated]);

  // Don't render anything before auth check
  if (!authChecked) return null;

  // Authenticated: no banner needed
  if (isAuthenticated) return null;

  // Anonymous: show info banner
  return (
    <div className="mb-6 flex items-center justify-between rounded-lg border border-cyan-200 bg-cyan-50 px-4 py-3 dark:border-cyan-900 dark:bg-cyan-950/30">
      <div className="flex items-center gap-2">
        <svg
          className="h-5 w-5 flex-shrink-0 text-cyan-600 dark:text-cyan-400"
          fill="none"
          viewBox="0 0 24 24"
          stroke="currentColor"
          strokeWidth={2}
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            d="M11.25 11.25l.041-.02a.75.75 0 011.063.852l-.708 2.836a.75.75 0 001.063.853l.041-.021M21 12a9 9 0 11-18 0 9 9 0 0118 0zm-9-3.75h.008v.008H12V8.25z"
          />
        </svg>
        <p className="text-sm text-cyan-800 dark:text-cyan-300">
          Showing <strong>{FEATURED_SKILLS.length} featured skills</strong>.{" "}
          <a
            href="/auth/signin"
            className="font-medium underline decoration-cyan-400 underline-offset-2 hover:text-cyan-600 dark:hover:text-cyan-200"
          >
            Sign in free to access all {totalSkills} skills — no credit card, always free
          </a>
        </p>
      </div>
    </div>
  );
}

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

function handleGatedClick(e: Event) {
  e.preventDefault();
  window.location.href = "/auth/signin";
}
