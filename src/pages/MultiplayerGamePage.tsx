import { reportPushTapGameShown } from '@/lib/play-timing';
import QuickMatchOpponentNotice from '@/components/multiplayer/QuickMatchOpponentNotice';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import { useEffect, useRef, useState } from 'react';
import { useGameAvatars, syncOwnAvatar } from '@/lib/avatar-sync';
import { useDiceProfiles, usePlayerStats, profileSkin, checkNewFriendCredit, consumeNewGold } from '@/lib/gold-dice';
import { DiceInfoSheet } from '@/components/DiceInfoSheet';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { useMultiplayerGame } from '@/hooks/MultiplayerProvider';
import { DiceArea } from '@/components/game/DiceArea';
import { TurnIndicator } from '@/components/game/TurnIndicator';
import { getDiceAreaPrompt } from '@/lib/dice-area-prompt';
import { canShowOnlineScoreSuggestions, reconcileScorePresentationHold, type ScorePresentationHold } from '@/lib/score-suggestions';
import { ScoreBoard } from '@/components/game/ScoreBoard';
import { ForfeitButton } from '@/components/game/ForfeitButton';
import { YatzyCelebration } from '@/components/game/YatzyCelebration';
import { AvatarFrame } from '@/components/AvatarFrame';
import { getFrame } from '@/lib/cosmetics';
import { useYatzyCelebration } from '@/hooks/useYatzyCelebration';
import { getTotalScore } from '@/lib/yatzy-scoring';
import { CATEGORIES } from '@/types/yatzy';

import { setActiveGame, removeActiveGame } from '@/lib/active-game';
import { recordGameResult } from '@/lib/local-stats';
import { playLightHaptic, playDiceLandHaptic, playSuccessHaptic } from '@/lib/haptics';
import { QuickChat } from '@/components/game/QuickChat';
const WAITING_TEXT_DELAY_MS = 2500;
const AUTO_FIRST_ROLL = false;
import { getProfileName } from '@/lib/profile';
import { getProfileAvatar, subscribeProfileChanges } from '@/lib/profile';
import { motion } from 'framer-motion';
import { Bot, Globe, Loader2 } from 'lucide-react';
import { askNotificationsFor } from '@/lib/notif-context';
import { useTranslation } from '@/lib/i18n';
import { trackEvent } from '@/lib/analytics';
import { trackFinishedEvent } from '@/lib/finished-event';
import { saveFriendMatchResult } from '@/lib/friend-stats';
import { supabase } from '@/integrations/supabase/client';
import { getSessionId } from '@/lib/session';
import { QuickMatchTakeover } from '@/components/multiplayer/QuickMatchTakeover';
import { useGameBanner } from '@/hooks/useGameBanner';
import { getForfeitError } from '@/lib/forfeit-copy';
import { usePlayNetworkDiagnostics } from '@/hooks/usePlayNetworkDiagnostics';
import { usePostMatchPreload } from '@/hooks/usePostMatchPreload';

const DEBUG = false;


