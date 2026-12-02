import { useCallback, useEffect, useRef, useState } from 'react';
import { preloadInterstitial, showPostMatchInterstitial } from '@/lib/admob';
import { trackEvent } from '@/lib/analytics';
import { markPendingPostMatchAd, settlePostMatchAd } from '@/lib/pending-post-match-ad';

// A result can be revisited without presenting another ad for the same match.
const attemptedMatches = new Set<string>();

export function usePostMatchExit(matchKey: string, completed: boolean, onHome: () => void) {
  const busy = useRef(false);
  const [leaving, setLeaving] = useState(false);

  useEffect(() => {
    busy.current = false;
    setLeaving(false);
  }, [matchKey]);

  useEffect(() => {
    if (completed && !attemptedMatches.has(matchKey)) {
      markPendingPostMatchAd(matchKey);
      void preloadInterstitial();
    }
  }, [completed, matchKey]);

  const leave = useCallback(async (onContinue?: () => void) => {
    const action = onContinue ? 'replay' : 'home';
    const log = (result: string) => trackEvent('post_match_exit', { matchKey, action, completed, result });
    if (busy.current) { log('duplicate_tap'); return; }
    busy.current = true;
    setLeaving(true);
    log('clicked');
    // An accepted rematch can open the new match while the ad is showing;
    // the exit must then not pull the player back to Home or replay.
    const startPath = typeof window !== 'undefined' ? window.location.pathname + window.location.search : '';
    const movedOn = () => typeof window !== 'undefined' && window.location.pathname.startsWith('/multiplayer-game')
      && window.location.pathname + window.location.search !== startPath;
    try {
      if (completed && !attemptedMatches.has(matchKey)) {
        attemptedMatches.add(matchKey);
        const shownAt = Date.now();
        const result = await showPostMatchInterstitial({ matchKey, action });
        settlePostMatchAd(matchKey, result, Date.now() - shownAt);
        log(result);
      } else log(completed ? 'already_attempted' : 'unfinished');
    } catch { log('failed'); /* An ad failure must never prevent continuing. */ }
    finally {
      if (movedOn()) log('navigated_elsewhere');
      else { log('continued'); (onContinue ?? onHome)(); }
    }
  }, [completed, matchKey, onHome]);

  return { leaving, leave };
}