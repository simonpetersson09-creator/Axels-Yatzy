import { act, fireEvent, render, screen } from '@testing-library/react';
import { beforeEach, afterEach, expect, it, vi } from 'vitest';
const m = vi.hoisted(() => ({ action: vi.fn(), navigate: vi.fn(), onChange: { fn: () => {} } }));
vi.mock('react-router-dom', () => ({ useNavigate: () => m.navigate, useSearchParams: () => [new URLSearchParams()] }));
vi.mock('@/lib/waiting-room', () => ({ roomAction: m.action, savedWaitingSeat: () => null }));
vi.mock('@/lib/i18n', () => ({ useTranslation: () => ({ t: (k: string) => k, lang: 'sv' }) }));
vi.mock('@/lib/session', () => ({ getSessionId: () => 'me' }));
vi.mock('@/lib/notifications', () => ({ getPushPermissionState: async () => 'denied' }));
vi.mock('@/lib/waiting-room-welcome', () => ({ takeWaitingRoomWelcome: () => false }));
vi.mock('@/hooks/useWaitingRoomCountries', () => ({ useWaitingRoomCountries: () => ({}) }));
vi.mock('@/hooks/useWaitingRoomChat', () => ({ useWaitingRoomChat: () => ({ connected: true, bubbles: {}, send: async () => true }) }));
vi.mock('@/integrations/supabase/client', () => ({ supabase: { removeChannel: vi.fn(), channel: () => {
  const c = { on: (_: unknown, __: unknown, fn: () => void) => { m.onChange.fn = fn; return c; }, subscribe: () => c }; return c;
} } }));
import WaitingRoomPage from './WaitingRoomPage';
const snapshot = () => ({ error: null, server_now: new Date().toISOString(), countdown_at: null, mine: { id: 'seat', session_id: 'me', player_name: 'Me', seat: 2, present: true, ready: false, game_id: null }, players: [] });
beforeEach(() => {
  vi.useFakeTimers(); m.action.mockReset(); m.navigate.mockReset();
  HTMLDialogElement.prototype.showModal = function () { this.setAttribute('open', ''); };
  HTMLDialogElement.prototype.close = function () { this.removeAttribute('open'); };
});
afterEach(() => { vi.clearAllTimers(); vi.useRealTimers(); });
it('retry repeats failed initial join and obtains a seat', async () => {
  m.action.mockRejectedValueOnce(new Error('offline')).mockResolvedValue(snapshot());
  render(<WaitingRoomPage />);
  await act(async () => {});
  fireEvent.click(screen.getByText('wrRetry'));
  await act(async () => {});
  expect(m.action.mock.calls.slice(0,2).map(c => c[0])).toEqual(['join','join']);
  expect(screen.getByText('wrBeReady')).toBeInTheDocument();
});
it('unmount invalidates queued reads and sends no stale presence commands', async () => {
  let resolve: (value: unknown) => void = () => {};
  m.action.mockImplementationOnce(() => new Promise(r => { resolve = r; })).mockResolvedValue(snapshot());
  const view = render(<WaitingRoomPage />);
  await act(async () => {});
  await act(async () => { await vi.advanceTimersByTimeAsync(10000); });
  view.unmount();
  await act(async () => { resolve(snapshot()); });
  expect(m.action.mock.calls.map(c => c[0])).toEqual(['join', 'away']);
  expect(m.action.mock.calls[1][1]).toEqual({ seatId: 'seat' });
  expect(m.navigate).not.toHaveBeenCalled();
});
it('coalesces repeated sync requests while a request is pending', async () => {
  m.action.mockResolvedValue(snapshot()); render(<WaitingRoomPage />); await act(async () => {});
  let resolve: (value: unknown) => void = () => {};
  m.action.mockImplementationOnce(() => new Promise(r => { resolve = r; }));
  await act(async () => { m.onChange.fn(); await vi.advanceTimersByTimeAsync(100); });
  await act(async () => { for (let i=0;i<30;i++) m.onChange.fn(); });
  await act(async () => { resolve(snapshot()); await vi.advanceTimersByTimeAsync(100); });
  expect(m.action.mock.calls.filter(c => c[0] === 'sync')).toHaveLength(2);
});
it('reads at the countdown deadline rather than every second and keeps the heartbeat fallback', async () => {
  const start = snapshot();
  const counting = { ...start, countdown_at: new Date().toISOString() };
  m.action.mockResolvedValue(counting);
  render(<WaitingRoomPage />); await act(async () => {});
  await act(async () => { await vi.advanceTimersByTimeAsync(3000); });
  expect(m.action.mock.calls.filter(c => c[0] === 'sync')).toHaveLength(0);
  m.action.mockResolvedValue({ ...counting, mine: { ...start.mine, game_id: 'server-game' } });
  await act(async () => { await vi.advanceTimersByTimeAsync(100); });
  expect(m.action.mock.calls.filter(c => c[0] === 'sync')).toHaveLength(1);
  expect(m.navigate).toHaveBeenCalledWith('/multiplayer-game?gameId=server-game', { replace: true });
  await act(async () => { await vi.advanceTimersByTimeAsync(1900); });
  expect(m.action.mock.calls.filter(c => c[0] === 'heartbeat')).toHaveLength(1);
});it('back arrow and leave button ask the same question, and staying keeps the seat', async () => {
  m.action.mockResolvedValue(snapshot());
  render(<WaitingRoomPage />); await act(async () => {});
  fireEvent.click(screen.getByText('wrLeave'));
  await act(async () => {});
  expect(screen.getByText('wrExitQuestion')).toBeInTheDocument();
  expect(screen.queryByText('wrLeaveQuestion')).not.toBeInTheDocument();
  // The red leave button keeps you in the room, so the "you go to the start page" hint must not show.
  expect(screen.queryByText('wrKeepSeatHint')).not.toBeInTheDocument();
  fireEvent.click(screen.getByText('wrKeepSeat'));
  await act(async () => {});
  expect(m.navigate).not.toHaveBeenCalled();
  expect(m.action.mock.calls.map(c => c[0])).not.toContain('leave');
  fireEvent.click(screen.getByLabelText('back'));
  await act(async () => {});
  expect(screen.getByText('wrExitQuestion')).toBeInTheDocument();
  // From the back arrow the stay option sends you to the start page, so the hint must explain that.
  expect(screen.getByText('wrKeepSeatHint')).toBeInTheDocument();
  fireEvent.click(screen.getByText('wrKeepSeat'));
  await act(async () => {});
  expect(m.navigate).toHaveBeenCalledWith('/');
});
