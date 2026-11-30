import { getLaunchCount } from './shop-promo';

/** Consent (UMP), ATT and all ads wait until the second app launch on this device. */
export const FIRST_AD_LAUNCH = 2;
export function adsAllowedThisLaunch(): boolean {
  return getLaunchCount() >= FIRST_AD_LAUNCH;
}
