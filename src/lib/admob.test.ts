import { beforeEach, afterEach, describe, expect, it, vi } from 'vitest';

const native = vi.hoisted(() => ({ platform: 'ios', handlers: new Map<string, Set<() => void>>(), show: vi.fn(async () => {}), showRewarded: vi.fn(async () => ({})), prepareRewarded: vi.fn(async () => ({})), banner: { show: vi.fn(async () => {}), hide: vi.fn(async () => {}), resume: vi.fn(async () => {}), remove: vi.fn(async () => {}) }, loadAppOpen: vi.fn(async () => {}), appOpenLoaded: false }));
vi.mock('@capacitor/core', () => ({ Capacitor: {
  getPlatform: () => native.platform, isNativePlatform: () => true, isPluginAvailable: () => true,
} }));
const diagnostics = vi.hoisted(() => ({ trackEvent: vi.fn(), prepare: vi.fn(async () => {}) }));
vi.mock('@/lib/analytics', () => ({ trackEvent: diagnostics.trackEvent }));
vi.mock('@capacitor-community/admob', () => ({
  AdmobConsentStatus: { REQUIRED: 'REQUIRED' },
  InterstitialAdPluginEvents: { Dismissed: 'dismissed', FailedToShow: 'failed' },
  BannerAdSize: { BANNER: 'BANNER', MEDIUM_RECTANGLE: 'MEDIUM_RECTANGLE', ADAPTIVE_BANNER: 'ADAPTIVE_BANNER' }, BannerAdPosition: { BOTTOM_CENTER: 'BOTTOM_CENTER' },
  BannerAdPluginEvents: { Loaded: 'b_loaded', FailedToLoad: 'b_failed', AdImpression: 'b_impression', SizeChanged: 'b_size', Opened: 'b_opened', Closed: 'b_closed' },
  RewardAdPluginEvents: { Showed: 'r_showed', Rewarded: 'r_reward', Dismissed: 'r_dismissed', FailedToShow: 'r_failed' },
  AdMob: {
    requestConsentInfo: async () => ({ canRequestAds: true }),
    initialize: async () => {}, prepareInterstitial: diagnostics.prepare, showInterstitial: native.show,
    prepareRewardVideoAd: native.prepareRewarded, showRewardVideoAd: native.showRewarded,
    isAppOpenLoaded: async () => ({ value: native.appOpenLoaded }),
    loadAppOpen: async () => { await native.loadAppOpen(); native.appOpenLoaded = true; },
    showAppOpen: async () => {},
    showBanner: native.banner.show, hideBanner: native.banner.hide, resumeBanner: native.banner.resume, removeBanner: native.banner.remove,
    showPrivacyOptionsForm: async () => { throw new Error('privacy form failed'); },
    discardPrivacyCaches: async () => ({ privacyCacheVersion: 1 }),
    getConsentEligibility: async () => ({ canRequestAds: false }),
    addListener: async (event: string, handler: () => void) => {
      const handlers = native.handlers.get(event) ?? new Set();
      handlers.add(handler);
      native.handlers.set(event, handlers);
      return { remove: async () => { handlers.delete(handler); } };
    },
  },
}));
const emit = (event: string) => native.handlers.get(event)?.forEach((handler) => handler());

// Existing ad scenarios exercise players who have already finished a match.
beforeEach(() => {
  localStorage.clear();
  localStorage.setItem('yatzy-player-stats', JSON.stringify({ gamesPlayed: 1, completedGames: 1 }));
});

describe.each(['ios', 'android'])('%s first-match App Open protection', (platform) => {
  beforeEach(() => {
    vi.resetModules(); vi.useFakeTimers(); native.platform = platform;
    native.loadAppOpen.mockClear(); native.appOpenLoaded = false;
    localStorage.clear();
  });
  afterEach(() => { vi.clearAllTimers(); vi.useRealTimers(); native.platform = 'ios'; });

  it('does not load or show App Open before the first completed match', async () => {
    const m = await import('./admob');
    expect(await m.preloadAppOpenAd()).toBe(false);
    expect(await m.showAppOpenAd()).toBe(false);
    expect(native.loadAppOpen).not.toHaveBeenCalled();
  });

  it('allows App Open from game two after exactly one completed match', async () => {
    const { recordGameResult, getRankedGames } = await import('./local-stats');
    expect(recordGameResult(200, true, 0, 'first-match')).toBe(true);
    expect(getRankedGames()).toBe(1);
    const m = await import('./admob');
    expect(await m.showAppOpenAd()).toBe(true);
    expect(native.loadAppOpen).toHaveBeenCalledOnce();
  });

  it('an abandoned first match does not unlock App Open', async () => {
    const { recordGameResult, getRankedGames } = await import('./local-stats');
    expect(recordGameResult(20, false, 0, 'abandoned-first-match', false)).toBe(false);
    expect(getRankedGames()).toBe(0);
    const m = await import('./admob');
    expect(await m.showAppOpenAd()).toBe(false);
    expect(native.loadAppOpen).not.toHaveBeenCalled();
  });

  it('waits up to 12 seconds for a slow start ad, then lets the player through', async () => {
    const { recordGameResult } = await import('./local-stats');
    recordGameResult(200, true, 0, 'first-match');
    native.loadAppOpen.mockImplementationOnce(() => new Promise<void>((res) => setTimeout(res, 20_000)));
    const m = await import('./admob');
    // The start-ad flow pulls the waiting-room module in dynamically; warm it
    // with the real clock so the fake-clock phase only has to run the ad timeout.
    vi.useRealTimers();
    await import('./waiting-room');
    vi.useFakeTimers();
    let result: boolean | undefined;
    void m.showAppOpenAd().then((shown) => { result = shown; });
    await vi.advanceTimersByTimeAsync(8_000);
    expect(result).toBeUndefined();
    await vi.advanceTimersByTimeAsync(4_000);
    expect(result).toBe(false);
    await vi.advanceTimersByTimeAsync(8_000);
  });
});

