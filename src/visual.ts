// Render presets are intentionally conservative; no hardware fingerprinting.
import {compactDisplay,type DisplayHints} from './device-optimization';
export type Avatar = 'zayd' | 'maryam';
export type Quality = 'auto' | 'eco' | 'detail' | 'illustrated';
export const renderProfile = (quality: Quality, width: number,hints:DisplayHints={}) => {
  const eco = quality === 'eco' || (quality === 'auto' && (compactDisplay(width,hints)||hints.downshifted===true));
  return { dpr: eco ? 1 : 1.5, shadows: !eco, detail: !eco, illustrated: quality === 'illustrated' };
};
export function clampLane(n: number): -1 | 0 | 1 { return n < 0 ? -1 : n > 0 ? 1 : 0; }
export function swipeDirection(dx: number, dy: number): number {
  return Math.abs(dx) >= 28 && Math.abs(dx) > Math.abs(dy) * 1.3 ? Math.sign(dx) : 0;
}
