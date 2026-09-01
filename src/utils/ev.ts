import { MAX_STAT_EVS, MAX_TOTAL_EVS } from '../data/stats';
import type { StatKey, StatMap } from '../types/pokemon';

export function totalEvs(evs: StatMap): number {
  return Object.values(evs).reduce((sum, value) => sum + value, 0);
}

export function remainingEvs(evs: StatMap): number {
  return MAX_TOTAL_EVS - totalEvs(evs);
}

/** Effective EV gain for one defeated target: (yield + power item) × macho brace. */
export function effectiveGain(baseYield: number, powerItem: boolean, machoBrace: boolean): number {
  return (baseYield + (powerItem ? 8 : 0)) * (machoBrace ? 2 : 1);
}

/** Applies a delta to one stat, clamped by the 252 per-stat and 510 total caps. */
export function applyEv(evs: StatMap, stat: StatKey, delta: number): StatMap {
  const headroom = MAX_TOTAL_EVS - totalEvs(evs) + evs[stat];
  const ceiling = Math.min(MAX_STAT_EVS, Math.max(0, headroom));
  const next = Math.max(0, Math.min(ceiling, evs[stat] + delta));
  if (next === evs[stat]) return evs;
  return { ...evs, [stat]: next };
}

export function setEv(evs: StatMap, stat: StatKey, value: number): StatMap {
  return applyEv(evs, stat, value - evs[stat]);
}