describe.each(['ios', 'android'])('%s post-match interstitial', (platform) => {
  beforeEach(() => {
    diagnostics.trackEvent.mockClear(); diagnostics.prepare.mockReset(); diagnostics.prepare.mockResolvedValue(undefined);
    vi.resetModules(); vi.useFakeTimers(); native.handlers.clear(); native.platform = platform;
    native.show.mockReset(); native.show.mockResolvedValue(undefined);
  });
  afterEach(() => { vi.clearAllTimers(); vi.useRealTimers(); native.platform = 'ios'; });

  it('skips an unprepared ad immediately', async () => {
    const m = await import('./admob');
    expect(await m.showPostMatchInterstitial()).toBe('unavailable');
    expect(native.show).not.toHaveBeenCalled();
    await vi.advanceTimersByTimeAsync(0);
    expect(diagnostics.trackEvent).toHaveBeenCalledWith('ad_result', expect.objectContaining({ kind: 'postMatch', result: 'skipped', reason: 'not_loaded' }));
    expect(diagnostics.trackEvent).toHaveBeenCalledWith('ad_opportunity', expect.objectContaining({ kind: 'postMatch', source: 'exit', result: 'skipped', reason: 'not_loaded', attempt_id: expect.any(String) }));
  });

  it('reloads a cached interstitial only when it would expire within the requested freshness', async () => {
    const m = await import('./admob');
    expect(await m.preloadInterstitial()).toBe(true);
    await vi.advanceTimersByTimeAsync(31 * 60_000);
    expect(await m.preloadInterstitial()).toBe(true);
    expect(diagnostics.prepare).toHaveBeenCalledOnce();
    expect(await m.preloadInterstitial(15 * 60_000)).toBe(true);
    expect(diagnostics.prepare).toHaveBeenCalledTimes(2);
  });

  it('re-prepares a failed interstitial when the network returns, without presenting', async () => {
    diagnostics.prepare.mockRejectedValueOnce(new Error('offline'));
    const m = await import('./admob');
    expect(await m.preloadInterstitial()).toBe(false);
    window.dispatchEvent(new Event('online'));
    await vi.advanceTimersByTimeAsync(0);
    expect(diagnostics.prepare).toHaveBeenCalledTimes(2);
    window.dispatchEvent(new Event('online'));
    await vi.advanceTimersByTimeAsync(0);
    expect(diagnostics.prepare).toHaveBeenCalledTimes(2);
    expect(native.show).not.toHaveBeenCalled();
  });

  it('records no-fill without presenting an ad', async () => {
    diagnostics.prepare.mockRejectedValueOnce(new Error('No ad to show'));
    const m = await import('./admob');
    expect(await m.preloadInterstitial()).toBe(false);
    await vi.advanceTimersByTimeAsync(0);
    expect(diagnostics.trackEvent).toHaveBeenCalledWith('ad_result', expect.objectContaining({ kind: 'interstitial', result: 'load_failed', reason: 'No ad to show', loadId: expect.any(String) }));
    expect(native.show).not.toHaveBeenCalled();
  });

  it('records pending reuse and timeout without a second SDK load', async () => {
    diagnostics.prepare.mockImplementationOnce(() => new Promise(() => {}));
    const m = await import('./admob');
    const first = m.preloadInterstitial();
    await vi.advanceTimersByTimeAsync(0);
    const second = m.preloadInterstitial();
    let settled = false;
    const shown = m.showPostMatchInterstitial({ matchKey: 'test-match', action: 'home' }).finally(() => { settled = true; });
    await vi.advanceTimersByTimeAsync(m.POST_MATCH_LOAD_WAIT_MS - 100);
    expect(settled).toBe(false);
    await vi.advanceTimersByTimeAsync(100);
    expect(await shown).toBe('unavailable');
    await vi.advanceTimersByTimeAsync(10_000);
    expect(await first).toBe(false);
    expect(await second).toBe(false);
    await vi.dynamicImportSettled();
    expect(diagnostics.prepare).toHaveBeenCalledOnce();
    expect(diagnostics.trackEvent).toHaveBeenCalledWith('ad_result', expect.objectContaining({ result: 'load_reused_pending' }));
    expect(diagnostics.trackEvent).toHaveBeenCalledWith('ad_result', expect.objectContaining({ kind: 'postMatch', result: 'skipped', reason: 'still_loading', matchKey: 'test-match', action: 'home' }));
    expect(diagnostics.trackEvent).toHaveBeenCalledWith('ad_opportunity', expect.objectContaining({ kind: 'postMatch', source: 'home', result: 'skipped', reason: 'still_loading' }));
    expect(diagnostics.trackEvent).toHaveBeenCalledWith('ad_result', expect.objectContaining({ result: 'load_failed', reason: 'prepare_timeout' }));
  });

  it('holds navigation until dismissal and suppresses a second start ad', async () => {
    const m = await import('./admob');
    await m.preloadInterstitial();
    let settled = false;
    const pending = m.showPostMatchInterstitial().then(r => { settled = true; return r; });
    await vi.advanceTimersByTimeAsync(0);
    expect(native.show).toHaveBeenCalledOnce();
    await vi.advanceTimersByTimeAsync(60_000);
    expect(settled).toBe(false);
    expect(await m.showOptionalRewarded()).toBe('busy');
    expect(await m.showPostMatchInterstitial()).toBe('busy');
    emit('dismissed');
    expect(await pending).toBe('shown');
    expect(await m.showAppOpenAd()).toBe(false);
  });

  it('retains ownership of a slow native show until it closes', async () => {
    native.show.mockReturnValue(new Promise(() => {}));
    const m = await import('./admob');
    await m.preloadInterstitial();
    const pending = m.showPostMatchInterstitial();
    await vi.advanceTimersByTimeAsync(30_000);
    expect(await m.showPostMatchInterstitial()).toBe('busy');
    emit('dismissed');
    expect(await pending).toBe('shown');
  });

  it('native show failure returns failed, without any XP event', async () => {
    native.show.mockRejectedValue(new Error('no fill'));
    const m = await import('./admob');
    await m.preloadInterstitial();
    expect(await m.showPostMatchInterstitial()).toBe('failed');
    expect(await m.showAppOpenAd()).toBe(false);
  });
});

