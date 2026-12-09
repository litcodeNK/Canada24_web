'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useEffect, useRef, useState } from 'react';
import { X, Bookmark, Bell, MapPin } from 'lucide-react';
import { clsx } from 'clsx';
import { useAuth } from '@/context/AuthContext';

/*
 * A small floating glass card that invites signed-out readers to sign in.
 * It only appears once the reader has actually used the site, and backs off
 * for a long time after each dismissal so it never feels like a gate.
 */

const STORAGE_KEY = '@canada247_signin_prompt';

// Engagement needed before the first prompt (and again after each dismissal).
const MIN_PAGE_VIEWS = 4;
const MIN_ACTIVE_MS = 90_000; // 1.5 min of the tab actually being visible
const TICK_MS = 5_000;

// Cooldown after a dismissal grows with each one: 7 days, 21 days, then 60.
const DAY = 24 * 60 * 60 * 1000;
const COOLDOWNS = [7 * DAY, 21 * DAY, 60 * DAY];

// Never interrupt these flows.
const HIDDEN_ON = ['/auth', '/onboarding', '/profile', '/settings', '/privacy', '/terms'];

interface PromptState {
  views: number;
  activeMs: number;
  dismissedAt: number | null;
  dismissCount: number;
  lastPath: string | null;
}

const EMPTY: PromptState = { views: 0, activeMs: 0, dismissedAt: null, dismissCount: 0, lastPath: null };

function read(): PromptState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? { ...EMPTY, ...JSON.parse(raw) } : { ...EMPTY };
  } catch {
    return { ...EMPTY };
  }
}

function write(state: PromptState) {
  try { localStorage.setItem(STORAGE_KEY, JSON.stringify(state)); } catch {}
}

function isEligible(s: PromptState) {
  if (s.dismissedAt) {
    const cooldown = COOLDOWNS[Math.min(s.dismissCount, COOLDOWNS.length) - 1] ?? COOLDOWNS[0];
    if (Date.now() - s.dismissedAt < cooldown) return false;
  }
  return s.views >= MIN_PAGE_VIEWS && s.activeMs >= MIN_ACTIVE_MS;
}

export function SignInPrompt() {
  const { user, isAuthLoading } = useAuth();
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const [entered, setEntered] = useState(false);
  const openRef = useRef(false);

  const hiddenRoute = HIDDEN_ON.some(p => pathname === p || pathname.startsWith(p + '/'));
  const tracking = !isAuthLoading && !user;

  // Count a page view per distinct route.
  useEffect(() => {
    if (!tracking) return;
    const s = read();
    if (s.lastPath !== pathname) {
      s.views += 1;
      s.lastPath = pathname;
      write(s);
    }
  }, [pathname, tracking]);

  // Accumulate time the tab is visible, and open the card once eligible.
  useEffect(() => {
    if (!tracking || hiddenRoute) return;
    let showTimer: ReturnType<typeof setTimeout> | undefined;

    const check = () => {
      if (openRef.current || showTimer || !isEligible(read())) return;
      // Don't stack on top of the push-notification card in the same corner.
      if (document.querySelector('[data-push-prompt]')) return;
      // Small delay so it never lands mid-page-load.
      showTimer = setTimeout(() => {
        openRef.current = true;
        setOpen(true);
        requestAnimationFrame(() => requestAnimationFrame(() => setEntered(true)));
      }, 2500);
    };

    const tick = setInterval(() => {
      if (document.visibilityState !== 'visible') return;
      const s = read();
      s.activeMs += TICK_MS;
      write(s);
      check();
    }, TICK_MS);

    check();
    return () => {
      clearInterval(tick);
      if (showTimer) clearTimeout(showTimer);
    };
  }, [tracking, hiddenRoute]);

  // Close immediately if the reader signs in or moves to a route we skip.
  useEffect(() => {
    if ((user || hiddenRoute) && openRef.current) {
      openRef.current = false;
      setOpen(false);
      setEntered(false);
    }
  }, [user, hiddenRoute]);

  const dismiss = () => {
    const s = read();
    // Start the cooldown and require fresh browsing before the next prompt.
    write({ ...s, dismissedAt: Date.now(), dismissCount: s.dismissCount + 1, views: 0, activeMs: 0 });
    setEntered(false);
    setTimeout(() => {
      openRef.current = false;
      setOpen(false);
    }, 300);
  };

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') dismiss(); };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open]);

  if (!open) return null;

  return (
    <div
      role="dialog"
      aria-modal="false"
      aria-labelledby="signin-prompt-title"
      className={clsx(
        'fixed z-[45] inset-x-3 bottom-[92px] lg:inset-x-auto lg:right-6 lg:bottom-6 lg:w-[420px] font-sans',
        'transition-all duration-500 ease-[cubic-bezier(0.16,1,0.3,1)]',
        entered ? 'translate-y-0 opacity-100' : 'translate-y-6 opacity-0 pointer-events-none',
      )}
    >
      <div className="relative overflow-hidden rounded-2xl border border-white/15 bg-[#0C1F3F]/80 text-white shadow-[0_24px_60px_-12px_rgba(4,12,30,0.65)] backdrop-blur-2xl backdrop-saturate-150 ring-1 ring-black/10">
        {/* Glass sheen and brand glow */}
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-b from-white/[0.12] via-white/[0.03] to-transparent" aria-hidden="true" />
        <div className="pointer-events-none absolute -top-16 -right-12 h-40 w-40 rounded-full bg-canadaRed/30 blur-3xl" aria-hidden="true" />
        <div className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-white/50 to-transparent" aria-hidden="true" />

        <button
          onClick={dismiss}
          className="absolute right-2.5 top-2.5 z-10 rounded-full p-1.5 text-white/60 transition-colors hover:bg-white/10 hover:text-white"
          aria-label="Dismiss"
        >
          <X className="h-4 w-4" />
        </button>

        <div className="relative p-5 pr-10">
          <h2 id="signin-prompt-title" className="text-[17px] font-extrabold leading-snug tracking-[-0.01em]">
            Make Canada<span className="text-canadaRed">247</span> yours
          </h2>
          <p className="mt-1 text-[13.5px] leading-relaxed text-white/75">
            Create a free account to keep up with what matters to you.
          </p>

          <ul className="mt-3 flex flex-wrap gap-x-4 gap-y-1.5 text-[12.5px] text-white/85">
            <li className="flex items-center gap-1.5"><Bookmark className="h-3.5 w-3.5 text-canadaRed" />Save articles</li>
            <li className="flex items-center gap-1.5"><MapPin className="h-3.5 w-3.5 text-canadaRed" />Follow your province</li>
            <li className="flex items-center gap-1.5"><Bell className="h-3.5 w-3.5 text-canadaRed" />Breaking alerts</li>
          </ul>

          <div className="mt-4 flex items-center gap-3">
            <Link
              href="/auth/email"
              onClick={dismiss}
              className="inline-flex items-center justify-center rounded-xl bg-canadaRed px-5 py-2.5 text-[14px] font-bold text-white shadow-[0_8px_20px_-6px_rgba(213,43,30,0.7)] transition-colors hover:bg-[#b82418]"
            >
              Sign in or sign up
            </Link>
            <button
              onClick={dismiss}
              className="rounded-xl px-3 py-2.5 text-[13.5px] font-semibold text-white/70 transition-colors hover:bg-white/10 hover:text-white"
            >
              Not now
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
