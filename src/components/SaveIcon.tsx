import { useState, useEffect } from "react";
import { getCurrentUser, getSavedSkills, saveSkill, unsaveSkill } from "../lib/auth";

interface Props {
  skillName: string;
}

/**
 * SaveIcon — Compact bookmark icon for skill cards.
 *
 * Rendered with `client:idle` on each skill card.
 *
 * States:
 *  - Not mounted: hidden (no layout shift)
 *  - Not logged in: hidden (no icon shown for anonymous users)
 *  - Logged in, not saved: bookmark outline
 *  - Logged in, saved: filled bookmark
 */
export default function SaveIcon({ skillName }: Props) {
  const [mounted, setMounted] = useState(false);
  const [loggedIn, setLoggedIn] = useState(false);
  const [saved, setSaved] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(false);

  useEffect(() => {
    setMounted(true);
    let cancelled = false;

    async function checkState() {
      const user = await getCurrentUser();
      if (cancelled) return;

      if (!user) {
        setLoggedIn(false);
        return;
      }

      setLoggedIn(true);
      const skills = await getSavedSkills();
      if (cancelled) return;
      setSaved(skills.includes(skillName));
    }

    checkState();
    return () => { cancelled = true; };
  }, [skillName]);

  async function handleToggle(e: React.MouseEvent) {
    e.preventDefault();
    e.stopPropagation();

    if (!loggedIn) return;

    setLoading(true);
    if (saved) {
      const ok = await unsaveSkill(skillName);
      if (ok) {
        setSaved(false);
      } else {
        setError(true);
        setTimeout(() => setError(false), 2000);
      }
    } else {
      const ok = await saveSkill(skillName);
      if (ok) {
        setSaved(true);
      } else {
        setError(true);
        setTimeout(() => setError(false), 2000);
      }
    }
    setLoading(false);
  }

  // Don't render during SSR or for anonymous users
  if (!mounted || !loggedIn) return null;

  return (
    <button
      onClick={handleToggle}
      disabled={loading}
      className={`rounded-md p-1 transition-all ${
        error
          ? "text-red-400 animate-pulse"
          : saved
            ? "text-primary dark:text-primary-light hover:text-primary/80 dark:hover:text-primary-light/80"
            : "text-slate-400 hover:text-primary dark:text-slate-500 dark:hover:text-primary-light"
      } ${loading ? "opacity-50 cursor-wait" : ""}`}
      aria-label={saved ? `Unsave ${skillName}` : `Save ${skillName}`}
      title={saved ? "Saved" : "Save"}
    >
      {saved ? (
        <BookmarkFilledIcon className="h-4 w-4" />
      ) : (
        <BookmarkOutlineIcon className="h-4 w-4" />
      )}
    </button>
  );
}

// ---------------------------------------------------------------------------
// Icons
// ---------------------------------------------------------------------------

function BookmarkOutlineIcon({ className }: { className?: string }) {
  return (
    <svg className={className} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
      <path strokeLinecap="round" strokeLinejoin="round" d="M17.593 3.322c1.1.128 1.907 1.077 1.907 2.185V21L12 17.25 4.5 21V5.507c0-1.108.806-2.057 1.907-2.185a48.507 48.507 0 0111.186 0z" />
    </svg>
  );
}

function BookmarkFilledIcon({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="currentColor">
      <path fillRule="evenodd" d="M6.32 2.577a49.255 49.255 0 0111.36 0c1.497.174 2.57 1.46 2.57 2.93V21a.75.75 0 01-1.085.67L12 18.089l-7.165 3.583A.75.75 0 013.75 21V5.507c0-1.47 1.073-2.756 2.57-2.93z" clipRule="evenodd" />
    </svg>
  );
}
