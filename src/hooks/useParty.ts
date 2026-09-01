import { useCallback, useEffect, useState } from 'react';
import { EMPTY_EVS } from '../data/stats';
import { applyEv, setEv } from '../utils/ev';
import { fetchPokemon } from '../utils/pokeapi';
import type { PokemonCardState, StatKey, StatMap } from '../types/pokemon';

const STORAGE_KEY = 'ev-tracker:party:v1';
const MAX_HISTORY = 40;

function createCard(): PokemonCardState {
  return {
    id: `card-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
    name: '',
    spriteUrl: null,
    baseStats: null,
    level: 50,
    nature: 'Hardy',
    powerItem: false,
    machoBrace: false,
    evs: { ...EMPTY_EVS },
    history: [],
    status: 'empty',
    error: null
  };
}

function loadParty(): PokemonCardState[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return [createCard()];
    const parsed = JSON.parse(raw) as PokemonCardState[];
    if (!Array.isArray(parsed) || parsed.length === 0) return [createCard()];
    return parsed.map((card) => ({ ...createCard(), ...card, history: [] }));
  } catch {
    return [createCard()];
  }
}

export function useParty() {
  const [party, setParty] = useState<PokemonCardState[]>(loadParty);

  useEffect(() => {
    const persistable = party.map(({ history, ...rest }) => rest);
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(persistable));
    } catch {

      /* storage unavailable — session-only tracking */}
  }, [party]);

  const patch = useCallback((id: string, updater: (card: PokemonCardState) => PokemonCardState) => {
    setParty((prev) => prev.map((card) => card.id === id ? updater(card) : card));
  }, []);

  const pushEvs = useCallback(
    (id: string, next: (evs: StatMap) => StatMap) => {
      patch(id, (card) => {
        const evs = next(card.evs);
        if (evs === card.evs) return card;
        return {
          ...card,
          evs,
          history: [...card.history, card.evs].slice(-MAX_HISTORY)
        };
      });
    },
    [patch]
  );

  const addCard = useCallback(() => {
    setParty((prev) => [...prev, createCard()]);
  }, []);

  const removeCard = useCallback((id: string) => {
    setParty((prev) => prev.filter((card) => card.id !== id));
  }, []);

  const selectPokemon = useCallback(
    async (id: string, slug: string) => {
      patch(id, (card) => ({ ...card, status: 'loading', error: null, name: slug }));
      try {
        const info = await fetchPokemon(slug);
        patch(id, (card) => ({
          ...card,
          name: info.name,
          spriteUrl: info.spriteUrl,
          baseStats: info.baseStats,
          status: 'ready',
          error: null
        }));
      } catch (err) {
        patch(id, (card) => ({
          ...card,
          status: 'error',
          error: err instanceof Error ? err.message : 'Lookup failed'
        }));
      }
    },
    [patch]
  );

  const setLevel = useCallback(
    (id: string, level: number) => {
      patch(id, (card) => ({ ...card, level: Math.max(1, Math.min(100, level || 1)) }));
    },
    [patch]
  );

  const setNature = useCallback(
    (id: string, nature: string) => patch(id, (card) => ({ ...card, nature })),
    [patch]
  );

  const toggleItem = useCallback(
    (id: string, item: 'powerItem' | 'machoBrace') =>
    patch(id, (card) => ({ ...card, [item]: !card[item] })),
    [patch]
  );

  const bumpEv = useCallback(
    (id: string, stat: StatKey, delta: number) => pushEvs(id, (evs) => applyEv(evs, stat, delta)),
    [pushEvs]
  );

  const writeEv = useCallback(
    (id: string, stat: StatKey, value: number) => pushEvs(id, (evs) => setEv(evs, stat, value)),
    [pushEvs]
  );

  const undo = useCallback(
    (id: string) => {
      patch(id, (card) => {
        if (card.history.length === 0) return card;
        const history = [...card.history];
        const previous = history.pop() as StatMap;
        return { ...card, evs: previous, history };
      });
    },
    [patch]
  );

  const resetEvs = useCallback(
    (id: string) => pushEvs(id, () => ({ ...EMPTY_EVS })),
    [pushEvs]
  );

  return {
    party,
    addCard,
    removeCard,
    selectPokemon,
    setLevel,
    setNature,
    toggleItem,
    bumpEv,
    writeEv,
    undo,
    resetEvs
  };
}