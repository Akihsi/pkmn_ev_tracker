import type { StatMeta, StatMap } from '../types/pokemon';

export const STATS: StatMeta[] = [
{ key: 'hp', label: 'HP', short: 'HP' },
{ key: 'atk', label: 'Attack', short: 'Atk' },
{ key: 'def', label: 'Defense', short: 'Def' },
{ key: 'spatk', label: 'Sp. Attack', short: 'SpA' },
{ key: 'spdef', label: 'Sp. Defense', short: 'SpD' },
{ key: 'spd', label: 'Speed', short: 'Spe' }];


export const EMPTY_EVS: StatMap = {
  hp: 0,
  atk: 0,
  def: 0,
  spatk: 0,
  spdef: 0,
  spd: 0
};

export const MAX_TOTAL_EVS = 510;
export const MAX_STAT_EVS = 252;