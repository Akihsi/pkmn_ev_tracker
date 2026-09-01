import type { NatureDef, StatKey } from '../types/pokemon';

const PERFECT_IV = 31;

export function natureMultiplier(nature: NatureDef, stat: StatKey): number {
  if (nature.up === stat && nature.down !== stat) return 1.1;
  if (nature.down === stat && nature.up !== stat) return 0.9;
  return 1;
}

/** Gen III+ stat formula, assuming 31 IVs. */
export function computeStat(
stat: StatKey,
base: number,
ev: number,
level: number,
nature: NatureDef)
: number {
  const core = Math.floor((2 * base + PERFECT_IV + Math.floor(ev / 4)) * level / 100);
  if (stat === 'hp') return core + level + 10;
  return Math.floor((core + 5) * natureMultiplier(nature, stat));
}

export function statCeiling(stat: StatKey): number {
  return stat === 'hp' ? 450 : 350;
}