export default function MultiplayerGamePage() {
  const navigate = useNavigate();
  const { t, lang } = useTranslation();
  const [searchParams] = useSearchParams();
  const {
    gameState, gameCode, status, myPlayerIndex, isMyTurn, error,
    localRolling, remoteRolling, pendingCategory, pendingPlayerIndex, locksPending, rollPending, forfeiting, forfeitError, retryConnection,
    roll, toggleLock, getPossibleScores, selectCategory, rejoinGame, forfeitGame,
  } = useMultiplayerGame();

  const forfeitErrorMessage = getForfeitError(lang);
  const retryLabel = t('wrRetry');
  const retryForfeitRef = useRef(forfeitGame);
  retryForfeitRef.current = forfeitGame;
  useEffect(() => {
    if (!forfeitError) return;
    const id = toast.error(forfeitErrorMessage, {
      id: 'multiplayer-forfeit-error',
      duration: Infinity,
      action: { label: retryLabel, onClick: () => { void retryForfeitRef.current(); } },
    });
    return () => { toast.dismiss(id); };
  }, [forfeitError, forfeitErrorMessage, retryLabel]);

  // A match that was never started belongs in the waiting room (the server
  // refuses rolls/scores until the host taps Start).
  useEffect(() => {
    if (status === 'waiting' && gameCode && gameState) navigate('/multiplayer', { replace: true });
  }, [status, gameCode, gameState, navigate]);

  // Friend match, waiting for someone else's turn → good moment to offer notifications.
  const isFriendMatch = !!gameState && gameState.players.every((p) => !(p as { badge?: string }).badge);
  useEffect(() => {
    if (status !== 'playing' || isMyTurn || !isFriendMatch) return;
    const timer = setTimeout(() => { void askNotificationsFor('turn'); }, 2500);
    return () => clearTimeout(timer);
  }, [status, isMyTurn, isFriendMatch]);

  // Leaving the match screen = away, so the next "your turn" notifies at once.
  const awayGameId = searchParams.get('gameId');
  useEffect(() => {
    if (!awayGameId) return;
    return () => {
      void supabase.rpc('set_away', { p_game_id: awayGameId, p_session_id: getSessionId() })
        .then(({ error }) => { if (error) console.warn('[multiplayer] set_away failed', error.message); });
    };
  }, [awayGameId]);


  // Waiting for the server to confirm a roll/lock: lock the sheet, and after
  // 3 s say the connection is slow so it never looks like the app froze.
  const waitingServer = (rollPending || locksPending) && isMyTurn;
  const [slowServer, setSlowServer] = useState(false);
  const [diceTableEmpty, setDiceTableEmpty] = useState(false);
  const [showWait, setShowWait] = useState(false);
  useEffect(() => {
    if (!waitingServer) { setSlowServer(false); setShowWait(false); return; }
    // Spinner appears only after 3 s, together with the slow-connection text.
    const t1 = setTimeout(() => setShowWait(true), 3000);
    const t2 = setTimeout(() => setSlowServer(true), 3000);
    return () => { clearTimeout(t1); clearTimeout(t2); };
  }, [waitingServer]);

  const gameId = searchParams.get('gameId');
  // Orientation rebuilds the board, not the page. Keep the submitted-turn
  // presentation here until a real turn change or rollback replaces it.
  const scorePresentationRef = useRef<ScorePresentationHold | null>(null);
  if (gameState) {
    scorePresentationRef.current = reconcileScorePresentationHold(scorePresentationRef.current, {
      gameId, playerIndex: gameState.currentPlayerIndex, round: gameState.round, rollsLeft: gameState.rollsLeft,
      scores: gameState.players[gameState.currentPlayerIndex]?.scores ?? {}, pendingCategory, pendingPlayerIndex,
    });
  } else if (scorePresentationRef.current?.gameId !== gameId) scorePresentationRef.current = null;
  usePlayNetworkDiagnostics(gameId, status, !!error || !!forfeitError, slowServer);
  const gameShown = !!gameState;
  useEffect(() => { if (gameShown) reportPushTapGameShown(gameId); }, [gameShown, gameId]);
  const diceProfiles = useDiceProfiles(gameId, gameState?.players.map(p => p.name).join('|'));
  // Re-read card statistics on match completion and every explicit card open.
  const [infoIndex, setInfoIndex] = useState<number | null>(null);
  const [statsRefresh, setStatsRefresh] = useState(0);
  const playerStats = usePlayerStats(gameId, `${gameState?.players.map(p => p.name).join('|')}|${status}|${statsRefresh}`);
  const openPlayerInfo = (index: number) => {
    setInfoIndex(index);
    setStatsRefresh(value => value + 1);
  };
  const gameAvatars = useGameAvatars(gameId, gameState?.players.map(p => p.name).join('|'));
  // Who is in the match right now: not marked away and active within ~75 s
  // (the server writes "still here" at most every 30 s).
  const [presence, setPresence] = useState<Record<number, boolean>>({});
  useEffect(() => {
    if (!gameId) return;
    let alive = true;
    const load = async () => {
      const { data } = await supabase
        .from('game_players')
        .select('player_index, away, last_active_at')
        .eq('game_id', gameId);
      if (!alive || !data) return;
      const now = Date.now();
      const next: Record<number, boolean> = {};
      for (const p of data) {
        next[p.player_index] = !p.away && now - new Date(p.last_active_at).getTime() < 75_000;
      }
      setPresence(next);
    };
    void load();
    const iv = window.setInterval(load, 20_000);
    // Leaving/returning writes `away` at once — use the change as it arrives,
    // no extra fetch. The poll above only catches phones that went silent.
    const chan = supabase
      .channel(`presence-${gameId}`)
      .on('postgres_changes', { event: 'UPDATE', schema: 'public', table: 'game_players', filter: `game_id=eq.${gameId}` }, (payload) => {
        const p = payload.new as { player_index?: number; away?: boolean; last_active_at?: string };
        if (typeof p.player_index !== 'number' || typeof p.away !== 'boolean' || !p.last_active_at) return;
        const online = !p.away && Date.now() - new Date(p.last_active_at).getTime() < 75_000;
        setPresence((cur) => (cur[p.player_index!] === online ? cur : { ...cur, [p.player_index!]: online }));
      })
      .subscribe();
    return () => { alive = false; window.clearInterval(iv); supabase.removeChannel(chan); };
  }, [gameId]);
  useEffect(() => { void syncOwnAvatar(); }, []);
  // Tapped player's dice level (bottom sheet); closes when the turn moves on.
  useEffect(() => { setInfoIndex(null); }, [gameState?.currentPlayerIndex]);
  const statsRecordedRef = useRef(false);
  const rejoinCalledRef = useRef<string | null>(null);
  const pressedButtonRef = useRef<'kasta' | 'home' | 'forfeit' | null>(null);
  const autoRollRef = useRef<string | null>(null);
  const autoRollPendingRef = useRef<string | null>(null);
  const autoRollTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const autoRollRetryTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const autoRollRetryCountRef = useRef<Map<string, number>>(new Map());
  const rollFnRef = useRef(roll);
  useEffect(() => { rollFnRef.current = roll; }, [roll]);
  // Always-current snapshot of gameState/flags so deferred timers (auto-roll
  // retry) don't act on stale closure data when a turn advances within their
  // delay window.
  const liveStateRef = useRef({ gameState, isMyTurn, localRolling, remoteRolling, status });
  useEffect(() => {
    liveStateRef.current = { gameState, isMyTurn, localRolling, remoteRolling, status };
  }, [gameState, isMyTurn, localRolling, remoteRolling, status]);

  const [glowActive, setGlowActive] = useState(false);
  const prevPlayerRef = useRef<number | null>(null);
  const glowTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const [avatarUrl, setAvatarUrl] = useState<string | null>(() => getProfileAvatar());
  useEffect(() => subscribeProfileChanges(() => setAvatarUrl(getProfileAvatar())), []);

  const [showYatzyCelebration, setShowYatzyCelebration] = useState(false);
  const { yatzyTrigger } = useYatzyCelebration(gameState);
  useEffect(() => {
    if (yatzyTrigger > 0) setShowYatzyCelebration(true);
  }, [yatzyTrigger]);

  useEffect(() => {
    if (gameId && !gameState && rejoinCalledRef.current !== gameId) {
      rejoinCalledRef.current = gameId;
      // Reset the guard on failure so the user (or a follow-up effect run)
      // can retry instead of being stuck on an infinite spinner.
      Promise.resolve(rejoinGame(gameId)).catch((err) => {
        console.error('[multiplayer] rejoin failed', err);
        if (rejoinCalledRef.current === gameId) rejoinCalledRef.current = null;
      });
    }
  }, [gameId, gameState, rejoinGame]);

  // If the native app reopens directly into an old finished match URL, the
  // local active-game entry can keep sending the user back into a dead board.
  // Prune that stale route immediately instead of trying to resume it forever.
  useEffect(() => {
    if (!gameId || gameState) return;
    let cancelled = false;

    (async () => {
      try {
        const { data, error } = await supabase
          .from('games')
          .select('status')
          .eq('id', gameId)
          .maybeSingle();

        if (cancelled || error) return;
        if (!data || data.status === 'finished') {
          removeActiveGame(gameId);
          navigate('/', { replace: true });
        }
      } catch {
        // Keep the normal rejoin/error flow for transient network failures.
      }
    })();

    return () => { cancelled = true; };
  }, [gameId, gameState, navigate]);

  // Track active game
  useEffect(() => {
    if (gameId && status === 'playing') {
      const opponent = gameState?.players?.find((_, i) => i !== myPlayerIndex);
      setActiveGame({
        type: 'multiplayer',
        gameId,
        timestamp: Date.now(),
        opponentName: opponent?.name,
      });
      // NOTE: merely opening the match must NOT restart the 48h countdown —
      // the server expires on games.updated_at (real moves only). HomePage
      // syncs lastRollTime from the server timestamps instead.

    }
    if (status === 'finished' && gameId) {
      removeActiveGame(gameId);
    }
  }, [gameId, status, gameState, myPlayerIndex]);

  // Host of a finished friend match: confirm when the friend counted toward gold dice.
  const friendCreditCheckedRef = useRef<string | null>(null);
  useEffect(() => {
    if (status !== 'finished' || !gameId || myPlayerIndex !== 0) return;
    if (friendCreditCheckedRef.current === gameId) return;
    friendCreditCheckedRef.current = gameId;
    const id = window.setTimeout(() => {
      void checkNewFriendCredit().then((s) => {
        if (!s) return;
        consumeNewGold(s); // Home shouldn't celebrate the same days again
        toast.success(t('goldEarned'), { duration: 5000 });
      });
    }, 2000);
    return () => window.clearTimeout(id);
  }, [status, gameId, myPlayerIndex, t]);


  // Scroll-lock handled by CSS only; avoid global touchmove blockers that can leak into lobby scroll.
  useEffect(() => {
    document.documentElement.classList.add('game-scroll-lock');
    document.body.classList.add('game-scroll-lock');
    document.getElementById('root')?.classList.add('game-scroll-lock');
    return () => {
      document.documentElement.classList.remove('game-scroll-lock');
      document.body.classList.remove('game-scroll-lock');
      document.getElementById('root')?.classList.remove('game-scroll-lock');
    };
  }, []);

  // Cleanup glow timer on unmount
  useEffect(() => {
    return () => {
      if (glowTimerRef.current) clearTimeout(glowTimerRef.current);
    };
  }, []);

  // Only a real rotation needs the iOS layout reset; ordinary resize must
  // preserve the live dice canvas and its animation state.
  useGameBanner(false);
  const [orientationKey, setOrientationKey] = useState(0);
  useEffect(() => {
    let raf = 0;
    let settleRaf = 0;
    const bump = () => {
      cancelAnimationFrame(raf);
      cancelAnimationFrame(settleRaf);
      raf = requestAnimationFrame(() => {
        settleRaf = requestAnimationFrame(() => setOrientationKey((k) => k + 1));
      });
    };
    window.addEventListener('orientationchange', bump);
    return () => {
      cancelAnimationFrame(raf);
      cancelAnimationFrame(settleRaf);
      window.removeEventListener('orientationchange', bump);
    };
  }, []);

  // Kast 1 is always rolled by the player (no auto-roll); this effect is kept
  // disabled so turns start on an empty table with the button at "Kast 1".
  useEffect(() => {
    if (!AUTO_FIRST_ROLL) return;
    if (!gameState || status !== 'playing') return;
    if (!isMyTurn) return;
    if (gameState.rollsLeft !== 3) return;
    if (localRolling || remoteRolling || gameState.isRolling) return;
    const key = `${gameState.currentPlayerIndex}-${gameState.round}`;
    if (autoRollRef.current === key || autoRollPendingRef.current === key) return;
    autoRollPendingRef.current = key;
    autoRollTimerRef.current = setTimeout(() => {
      autoRollTimerRef.current = null;
      autoRollPendingRef.current = null;
      const live = liveStateRef.current;
      if (!live.gameState || live.status !== 'playing') return;
      if (!live.isMyTurn || live.gameState.rollsLeft !== 3) return;
      if (`${live.gameState.currentPlayerIndex}-${live.gameState.round}` !== key) return;
      autoRollRef.current = key;
      Promise.resolve(rollFnRef.current())
        .then((ok) => {
          // roll() returns false when it was blocked (rolling guard still held
          // from the previous turn, stale snapshot, etc.). Retry a few times so
          // "Kast 1" never silently fails to fire.
          if (ok !== false) return;
          const tries = (autoRollRetryCountRef.current.get(key) ?? 0) + 1;
          autoRollRetryCountRef.current.set(key, tries);
          if (tries > 6) return;
          if (autoRollRef.current === key) autoRollRef.current = null;
          if (autoRollRetryTimerRef.current) clearTimeout(autoRollRetryTimerRef.current);
          autoRollRetryTimerRef.current = setTimeout(() => {
            autoRollRetryTimerRef.current = null;
            const l = liveStateRef.current;
            if (!l.gameState || l.status !== 'playing') return;
            if (!l.isMyTurn || l.gameState.rollsLeft !== 3) return;
            if (`${l.gameState.currentPlayerIndex}-${l.gameState.round}` !== key) return;
            autoRollRef.current = key;
            Promise.resolve(rollFnRef.current()).then((ok2) => {
              if (ok2 === false && autoRollRef.current === key) autoRollRef.current = null;
            });
          }, 350);
        });
    }, 300);

    return () => {
      if (autoRollTimerRef.current) {
        clearTimeout(autoRollTimerRef.current);
        autoRollTimerRef.current = null;
      }
      if (autoRollPendingRef.current === key) autoRollPendingRef.current = null;
    };
  }, [gameState?.currentPlayerIndex, gameState?.round, gameState?.rollsLeft, gameState?.isRolling, isMyTurn, localRolling, remoteRolling, status]);

  // Hard-reset auto-roll bookkeeping when the turn-key changes so a stale
  // success from a previous turn never blocks the next turn's auto-roll.
  const prevTurnKeyRef = useRef<string | null>(null);
  useEffect(() => {
    if (!gameState) return;
    const key = `${gameState.currentPlayerIndex}-${gameState.round}`;
    if (prevTurnKeyRef.current !== null && prevTurnKeyRef.current !== key) {
      DEBUG && console.log('[auto-roll] turn changed — clearing refs', {
        prev: prevTurnKeyRef.current,
        next: key,
      });
      // This effect runs AFTER the auto-roll effect in the same commit, so the
      // auto-roll may already have scheduled "Kast 1" for the NEW turn. Only
      // cancel a timer that belongs to an older turn — clearing the new one
      // left the player stuck on "Kast 1" (the auto-roll effect does not
      // re-run because its deps did not change again).
      if (autoRollPendingRef.current !== key) {
        if (autoRollTimerRef.current) {
          clearTimeout(autoRollTimerRef.current);
          autoRollTimerRef.current = null;
        }
        autoRollPendingRef.current = null;
      }
      if (autoRollRetryTimerRef.current) {
        clearTimeout(autoRollRetryTimerRef.current);
        autoRollRetryTimerRef.current = null;
      }
      autoRollRetryCountRef.current.clear();
      // autoRollRef stays as-is; fire-time guard checks against current key
    }
    prevTurnKeyRef.current = key;
  }, [gameState?.currentPlayerIndex, gameState?.round, gameState]);

  // Cleanup auto-roll timer on unmount
  useEffect(() => {
    return () => {
      if (autoRollTimerRef.current) clearTimeout(autoRollTimerRef.current);
      if (autoRollRetryTimerRef.current) clearTimeout(autoRollRetryTimerRef.current);
    };
  }, []);
  // Detect when turn changes to me and trigger transition overlay + glow.
  // prevPlayerRef gates so we never fire on first observation (load/rejoin).
  useEffect(() => {
    if (!gameState || status !== 'playing' || myPlayerIndex === null) return;
    const current = gameState.currentPlayerIndex;
    const prev = prevPlayerRef.current;
    prevPlayerRef.current = current;

    if (prev === null) return; // first observation — skip
    if (current === myPlayerIndex && prev !== myPlayerIndex) {
      setGlowActive(true);
      if (glowTimerRef.current) clearTimeout(glowTimerRef.current);
      glowTimerRef.current = setTimeout(() => setGlowActive(false), 2600);
    }
  }, [gameState?.currentPlayerIndex, status, myPlayerIndex]);

  // YatzyCelebration is now triggered on dice land via useYatzyCelebration
  // for both the local player and opponents (everyone sees the same dice state).

  // Safety net: if every category is filled but the server status never flips
  // to 'finished' (missed realtime event, failed RPC), the player would be
  // stuck on a dead board — also after an app restart, where gameOver is
  // derived from the server status. So we detect completion from the scoreboard
  // itself and treat the match as finished after a short grace period.
  const boardComplete = !!gameState && gameState.players.length > 0 &&
    gameState.players.every(p =>
      CATEGORIES.every(cat => {
        const v = (p.scores as Record<string, number | null | undefined>)[cat.id];
        return v !== undefined && v !== null;
      })
    );
  usePostMatchPreload(gameId ? `online:${gameId}` : null,
    gameState?.round, status === 'playing' && !!gameState &&
    !gameState.forfeitedBy && !gameState.forfeitedBySessionId);
  const [finishFallback, setFinishFallback] = useState(false);
  useEffect(() => {
    if (status === 'finished') return;
    if (!boardComplete) return;
    // A score still awaiting server confirmation may be rejected and rolled
    // back — never finish the match on an unconfirmed (optimistic) board.
    if (pendingCategory) return;
    const timer = setTimeout(() => setFinishFallback(true), 4000);
    return () => clearTimeout(timer);
  }, [status, boardComplete, pendingCategory]);

  const navigatedToResultsRef = useRef(false);
  const resultsLifetimeRef = useRef<object | null>(null);
  useEffect(() => {
    resultsLifetimeRef.current = {};
    navigatedToResultsRef.current = false;
    return () => { resultsLifetimeRef.current = null; };
  }, [gameId]);
  useEffect(() => {
    const matchDone = status === 'finished' || (finishFallback && boardComplete);

    if (matchDone && gameState && !navigatedToResultsRef.current) {
      navigatedToResultsRef.current = true;

      // M7: persist across remounts so navigating back to a finished match
      // (or hot reloads in dev) doesn't double-record local stats / friend
      // match rows. Server-side UPSERT (UNIQUE game_id) already dedupes
      // friend_match_results; recordGameResult also commits its own dedupe key.
      // IMPORTANT: this guard must only skip *stats recording* — navigation to
      // /results has to happen every time, otherwise re-entering a finished
      // match leaves the player stuck on the board.
      // Must survive app restarts (sessionStorage is wiped on relaunch, which
      // caused finished matches to be counted again after a crash/restart).
      const persistKey = gameId ? `stats-recorded:${gameId}` : null;
      let alreadyRecorded = statsRecordedRef.current;
      try {
        if (persistKey && (localStorage.getItem(persistKey) === '1' || sessionStorage.getItem(persistKey) === '1')) {
          alreadyRecorded = true;
        }
      } catch { /* storage unavailable — fall through */ }
      statsRecordedRef.current = true;


      const results = gameState.players.map(p => ({
        name: p.name,
        score: getTotalScore(p.scores),
        scores: p.scores,
      }));

      // System markers are not a player giving up — they mean the match was
      // closed automatically (timeout / cancelled lobby).
      const SYSTEM_END_MARKERS = ['Tidsgräns', 'Avbrutet', 'Ej accepterad'];
      const isSystemEnd = !gameState.forfeitedBySessionId && !!gameState.forfeitedBy && SYSTEM_END_MARKERS.includes(gameState.forfeitedBy);
      const isForfeit = !!gameState.forfeitedBy || !!gameState.forfeitedBySessionId;

      if (!alreadyRecorded && myPlayerIndex !== null && myPlayerIndex >= 0) {
        const me = gameState.players[myPlayerIndex];
        const myScore = results[myPlayerIndex]?.score ?? 0;
        const yatzys = (me?.scores as Record<string, number | null | undefined>)?.yatzy === 50 ? 1 : 0;

        if (isForfeit) {
          // A forfeited match is never counted in the statistics — neither as a
          // loss for the player who left nor as a win for the other one.
          if (gameId) trackFinishedEvent(`mp:${gameId}`, { won: false, draw: false, score: myScore, forfeit: true }, { gameId, gameMode: 'multiplayer' });
        } else {
          const topScore = Math.max(...results.map(r => r.score));
          const winnersAtTop = results.filter(r => r.score === topScore && topScore > 0).length;
          // A tie at the top is a draw — must NOT be counted as a win for
          // either player (server records winner_id = NULL in the same case).
          const isDraw = winnersAtTop > 1;
          const won = !isDraw && myScore === topScore && myScore > 0;
          const recorded = recordGameResult(myScore, won, yatzys, gameId ? `mp:${gameId}` : undefined);
          // Never mark a result before the atomic stats/key write succeeds.
          if (recorded && persistKey) {
            try { localStorage.setItem(persistKey, '1'); } catch { /* ledger still protects it */ }
          }
          if (recorded && gameId) trackFinishedEvent(`mp:${gameId}`, { won, draw: isDraw, score: myScore, forfeit: false }, { gameId, gameMode: 'multiplayer' });
        }


        // Save head-to-head friend stats — only host writes (avoids duplicates),
        // only for true 1v1 multiplayer matches.
        if (myPlayerIndex === 0 && gameState.players.length === 2 && gameId) {
          (async () => {
            try {
              const { data: rows } = await supabase
                .from('game_players')
                .select('player_index, session_id')
                .eq('game_id', gameId);
              const idMap = new Map<number, string>();
              (rows ?? []).forEach((r: any) => idMap.set(r.player_index, r.session_id));
              const p1 = gameState.players[0];
              const p2 = gameState.players[1];
              const s1 = results[0].score;
              const s2 = results[1].score;
              const id1 = idMap.get(0) ?? `anon-${gameId}-0`;
              const id2 = idMap.get(1) ?? `anon-${gameId}-1`;
              let winnerId: string | null = null;
              if (isForfeit) {
                if (gameState.forfeitedBySessionId) {
                  winnerId = gameState.forfeitedBySessionId === id1 ? id2
                    : gameState.forfeitedBySessionId === id2 ? id1 : null;
                } else {
                  winnerId = p1.name === gameState.forfeitedBy ? id2
                    : p2.name === gameState.forfeitedBy ? id1 : null;
                }
              } else if (s1 !== s2) {
                winnerId = s1 > s2 ? id1 : id2;
              }
              saveFriendMatchResult({
                gameId,
                player1: { id: id1, name: p1.name, score: s1 },
                player2: { id: id2, name: p2.name, score: s2 },
                winnerId,
              });
            } catch (err) {
              console.warn('[friend-stats] could not record match', err);
            }
          })();
        }
      }

      if (gameId) removeActiveGame(gameId);

      // Pass opponent info for rematch button (only true 1v1 multiplayer).
      // The lookup is best-effort and time-boxed: if the network stalls we still
      // navigate to /results instead of leaving the player on a dead board.
      (async () => {
        const lifetime = resultsLifetimeRef.current;
        let rematchOpponent: { sessionId: string; name: string } | undefined;
        if (myPlayerIndex !== null && gameState.players.length === 2 && gameId) {
          try {
            const lookup = supabase
              .from('game_players')
              .select('player_index, session_id, player_name')
              .eq('game_id', gameId);
            const res = await Promise.race([
              lookup,
              new Promise<null>((resolve) => setTimeout(() => resolve(null), 2500)),
            ]);
            const rows = (res as { data?: any[] } | null)?.data;
            const oppRow = (rows ?? []).find((r: any) => r.player_index !== myPlayerIndex);
            if (oppRow?.session_id && oppRow?.player_name) {
              rematchOpponent = { sessionId: oppRow.session_id, name: oppRow.player_name };
            }
          } catch { /* ignore — rematch button just won't appear */ }
        }
        if (!lifetime || resultsLifetimeRef.current !== lifetime) return;
        navigate('/results', {
          state: {
            results,
            isMultiplayer: true,
            rematchOpponent,
            gameId,
            ...(isForfeit
              ? isSystemEnd
                ? { forfeit: true, timedOut: true }
                : { forfeit: true, forfeitPlayerName: gameState.forfeitedBy,
                    forfeitPlayerIndex: gameState.forfeitedBySessionId
                      ? gameState.players.findIndex(p => p.sessionId === gameState.forfeitedBySessionId)
                      : undefined }
              : {}),
          },
          replace: true,
        });
      })();



    }
  }, [status, gameState, myPlayerIndex, navigate, finishFallback]);

  // "Väntar på …" only appears after a short pause, so it never flashes
  // in the dice area between throws when players play quickly.
  const waitingCandidate = !!gameState && diceTableEmpty && !isMyTurn && !gameState.gameOver
    && gameState.rollsLeft === 3 && !(localRolling || remoteRolling || gameState.isRolling);
  const [showWaitingText, setShowWaitingText] = useState(false);
  useEffect(() => {
    if (!waitingCandidate) { setShowWaitingText(false); return; }
    const id = setTimeout(() => setShowWaitingText(true), WAITING_TEXT_DELAY_MS);
    return () => clearTimeout(id);
  }, [waitingCandidate]);

  if (error) {
    return (
      <div className="app-screen flex items-center justify-center px-6 safe-top safe-bottom">
        <div className="text-center space-y-4 max-w-sm">
          <p className="text-destructive font-semibold">{error}</p>
          {gameState && <Button onClick={() => void retryConnection()}>{t('wrRetry')}</Button>}
          <button
            onClick={() => navigate('/')}
            className="px-6 py-3 rounded-2xl bg-primary text-primary-foreground font-display font-bold"
          >
            {t('backToMenu')}
          </button>
        </div>
      </div>
    );
  }

  if (!gameState) {
    return (
      <div className="app-screen flex items-center justify-center safe-top safe-bottom">
        <div className="text-center space-y-4">
          <div className="w-8 h-8 border-2 border-primary border-t-transparent rounded-full animate-spin mx-auto" />
          <p className="text-muted-foreground text-sm">{t('loadingGame')}</p>
          {/* Always offer an exit so a stalled load can never trap the player. */}
          <button
            onClick={() => navigate('/')}
            className="px-5 py-2.5 rounded-2xl bg-secondary text-secondary-foreground font-semibold text-sm"
          >
            {t('backToMenu')}
          </button>
        </div>
      </div>

    );
  }

  const currentPlayer = gameState.players[gameState.currentPlayerIndex];
  // Hide score suggestions for the whole roll (tap → server dice → landing) so cells never flash.
  // A chosen score keeps the turn until confirmed; other suggestions must not pulse meanwhile.
  const possibleScores = canShowOnlineScoreSuggestions({
    isMyTurn, localRolling, remoteRolling, rollPending, gameRolling: gameState.isRolling, pendingCategory,
    placementAwaitingTurn: scorePresentationRef.current !== null,
  }) ? getPossibleScores() : null;
  const canRoll = gameState.rollsLeft > 0 && isMyTurn && !locksPending && !rollPending && !pendingCategory && !forfeiting;
  // The table stays empty until the player's own Kast 1, so the same in-area
  // slot that shows "Väntar på …" on the opponent's turn tells the player to
  // start here. One helper decides which single text the area may carry.
  const diceAreaPrompt = getDiceAreaPrompt({
    isMyTurn,
    tableEmpty: diceTableEmpty,
    rollsLeft: gameState.rollsLeft,
    rolling: localRolling || remoteRolling || gameState.isRolling,
    gameOver: gameState.gameOver,
    waitingTextShown: showWaitingText,
  });

  const PLAYER_COLORS_HSL = [
    '155 60% 42%', // P1 green
    '350 65% 52%', // P2 red
    '210 70% 52%', // P3 blue
    '36 82% 52%', // P4 amber
  ];

  const PLAYER_COLORS = [
    { ring: 'ring-yatzy-player1', bg: 'bg-yatzy-player1', glow: 'shadow-[0_0_8px_hsl(155_60%_42%/0.5)]' },
    { ring: 'ring-yatzy-player2', bg: 'bg-yatzy-player2', glow: 'shadow-[0_0_8px_hsl(350_65%_52%/0.5)]' },
    { ring: 'ring-yatzy-player3', bg: 'bg-yatzy-player3', glow: 'shadow-[0_0_8px_hsl(210_70%_52%/0.5)]' },
    { ring: 'ring-yatzy-player4', bg: 'bg-yatzy-player4', glow: 'shadow-[0_0_8px_hsl(36_82%_52%/0.5)]' },
  ];

  const handleRoll = () => {
    roll();
    // Heavy "thud" when the dice settle (synced with 1500ms dice animation)
    setTimeout(() => { playDiceLandHaptic().catch(() => {}); }, 1350);
  };

  const handleSelectCategory = (categoryId: string) => {
    if (!isMyTurn) return;
    if (categoryId === 'yatzy') {
      const allSame = gameState.dice.every(d => d === gameState.dice[0]);
      if (allSame) {
        // Celebration shown when dice landed; just analytics + haptic here.
        trackEvent('yatzy_scored', undefined, { gameId: gameId ?? undefined, gameMode: 'multiplayer' });
        playSuccessHaptic().catch(() => {});
      } else {
        playLightHaptic().catch(() => {});
      }
    } else {
      playLightHaptic().catch(() => {});
    }
    selectCategory(categoryId as any);
  };

  const handleForfeit = async () => {
    // Just call the RPC — the status==='finished' effect handles stats + navigation
    try {
      await forfeitGame();
    } catch (err) {
      console.error('Forfeit failed:', err);
    }
  };

  const opponentName = myPlayerIndex !== null && gameState.players.length > 1
    ? gameState.players.filter((_, i) => i !== myPlayerIndex).map(p => p.name).join(', ')
    : undefined;

  return (
    <div
      key={orientationKey}
      className="ios-game-layout app-fixed-screen flex items-start justify-center overflow-hidden overscroll-none"
      style={{
        WebkitOverflowScrolling: 'auto',
        padding: '10px max(10px, env(safe-area-inset-right)) 0 max(10px, env(safe-area-inset-left))',
        boxSizing: 'border-box',
      }}
    >
      <QuickMatchTakeover gameId={gameId} />
      <QuickMatchOpponentNotice gameId={gameId} players={gameState.players as { name: string; badge?: string }[]} myIndex={myPlayerIndex} />
      <DiceInfoSheet
        open={infoIndex !== null}
        onClose={() => setInfoIndex(null)}
        name={infoIndex !== null ? (gameState.players[infoIndex]?.name ?? '') : ''}
        profile={infoIndex !== null ? (diceProfiles.get(infoIndex) ?? { isBot: false, tier: 'white', yatzyMatches: 0, inviteGold: false }) : undefined}
        stats={infoIndex !== null ? playerStats.get(infoIndex) : undefined}
        friendTarget={gameId && infoIndex !== null && infoIndex !== myPlayerIndex ? { gameId, index: infoIndex } : null}
        avatarUrl={infoIndex === null ? null : infoIndex === myPlayerIndex ? avatarUrl : gameAvatars.get(infoIndex) ?? null}
      />
      <YatzyCelebration
        show={showYatzyCelebration}
        celebrationId={gameState ? diceProfiles.get(gameState.currentPlayerIndex)?.celebration : null}
        onComplete={() => setShowYatzyCelebration(false)}
      />
      <motion.div
        className="ios-game-card mp-game relative flex w-full flex-col gap-2"
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4, ease: 'easeOut' }}
      >
        {gameCode && (
          <p className="text-center text-[9px] text-muted-foreground/50 font-mono tracking-wider mt-1">
            {t('codeLabel', { code: gameCode })}
          </p>
        )}

        <div className="mp-play-layout flex w-full max-w-full gap-1 items-start mt-[var(--game-top-gap-mp,40px)] mb-0">
          {/* Left: Scoreboard */}
          <div className="ios-score-zone flex flex-col gap-3 self-start">
            <div className="relative game-shadow-soft rounded-lg overflow-hidden">
              <ScoreBoard
                players={gameState.players}
                currentPlayerIndex={gameState.currentPlayerIndex}
                seenKey={gameId ? `${gameId}:${myPlayerIndex}` : undefined}
                myIndex={myPlayerIndex}
                possibleScores={possibleScores}
                onSelectCategory={handleSelectCategory}
                rollsLeft={gameState.rollsLeft}
                aiChosenCategory={pendingCategory}
                aiChosenPlayerIndex={pendingPlayerIndex}
                rememberedPlacement={scorePresentationRef.current
                  ? `${scorePresentationRef.current.playerIndex}:${scorePresentationRef.current.category}` : null}
                selectionDisabled={!isMyTurn || (rollPending && !localRolling)}
              />
              {waitingServer && showWait && !localRolling && (
                <div className="absolute inset-0 z-20 flex items-center justify-center bg-background/35 pointer-events-auto">
                  <div className="flex items-center gap-2 rounded-full bg-card/90 px-3 py-1.5 shadow-lg">
                    <Loader2 className="h-4 w-4 animate-spin text-primary" />
                    {slowServer && <span className="text-[11px] sb-fs-s font-medium text-foreground">{t('slowConnection')}</span>}
                  </div>
                </div>
              )}
            </div>
          </div>

          <div className="ios-side-zone flex w-[124px] max-[379px]:w-[108px] flex-shrink-0 flex-col gap-2 self-start">
            {/* Player indicators */}
            <div className="mp-player-names flex flex-col gap-1">
              {gameState.players.map((player, idx) => {
                const isCurrent = idx === gameState.currentPlayerIndex;
                const isMe = idx === myPlayerIndex;
                const color = PLAYER_COLORS[idx];
                const label = `P${idx + 1}`;
                const playerAvatar = isMe ? avatarUrl : gameAvatars.get(idx) ?? null;
                const showAvatar = !!playerAvatar;
                const hasFrame = !!getFrame(diceProfiles.get(idx)?.frame);
                return (
                  <motion.div
                    key={player.id}
                    className={`mp-player-row flex items-center gap-2.5 px-2 py-1 rounded-xl transition-all ${
                      isCurrent ? 'bg-secondary/80' : ''
                    }`}
                    onClick={() => { openPlayerInfo(idx); trackEvent('dice_info_opened', { from: 'name' }); }}
                    role="button"
                    animate={{ scale: 1 }}
                    transition={{ type: 'spring', stiffness: 300, damping: 20 }}
                  >
                    <div className="relative shrink-0 isolate">
                    <AvatarFrame id={diceProfiles.get(idx)?.frame} />
                    <div className={`relative w-5 h-5 rounded-full overflow-hidden ${showAvatar ? 'bg-secondary' : color.bg} ${hasFrame ? '' : `ring-2 ring-offset-2 ring-offset-background ${
                      isCurrent ? `${color.ring} ${color.glow}` : 'ring-transparent'
                    }`} ${!hasFrame && isMe && glowActive ? 'animate-pulse-gold' : ''} transition-all flex items-center justify-center`}>
                      {showAvatar ? (
                        <img src={playerAvatar ?? undefined} alt="" className="w-full h-full object-cover" />
                      ) : (
                        <span className="text-[8px] font-black text-white/90 leading-none">{label}</span>
                      )}
                    </div>
                    {player.badge && (
                      <span
                        className="absolute -bottom-1.5 -right-1.5 w-3 h-3 rounded-full bg-background border border-border flex items-center justify-center shadow-sm"
                        aria-label={player.badge === 'bot' ? 'Datorn' : 'Online'}
                      >
                        {player.badge === 'bot'
                          ? <Bot className="w-2 h-2 text-muted-foreground" strokeWidth={2.75} />
                          : <Globe className="w-2 h-2 text-primary" strokeWidth={2.75} />}
                      </span>
                    )}
                    </div>
                    <span className={`mp-player-name text-[10px] font-semibold truncate max-w-[80px] max-[379px]:max-w-[64px] ${
                      isCurrent ? 'text-foreground' : 'text-muted-foreground/50'
                    }`}>
                      {player.name}
                    </span>
                    {!isMe && player.badge !== 'bot' && presence[idx] !== undefined && (
                      <span
                        className={`w-2 h-2 rounded-full shrink-0 ${presence[idx] ? 'bg-game-success shadow-[0_0_5px_hsl(var(--game-success)/0.9)]' : 'bg-muted-foreground/40'}`}
                        aria-label={presence[idx] ? t('onlineNow') : undefined}
                      />
                    )}
                    {isCurrent && (
                      <motion.span
                        className="text-[9px] text-primary font-bold uppercase tracking-wider ml-auto"
                        initial={{ opacity: 0, x: -4 }}
                        animate={{ opacity: 1, x: 0 }}
                      >
                        ●
                      </motion.span>
                    )}
                  </motion.div>
                );
              })}
            </div>

            {/* Dice — tapping the opponent's dice shows their level */}
            <div
              className="mp-dice-column relative mt-2"
              onClick={!isMyTurn ? () => { openPlayerInfo(gameState.currentPlayerIndex); trackEvent('dice_info_opened', { from: 'dice' }); } : undefined}
            >
              <DiceArea
                onTableEmptyChange={setDiceTableEmpty}
                dice={gameState.dice}
                lockedDice={gameState.lockedDice}
                rollsLeft={gameState.rollsLeft}
                isRolling={localRolling || remoteRolling || (!isMyTurn && gameState.isRolling)}
                onToggleLock={isMyTurn ? (i: number) => { playLightHaptic().catch(() => {}); toggleLock(i); } : () => {}}
                compact
                spacing={0.85}
                playerIndex={gameState.currentPlayerIndex}
                skin={profileSkin(diceProfiles.get(gameState.currentPlayerIndex))}
                className="mt-0"
              />
              {showWaitingText && diceAreaPrompt === 'waiting' && (
                <div aria-live="polite" className="pointer-events-none absolute inset-0 z-[40] flex flex-col items-center justify-center gap-2.5 text-center text-primary">
                  <div className="px-1 text-[13px] font-semibold leading-tight break-words">
                    {t('waitingForOpponent', { name: gameState.players[gameState.currentPlayerIndex]?.name ?? '' })}
                  </div>
                  <div aria-hidden className="flex gap-1.5">
                    {[0, 1, 2].map((i) => (
                      <span key={i} className="h-[7px] w-[7px] rounded-full bg-primary animate-pulse" style={{ animationDelay: `${i * 0.2}s` }} />
                    ))}
                  </div>
                </div>
              )}
              {diceAreaPrompt === 'start' && (
                <div aria-live="polite" className="pointer-events-none absolute inset-0 z-[40] flex items-center justify-center text-center text-primary">
                  <div className="whitespace-pre-line px-1 text-[13px] font-semibold leading-tight break-words">
                    {t('startFirstRollHint')}
                  </div>
                </div>
              )}
            </div>

            {/* Quick Chat */}
            {gameId && (
              <div className="mp-chat-zone flex justify-center mt-2">
                <QuickChat
                  gameId={gameId}
                  myPlayerIndex={myPlayerIndex}
                  myName={(myPlayerIndex !== null ? gameState.players[myPlayerIndex]?.name : null) || getProfileName() || t('you')}
                  inline
                />
              </div>
            )}

            {/* Bottom: Roll + Home + Forfeit */}
            <div
              className="ios-action-zone flex flex-col items-center gap-2"
              style={{ isolation: 'isolate', marginTop: 'var(--mp-action-top-gap, 8px)' }}
            >
              {/* Glow wrapper around kasta button when turn just changed to me */}
              {/* The bubble sits outside the pulsing glow wrapper so the glow's
                  repaint can never move or shimmer it; the button is unchanged. */}
              <div className="relative">
                {gameState.rollsLeft > 0 && isMyTurn && (
                  <TurnIndicator
                    currentPlayerName={gameState.players[gameState.currentPlayerIndex]?.name ?? ''}
                    isMyTurn={true}
                    rollsLeft={gameState.rollsLeft}
                    // Own animation controls visibility; the server rolling flag
                    // can briefly lag and must not remount/reanimate this bubble.
                    isRolling={localRolling}
                    isAi={false}
                    playerIndex={gameState.currentPlayerIndex}
                    placement="left"
                    steady
                  />
                )}
              <div className={`relative rounded-full ${glowActive && isMyTurn ? 'animate-pulse-gold' : ''}`}>
                <button
                  type="button"
                  onPointerDown={(e) => {
                    e.stopPropagation();
                    pressedButtonRef.current = 'kasta';
                    try { (e.currentTarget as HTMLElement).setPointerCapture?.(e.pointerId); } catch { /* pointer already gone */ }
                  }}
                  onPointerUp={(e) => {
                    e.stopPropagation();
                    if (pressedButtonRef.current !== 'kasta') return;
                    pressedButtonRef.current = null;
                    // Use localRolling as the single source of truth on my turn —
                    // server is_rolling can lag/pulse and would block taps incorrectly.
                    if (canRoll && !localRolling) handleRoll();
                  }}
                  onPointerCancel={() => { pressedButtonRef.current = null; }}
                  onClick={(e) => { e.preventDefault(); e.stopPropagation(); }}
                  disabled={!canRoll || localRolling}
                  className={`mp-roll-button relative w-[88px] h-[88px] rounded-full font-display font-bold text-[16px] tracking-wide transition-colors duration-200 flex items-center justify-center active:scale-[0.94] ${
                    (canRoll || locksPending) && !localRolling
                      ? 'bg-gradient-to-b from-primary to-game-gold-dark text-primary-foreground shadow-[0_8px_32px_-4px_hsl(42_88%_52%/0.45),0_4px_16px_-2px_hsl(0_0%_0%/0.45)] kasta-pulse'
                      : 'bg-secondary text-muted-foreground shadow-none'
                  }`}
                  style={{ WebkitTapHighlightColor: 'transparent', touchAction: 'manipulation', zIndex: 1 }}
                >
                  <span className="pointer-events-none text-center leading-tight px-1">
                  {gameState.rollsLeft > 0 && isMyTurn && !(localRolling || remoteRolling || gameState.isRolling) && (
                    <span className="block text-[9px] font-medium leading-tight mb-1">{t('yourTurnLabel')}</span>
                  )}
                  {!isMyTurn ? (
                    <span className="flex flex-col items-center gap-0.5 leading-none">
                      <span className="text-[10px] font-medium opacity-80">P{gameState.currentPlayerIndex + 1}</span>
                      <span className="relative flex h-2 w-2">
                        <span
                          className="animate-ping absolute inline-flex h-full w-full rounded-full opacity-75"
                          style={{ backgroundColor: `hsl(${PLAYER_COLORS_HSL[gameState.currentPlayerIndex]})` }}
                        />
                        <span
                          className="relative inline-flex rounded-full h-2 w-2"
                          style={{ backgroundColor: `hsl(${PLAYER_COLORS_HSL[gameState.currentPlayerIndex]})` }}
                        />
                      </span>
                    </span>
                  ) : gameState.rollsLeft === 0
                    ? t('rollNoMore')
                    : gameState.rollsLeft === 3
                      ? t('roll1')
                      : gameState.rollsLeft === 2
                        ? t('roll2')
                        : t('rollLast')}
                  </span>
                </button>
              </div>
              </div>

              <div className="flex items-center justify-center gap-2 w-full mt-0" style={{ position: 'relative', zIndex: 2 }}>
                <button
                  type="button"
                  onPointerDown={(e) => {
                    e.stopPropagation();
                    pressedButtonRef.current = 'home';
                    try { (e.currentTarget as HTMLElement).setPointerCapture?.(e.pointerId); } catch { /* pointer already gone */ }
                  }}
                  onPointerUp={(e) => {
                    e.stopPropagation();
                    if (pressedButtonRef.current !== 'home') return;
                    pressedButtonRef.current = null;
                    navigate('/');
                  }}
                  onPointerCancel={() => { pressedButtonRef.current = null; }}
                  onClick={(e) => { e.preventDefault(); e.stopPropagation(); }}
                  className="game-nav-button inline-flex items-center justify-center px-2 min-w-[3.2rem] min-h-[32px] rounded-lg text-[10px] font-medium text-primary/85 bg-primary/10 border border-primary/25 active:bg-primary/20 transition-colors duration-200 whitespace-nowrap shadow-[0_2px_8px_-2px_hsl(0_0%_0%/0.4)]"
                  style={{ WebkitTapHighlightColor: 'transparent', touchAction: 'manipulation' }}
                  title={t('toMenu')}
                  aria-label={t('home')}
                >
                  <span className="pointer-events-none">{t('home')}</span>
                </button>
                <ForfeitButton
                  onConfirm={handleForfeit}
                  disabled={forfeiting || !!pendingCategory || localRolling || rollPending}
                  playerName={opponentName}
                  pressedButtonRef={pressedButtonRef}
                />
              </div>

            </div>
          </div>
        </div>
      </motion.div>
    </div>
  );
}
