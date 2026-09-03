// src/utils/migrateLocalStorage.ts
import { createPartyCard, updatePartyCard } from '../services/partyService';

const LOCAL_STORAGE_KEY = 'ev-tracker:party:v1';

export async function migrateLocalStorageToSupabase(partyId: string): Promise<boolean> {
  const rawData = localStorage.getItem(LOCAL_STORAGE_KEY);
  if (!rawData) return false;

  try {
    const localCards = JSON.parse(rawData);

    if (Array.isArray(localCards) && localCards.length > 0) {
      for (const [index, card] of localCards.entries()) {
        // 1. Create database row for each local card
        const createdCard = await createPartyCard(partyId, index);

        // 2. Populate card fields into Supabase
        await updatePartyCard(createdCard.id, {
          pokemon_name: card.name || '',
          sprite_url: card.spriteUrl || null,
          base_stats: card.baseStats || null,
          level: card.level || 50,
          nature: card.nature || 'Hardy',
          power_item: card.powerItem || false,
          macho_brace: card.machoBrace || false,
          evs: card.evs || { hp: 0, atk: 0, def: 0, spatk: 0, spdef: 0, spd: 0 },
        });
      }
    }

    // 3. Clear localStorage only after successful migration writes
    localStorage.removeItem(LOCAL_STORAGE_KEY);
    return true;
  } catch (err) {
    console.error('Failed to migrate local storage cards to Supabase:', err);
    return false;
  }
}