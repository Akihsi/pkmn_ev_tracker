// src/services/partyService.ts
import { supabase } from '../lib/supabase';
import type { PokemonCardState, StatMap } from '../types/pokemon';
import { migrateLocalStorageToSupabase } from '../utils/migrateLocalStorage';

export interface Party {
  id: string;
  user_id: string;
  name: string;
  created_at: string;
  updated_at: string;
}

export interface PartyCardRow {
  id: string;
  party_id: string;
  pokemon_name: string;
  sprite_url: string | null;
  base_stats: StatMap | null;
  level: number;
  nature: string;
  power_item: boolean;
  macho_brace: boolean;
  evs: StatMap;
  sort_order: number;
  created_at: string;
  updated_at: string;
}

// Loads historical EV records when populating initial party cards.
export async function fetchCardHistory(
  cardId: string
): Promise<StatMap[]> {
  // Local/guest cards do not exist in Supabase
  if (cardId.startsWith('local-')) return [];

  const { data, error } = await supabase
    .from('ev_history')
    .select('evs')
    .eq('card_id', cardId)
    .order('created_at', { ascending: true });

  if (error) {
    console.error('Failed to fetch EV history:', error);
    throw new Error(`History fetch failed: ${error.message}`);
  }

  return data ? data.map((row) => row.evs as StatMap) : [];
}

// Fetches the active party for the current user, or returns default local state for guests.
export async function getOrCreateUserParty(): Promise<{ party: Party | null; cards: PokemonCardState[] }> {
  // 1. Get current authenticated user
  const {
    data: { user },
  } = await supabase.auth.getUser();

  // 2. Return local cards if guest user (unauthenticated)
  if (!user) {
    const defaultCards: PokemonCardState[] = Array.from({ length: 3 }, (_, index) => ({
      id: `local-${index}-${Date.now()}`,
      name: '',
      spriteUrl: null,
      baseStats: null,
      level: 50,
      nature: 'Hardy',
      powerItem: false,
      machoBrace: false,
      evs: { hp: 0, atk: 0, def: 0, spatk: 0, spdef: 0, spd: 0 },
      history: [],
      status: 'empty',
      error: null,
    }));

    return { party: null, cards: defaultCards };
  }

  // 3. Fetch existing party for authenticated user
  const { data: existingParties, error: fetchPartyError } = await supabase
    .from('parties')
    .select('*')
    .eq('user_id', user.id)
    .order('created_at', { ascending: true })
    .limit(1);

  if (fetchPartyError) throw fetchPartyError;

  let party: Party;

  if (existingParties && existingParties.length > 0) {
    party = existingParties[0];
  } else {
    // Create new party
    const { data: newParty, error: createPartyError } = await supabase
      .from('parties')
      .insert({
        user_id: user.id,
        name: 'My Main Party',
      })
      .select()
      .single();

    if (createPartyError) throw createPartyError;
    party = newParty;

    // Check for localStorage data to migrate
    const migrated = await migrateLocalStorageToSupabase(party.id);

    // Only seed default empty cards if no local data was migrated
    if (!migrated) {
      const initialCards = Array.from({ length: 3 }, (_, index) => ({
        party_id: party.id,
        pokemon_name: '',
        sprite_url: null,
        base_stats: null,
        level: 50,
        nature: 'Hardy',
        power_item: false,
        macho_brace: false,
        evs: { hp: 0, atk: 0, def: 0, spatk: 0, spdef: 0, spd: 0 },
        sort_order: index,
      }));

      const { error: createCardsError } = await supabase
        .from('party_cards')
        .insert(initialCards);

      if (createCardsError) throw createCardsError;
    }
  }

  // Fetch all cards for user's party
  const { data: cardRows, error: fetchCardsError } = await supabase
    .from('party_cards')
    .select('*')
    .eq('party_id', party.id)
    .order('sort_order', { ascending: true })
    .order('created_at', { ascending: true });

  if (fetchCardsError) throw fetchCardsError;

  const cards: PokemonCardState[] = await Promise.all(
    (cardRows as PartyCardRow[]).map(async (row) => {
      const history = await fetchCardHistory(row.id);

      return {
        id: row.id,
        name: row.pokemon_name,
        spriteUrl: row.sprite_url,
        baseStats: row.base_stats,
        level: row.level,
        nature: row.nature,
        powerItem: row.power_item,
        machoBrace: row.macho_brace,
        evs: row.evs,
        history,
        status: row.pokemon_name ? 'ready' : 'empty',
        error: null,
      };
    })
  );

  return { party, cards };
}

