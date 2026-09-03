import React from 'react';
import { PlusIcon, RefreshCwIcon, AlertCircleIcon, XIcon } from 'lucide-react';
import { PokemonCard } from '../components/PokemonCard';
import { useParty } from '../hooks/useParty';
import { remainingEvs, totalEvs } from '../utils/ev';

export function Tracker() {
  const {
    party,
    loading,
    savingCardId,
    error,
    clearError,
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
  } = useParty();

  // Metrics calculations across active party cards
  const trained = party.filter((card) => remainingEvs(card.evs) === 0).length;
  const spentTotal = party.reduce((sum, card) => sum + totalEvs(card.evs), 0);

  // Full-page Spinner during initial board/party fetch
  if (loading) {
    return (
      <main className="mx-auto flex min-h-[400px] max-w-[1400px] items-center justify-center px-6 py-24 text-muted">
        <div className="flex items-center gap-3 text-sm font-medium">
          <RefreshCwIcon className="h-5 w-5 animate-spin text-accent" />
          <span>Syncing party data with Supabase...</span>
        </div>
      </main>
    );
  }

  return (
    <main className="mx-auto max-w-[1400px] px-6 py-6">
      {/* Network / DB Error Banner */}
      {error && (
        <div className="mb-6 flex items-center justify-between rounded-lg border border-red-500/20 bg-red-500/10 p-4 text-xs font-medium text-red-600 dark:text-red-400">
          <div className="flex items-center gap-2">
            <AlertCircleIcon className="h-4 w-4 shrink-0" />
            <span>{error}</span>
          </div>
          <button
            type="button"
            onClick={clearError}
            className="rounded p-1 hover:bg-red-500/20"
            aria-label="Dismiss error"
          >
            <XIcon className="h-3.5 w-3.5" />
          </button>
        </div>
      )}

      {/* Control Header */}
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
          className="flex items-center gap-1.5 rounded bg-accent px-3 py-1.5 text-xs font-semibold text-canvas transition-colors duration-150 ease-snap hover:bg-accent/85"
        >
          <PlusIcon className="h-3.5 w-3.5" aria-hidden="true" />
          Add Pokémon
        </button>
      </div>

      {/* Empty State */}
      {party.length === 0 ? (
        <div className="rounded-lg border border-dashed border-line px-6 py-16 text-center">
          <p className="text-sm font-medium text-ink">No Pokémon on the board</p>
          <p className="mx-auto mt-1 max-w-sm text-xs text-muted">
            Add a card to start logging EV yields against the 510 total and 252 per-stat caps.
          </p>
          <button
            type="button"
            onClick={addCard}
            className="mt-4 rounded bg-accent px-3 py-1.5 text-xs font-semibold text-canvas transition-colors duration-150 ease-snap hover:bg-accent/85"
          >
            Add Pokémon
          </button>
        </div>
      ) : (
        /* Cards Grid: Fixed at 3 columns on xl breakpoint with per-card saving indicator */
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
          {party.map((card) => (
            <div key={card.id} className="relative">
              {/* Saving status indicator badge */}
              {savingCardId === card.id && (
                <div className="absolute top-3 right-3 z-20 flex items-center gap-1.5 rounded-full bg-black/75 px-2.5 py-1 text-[11px] font-medium text-white shadow-sm backdrop-blur-sm">
                  <RefreshCwIcon className="h-3 w-3 animate-spin text-accent" />
                  <span>Saving...</span>
                </div>
              )}
              <PokemonCard
                card={card}
                onSelectPokemon={(slug) => selectPokemon(card.id, slug)}
                onLevelChange={(level) => setLevel(card.id, level)}
                onNatureChange={(nature) => setNature(card.id, nature)}
                onToggleItem={(item) => toggleItem(card.id, item)}
                onBump={(stat, delta) => bumpEv(card.id, stat, delta)}
                onWrite={(stat, value) => writeEv(card.id, stat, value)}
                onUndo={() => undo(card.id)}
                onReset={() => resetEvs(card.id)}
                onRemove={() => removeCard(card.id)}
              />
            </div>
          ))}
        </div>
      )}
    </main>
  );
}