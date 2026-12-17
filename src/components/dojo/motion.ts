/**
 * Motion for the dojo style (UI-12). Quiet and short: nothing bounces, nothing loops.
 * Every animation must honour the system "reduce motion" setting: when it is on,
 * values jump straight to their final state.
 */
import { useReducedMotion } from 'react-native-reanimated';

/** Durations in milliseconds. */
export const MOTION = {
  /** Progress lines and small state changes. */
  base: 220,
  /** A stamp landing on the page. */
  stamp: 180,
} as const;

/** True when the person has asked the system for less motion. */
export function useReduceMotion(): boolean {
  return useReducedMotion();
}
