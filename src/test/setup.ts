import "@testing-library/jest-dom";

// jsdom has no layout engine; runtime browser checks exercise real measurements.
globalThis.ResizeObserver = class {
  observe() {}
  unobserve() {}
  disconnect() {}
};

Object.defineProperty(window, "matchMedia", {
  writable: true,
  value: (query: string) => ({
    matches: false,
    media: query,
    onchange: null,
    addListener: () => {},
    removeListener: () => {},
    addEventListener: () => {},
    removeEventListener: () => {},
    dispatchEvent: () => {},
  }),
});

// Ad/consent tests run as a returning device; ad-launch-gate.test.ts checks the real gate.
import { vi } from "vitest";
vi.mock("@/lib/ad-launch-gate", () => ({ FIRST_AD_LAUNCH: 2, adsAllowedThisLaunch: () => true }));