describe('optional ad completion for XP', () => {
  beforeEach(() => { native.platform = 'ios'; vi.resetModules(); vi.useFakeTimers(); native.handlers.clear(); native.show.mockReset(); native.show.mockResolvedValue(undefined); });
  afterEach(() => { vi.clearAllTimers(); vi.useRealTimers(); });

  it('waits for dismissal, then permits exactly one 1 XP reward', async () => {
    const { showOptionalInterstitial } = await import('./admob');
    const reward = vi.fn();
    const pending = showOptionalInterstitial().then((result) => {
      if (result === 'shown') reward(1);
      return result;
    });
    await vi.advanceTimersByTimeAsync(0);
    expect(native.show).toHaveBeenCalledOnce();
    await vi.advanceTimersByTimeAsync(30_000);
    expect(reward).not.toHaveBeenCalled();
    expect(await showOptionalInterstitial()).toBe('busy');
    emit('dismissed');
    expect(await pending).toBe('shown');
    expect(reward).toHaveBeenCalledExactlyOnceWith(1);
    emit('dismissed');
    expect(reward).toHaveBeenCalledOnce();
  });

  it('does not permit XP when presentation fails after resolving', async () => {
    const { showOptionalInterstitial } = await import('./admob');
    const reward = vi.fn();
    const pending = showOptionalInterstitial().then((result) => {
      if (result === 'shown') reward(1);
      return result;
    });
    await vi.advanceTimersByTimeAsync(0);
    emit('failed');
    expect(await pending).toBe('failed');
    expect(reward).not.toHaveBeenCalled();
  });
});
describe('iOS rewarded XP ad', () => {
  beforeEach(() => {
    native.platform = 'ios';
    vi.resetModules(); vi.useFakeTimers(); native.handlers.clear();
    native.showRewarded.mockReset(); native.showRewarded.mockReturnValue(new Promise(() => {})); native.prepareRewarded.mockReset(); native.prepareRewarded.mockResolvedValue({});
  });
  afterEach(() => { vi.clearAllTimers(); vi.useRealTimers(); });

  it('gives exactly one reward only after the SDK reward event', async () => {
    const { showOptionalRewarded } = await import('./admob');
    const reward = vi.fn();
    const pending = showOptionalRewarded().then((r) => { if (r === 'rewarded') reward(1); return r; });
    await vi.advanceTimersByTimeAsync(0);
    expect(native.showRewarded).toHaveBeenCalledOnce();
    expect(await showOptionalRewarded()).toBe('busy');
    emit('r_reward'); emit('r_reward');
    emit('r_dismissed');
    expect(await pending).toBe('rewarded');
    emit('r_reward'); emit('r_dismissed');
    expect(reward).toHaveBeenCalledExactlyOnceWith(1);
  });

  it('closing before the reward is earned gives no XP', async () => {
    const { showOptionalRewarded } = await import('./admob');
    const pending = showOptionalRewarded();
    await vi.advanceTimersByTimeAsync(0);
    emit('r_dismissed');
    await vi.advanceTimersByTimeAsync(2000);
    expect(await pending).toBe('not_earned');
  });

  it('load failure returns failed and frees the button', async () => {
    native.prepareRewarded.mockRejectedValue(new Error('no fill'));
    const { showOptionalRewarded } = await import('./admob');
    expect(await showOptionalRewarded()).toBe('failed');
    expect(native.showRewarded).not.toHaveBeenCalled();
    native.prepareRewarded.mockResolvedValue({});
    const again = showOptionalRewarded();
    await vi.advanceTimersByTimeAsync(0);
    expect(native.showRewarded).toHaveBeenCalledOnce();
    emit('r_failed');
    expect(await again).toBe('failed');
  });

  it('start ad is suppressed right after returning from the rewarded ad', async () => {
    const { showOptionalRewarded, showAppOpenAd } = await import('./admob');
    const pending = showOptionalRewarded();
    await vi.advanceTimersByTimeAsync(0);
    emit('r_reward'); emit('r_dismissed');
    await pending;
    expect(await showAppOpenAd()).toBe(false);
  });
});