// Creates a single new Pokémon card (Supabase row or local state).
export async function createPartyCard(
  partyId: string | null,
  sortOrder?: number
): Promise<PokemonCardState> {
  // If guest/unauthenticated mode, return local card state
  if (!partyId) {
    return {
      id: `local-${Date.now()}-${Math.random().toString(36).substring(2, 7)}`,
      name: '',
      spriteUrl: null,
      baseStats: null,
      level: 50,
      nature: 'Hardy',
      powerItem: false,
      machoBrace: false,
      evs: { hp: 0, atk: 0, def: 0, spatk: 0, spdef: 0, spd: 0 },
      history: [],
      status: 'empty',
      error: null,
    };
  }

  // Determine next sort_order index if not provided
  let nextSortOrder = sortOrder;
  if (nextSortOrder === undefined) {
    const { data: highestCard } = await supabase
      .from('party_cards')
      .select('sort_order')
      .eq('party_id', partyId)
      .order('sort_order', { ascending: false })
      .limit(1)
      .maybeSingle();

    nextSortOrder = highestCard ? highestCard.sort_order + 1 : 0;
  }

  const { data, error } = await supabase
    .from('party_cards')
    .insert({
      party_id: partyId,
      pokemon_name: '',
      sprite_url: null,
      base_stats: null,
      level: 50,
      nature: 'Hardy',
      power_item: false,
      macho_brace: false,
      evs: { hp: 0, atk: 0, def: 0, spatk: 0, spdef: 0, spd: 0 },
      sort_order: nextSortOrder,
    })
    .select()
    .single();

  if (error) throw error;

  const row = data as PartyCardRow;
  return {
    id: row.id,
    name: row.pokemon_name,
    spriteUrl: row.sprite_url,
    baseStats: row.base_stats,
    level: row.level,
    nature: row.nature,
    powerItem: row.power_item,
    machoBrace: row.macho_brace,
    evs: row.evs,
    history: [],
    status: 'empty',
    error: null,
  };
}

/**
 * Updates card details in Supabase.
 */
export async function updatePartyCard(
  cardId: string,
  updates: {
    pokemon_name?: string;
    sprite_url?: string | null;
    base_stats?: Record<string, number> | null;
    level?: number;
    nature?: string;
    power_item?: boolean;
    macho_brace?: boolean;
    evs?: Record<string, number>;
    sort_order?: number;
  }
): Promise<void> {
  if (cardId.startsWith('local-')) return;

  const { error } = await supabase
    .from('party_cards')
    .update({
      ...updates,
      updated_at: new Date().toISOString(),
    })
    .eq('id', cardId);

  if (error) {
    console.error('Supabase update failed:', error);
    throw new Error(error.message || 'Failed to update Pokémon card.');
  }
}

/**
 * Deletes a card from Supabase.
 */
export async function deletePartyCard(cardId: string): Promise<void> {
  if (cardId.startsWith('local-')) return;

  const { error } = await supabase
    .from('party_cards')
    .delete()
    .eq('id', cardId);

  if (error) {
    console.error('Supabase delete failed:', error);
    throw new Error(error.message || 'Failed to delete Pokémon card.');
  }
}

/**
 * Pushes a new EV snapshot to the `ev_history` table for persistent undo tracking.
 */
export async function pushEvHistory(
  cardId: string,
  evs: Record<string, number>
): Promise<void> {
  if (cardId.startsWith('local-')) return;

  const { error } = await supabase.from('ev_history').insert({
    card_id: cardId,
    evs,
  });

  if (error) {
    console.error('Failed to persist EV history snapshot:', error);
    throw new Error(`Failed to record history: ${error.message}`);
  }
}

/**
 * Fetches the most recent EV snapshot from `ev_history` and removes it from the log (Undo).
 */
export async function popEvHistory(
  cardId: string
): Promise<Record<string, number> | null> {
  if (cardId.startsWith('local-')) return null;

  const { data: historyEntries, error: fetchError } = await supabase
    .from('ev_history')
    .select('id, evs')
    .eq('card_id', cardId)
    .order('created_at', { ascending: false })
    .limit(1);

  if (fetchError) {
    throw new Error(`Failed to query history: ${fetchError.message}`);
  }

  if (!historyEntries || historyEntries.length === 0) {
    return null;
  }

  const latestEntry = historyEntries[0];

  const { error: deleteError } = await supabase
    .from('ev_history')
    .delete()
    .eq('id', latestEntry.id);

  if (deleteError) {
    throw new Error(`Failed to pop history entry: ${deleteError.message}`);
  }

  return latestEntry.evs as Record<string, number>;
}