// src/hooks/useParty.ts
import { useState, useEffect, useCallback } from 'react';
import type { PokemonCardState, StatKey } from '../types/pokemon';
import { fetchPokemon as fetchPokemonData } from '../utils/pokeapi';
import { supabase } from '../lib/supabase';
import {
  getOrCreateUserParty,
  createPartyCard,
  updatePartyCard,
  deletePartyCard,
  pushEvHistory,
  popEvHistory,
} from '../services/partyService';

export function useParty() {
  const [partyId, setPartyId] = useState<string | null>(null);
  const [party, setParty] = useState<PokemonCardState[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [savingCardId, setSavingCardId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const clearError = () => setError(null);

  // Initial fetch from Supabase or guest local state
  const loadParty = useCallback(async (showSpinner = true) => {
    try {
      if (showSpinner) setLoading(true); // Only trigger full-page loading spinner when explicitly requested
      setError(null);
      const { party: activeParty, cards } = await getOrCreateUserParty();
      setPartyId(activeParty ? activeParty.id : null);
      setParty(cards);
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : 'Error loading party data.';
      setError(message);
    } finally {
      if (showSpinner) setLoading(false);
    }
  }, []);

  useEffect(() => {
    // Initial load shows the spinner
    loadParty(true);
    // Background auth/token/tab changes re-fetch silently without showing the full page loader
    const { data: authListener } = supabase.auth.onAuthStateChange((event) => {
      if (event === 'SIGNED_IN' || event === 'SIGNED_OUT') {
        loadParty(false); // Silent background fetch
      }
    });
    return () => {
      authListener.subscription.unsubscribe();
    };
  }, [loadParty]);

  // Add Card (Works in both Guest & Auth modes)
  const addCard = async () => {
    try {
      clearError();
      const newCard = await createPartyCard(partyId);
      setParty((prev) => [...prev, newCard]);
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : 'Failed to add a new card.';
      setError(message);
    }
  };

  // Remove Card (with Rollback)
  const removeCard = async (cardId: string) => {
    const previousParty = [...party];
    setParty((prev) => prev.filter((card) => card.id !== cardId));

    try {
      await deletePartyCard(cardId);
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : 'Failed to delete card.';
      setError(message);
      setParty(previousParty); // Rollback on failure
    }
  };

  // Select Pokémon
  const selectPokemon = async (cardId: string, slug: string) => {
    if (!slug) return;
    const previousParty = [...party];

    setParty((prev) =>
      prev.map((c) =>
        c.id === cardId ? { ...c, name: slug, status: 'loading', error: null } : c
      )
    );

    try {
      const data = await fetchPokemonData(slug);

      setParty((prev) =>
        prev.map((c) =>
          c.id === cardId
            ? ({
                ...c,
                name: data.name,
                spriteUrl: data.spriteUrl || undefined,
                baseStats: data.baseStats,
                status: 'ready',
                error: null,
              } as PokemonCardState)
            : c
        )
      );

      setSavingCardId(cardId);
      await updatePartyCard(cardId, {
        pokemon_name: data.name,
        sprite_url: data.spriteUrl,
        base_stats: data.baseStats,
      });
    } catch (err: unknown) {
      setParty(previousParty); // Rollback on failure
      const message = err instanceof Error ? err.message : 'Could not save data for ' + slug;
      setError(message);
    } finally {
      setSavingCardId(null);
    }
  };

  // Set Level (with Rollback)
  const setLevel = async (cardId: string, level: number) => {
    const previousParty = [...party];
    const clampedLevel = Math.max(1, Math.min(100, level));

    setParty((prev) =>
      prev.map((c) => (c.id === cardId ? { ...c, level: clampedLevel } : c))
    );

    setSavingCardId(cardId);
    try {
      await updatePartyCard(cardId, { level: clampedLevel });
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : 'Failed to update level';
      setError('Failed to update level: ' + message);
      setParty(previousParty); // Rollback on failure
    } finally {
      setSavingCardId(null);
    }
  };

  // Set Nature (with Rollback)
  const setNature = async (cardId: string, nature: string) => {
    const previousParty = [...party];

    setParty((prev) =>
      prev.map((c) => (c.id === cardId ? { ...c, nature } : c))
    );

    setSavingCardId(cardId);
    try {
      await updatePartyCard(cardId, { nature });
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : 'Failed to update nature';
      setError('Failed to update nature: ' + message);
      setParty(previousParty); // Rollback on failure
    } finally {
      setSavingCardId(null);
    }
  };

  // Toggle Item (with Rollback)
  const toggleItem = async (cardId: string, item: 'powerItem' | 'machoBrace') => {
    const previousParty = [...party];
    const card = party.find((c) => c.id === cardId);
    if (!card) return;

    const isPowerItem = item === 'powerItem';
    const nextVal = isPowerItem ? !card.powerItem : !card.machoBrace;
    const updates = isPowerItem ? { powerItem: nextVal } : { machoBrace: nextVal };
    const dbPayload = isPowerItem ? { power_item: nextVal } : { macho_brace: nextVal };

    setParty((prev) =>
      prev.map((c) =>
        c.id === cardId ? ({ ...c, ...updates } as PokemonCardState) : c
      )
    );

    setSavingCardId(cardId);
    try {
      await updatePartyCard(cardId, dbPayload);
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : 'Failed to update item';
      setError('Failed to update item: ' + message);
      setParty(previousParty); // Rollback on failure
    } finally {
      setSavingCardId(null);
    }
  };

  // Helper for updating EVs and recording history (with Rollback)
  const updateEvsAndRecordHistory = async (
    cardId: string,
    newEvs: Record<string, number>,
    previousEvs: Record<string, number>
  ) => {
    const previousParty = [...party];
    const targetCard = party.find((c) => c.id === cardId);
    const updatedHistory = [...(targetCard?.history || []), previousEvs];

    setParty((prev) =>
      prev.map((c) =>
        c.id === cardId
          ? ({
              ...c,
              evs: newEvs,
              history: updatedHistory,
            } as PokemonCardState)
          : c
      )
    );

    setSavingCardId(cardId);
    try {
      await updatePartyCard(cardId, { evs: newEvs });
      await pushEvHistory(cardId, previousEvs);
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : 'Failed to save EVs';
      setError('Failed to save EVs: ' + message);
      setParty(previousParty); // Rollback on failure
    } finally {
      setSavingCardId(null);
    }
  };

  // Increment/Decrement EV
  const bumpEv = async (cardId: string, stat: StatKey, delta: number) => {
    const card = party.find((c) => c.id === cardId);
    if (!card) return;

    const currentStatEv = card.evs[stat] || 0;
    const currentTotal = Object.values(card.evs).reduce((a, b) => a + b, 0);

    const maxAddable = Math.min(252 - currentStatEv, 510 - currentTotal);
    const safeDelta = delta > 0 ? Math.min(delta, maxAddable) : delta;
    const newStatValue = Math.max(0, currentStatEv + safeDelta);

    const updatedEvs = { ...card.evs, [stat]: newStatValue };
    await updateEvsAndRecordHistory(cardId, updatedEvs, card.evs);
  };

  // Direct EV Write with Total Cap Protection
  const writeEv = async (cardId: string, stat: StatKey, value: number) => {
    const card = party.find((c) => c.id === cardId);
    if (!card) return;
    // Calculate current sum of ALL OTHER stats (excluding the stat being edited)
    const otherStatsTotal = Object.entries(card.evs).reduce((sum, [key, val]) => {
      return key === stat ? sum : sum + (val || 0);
    }, 0);
    // Maximum allowed EVs for this stat without exceeding the 510 total budget or 252 stat cap
    const maxAllowedForStat = Math.min(252, Math.max(0, 510 - otherStatsTotal));
    // Clamp entered value between 0 and maxAllowedForStat
    const clampedVal = Math.max(0, Math.min(maxAllowedForStat, Number(value) || 0));
    const updatedEvs = { ...card.evs, [stat]: clampedVal };
    await updateEvsAndRecordHistory(cardId, updatedEvs, card.evs);
  };

  // Persistent Undo Handler (with Rollback)
  const undo = async (cardId: string) => {
    const previousParty = [...party];
    const card = party.find((c) => c.id === cardId);
    if (!card) return;

    setSavingCardId(cardId);
    try {
      const previousEvs = await popEvHistory(cardId);

      if (!previousEvs) {
        if (card.history.length === 0) return;
        const localPrevious = card.history[card.history.length - 1];
        const newHistory = card.history.slice(0, -1);

        setParty((prev) =>
          prev.map((c) =>
            c.id === cardId ? ({ ...c, evs: localPrevious, history: newHistory } as PokemonCardState) : c
          )
        );
        await updatePartyCard(cardId, { evs: localPrevious });
        return;
      }

      const updatedHistory = card.history.slice(0, -1);

      setParty((prev) =>
        prev.map((c) =>
          c.id === cardId ? ({ ...c, evs: previousEvs, history: updatedHistory } as PokemonCardState) : c
        )
      );

      await updatePartyCard(cardId, { evs: previousEvs });
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : 'Failed to perform undo';
      setError('Failed to perform undo: ' + message);
      setParty(previousParty); // Rollback on failure
    } finally {
      setSavingCardId(null);
    }
  };

  // Reset EVs
  const resetEvs = async (cardId: string) => {
    const card = party.find((c) => c.id === cardId);
    if (!card) return;

    const resetEvsObj = { hp: 0, atk: 0, def: 0, spatk: 0, spdef: 0, spd: 0 };
    await updateEvsAndRecordHistory(cardId, resetEvsObj, card.evs);
  };

  return {
    party,
    loading,
    savingCardId,
    error,
    clearError,
    loadParty,
    addCard,
    removeCard,
    selectPokemon,
    setLevel,
    setNature,
    toggleItem,
    bumpEv,
    writeEv,
    undo,
    resetEvs,
  };
}