describe('Android rewarded XP ad', () => {
  beforeEach(() => {
    vi.resetModules(); vi.useFakeTimers(); native.handlers.clear(); native.platform = 'android';
    native.showRewarded.mockReset(); native.showRewarded.mockReturnValue(new Promise(() => {}));
    native.prepareRewarded.mockReset(); native.prepareRewarded.mockResolvedValue({});
  });
  afterEach(() => { vi.clearAllTimers(); vi.useRealTimers(); native.platform = 'ios'; });

  it('uses the Android test rewarded unit and rewards exactly once', async () => {
    const { showOptionalRewarded } = await import('./admob');
    const pending = showOptionalRewarded();
    await vi.advanceTimersByTimeAsync(0);
    expect(native.prepareRewarded).toHaveBeenCalledWith(expect.objectContaining({ adId: 'ca-app-pub-3940256099942544/5224354917' }));
    expect(await showOptionalRewarded()).toBe('busy');
    emit('r_showed'); emit('r_reward'); emit('r_reward'); emit('r_dismissed');
    expect(await pending).toBe('rewarded');
  });

  it('reward arriving just after close still counts once', async () => {
    const { showOptionalRewarded } = await import('./admob');
    const pending = showOptionalRewarded();
    await vi.advanceTimersByTimeAsync(0);
    emit('r_showed'); emit('r_dismissed');
    await vi.advanceTimersByTimeAsync(300);
    emit('r_reward');
    await vi.advanceTimersByTimeAsync(2000);
    expect(await pending).toBe('rewarded');
  });

  it('early close gives no XP', async () => {
    const { showOptionalRewarded } = await import('./admob');
    const pending = showOptionalRewarded();
    await vi.advanceTimersByTimeAsync(0);
    emit('r_showed'); emit('r_dismissed');
    await vi.advanceTimersByTimeAsync(2000);
    expect(await pending).toBe('not_earned');
  });

  it('timeout → late open → earned reward gives exactly 1 XP', async () => {
    const { showOptionalRewarded, setLateRewardHandler } = await import('./admob');
    const xp = vi.fn();
    setLateRewardHandler(() => xp(1));
    const first = showOptionalRewarded();
    await vi.advanceTimersByTimeAsync(20_000);
    expect(await first).toBe('pending'); // no XP for the timeout itself
    expect(xp).not.toHaveBeenCalled();
    expect(await showOptionalRewarded()).toBe('busy'); // old attempt still owns the SDK
    emit('r_showed');
    await vi.advanceTimersByTimeAsync(30_000);
    emit('r_reward'); emit('r_reward'); emit('r_dismissed');
    await vi.advanceTimersByTimeAsync(2000);
    expect(xp).toHaveBeenCalledExactlyOnceWith(1);
    setLateRewardHandler(null);
  });

  it('timeout and late close without reward give no XP', async () => {
    const { showOptionalRewarded, setLateRewardHandler } = await import('./admob');
    const xp = vi.fn();
    setLateRewardHandler(xp);
    const first = showOptionalRewarded();
    await vi.advanceTimersByTimeAsync(20_000);
    expect(await first).toBe('pending');
    emit('r_showed'); emit('r_dismissed');
    await vi.advanceTimersByTimeAsync(2000);
    expect(xp).not.toHaveBeenCalled();
    setLateRewardHandler(null);
  });

  it('late events from an old attempt never reach the next attempt', async () => {
    const { showOptionalRewarded, setLateRewardHandler } = await import('./admob');
    const late = vi.fn();
    setLateRewardHandler(late);
    const first = showOptionalRewarded();
    await vi.advanceTimersByTimeAsync(20_000);
    await first;
    emit('r_showed'); emit('r_dismissed'); // old attempt ends without reward
    await vi.advanceTimersByTimeAsync(2000);
    const second = showOptionalRewarded();
    await vi.advanceTimersByTimeAsync(0);
    expect(native.handlers.get('r_reward')?.size).toBe(2); // old per-attempt listeners removed (1 permanent + 1 current)
    emit('r_showed'); emit('r_dismissed');
    await vi.advanceTimersByTimeAsync(2000);
    expect(await second).toBe('not_earned');
    expect(late).not.toHaveBeenCalled();
    setLateRewardHandler(null);
  });

  it('a running ad is never cut by the open timeout', async () => {
    const { showOptionalRewarded } = await import('./admob');
    const running = showOptionalRewarded();
    await vi.advanceTimersByTimeAsync(0);
    emit('r_showed');
    await vi.advanceTimersByTimeAsync(60_000);
    emit('r_reward'); emit('r_dismissed');
    expect(await running).toBe('rewarded');
  });

  it('show error gives no XP and start ad stays away afterwards', async () => {
    native.showRewarded.mockRejectedValue(new Error('show failed'));
    const { showOptionalRewarded, showAppOpenAd } = await import('./admob');
    const pending = showOptionalRewarded();
    await vi.advanceTimersByTimeAsync(0);
    expect(await pending).toBe('failed');
    expect(await showAppOpenAd()).toBe(false);
  });
});

describe('rewarded button status', () => {
  beforeEach(() => {
    vi.resetModules(); vi.useFakeTimers(); native.handlers.clear(); native.platform = 'android';
    native.showRewarded.mockReset(); native.showRewarded.mockReturnValue(new Promise(() => {}));
    native.prepareRewarded.mockReset(); native.prepareRewarded.mockResolvedValue({});
  });
  afterEach(() => { vi.clearAllTimers(); vi.useRealTimers(); native.platform = 'ios'; });

  it('bundle mode waits for a late opening and dismissal instead of returning pending', async () => {
    const m = await import('./admob');
    let settled = false;
    const pending = m.showOptionalRewarded({ waitForCompletion: true }).then(r => { settled = true; return r; });
    await vi.advanceTimersByTimeAsync(20_000);
    expect(settled).toBe(false);
    expect(m.getRewardedState()).toBe('waiting');
    expect(await m.showOptionalRewarded()).toBe('busy');
    emit('r_showed'); emit('r_reward');
    await vi.advanceTimersByTimeAsync(0);
    expect(settled).toBe(false);
    emit('r_dismissed');
    expect(await pending).toBe('rewarded');
  });

  it('stays locked through loading, showing and waiting, never auto-resets', async () => {
    const m = await import('./admob');
    const seen: string[] = [];
    m.subscribeRewardedState((s) => seen.push(s));
    const p = m.showOptionalRewarded();
    expect(m.getRewardedState()).toBe('loading');
    await vi.advanceTimersByTimeAsync(20_000);
    expect(await p).toBe('pending');
    expect(m.getRewardedState()).toBe('waiting');
    await vi.advanceTimersByTimeAsync(60 * 60_000); // an hour later: still not reset
    expect(m.getRewardedState()).toBe('waiting');
    expect(await m.showOptionalRewarded()).toBe('busy');
    expect(await m.showAppOpenAd()).toBe(false);
    emit('r_showed');
    expect(m.getRewardedState()).toBe('showing');
    emit('r_dismissed');
    await vi.advanceTimersByTimeAsync(2000);
    expect(m.getRewardedState()).toBe('idle');
    expect(seen).toEqual(['loading', 'waiting', 'showing', 'idle']);
  });

  it('show call resolving (native reward callback) counts as the single reward', async () => {
    let resolveShow: (v: unknown) => void = () => {};
    native.showRewarded.mockReturnValue(new Promise((r) => { resolveShow = r; }));
    const m = await import('./admob');
    const p = m.showOptionalRewarded();
    await vi.advanceTimersByTimeAsync(0);
    emit('r_showed');
    resolveShow({ type: 'xp', amount: 1 });
    await vi.advanceTimersByTimeAsync(0);
    emit('r_dismissed');
    expect(await p).toBe('rewarded');
  });
});

