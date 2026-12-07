import { useEffect, useRef } from 'react';
import { preloadInterstitial } from '@/lib/admob';

/** Cached ads must stay valid this long after the late-round check. */
export const POST_MATCH_MIN_FRESH_MS = 15 * 60_000;
/** Rounds that check inventory: match start, then near the end. Never presents or waits. */
const CHECK_ROUNDS = [1, 13] as const;

export function usePostMatchPreload(matchKey: string | null, round: number | undefined, active: boolean) {
  const attempted = useRef<string | null>(null);
  useEffect(() => {
    if (!matchKey || !active || round === undefined) return;
    const phase = [...CHECK_ROUNDS].reverse().find((r) => round >= r);
    if (phase === undefined) return;
    const key = `${matchKey}:${phase}`;
    if (attempted.current === key) return;
    attempted.current = key;
    // The late check replaces an ad that failed earlier or would expire before the match ends.
    void preloadInterstitial(phase === 13 ? POST_MATCH_MIN_FRESH_MS : 0).catch(() => {});
  }, [matchKey, round, active]);
}
