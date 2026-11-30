import { describe, it, expect, beforeEach, vi } from 'vitest';
vi.unmock('./ad-launch-gate');
import { adsAllowedThisLaunch } from './ad-launch-gate';
import { registerLaunch } from './shop-promo';

describe('ad launch gate', () => {
  beforeEach(() => localStorage.clear());
  it('blocks consent and ads on the first launch', () => {
    registerLaunch();
    expect(adsAllowedThisLaunch()).toBe(false);
  });
  it('allows them from the second launch', () => {
    registerLaunch(); registerLaunch();
    expect(adsAllowedThisLaunch()).toBe(true);
  });
});