describe('patched native rewarded (attempt ids)', () => {
  let resolveShow: (v: unknown) => void = () => {};
  const emitWith = (event: string, data: unknown) =>
    native.handlers.get(event)?.forEach((h) => (h as (d: unknown) => void)(data));
  const attemptOf = (call = 0) => (native.showRewarded.mock.calls[call] as unknown as [{ attemptId: string }])[0].attemptId;
  beforeEach(() => {
    vi.resetModules(); vi.useFakeTimers(); native.handlers.clear(); native.platform = 'android';
    native.showRewarded.mockReset();
    native.showRewarded.mockImplementation((() => new Promise((r) => { resolveShow = r; })) as never);
    native.prepareRewarded.mockReset(); native.prepareRewarded.mockResolvedValue({});
  });
  afterEach(() => { vi.clearAllTimers(); vi.useRealTimers(); native.platform = 'ios'; });

  it('reward + dismissal resolution gives exactly one reward', async () => {
    const m = await import('./admob');
    const late = vi.fn(); m.setLateRewardHandler(late);
    const p = m.showOptionalRewarded();
    await vi.advanceTimersByTimeAsync(0);
    const aid = attemptOf();
    emitWith('r_showed', { attemptId: aid });
    emitWith('r_reward', { attemptId: aid });
    emitWith('r_dismissed', { attemptId: aid });
    resolveShow({ attemptId: aid, rewarded: true, patched: true });
    expect(await p).toBe('rewarded');
    emitWith('r_reward', { attemptId: aid });
    expect(late).not.toHaveBeenCalled();
    expect(m.getRewardedState()).toBe('idle');
  });

  it('closed unrewarded, then reward with same id → exactly 1 late XP, no time window', async () => {
    const m = await import('./admob');
    const late = vi.fn(); m.setLateRewardHandler(late);
    const p = m.showOptionalRewarded();
    await vi.advanceTimersByTimeAsync(0);
    const aid = attemptOf();
    emitWith('r_showed', { attemptId: aid });
    emitWith('r_dismissed', { attemptId: aid });
    resolveShow({ attemptId: aid, rewarded: false, patched: true });
    expect(await p).toBe('not_earned');
    await vi.advanceTimersByTimeAsync(30_000);
    emitWith('r_reward', { attemptId: aid });
    emitWith('r_reward', { attemptId: aid });
    expect(late).toHaveBeenCalledOnce();
  });

  it('events tagged with an old attempt id never affect the next attempt', async () => {
    const m = await import('./admob');
    const late = vi.fn(); m.setLateRewardHandler(late);
    const first = m.showOptionalRewarded();
    await vi.advanceTimersByTimeAsync(0);
    const old = attemptOf(0);
    resolveShow({ attemptId: old, rewarded: false, patched: true });
    expect(await first).toBe('not_earned');
    const second = m.showOptionalRewarded();
    await vi.advanceTimersByTimeAsync(0);
    const cur = attemptOf(1);
    expect(cur).not.toBe(old);
    emitWith('r_showed', { attemptId: cur });
    emitWith('r_reward', { attemptId: 'someone-else' });
    emitWith('r_dismissed', { attemptId: old });
    resolveShow({ attemptId: cur, rewarded: false, patched: true });
    expect(await second).toBe('not_earned');
    expect(late).not.toHaveBeenCalled();
  });

  it('native presentation failure rejects → no XP and button freed', async () => {
    native.showRewarded.mockImplementation((() => Promise.reject(new Error('No view controller'))) as never);
    const m = await import('./admob');
    expect(await m.showOptionalRewarded()).toBe('failed');
    expect(m.getRewardedState()).toBe('idle');
  });
});

describe('preloading', () => {
  beforeEach(() => {
    vi.resetModules(); vi.useFakeTimers(); native.handlers.clear(); native.platform = 'ios';
    vi.stubGlobal('requestAnimationFrame', (cb: () => void) => setTimeout(cb, 16));
    Object.values(native.banner).forEach((f) => f.mockClear()); native.loadAppOpen.mockClear(); native.appOpenLoaded = false;
  });
  afterEach(() => { vi.clearAllTimers(); vi.useRealTimers(); });

  it('cold-start preload is reused by the start ad, never loaded twice', async () => {
    const m = await import('./admob');
    void m.preloadAppOpenAd();
    const shown = m.showAppOpenAd();
    await vi.advanceTimersByTimeAsync(100);
    expect(await shown).toBe(true);
    expect(native.loadAppOpen).toHaveBeenCalledOnce();
  });

  it('banner is parked between matches and resumed, not reloaded', async () => {
    const m = await import('./admob');
    const first = m.showGameBanner(); await vi.advanceTimersByTimeAsync(15_000); await first;
    expect(native.banner.show).toHaveBeenCalledOnce();
    await m.hideGameBanner();
    expect(native.banner.hide).toHaveBeenCalledOnce();
    expect(native.banner.remove).not.toHaveBeenCalled();
    const second = m.showGameBanner(); await vi.advanceTimersByTimeAsync(15_000); await second;
    expect(native.banner.resume).toHaveBeenCalledOnce();
    expect(native.banner.show).toHaveBeenCalledOnce();
  });

  it('a parked banner is removed after 30 minutes', async () => {
    const m = await import('./admob');
    const first = m.showGameBanner(); await vi.advanceTimersByTimeAsync(15_000); await first;
    await m.hideGameBanner();
    await vi.advanceTimersByTimeAsync(30 * 60_000);
    expect(native.banner.remove).toHaveBeenCalledOnce();
    const again = m.showGameBanner(); await vi.advanceTimersByTimeAsync(15_000); await again;
    expect(native.banner.resume).not.toHaveBeenCalled();
    expect(native.banner.show).toHaveBeenCalledTimes(2);
  });
});


