// src/hooks/useParty.ts
import { useState, useEffect, useCallback } from 'react';
import type { PokemonCardState, StatKey } from '../types/pokemon';
import { fetchPokemon as fetchPokemonData } from '../utils/pokeapi';
import { supabase } from '../lib/supabase';
import { getOrCreateUserParty, createPartyCard, updatePartyCard, deletePartyCard, pushEvHistory, popEvHistory } from '../services/partyService';

export function useParty() {
  const [partyId, setPartyId] = useState<string | null>(null);
  const [party, setParty] = useState<PokemonCardState[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [savingCardId, setSavingCardId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const clearError = () => setError(null);

  // Initial fetch from Supabase or guest local state
  const loadParty = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      const { party: activeParty, cards } = await getOrCreateUserParty();
      setPartyId(activeParty ? activeParty.id : null);
      setParty(cards);
    } catch (err: any) {
      setError(err.message || 'Error loading party data.');
    } finally { setLoading(false); }
  }, []);

  useEffect(() => {
    loadParty();
    // Re-fetch party automatically upon login/logout
    const { data: authListener } = supabase.auth.onAuthStateChange((event) => {
      if (event === 'SIGNED_IN' || event === 'SIGNED_OUT') { loadParty(); }
    });
    return () => {
      authListener.subscription.unsubscribe();
    };
  }, [loadParty]);

  // Add Card (Works in both Guest & Auth modes)
  const addCard = async () => {
    try {
      clearError();
      const newCard = await createPartyCard(partyId, party.length);
      setParty((prev) => [...prev, newCard]);
    } catch (err: any) {
      setError(err.message || 'Failed to add a new card.');
    }
  };

  // Remove Card
  const removeCard = async (cardId: string) => {
    const previousParty = [...party];
    setParty((prev) => prev.filter((card) => card.id !== cardId));

    try {
      await deletePartyCard(cardId);
    } catch (err: any) {
      setError(err.message || 'Failed to delete card.');
      setParty(previousParty);
    }
  };

  // Select Pokémon
  const selectPokemon = async (cardId: string, slug: string) => {
    if (!slug) return;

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
    } catch (err: any) {
      setParty((prev) =>
        prev.map((c) =>
          c.id === cardId
            ? { ...c, status: 'error', error: 'Failed to fetch Pokémon stats.' }
            : c
        )
      );
      setError('Could not save data for ' + slug);
    } finally {
      setSavingCardId(null);
    }
  };

  // Set Level
  const setLevel = async (cardId: string, level: number) => {
    const clampedLevel = Math.max(1, Math.min(100, level));

    setParty((prev) =>
      prev.map((c) => (c.id === cardId ? { ...c, level: clampedLevel } : c))
    );

    setSavingCardId(cardId);
    try {
      await updatePartyCard(cardId, { level: clampedLevel });
    } catch (err: any) {
      setError('Failed to update level: ' + err.message);
    } finally {
      setSavingCardId(null);
    }
  };

  // Set Nature
  const setNature = async (cardId: string, nature: string) => {
    setParty((prev) =>
      prev.map((c) => (c.id === cardId ? { ...c, nature } : c))
    );

    setSavingCardId(cardId);
    try {
      await updatePartyCard(cardId, { nature });
    } catch (err: any) {
      setError('Failed to update nature: ' + err.message);
    } finally {
      setSavingCardId(null);
    }
  };

  // Toggle Item
  const toggleItem = async (cardId: string, item: 'powerItem' | 'machoBrace') => {
    const card = party.find((c) => c.id === cardId);
    if (!card) return;

    const isPowerItem = item === 'powerItem';
    const nextVal = isPowerItem ? !card.powerItem : !card.machoBrace;
    const updates = isPowerItem
      ? { powerItem: nextVal }
      : { machoBrace: nextVal };
    const dbPayload = isPowerItem
      ? { power_item: nextVal }
      : { macho_brace: nextVal };
    // Optimistic UI state update
    setParty((prev) =>
      prev.map((c) =>
        c.id === cardId ? ({ ...c, ...updates } as PokemonCardState) : c
      )
    );

    setSavingCardId(cardId);
    try {
      await updatePartyCard(cardId, dbPayload);
    } catch (err: any) {
      setError('Failed to update item: ' + err.message);
    } finally {
      setSavingCardId(null);
    }
  };

  // Helper for updating EVs and recording history
  const updateEvsAndRecordHistory = async (
    cardId: string,
    newEvs: Record<string, number>,
    previousEvs: Record<string, number>
  ) => {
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
    } catch (err: any) {
      setError('Failed to save EVs: ' + err.message);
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

  // Direct EV Write
  const writeEv = async (cardId: string, stat: StatKey, value: number) => {
    const card = party.find((c) => c.id === cardId);
    if (!card) return;

    const clampedVal = Math.max(0, Math.min(252, value));
    const updatedEvs = { ...card.evs, [stat]: clampedVal };
    await updateEvsAndRecordHistory(cardId, updatedEvs, card.evs);
  };

  // Persistent Undo Handler
  const undo = async (cardId: string) => {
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
            c.id === cardId ? { ...c, evs: localPrevious as any, history: newHistory } : c
          )
        );
        await updatePartyCard(cardId, { evs: localPrevious });
        return;
      }

      const updatedHistory = card.history.slice(0, -1);

      setParty((prev) =>
        prev.map((c) =>
          c.id === cardId ? { ...c, evs: previousEvs as any, history: updatedHistory } : c
        )
      );

      await updatePartyCard(cardId, { evs: previousEvs });
    } catch (err: any) {
      setError('Failed to perform undo: ' + err.message);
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