import { renderHook, waitFor } from '@testing-library/react';
import { beforeEach, expect, it, vi } from 'vitest';

const mocks = vi.hoisted(() => ({ rpc: vi.fn() }));
vi.mock('@/integrations/supabase/client', () => ({ supabase: { rpc: mocks.rpc } }));

import { usePlayerStats } from './gold-dice';

const row = (avg: number | null, best: number | null) => ({
  player_index: 1,
  is_bot: false,
  matches: 303,
  online_matches: 1,
  avg_score: avg,
  best_score: best,
  online_wins: 1,
  world_rank: 7,
});

beforeEach(() => { vi.clearAllMocks(); });

it('loads fresh combined scores when the player card refresh key changes', async () => {
  mocks.rpc.mockResolvedValueOnce({ data: [row(null, null)] });
  const { result, rerender } = renderHook(
    ({ refreshKey }) => usePlayerStats('game-1', refreshKey),
    { initialProps: { refreshKey: 'playing' } },
  );
  await waitFor(() => expect(result.current.get(1)?.onlineMatches).toBe(1));
  expect(result.current.get(1)?.avgScore).toBeNull();

  mocks.rpc.mockResolvedValueOnce({ data: [row(237, 337)] });
  rerender({ refreshKey: 'finished' });
  await waitFor(() => expect(result.current.get(1)?.bestScore).toBe(337));
  expect(result.current.get(1)?.avgScore).toBe(237);
  expect(mocks.rpc).toHaveBeenCalledTimes(2);
  expect(mocks.rpc).toHaveBeenNthCalledWith(2, 'get_player_stats', { p_game_id: 'game-1' });
});
