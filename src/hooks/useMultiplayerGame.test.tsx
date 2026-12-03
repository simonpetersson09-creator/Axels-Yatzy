import { act, renderHook } from '@testing-library/react';
import { beforeEach, afterEach, describe, expect, it, vi } from 'vitest';
const m = vi.hoisted(() => ({ rpc: vi.fn(), from: vi.fn(), action: vi.fn(), roll: vi.fn() }));
vi.mock('@/integrations/supabase/client', () => ({ supabase: {
  rpc: m.rpc, from: m.from, removeChannel: vi.fn(),
  channel: () => { const c = { on: () => c, subscribe: () => c, send: vi.fn() }; return c; },
} }));
vi.mock('@/lib/session', () => ({ getSessionId: () => 'me', requireClaimedDevice: async () => 'device' }));
vi.mock('@/lib/multiplayer-actions', () => ({ directRpc: m.roll, invokeDeviceAction: m.action }));
vi.mock('@/lib/i18n', () => ({ t: (key: string) => key }));
vi.mock('@/lib/analytics', () => ({ trackEvent: vi.fn() }));
vi.mock('@/lib/notifications', () => ({ clearGameNotifications: vi.fn() }));
import { useMultiplayerGame } from './useMultiplayerGame';
import { trackEvent } from '@/lib/analytics';
import { diceAwait } from '@/components/dice-engine/await-store';
let game: Record<string, unknown>;
let failReads = false;
const players = [{ id: 'p1', player_name: 'Me', player_index: 0, scores: {}, is_bot: false, session_id: 'me' }, { id: 'p2', player_name: 'Other', player_index: 1, scores: {}, is_bot: false, session_id: 'other' }];
beforeEach(() => {
  vi.useFakeTimers(); failReads = false;
  vi.mocked(trackEvent).mockClear();
  vi.spyOn(document, 'visibilityState', 'get').mockReturnValue('visible');
  players[0] = { id: 'p1', player_name: 'Me', player_index: 0, scores: {}, is_bot: false, session_id: 'me' };
  game = { id: 'game', game_code: 'ABCDEF', status: 'playing', current_player_index: 0, dice: [1,1,1,1,1], locked_dice: [false,false,false,false,false], rolls_left: 3, round: 1, updated_at: '2026-10-24T12:00:00Z' };
  m.rpc.mockReset().mockImplementation(async (name: string) => ({ data: name === 'validate_game_session' ? { valid: true, player_index: 0 } : true, error: null }));
  m.from.mockReset().mockImplementation((table: string) => {
    const response = () => Promise.resolve(failReads ? { data: null, error: { message: 'offline' } } : { data: table === 'games' ? { ...game } : players, error: null });
    const q = { select: () => q, eq: () => q, order: response, single: response, maybeSingle: () => Promise.resolve(failReads ? { data: null, error: { message: 'offline' } } : { data: table === 'games' ? { ...game } : players[0], error: null }) }; return q;
  });
  m.roll.mockReset(); m.action.mockReset();
});
afterEach(() => { vi.clearAllTimers(); vi.useRealTimers(); vi.restoreAllMocks(); });
async function joined() {
  const hook = renderHook(() => useMultiplayerGame());
  await act(async () => { await hook.result.current.rejoinGame('game'); });
  return hook;
}
describe('authoritative multiplayer recovery', () => {
  it('lands a successful response at 10600ms even after the 8000ms deadline while recovery reads fail', async () => {
    const { result, unmount } = await joined();
    failReads = true;
    let release: (value: unknown) => void = () => {};
    m.roll.mockImplementation(() => new Promise(resolve => { release = resolve; }));
    await act(async () => { void result.current.roll(); await vi.advanceTimersByTimeAsync(10600); });
    expect(result.current.rollPending).toBe(true);
    await act(async () => { release({ data: { success: true, dice: [2,3,4,5,6], rolls_left: 2 }, error: null }); });
    expect(result.current.gameState?.dice).toEqual([2,3,4,5,6]);
    expect(result.current.rollPending).toBe(false);
    expect(diceAwait.active).toBe(false);
    expect(trackEvent).toHaveBeenCalledWith('play_dice_result_timing', expect.objectContaining({
      result_source: 'rpc', result_received_ms: 10600,
      result_to_landing_signal_ms: 0, landing_signal_ms: 10600,
    }), { gameId: 'game', gameMode: 'multiplayer' });
    await act(async () => { await vi.advanceTimersByTimeAsync(750); });
    expect(result.current.localRolling).toBe(false);
    expect(result.current.error).toBeNull();
    expect(m.roll).toHaveBeenCalledTimes(1);
    unmount();
  });
  it('ignores an original late response after recovery already settled and a newer roll landed', async () => {
    const { result, unmount } = await joined();
    let release: (value: unknown) => void = () => {};
    m.roll.mockImplementationOnce(() => new Promise(resolve => { release = resolve; }))
      .mockResolvedValue({ data: { success: true, dice: [6,5,4,3,2], rolls_left: 1 }, error: null });
    await act(async () => { void result.current.roll(); await vi.advanceTimersByTimeAsync(10); });
    game = { ...game, rolls_left: 2, dice: [2,3,4,5,6] };
    await act(async () => { await vi.advanceTimersByTimeAsync(4500); });
    await act(async () => { void result.current.roll(); await vi.advanceTimersByTimeAsync(2200); });
    await act(async () => { release({ data: { success: true, dice: [2,3,4,5,6], rolls_left: 2 }, error: null }); });
    expect(result.current.gameState?.dice).toEqual([6,5,4,3,2]);
    expect(result.current.gameState?.rollsLeft).toBe(1);
    expect(m.roll).toHaveBeenCalledTimes(2);
    unmount();
  });
  it('ignores a late successful roll after the view changed to another match', async () => {
    const { result, unmount } = await joined();
    let release: (value: unknown) => void = () => {};
    m.roll.mockImplementation(() => new Promise(resolve => { release = resolve; }));
    await act(async () => { void result.current.roll(); await vi.advanceTimersByTimeAsync(8500); });
    game = { ...game, id: 'new-game', dice: [4,4,4,4,4], rolls_left: 2 };
    await act(async () => { await result.current.rejoinGame('new-game'); });
    await act(async () => { release({ data: { success: true, dice: [2,3,4,5,6], rolls_left: 2 }, error: null }); await vi.advanceTimersByTimeAsync(750); });
    expect(result.current.gameId).toBe('new-game');
    expect(result.current.gameState?.dice).toEqual([4,4,4,4,4]);
    expect(result.current.gameState?.rollsLeft).toBe(2);
    expect(vi.mocked(trackEvent).mock.calls.filter(call => call[0] === 'play_dice_result_timing')).toHaveLength(0);
    unmount();
  });
  it('blocks another roll after the recovery deadline until the live request answers', async () => {
    const { result, unmount } = await joined();
    let release: (value: unknown) => void = () => {};
    m.roll.mockImplementation(() => new Promise(resolve => { release = resolve; }));
    let completed: boolean | undefined;
    await act(async () => { void result.current.roll().then(value => { completed = value; }); await vi.advanceTimersByTimeAsync(29000); });
    expect(completed).toBe(false);
    expect(result.current.localRolling).toBe(false);
    expect(result.current.rollPending).toBe(true);
    await act(async () => { await expect(result.current.roll()).resolves.toBe(false); });
    expect(m.roll).toHaveBeenCalledTimes(1);
    unmount();
  });
  it('recovers a committed roll when its request answers after the recovery deadline', async () => {
    const { result, unmount } = await joined();
    let release: (value: unknown) => void = () => {};
    m.roll.mockImplementation(() => new Promise(resolve => { release = resolve; }));
    await act(async () => { void result.current.roll(); await vi.advanceTimersByTimeAsync(29000); });
    expect(result.current.rollPending).toBe(true);
    game = { ...game, rolls_left: 2, dice: [2,3,4,5,6] };
    await act(async () => { release({ data: { success: true, dice: [2,3,4,5,6], rolls_left: 2 }, error: null }); });
    expect(result.current.gameState?.rollsLeft).toBe(2);
    expect(result.current.gameState?.dice).toEqual([2,3,4,5,6]);
    expect(result.current.rollPending).toBe(false);
    expect(m.roll).toHaveBeenCalledTimes(1);
    unmount();
  });
  it('releases a timed-out roll after the live request rejects and server state reloads', async () => {
    const { result, unmount } = await joined();
    let reject: (reason: Error) => void = () => {};
    m.roll.mockImplementationOnce(() => new Promise((_, fail) => { reject = fail; }))
      .mockResolvedValue({ data: { success: true, dice: [2,3,4,5,6], rolls_left: 2 }, error: null });
    await act(async () => { void result.current.roll(); await vi.advanceTimersByTimeAsync(29000); });
    expect(result.current.rollPending).toBe(true);
    await act(async () => { reject(new TypeError('Load failed')); });
    expect(result.current.rollPending).toBe(false);
    expect(result.current.gameState?.rollsLeft).toBe(3);
    await act(async () => { void result.current.roll(); await vi.advanceTimersByTimeAsync(2200); });
    expect(m.roll).toHaveBeenCalledTimes(2);
    expect(result.current.gameState?.dice).toEqual([2,3,4,5,6]);
    unmount();
  });
  it('aborts a lock-wait roll after same-game resubscription', async () => {
    game = { ...game, rolls_left: 2 };
    const { result, unmount } = await joined();
    let release!: (value: unknown) => void;
    m.roll.mockImplementation(() => new Promise(resolve => { release = resolve; }));
    await act(async () => { void result.current.toggleLock(0); await vi.advanceTimersByTimeAsync(250); });
    let rolling!: Promise<boolean>;
    await act(async () => { rolling = result.current.roll(); });
    await act(async () => { await result.current.rejoinGame('game'); });
    await act(async () => { release({ data: { success: true }, error: null }); await vi.advanceTimersByTimeAsync(10); });
    expect(m.roll.mock.calls.filter(call => call[0] === 'client_roll')).toHaveLength(0);
    await expect(rolling).resolves.toBe(false);
    unmount();
  });
  it('does not retry a pending lock after the app enters background', async () => {
    game = { ...game, rolls_left: 2 };
    const { result, unmount } = await joined();
    m.roll.mockImplementation(() => new Promise(() => {}));
    await act(async () => { result.current.toggleLock(0); await vi.advanceTimersByTimeAsync(250); });
    vi.spyOn(document, 'visibilityState', 'get').mockReturnValue('hidden');
    await act(async () => { document.dispatchEvent(new Event('visibilitychange')); await vi.advanceTimersByTimeAsync(4500); });
    expect(m.roll).toHaveBeenCalledTimes(1);
    unmount();
  });
  it('does not retry a score after a slow check passes the 12 second deadline', async () => {
    game = { ...game, rolls_left: 0, dice: [6,6,6,6,6] };
    const { result, unmount } = await joined();
    m.roll.mockImplementation(() => new Promise(() => {}));
    const normalFrom = m.from.getMockImplementation();
    let releaseCheck: (value: unknown) => void = () => {};
    m.from.mockImplementation((table: string) => {
      const q = { select: (columns: string) => columns === 'scores' ? q : normalFrom?.(table).select(columns), eq: () => q,
        maybeSingle: () => new Promise(resolve => { releaseCheck = resolve; }) };
      return table === 'game_players' ? q : normalFrom?.(table);
    });
    await act(async () => { void result.current.selectCategory('yatzy'); await vi.advanceTimersByTimeAsync(4000); });
    await act(async () => { await vi.advanceTimersByTimeAsync(8100); releaseCheck({ data: { scores: {} }, error: null }); });
    expect(m.roll).toHaveBeenCalledTimes(1);
    unmount();
  });
  it('sends one presence request for coalesced resume events and suppresses hidden intervals', async () => {
    const { unmount } = await joined();
    m.rpc.mockClear();
    vi.spyOn(document, 'visibilityState', 'get').mockReturnValue('hidden');
    await act(async () => { document.dispatchEvent(new Event('visibilitychange')); await vi.advanceTimersByTimeAsync(15000); });
    expect(m.rpc.mock.calls.filter(([name]) => name === 'heartbeat')).toHaveLength(0);
    vi.spyOn(document, 'visibilityState', 'get').mockReturnValue('visible');
    await act(async () => { document.dispatchEvent(new Event('visibilitychange')); window.dispatchEvent(new Event('pageshow')); await vi.advanceTimersByTimeAsync(200); });
    expect(m.rpc.mock.calls.filter(([name]) => name === 'heartbeat')).toHaveLength(1);
    unmount();
  });
  it('keeps a pending presence request owned across reconnect and interval ticks', async () => {
    m.rpc.mockImplementation((name: string) => name === 'heartbeat' ? new Promise(() => {})
      : Promise.resolve({ data: name === 'validate_game_session' ? { valid: true, player_index: 0 } : true, error: null }));
    const { unmount } = await joined();
    await act(async () => { window.dispatchEvent(new Event('pageshow')); await vi.advanceTimersByTimeAsync(16000); });
    expect(m.rpc.mock.calls.filter(([name]) => name === 'heartbeat')).toHaveLength(1);
    unmount();
  });
  it('keeps the original current lock request without overlapping a retry after four seconds', async () => {
    game = { ...game, rolls_left: 2 };
    const { result, unmount } = await joined();
    m.roll.mockImplementation(() => new Promise(() => {}));
    await act(async () => { result.current.toggleLock(0); await vi.advanceTimersByTimeAsync(4250); });
    expect(m.roll).toHaveBeenCalledTimes(1);
    unmount();
  });
  it('sends the exact turn and roll guard and refreshes a stale rejection', async () => {
    game = { ...game, rolls_left: 2 };
    const { result } = await joined();
    m.roll.mockImplementation(async () => {
      game = { ...game, rolls_left: 1, locked_dice: [false,true,false,false,false], updated_at: '2026-10-24T12:01:00Z' };
      return { data: { success: false, stale_command: true }, error: new Error('stale lock command') };
    });
    await act(async () => { result.current.toggleLock(0); await vi.advanceTimersByTimeAsync(300); });
    expect(m.roll).toHaveBeenCalledTimes(1);
    expect(m.roll.mock.calls[0]?.[0]).toBe('client_set_locks_guarded');
    expect(m.roll.mock.calls[0]?.[2]).toMatchObject({ p_expected_round: 1, p_expected_rolls_left: 2, p_expected_player_index: 0 });
    expect(result.current.gameState?.rollsLeft).toBe(1);
    expect(result.current.gameState?.lockedDice).toEqual([false,true,false,false,false]);
    expect(result.current.locksPending).toBe(false);
  });
  it.each([false, true])('roll carries the displayed full lock batch after Load failed while refresh is delayed (previous lock applied: %s)', async (previousLockApplied) => {
    game = { ...game, rolls_left: 2, dice: [6, 2, 3, 4, 5] };
    const { result } = await joined();
    let releaseRead: (value: unknown) => void = () => {};
    const delayedRead = new Promise(resolve => { releaseRead = resolve; });
    const normalFrom = m.from.getMockImplementation();
    m.from.mockImplementation((table: string) => {
      if (table !== 'games') return normalFrom?.(table);
      const q = { select: () => q, eq: () => q, single: () => delayedRead };
      return q;
    });
    m.roll.mockImplementation(async (name: string, _fallback: string, args: { p_locked: boolean[] }) => {
      if (name === 'client_set_locks_guarded') {
        if (previousLockApplied) game = { ...game, locked_dice: args.p_locked };
        return { data: null, error: new TypeError('Load failed') };
      }
      game = { ...game, locked_dice: args.p_locked, dice: [6, 3, 4, 5, 6], rolls_left: 1 };
      return { data: { success: true, dice: game.dice, rolls_left: 1 }, error: null };
    });
    await act(async () => {
      result.current.toggleLock(0);
      await vi.advanceTimersByTimeAsync(250);
    });
    expect(result.current.locksPending).toBe(false);
    expect(result.current.gameState?.lockedDice).toEqual([true, false, false, false, false]);
    await act(async () => { void result.current.roll(); await vi.advanceTimersByTimeAsync(2200); });
    const rollCalls = m.roll.mock.calls.filter(([name]) => name === 'client_roll');
    expect(rollCalls).toHaveLength(1);
    expect(rollCalls[0]?.[2].p_locked).toEqual([true, false, false, false, false]);
    expect(result.current.gameState?.rollsLeft).toBe(1);
    expect(result.current.gameState?.dice).toEqual([6, 3, 4, 5, 6]);
    await act(async () => { releaseRead({ data: { ...game }, error: null }); });
  });
  it('failed first roll restores three rolls and never permits scoring', async () => {
    m.roll.mockResolvedValue({ data: null, error: new Error('Load failed') });
    const { result } = await joined();
    await act(async () => { void result.current.roll(); await vi.advanceTimersByTimeAsync(2200); });
    expect(result.current.gameState?.rollsLeft).toBe(3);
    expect(result.current.rollPending).toBe(false);
    expect(result.current.getPossibleScores()).toBeNull();
    await act(async () => { await result.current.selectCategory('yatzy'); });
    expect(m.roll).toHaveBeenCalledTimes(1);
  });
  it('failed refresh keeps scores blocked until a successful retry restores server state', async () => {
    const { result } = await joined(); failReads = true;
    m.roll.mockResolvedValue({ data: null, error: new Error('offline') });
    await act(async () => { void result.current.roll(); await vi.advanceTimersByTimeAsync(2200); });
    expect(result.current.rollPending).toBe(true);
    expect(result.current.getPossibleScores()).toBeNull();
    await act(async () => { await result.current.selectCategory('ones'); });
    expect(m.roll).toHaveBeenCalledTimes(1);
    failReads = false;
    await act(async () => { await result.current.retryConnection(); });
    expect(result.current.gameState?.rollsLeft).toBe(3);
    expect(result.current.rollPending).toBe(false);
  });
  it('lost roll response recovers the committed server dice without sending another roll', async () => {
    const { result } = await joined();
    m.roll.mockImplementation(() => new Promise(() => {}));
    await act(async () => { void result.current.roll(); await vi.advanceTimersByTimeAsync(10); });
    game = { ...game, rolls_left: 2, dice: [6,6,6,6,6] };
    await act(async () => { await vi.advanceTimersByTimeAsync(4500); });
    expect(result.current.gameState?.dice).toEqual([6,6,6,6,6]);
    expect(result.current.gameState?.rollsLeft).toBe(2);
    expect(result.current.getPossibleScores()?.yatzy).toBe(50);
    expect(m.roll).toHaveBeenCalledTimes(1);
  });
  it('resends the roll once when the connection drops before the server saw it', async () => {
    const { result } = await joined();
    m.roll.mockRejectedValueOnce(new Error('Load failed'))
      .mockResolvedValue({ data: { success: true, dice: [2, 3, 4, 5, 6], rolls_left: 2 }, error: null });
    await act(async () => { void result.current.roll(); await vi.advanceTimersByTimeAsync(10); });
    await act(async () => { await vi.advanceTimersByTimeAsync(4500); });
    expect(m.roll).toHaveBeenCalledTimes(2);
    expect(result.current.gameState?.dice).toEqual([2, 3, 4, 5, 6]);
    expect(result.current.gameState?.rollsLeft).toBe(2);
    expect(result.current.error).toBeNull();
  });
  it('an original roll overtaken by its resend lands on the resent result instead of rolling twice', async () => {
    const { result } = await joined();
    m.roll.mockResolvedValueOnce({ data: { success: false, stale_command: true, stale_roll: true, dice: [2, 3, 4, 5, 6], rolls_left: 2, round: 1, current_player_index: 0 }, error: new Error('roll already applied') });
    await act(async () => { void result.current.roll(); await vi.advanceTimersByTimeAsync(10); });
    await act(async () => { await vi.advanceTimersByTimeAsync(4500); });
    expect(m.roll).toHaveBeenCalledTimes(1);
    expect(m.roll.mock.calls[0][2]).toMatchObject({ p_expected_rolls_left: 3 });
    expect(result.current.gameState?.dice).toEqual([2, 3, 4, 5, 6]);
    expect(result.current.gameState?.rollsLeft).toBe(2);
    expect(result.current.error).toBeNull();
  });

  it('a resent roll names its roll count and lands on the original when the server already rolled', async () => {
    const { result } = await joined();
    m.roll.mockRejectedValueOnce(new Error('Load failed'))
      .mockResolvedValue({ data: { success: false, stale_command: true, stale_roll: true, dice: [4, 4, 4, 4, 4], rolls_left: 2, round: 1, current_player_index: 0 }, error: new Error('roll already applied') });
    await act(async () => { void result.current.roll(); await vi.advanceTimersByTimeAsync(10); });
    await act(async () => { await vi.advanceTimersByTimeAsync(4500); });
    expect(m.roll).toHaveBeenCalledTimes(2);
    expect(m.roll.mock.calls[0][2]).toMatchObject({ p_expected_rolls_left: 3 });
    expect(m.roll.mock.calls[1][2]).toMatchObject({ p_expected_rolls_left: 3 });
    expect(result.current.gameState?.dice).toEqual([4, 4, 4, 4, 4]);
    expect(result.current.gameState?.rollsLeft).toBe(2);
    expect(result.current.error).toBeNull();
  });
  it('never resends when the dropped roll already reached the server', async () => {
    const { result } = await joined();
    m.roll.mockRejectedValue(new Error('Load failed'));
    await act(async () => { void result.current.roll(); await vi.advanceTimersByTimeAsync(10); });
    game = { ...game, rolls_left: 2, dice: [6, 6, 6, 6, 6] };
    await act(async () => { await vi.advanceTimersByTimeAsync(4500); });
    expect(m.roll).toHaveBeenCalledTimes(1);
    expect(result.current.gameState?.dice).toEqual([6, 6, 6, 6, 6]);
    expect(result.current.gameState?.rollsLeft).toBe(2);
  });
  it('forfeit stays on playing state until acceptance and rejects duplicate taps', async () => {
    const { result } = await joined();
    let resolve: (value: unknown) => void = () => {};
    m.action.mockImplementation(() => new Promise(r => { resolve = r; }));
    await act(async () => { void result.current.forfeitGame(); void result.current.forfeitGame(); });
    expect(result.current.status).toBe('playing'); expect(result.current.forfeiting).toBe(true);
    expect(m.action).toHaveBeenCalledTimes(1);
    await act(async () => { resolve({ data: { success: true, game_ended: false }, error: null }); });
    expect(result.current.status).toBe('finished');
    expect(result.current.gameState?.forfeitedBySessionId).toBe('me');
  });
  it('duplicate host start taps send exactly one live start request', async () => {
    const { result } = await joined();
    let release: (value: unknown) => void = () => {};
    m.roll.mockImplementation(() => new Promise(resolve => { release = resolve; }));
    await act(async () => { void result.current.startGame(); void result.current.startGame(); });
    expect(m.roll).toHaveBeenCalledTimes(1);
    await act(async () => { release({data:{success:true},error:null}); });
  });
  it('failed forfeit never presents a finished match', async () => {
    m.action.mockRejectedValue(new Error('offline'));
    const { result } = await joined();
    await act(async () => { await result.current.forfeitGame(); });
    expect(result.current.status).toBe('playing');
    expect(result.current.gameState?.forfeitedBySessionId ?? null).toBeNull();
    expect(result.current.forfeiting).toBe(false);
    expect(result.current.error).toBeNull();
    expect(result.current.forfeitError).toBe(true);
    expect(trackEvent).toHaveBeenCalledWith('mp_issue', expect.objectContaining({ kind: 'forfeit_failed', err: 'offline' }), expect.anything());
  });
  it('lost response recovers a server-accepted forfeit without sending twice', async () => {
    const { result } = await joined();
    m.action.mockImplementation(async () => {
      game = { ...game, status: 'finished', forfeited_by: 'Me', forfeited_by_session_id: 'me' };
      throw new Error('Load failed');
    });
    await act(async () => { await result.current.forfeitGame(); });
    expect(result.current.status).toBe('finished');
    expect(result.current.gameState?.forfeitedBySessionId).toBe('me');
    expect(result.current.forfeitError).toBe(false);
    expect(m.action).toHaveBeenCalledOnce();
    expect(vi.mocked(trackEvent).mock.calls.filter(([event]) => event === 'mp_issue')).toEqual([]);
  });
  it('recovers an early quick-match forfeit from the replaced seat', async () => {
    game = { ...game, is_quick_match: true };
    const { result } = await joined();
    m.action.mockImplementation(async () => {
      players[0] = { ...players[0], is_bot: true, session_id: 'bot:replacement' };
      throw new Error('Load failed');
    });
    await act(async () => { await result.current.forfeitGame(); });
    expect(game.status).toBe('playing');
    expect(result.current.status).toBe('finished');
    expect(result.current.gameState?.forfeitedBySessionId).toBe('me');
    expect(m.action).toHaveBeenCalledOnce();
    expect(vi.mocked(trackEvent).mock.calls.filter(([event]) => event === 'mp_issue')).toEqual([]);
  });
  it('waits for authoritative reconciliation before logging a failed exit', async () => {
    const { result } = await joined();
    m.action.mockRejectedValue(new Error('offline'));
    const normalFrom = m.from.getMockImplementation();
    let release: (value: unknown) => void = () => {};
    const read = new Promise(resolve => { release = resolve; });
    m.from.mockImplementation((table: string) => {
      if (table !== 'games') return normalFrom?.(table);
      const q = { select: () => q, eq: () => q, single: () => read };
      return q;
    });
    let pending: Promise<void> = Promise.resolve();
    await act(async () => { pending = result.current.forfeitGame(); });
    expect(vi.mocked(trackEvent).mock.calls.filter(([event]) => event === 'mp_issue')).toEqual([]);
    await act(async () => {
      release({ data: { ...game, status: 'finished', forfeited_by_session_id: 'me' }, error: null });
      await pending;
    });
    expect(result.current.status).toBe('finished');
    expect(vi.mocked(trackEvent).mock.calls.filter(([event]) => event === 'mp_issue')).toEqual([]);
  });
  it('keeps a recovered exit taking 4000ms visible as slow, not failed', async () => {
    const { result } = await joined();
    m.action.mockImplementation(async () => {
      await new Promise(resolve => setTimeout(resolve, 4000));
      game = { ...game, status: 'finished', forfeited_by_session_id: 'me' };
      throw new Error('lost response');
    });
    await act(async () => { void result.current.forfeitGame(); await vi.advanceTimersByTimeAsync(4000); });
    expect(result.current.status).toBe('finished');
    const issues = vi.mocked(trackEvent).mock.calls.filter(([event]) => event === 'mp_issue');
    expect(issues).toHaveLength(1);
    expect(issues[0]?.[1]).toMatchObject({ kind: 'forfeit_slow', ms: 4000 });
  });
  it('keeps a directly accepted exit taking 4000ms visible as slow', async () => {
    const { result } = await joined();
    m.action.mockImplementation(async () => {
      await new Promise(resolve => setTimeout(resolve, 4000));
      return { data: { success: true }, error: null };
    });
    await act(async () => { void result.current.forfeitGame(); await vi.advanceTimersByTimeAsync(4000); });
    expect(result.current.status).toBe('finished');
    expect(trackEvent).toHaveBeenCalledWith('mp_issue', expect.objectContaining({ kind: 'forfeit_slow', ms: 4000 }), expect.anything());
  });
  it('failed reconciliation stays on the board and blocks a blind manual retry', async () => {
    const { result } = await joined(); failReads = true;
    m.action.mockRejectedValue(new Error('offline'));
    await act(async () => { await result.current.forfeitGame(); });
    await act(async () => { await result.current.forfeitGame(); });
    expect(result.current.status).toBe('playing');
    expect(result.current.error).toBeNull();
    expect(result.current.forfeitError).toBe(true);
    expect(m.action).toHaveBeenCalledOnce();
    failReads = false;
    m.action.mockResolvedValue({ data: { success: true }, error: null });
    await act(async () => { await result.current.forfeitGame(); });
    expect(m.action).toHaveBeenCalledTimes(2);
    expect(result.current.status).toBe('finished');
  });
  it('manual retry reads the accepted forfeit before attempting another request', async () => {
    const { result } = await joined();
    m.action.mockRejectedValue(new Error('offline'));
    await act(async () => { await result.current.forfeitGame(); });
    game = { ...game, status: 'finished', forfeited_by_session_id: 'me' };
    await act(async () => { await result.current.forfeitGame(); });
    expect(result.current.status).toBe('finished');
    expect(m.action).toHaveBeenCalledOnce();
  });
  it('a late success after timeout clears the retry error without another request', async () => {
    const { result } = await joined();
    let resolve: (value: unknown) => void = () => {};
    m.action.mockImplementation(() => new Promise(r => { resolve = r; }));
    await act(async () => { void result.current.forfeitGame(); await vi.advanceTimersByTimeAsync(8_000); });
    expect(result.current.status).toBe('playing');
    expect(result.current.forfeitError).toBe(true);
    await act(async () => { resolve({ data: { success: true }, error: null }); });
    expect(result.current.status).toBe('finished');
    expect(result.current.forfeitError).toBe(false);
    expect(m.action).toHaveBeenCalledOnce();
  });
  it('late playing snapshots cannot reopen an accepted exit', async () => {
    const { result } = await joined();
    m.action.mockResolvedValue({ data: { success: true, game_ended: false }, error: null });
    await act(async () => { await result.current.forfeitGame(); await result.current.retryConnection(); });
    expect(result.current.status).toBe('finished');
    expect(result.current.gameState?.forfeitedBySessionId).toBe('me');
  });
  it('manual forfeit retry never overlaps a still-live request after its UI timeout', async () => {
    const { result } = await joined();
    let release: (value: unknown) => void = () => {};
    m.action.mockImplementation(() => new Promise(resolve => { release = resolve; }));
    await act(async () => { void result.current.forfeitGame(); await vi.advanceTimersByTimeAsync(8000); });
    expect(result.current.forfeitError).toBe(true);
    await act(async () => { await result.current.forfeitGame(); });
    expect(m.action).toHaveBeenCalledTimes(1);
    await act(async () => { release({data:{success:true},error:null}); });
    expect(result.current.status).toBe('finished');
  });
  it('preserves another player’s server-confirmed forfeit instead of attributing it to me', async () => {
    const { result } = await joined();
    m.action.mockImplementation(async () => {
      game = { ...game, status: 'finished', forfeited_by: 'Other', forfeited_by_session_id: 'other' };
      throw new Error('offline');
    });
    await act(async () => { await result.current.forfeitGame(); });
    expect(result.current.status).toBe('finished');
    expect(result.current.gameState?.forfeitedBySessionId).toBe('other');
    expect(result.current.forfeitError).toBe(false);
    expect(vi.mocked(trackEvent).mock.calls.filter(([event]) => event === 'mp_issue')).toEqual([]);
  });
  it('pending last score never exposes a confirmed finished board or permits another action', async () => {
    game = { ...game, rolls_left: 0, dice: [6,6,6,6,6] };
    const { result } = await joined();
    let resolve: (value: unknown) => void = () => {};
    m.roll.mockImplementation(() => new Promise(r => { resolve = r; }));
    await act(async () => { void result.current.selectCategory('yatzy'); await vi.advanceTimersByTimeAsync(900); });
    expect(result.current.pendingCategory).toBe('yatzy');
    await act(async () => { await result.current.roll(); await result.current.selectCategory('ones'); });
    expect(m.roll).toHaveBeenCalledTimes(1);
    await act(async () => { resolve({ data: { success: true, score: 50 }, error: null }); });
    expect(result.current.pendingCategory).toBeNull();
  });
  it('failed score and failed refresh restore the previous board and keep actions blocked', async () => {
    game = { ...game, rolls_left: 0, dice: [6,6,6,6,6] };
    const { result } = await joined();
    failReads = true; m.roll.mockResolvedValue({ data: null, error: new Error('offline') });
    await act(async () => { void result.current.selectCategory('yatzy'); await vi.advanceTimersByTimeAsync(15000); });
    expect(result.current.gameState?.players[0].scores.yatzy).toBeUndefined();
    expect(result.current.gameState?.dice).toEqual([6,6,6,6,6]);
    expect(result.current.rollPending).toBe(true); expect(result.current.getPossibleScores()).toBeNull();
    failReads = false;
    await act(async () => { await result.current.retryConnection(); });
    expect(result.current.rollPending).toBe(false);
    expect(result.current.getPossibleScores()?.yatzy).toBe(50);
  });
});