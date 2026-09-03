import type { PokemonInfo, StatMap } from '../types/pokemon';

const BASE = 'https://pokeapi.co/api/v2';

const STAT_LOOKUP: Record<string, keyof StatMap> = {
  hp: 'hp',
  attack: 'atk',
  defense: 'def',
  'special-attack': 'spatk',
  'special-defense': 'spdef',
  speed: 'spd'
};

interface ApiStatEntry {
  base_stat: number;
  stat: {name: string;};
}
export const fetchPokemonData = fetchPokemon;
export function toSlug(value: string): string {
  return value.trim().toLowerCase().replace(/[\s_]+/g, '-');
}

export function displayName(slug: string): string {
  return slug.
  split('-').
  map((part) => part.charAt(0).toUpperCase() + part.slice(1)).
  join(' ');
}

export async function fetchPokemon(nameOrId: string): Promise<PokemonInfo> {
  const res = await fetch(`${BASE}/pokemon/${toSlug(nameOrId)}`);
  if (!res.ok) {
    throw new Error(`No Pokémon found for "${nameOrId}"`);
  }
  const data = await res.json();
  const baseStats: StatMap = { hp: 0, atk: 0, def: 0, spatk: 0, spdef: 0, spd: 0 };
  (data.stats as ApiStatEntry[]).forEach((entry) => {
    const key = STAT_LOOKUP[entry.stat.name];
    if (key) baseStats[key] = entry.base_stat;
  });

  const artwork = data.sprites?.other?.['official-artwork']?.front_default;
  const spriteUrl: string | null = artwork ?? data.sprites?.front_default ?? null;

  return { name: displayName(data.name as string), spriteUrl, baseStats };
}

let namesPromise: Promise<string[]> | null = null;

export function fetchPokemonNames(): Promise<string[]> {
  if (!namesPromise) {
    namesPromise = fetch(`${BASE}/pokemon?limit=1302`).
    then((res) => {
      if (!res.ok) throw new Error('Unable to load Pokémon list');
      return res.json();
    }).
    then((data) => (data.results as {name: string;}[]).map((r) => r.name)).
    catch((err) => {
      namesPromise = null;
      throw err;
    });
  }
  return namesPromise;
}