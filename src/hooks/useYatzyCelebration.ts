import { useState, useRef, useEffect } from 'react';
import { GameState } from '@/types/yatzy';

/**
 * Watches landed dice and fires the Yatzy celebration only.
 *
 * The combination medals ("Kåk", "Fyrtal", "Liten stege" ...) that used to pop
 * up in the middle of the scoreboard were removed on the owner's request on
 * 30 November 2026, so nothing but a five-of-a-kind hand shows an effect.
 */
export function useYatzyCelebration(gameState: GameState | null) {
  const [yatzyTrigger, setYatzyTrigger] = useState(0);
  const stateRef = useRef<GameState | null>(gameState);
  stateRef.current = gameState;
  const celebratedKeyRef = useRef<string | null>(null);
  const pendingLandingRef = useRef<string | null>(null);
  const processLandingRef = useRef<(() => void) | null>(null);
  const rollKey = (gs: GameState) => `${gs.currentPlayerIndex}:${gs.round}:${gs.rollsLeft}:${gs.dice.join(',')}`;

  // A Yatzy belongs to the landed roll, never the next throw or player's turn.
  useEffect(() => {
    // Timer completion is not a new throw: retain its matching landed event.
    if (gameState && !gameState.isRolling && pendingLandingRef.current === rollKey(gameState)) {
      processLandingRef.current?.();
      return;
    }
    pendingLandingRef.current = null;
    if (gameState?.isRolling || gameState?.rollsLeft === 3) celebratedKeyRef.current = null;
  }, [gameState?.isRolling, gameState?.currentPlayerIndex, gameState?.round, gameState?.rollsLeft]);

  // React the moment the dice have visibly come to rest on screen (the dice
  // engine fires `dice:landed`), never on a timer — so the celebration neither
  // beats slow server dice nor lags behind fast ones.
  useEffect(() => {
    const onLanded = () => {
      const gs = stateRef.current;
      if (!gs || gs.rollsLeft >= 3 || gs.gameOver) return;
      if (gs.isRolling) {
        pendingLandingRef.current = rollKey(gs);
        return;
      }
      pendingLandingRef.current = null;
      const key = rollKey(gs);
      if (celebratedKeyRef.current === key) return;
      celebratedKeyRef.current = key;
      const dice = gs.dice;
      const isYatzy = dice.length === 5 && dice.every(d => d === dice[0]) && dice[0] !== 0;
      if (isYatzy) setYatzyTrigger(t => t + 1);
    };
    processLandingRef.current = onLanded;
    window.addEventListener('dice:landed', onLanded);
    return () => { processLandingRef.current = null; window.removeEventListener('dice:landed', onLanded); };
  }, []);

  return { yatzyTrigger };
}
