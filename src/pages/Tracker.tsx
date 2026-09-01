import React from 'react';
import { PlusIcon } from 'lucide-react';
import { PokemonCard } from '../components/PokemonCard';
import { useParty } from '../hooks/useParty';
import { remainingEvs, totalEvs } from '../utils/ev';

export function Tracker() {
  const {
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
  } = useParty();

  const trained = party.filter((card) => remainingEvs(card.evs) === 0).length;
  const spentTotal = party.reduce((sum, card) => sum + totalEvs(card.evs), 0);

  return (
    <main className="mx-auto max-w-[1400px] px-6 py-6">
      <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-xl font-semibold tracking-tight text-ink">Training board</h1>
          <p className="mt-0.5 text-xs text-muted">
            {party.length} tracked · {trained} fully invested · {spentTotal} EVs logged this session
          </p>
        </div>
        <button
          type="button"
          onClick={addCard}
          className="flex items-center gap-1.5 rounded bg-accent px-3 py-1.5 text-xs font-semibold text-canvas transition-colors duration-150 ease-snap hover:bg-accent/85">
          
          <PlusIcon className="h-3.5 w-3.5" aria-hidden="true" />
          Add Pokémon
        </button>
      </div>

      {party.length === 0 ?
      <div className="rounded-lg border border-dashed border-line px-6 py-16 text-center">
          <p className="text-sm font-medium text-ink">No Pokémon on the board</p>
          <p className="mx-auto mt-1 max-w-sm text-xs text-muted">
            Add a card to start logging EV yields against the 510 total and 252 per-stat caps.
          </p>
          <button
          type="button"
          onClick={addCard}
          className="mt-4 rounded bg-accent px-3 py-1.5 text-xs font-semibold text-canvas transition-colors duration-150 ease-snap hover:bg-accent/85">
          
            Add Pokémon
          </button>
        </div> :

      <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
          {party.map((card) =>
        <PokemonCard
          key={card.id}
          card={card}
          onSelectPokemon={(slug) => selectPokemon(card.id, slug)}
          onLevelChange={(level) => setLevel(card.id, level)}
          onNatureChange={(nature) => setNature(card.id, nature)}
          onToggleItem={(item) => toggleItem(card.id, item)}
          onBump={(stat, delta) => bumpEv(card.id, stat, delta)}
          onWrite={(stat, value) => writeEv(card.id, stat, value)}
          onUndo={() => undo(card.id)}
          onReset={() => resetEvs(card.id)}
          onRemove={() => removeCard(card.id)} />

        )}
        </div>
      }
    </main>);

}