export type StatKey = 'hp' | 'atk' | 'def' | 'spatk' | 'spdef' | 'spd';

export type StatMap = Record<StatKey, number>;

export interface StatMeta {
  key: StatKey;
  label: string;
  short: string;
}

export interface NatureDef {
  name: string;
  up: StatKey | null;
  down: StatKey | null;
}

export interface PokemonInfo {
  name: string;
  spriteUrl: string | null;
  baseStats: StatMap;
}

export type CardStatus = 'empty' | 'loading' | 'ready' | 'error';

export interface PokemonCardState {
  id: string;
  name: string;
  spriteUrl: string | null;
  baseStats: StatMap | null;
  level: number;
  nature: string;
  powerItem: boolean;
  machoBrace: boolean;
  evs: StatMap;
  history: StatMap[];
  status: CardStatus;
  error: string | null;
}