describe.each(['ios', 'android'])('%s banner diagnostics and recovery', (platform) => {
  beforeEach(() => {
    vi.resetModules(); vi.useFakeTimers(); native.handlers.clear(); native.platform = platform;
    vi.stubGlobal('requestAnimationFrame', (cb: () => void) => setTimeout(cb, 16));
    Object.values(native.banner).forEach((f) => { f.mockReset(); f.mockResolvedValue(undefined); });
  });
  afterEach(() => { vi.clearAllTimers(); vi.useRealTimers(); vi.unstubAllGlobals(); native.platform = 'ios'; });

  const failBanner = () => native.handlers.get('b_failed')?.forEach(h =>
    (h as (d: unknown) => void)({ code: 3, message: 'No fill' }));

  it('reserves the banner space immediately and keeps it after a failed load', async () => {
    const m = await import('./admob');
    native.banner.show.mockRejectedValueOnce(new Error('No fill'));
    const first = m.showGameBanner();
    // Platsen reserveras synkront, innan bannern hunnit laddas.
    expect(document.documentElement.classList.contains('ad-banner-on')).toBe(true);
    await vi.advanceTimersByTimeAsync(15_000); await first;
    // Ett misslyckat laddningsförsök frigör inte platsen medan skärmen är öppen.
    expect(document.documentElement.classList.contains('ad-banner-on')).toBe(true);
    await m.hideGameBanner();
    expect(document.documentElement.classList.contains('ad-banner-on')).toBe(false);
  });

  it('never reserves game space for the search banner', async () => {
    const m = await import('./admob');
    const search = m.showGameBanner('search');
    expect(document.documentElement.classList.contains('ad-banner-on')).toBe(false);
    await vi.advanceTimersByTimeAsync(15_000); await search;
    expect(document.documentElement.classList.contains('ad-banner-on')).toBe(false);
    await m.hideGameBanner();
  });

  it('removes a search banner that finishes loading after entering online gameplay', async () => {
    const original = document.querySelector.bind(document);
    const slot = vi.spyOn(document, 'querySelector').mockImplementation((selector) => selector === '[data-search-ad-slot]'
      ? { getBoundingClientRect: () => ({ width: 300, height: 250, top: 0, bottom: 250 }) } as unknown as Element
      : original(selector));
    try {
      const m = await import('./admob');
      const search = m.showGameBanner('search');
      await vi.advanceTimersByTimeAsync(15_000); await search;
      expect(native.banner.show).toHaveBeenCalledOnce();
      await m.hideGameBanner(); // useGameBanner(false) when online mounts
      expect(native.banner.hide).toHaveBeenCalledOnce();
      emit('b_loaded'); // SDK attaches the view after the earlier hide
      await vi.advanceTimersByTimeAsync(0);
      expect(native.banner.remove).toHaveBeenCalledOnce();
      expect(document.documentElement.classList.contains('ad-banner-on')).toBe(false);
      await vi.advanceTimersByTimeAsync(120_000);
      expect(native.banner.show).toHaveBeenCalledOnce();
      expect(native.banner.resume).not.toHaveBeenCalled();
    } finally { slot.mockRestore(); }
  });

  it('keeps a late-loaded local banner when the new local match wants it', async () => {
    const m = await import('./admob');
    const local = m.showGameBanner();
    await vi.advanceTimersByTimeAsync(15_000); await local;
    emit('b_loaded');
    await vi.advanceTimersByTimeAsync(0);
    expect(native.banner.remove).not.toHaveBeenCalled();
    expect(document.documentElement.classList.contains('ad-banner-on')).toBe(true);
    await m.hideGameBanner();
  });

  it('shows a local banner without waiting for an SDK-triggered game refit', async () => {
    const game = document.createElement('div');
    game.className = 'local-game';
    const board = document.createElement('div');
    board.className = 'ios-score-zone';
    game.appendChild(board);
    document.body.appendChild(game);
    vi.spyOn(board, 'getBoundingClientRect').mockReturnValue({ bottom: 1000 } as DOMRect);
    try {
      const m = await import('./admob');
      const pending = m.showGameBanner();
      await vi.advanceTimersByTimeAsync(1000);
      expect(native.banner.show).toHaveBeenCalledOnce();
      await pending;
      await m.hideGameBanner();
    } finally {
      game.remove();
    }
  });

  it.each([{ height: 800, row: 32 }, { height: 780, row: 29 }])('uses available height without shrinking dice ($height px)', async ({ height, row }) => {
    const root = document.documentElement;
    const game = document.createElement('div');
    game.className = 'local-game';
    const board = document.createElement('div');
    board.className = 'ios-score-zone';
    const button = document.createElement('button');
    game.append(board, button);
    document.body.appendChild(game);
    const bottom = () => 107 + 20 * (parseFloat(root.style.getPropertyValue('--sb-row-h')) || row);
    vi.spyOn(board, 'getBoundingClientRect').mockImplementation(() => ({ bottom: bottom() } as DOMRect));
    vi.spyOn(button, 'getBoundingClientRect').mockImplementation(() => ({ top: bottom() - 32, bottom: bottom(), height: 32 } as DOMRect));
    const originalComputedStyle = window.getComputedStyle;
    vi.stubGlobal('innerHeight', height);
    vi.stubGlobal('innerWidth', 360);
    vi.stubGlobal('getComputedStyle', (element: Element) => element === root ? {
      getPropertyValue: (key: string) => root.style.getPropertyValue(key) || ({ '--sb-row-h': `${row}px`, '--dice-scale': '1', '--dice-gap-scale': '1' } as Record<string, string>)[key] || '',
    } : originalComputedStyle(element));
    try {
      const m = await import('./admob');
      const pending = m.showGameBanner();
      expect(bottom()).toBeLessThanOrEqual(height - 50 - 12);
      expect(bottom()).toBeGreaterThanOrEqual(height - 50 - 12 - 10);
      expect(root.style.getPropertyValue('--dice-scale')).toBe('');
      expect(root.style.getPropertyValue('--dice-gap-scale')).toBe('');
      await vi.advanceTimersByTimeAsync(1000);
      await pending;
      await m.hideGameBanner();
    } finally {
      game.remove();
      root.style.removeProperty('--sb-row-h');
      root.style.removeProperty('--dice-scale');
      root.style.removeProperty('--dice-gap-scale');
    }
  });

  it('allows exactly three retries, each 30 seconds after a confirmed failure', async () => {
    const m = await import('./admob');
    expect(m.BANNER_RETRY_DELAY_MS).toBe(30_000);
    expect(m.BANNER_MAX_RETRIES).toBe(3);
    const first = m.showGameBanner(); await vi.advanceTimersByTimeAsync(15_000); await first;
    for (let retry = 1; retry <= 3; retry += 1) {
      failBanner(); failBanner();
      await vi.advanceTimersByTimeAsync(29_999);
      expect(native.banner.show).toHaveBeenCalledTimes(retry);
      await vi.advanceTimersByTimeAsync(15_001);
      expect(native.banner.show).toHaveBeenCalledTimes(retry + 1);
    }
    failBanner();
    await vi.advanceTimersByTimeAsync(120_000);
    expect(native.banner.show).toHaveBeenCalledTimes(4);
  });

  it('does not spend further retries after a successful first retry', async () => {
    const m = await import('./admob');
    const first = m.showGameBanner(); await vi.advanceTimersByTimeAsync(15_000); await first;
    failBanner();
    await vi.advanceTimersByTimeAsync(45_000);
    expect(native.banner.show).toHaveBeenCalledTimes(2);
    emit('b_loaded');
    await vi.advanceTimersByTimeAsync(120_000);
    expect(native.banner.show).toHaveBeenCalledTimes(2);
  });

  it('does not retry command completion without a confirmed load failure', async () => {
    const m = await import('./admob');
    const first = m.showGameBanner(); await vi.advanceTimersByTimeAsync(15_000); await first;
    await vi.advanceTimersByTimeAsync(120_000);
    expect(native.banner.show).toHaveBeenCalledOnce();
  });

  it('cancels a pending retry when the screen is left', async () => {
    const m = await import('./admob');
    const first = m.showGameBanner(); await vi.advanceTimersByTimeAsync(15_000); await first;
    failBanner(); await m.hideGameBanner();
    await vi.advanceTimersByTimeAsync(120_000);
    expect(native.banner.show).toHaveBeenCalledOnce();
  });

  it('cancels a pending retry when a new screen owns the banner', async () => {
    const m = await import('./admob');
    const first = m.showGameBanner(); await vi.advanceTimersByTimeAsync(15_000); await first;
    failBanner();
    const next = m.showGameBanner(); await vi.advanceTimersByTimeAsync(15_000); await next;
    await vi.advanceTimersByTimeAsync(120_000);
    expect(native.banner.show).toHaveBeenCalledTimes(2);
  });

  it('cancels a pending retry when the SDK reports a successful load', async () => {
    const m = await import('./admob');
    const first = m.showGameBanner(); await vi.advanceTimersByTimeAsync(15_000); await first;
    failBanner(); emit('b_loaded');
    await vi.advanceTimersByTimeAsync(120_000);
    expect(native.banner.show).toHaveBeenCalledOnce();
  });

  it('skips a background retry without deferring it until foreground', async () => {
    const m = await import('./admob');
    const first = m.showGameBanner(); await vi.advanceTimersByTimeAsync(15_000); await first;
    failBanner();
    const visibility = vi.spyOn(document, 'visibilityState', 'get').mockReturnValue('hidden');
    await vi.advanceTimersByTimeAsync(120_000);
    visibility.mockRestore();
    await vi.advanceTimersByTimeAsync(120_000);
    expect(native.banner.show).toHaveBeenCalledOnce();
  });

  it('cancels a pending retry at the privacy boundary and stays blocked on failure', async () => {
    const m = await import('./admob');
    const first = m.showGameBanner(); await vi.advanceTimersByTimeAsync(15_000); await first;
    failBanner();
    expect(await m.showAdPrivacyOptions()).toBe(false);
    await vi.advanceTimersByTimeAsync(120_000);
    expect(native.banner.show).toHaveBeenCalledOnce();
  });

  it('uses the dedicated iOS search unit and preserves game and Android units', async () => {
    const original = document.querySelector.bind(document);
    vi.spyOn(document, 'querySelector').mockImplementation((selector) => selector === '[data-search-ad-slot]'
      ? { getBoundingClientRect: () => ({ width: 300, height: 250, top: 350, bottom: 600 }) } as unknown as Element
      : original(selector));
    vi.stubGlobal('innerHeight', 700);
    vi.stubEnv('DEV', false);
    const m = await import('./admob');
    expect(m.BANNER_IDS[platform as 'ios' | 'android']).toBe(platform === 'ios'
      ? 'ca-app-pub-7448540924654868/7786182090' : 'ca-app-pub-7448540924654868/2816751438');
    const search = m.showGameBanner('search'); await vi.advanceTimersByTimeAsync(100); await search;
    expect(native.banner.show).toHaveBeenLastCalledWith(expect.objectContaining({
      adId: platform === 'ios' ? 'ca-app-pub-7448540924654868/1041815937' : 'ca-app-pub-7448540924654868/2816751438',
      adSize: 'ADAPTIVE_BANNER', margin: 100,
    }));
    await m.hideGameBanner();
    const game = m.showGameBanner(); await vi.advanceTimersByTimeAsync(15_000); await game;
    expect(native.banner.resume).not.toHaveBeenCalled();
    expect(native.banner.show).toHaveBeenLastCalledWith(expect.objectContaining({
      adId: platform === 'ios' ? 'ca-app-pub-7448540924654868/7786182090' : 'ca-app-pub-7448540924654868/2816751438',
      adSize: 'BANNER',
    }));
    vi.restoreAllMocks();
    vi.unstubAllEnvs();
  });

  it.each([280, 390, 1024])('requests SDK adaptive sizing for a %s-wide search screen', async (width) => {
    const slot = document.createElement('div');
    slot.dataset.searchAdSlot = '';
    document.body.appendChild(slot);
    vi.spyOn(slot, 'getBoundingClientRect').mockReturnValue({ width, height: 150, top: 538, bottom: 688 } as DOMRect);
    vi.stubGlobal('innerHeight', 700);
    try {
      const m = await import('./admob');
      const search = m.showGameBanner('search');
      await vi.advanceTimersByTimeAsync(100); await search;
      expect(native.banner.show).toHaveBeenCalledOnce();
      expect(native.banner.show).toHaveBeenCalledWith(expect.objectContaining({ adSize: 'ADAPTIVE_BANNER', position: 'BOTTOM_CENTER', margin: 12 }));
      await m.hideGameBanner();
    } finally { slot.remove(); vi.restoreAllMocks(); }
  });

  it('keeps the search ad after SDK height changes but reloads for a new width', async () => {
    const slot = document.createElement('div');
    slot.dataset.searchAdSlot = '';
    document.body.appendChild(slot);
    let width = 390;
    vi.spyOn(slot, 'getBoundingClientRect').mockImplementation(() => ({ width, height: 70, top: 618, bottom: 688 } as DOMRect));
    vi.stubGlobal('innerHeight', 700);
    try {
      const m = await import('./admob');
      const first = m.showGameBanner('search'); await vi.advanceTimersByTimeAsync(100); await first;
      native.handlers.get('b_size')?.forEach(h => (h as (d: unknown) => void)({ width, height: 70 }));
      const same = m.showGameBanner('search'); await vi.advanceTimersByTimeAsync(100); await same;
      expect(native.banner.show).toHaveBeenCalledOnce();
      width = 844;
      const rotated = m.showGameBanner('search'); await vi.advanceTimersByTimeAsync(100); await rotated;
      expect(native.banner.remove).toHaveBeenCalledOnce();
      expect(native.banner.show).toHaveBeenCalledTimes(2);
      expect(native.banner.show).toHaveBeenLastCalledWith(expect.objectContaining({ adSize: 'ADAPTIVE_BANNER' }));
      await m.hideGameBanner();
    } finally { slot.remove(); vi.restoreAllMocks(); }
  });

  it('logs SDK loading and impressions separately, with one listener across matches', async () => {
    const { trackEvent } = await import('@/lib/analytics');
    vi.mocked(trackEvent).mockClear();
    const m = await import('./admob');
    const first = m.showGameBanner(); await vi.advanceTimersByTimeAsync(15_000); await first;
    expect(trackEvent).toHaveBeenCalledWith('ad_result', expect.objectContaining({ kind: 'banner', result: 'show_command_completed', loaded: false }));
    expect(vi.mocked(trackEvent).mock.calls.some(([, data]) => data?.result === 'impression')).toBe(false);
    emit('b_loaded');
    await vi.waitFor(() => expect(trackEvent).toHaveBeenCalledWith('ad_result', expect.objectContaining({ result: 'loaded' })));
    emit('b_impression');
    await vi.waitFor(() => expect(trackEvent).toHaveBeenCalledWith('ad_result', expect.objectContaining({ kind: 'banner', result: 'impression' })));
    expect(trackEvent).toHaveBeenCalledWith('ad_result', expect.objectContaining({ kind: 'banner', result: 'loaded', loaded: true }));
    expect(trackEvent).toHaveBeenCalledWith('ad_result', expect.objectContaining({ kind: 'banner', result: 'impression' }));
    await m.hideGameBanner();
    const second = m.showGameBanner(); await vi.advanceTimersByTimeAsync(15_000); await second;
    expect(native.handlers.get('b_loaded')?.size).toBe(1);
    expect(native.handlers.get('b_impression')?.size).toBe(1);
    expect(native.banner.resume).toHaveBeenCalledOnce();
  });

  it('reloads instead of resuming a banner destroyed by an SDK load failure', async () => {
    const m = await import('./admob');
    const first = m.showGameBanner(); await vi.advanceTimersByTimeAsync(15_000); await first;
    await m.hideGameBanner();
    native.handlers.get('b_failed')?.forEach((h) => (h as (d: unknown) => void)({ code: 3, message: 'No fill' }));
    const second = m.showGameBanner(); await vi.advanceTimersByTimeAsync(15_000); await second;
    expect(native.banner.resume).not.toHaveBeenCalled();
    expect(native.banner.show).toHaveBeenCalledTimes(2);
  });

  it('serializes a late show, leaving the banner hidden after the screen is left', async () => {
    let finishShow: () => void = () => {};
    native.banner.show.mockImplementation(() => new Promise<void>((resolve) => { finishShow = resolve; }));
    const m = await import('./admob');
    const first = m.showGameBanner(); await vi.advanceTimersByTimeAsync(15_000);
    const hidden = m.hideGameBanner();
    expect(native.banner.hide).not.toHaveBeenCalled();
    finishShow(); await first; await hidden;
    expect(native.banner.hide).toHaveBeenCalledOnce();
  });

  it('a missing native banner is freshly loaded in the same match after resume fails', async () => {
    const m = await import('./admob');
    const first = m.showGameBanner(); await vi.advanceTimersByTimeAsync(15_000); await first;
    await m.hideGameBanner();
    native.banner.resume.mockRejectedValueOnce(new Error('resume failed'));
    const second = m.showGameBanner(); await vi.advanceTimersByTimeAsync(15_000); await second;
    expect(native.banner.show).toHaveBeenCalledTimes(2);
  });
});
