import { act, renderHook, cleanup } from '@testing-library/react';
import { afterEach, expect, it, vi } from 'vitest';
import { useYatzyCelebration } from './useYatzyCelebration';
import type { GameState } from '@/types/yatzy';

afterEach(() => { cleanup(); vi.useRealTimers(); });

const state: GameState = {
  players: [{ id: 'one', name: 'Anna', scores: {} }], currentPlayerIndex: 0,
  dice: [3, 3, 3, 2, 1], lockedDice: [false, false, false, false, false],
  rollsLeft: 2, isRolling: false, gameOver: false, round: 1,
};

it('shows no bubble for an ordinary combination hand', () => {
  const { result, rerender } = renderHook(gs => useYatzyCelebration(gs), { initialProps: state });
  act(() => window.dispatchEvent(new Event('dice:landed')));
  expect(result.current).toEqual({ yatzyTrigger: 0 });
  // A full house ("kåk") must stay silent too.
  rerender({ ...state, dice: [3, 3, 3, 2, 2] });
  act(() => window.dispatchEvent(new Event('dice:landed')));
  expect(result.current).toEqual({ yatzyTrigger: 0 });
});

it('fires the Yatzy celebration exactly once for a landed five-of-a-kind hand', () => {
  const yatzy = { ...state, dice: [6, 6, 6, 6, 6] };
  const { result } = renderHook(gs => useYatzyCelebration(gs), { initialProps: yatzy });
  act(() => window.dispatchEvent(new Event('dice:landed')));
  expect(result.current.yatzyTrigger).toBe(1);
  act(() => window.dispatchEvent(new Event('dice:landed')));
  expect(result.current.yatzyTrigger).toBe(1);
});

it('retains an early landed Yatzy until its logical roll finishes, exactly once', () => {
  const yatzy = { ...state, dice: [6, 6, 6, 6, 6] };
  const { result, rerender } = renderHook(gs => useYatzyCelebration(gs), { initialProps: { ...yatzy, isRolling: true } });
  act(() => window.dispatchEvent(new Event('dice:landed')));
  expect(result.current.yatzyTrigger).toBe(0);
  rerender(yatzy);
  expect(result.current.yatzyTrigger).toBe(1);
  act(() => window.dispatchEvent(new Event('dice:landed')));
  expect(result.current.yatzyTrigger).toBe(1);
});

it('never uses an early landing for a different subsequent server hand', () => {
  const { result, rerender } = renderHook(gs => useYatzyCelebration(gs), { initialProps: { ...state, isRolling: true } });
  act(() => window.dispatchEvent(new Event('dice:landed')));
  rerender({ ...state, dice: [1, 2, 3, 4, 6] });
  expect(result.current.yatzyTrigger).toBe(0);
});

it('replays the same first Yatzy after a new game without deduplicating it as the old match', () => {
  const yatzy = { ...state, dice: [6, 6, 6, 6, 6] };
  const { result, rerender } = renderHook(gs => useYatzyCelebration(gs), { initialProps: yatzy });
  act(() => window.dispatchEvent(new Event('dice:landed')));
  expect(result.current.yatzyTrigger).toBe(1);
  rerender({ ...state, rollsLeft: 3 });
  rerender({ ...yatzy, isRolling: true });
  act(() => window.dispatchEvent(new Event('dice:landed')));
  rerender(yatzy);
  expect(result.current.yatzyTrigger).toBe(2);
});
