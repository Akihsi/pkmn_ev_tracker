import React from 'react';
import { AlertCircleIcon, RotateCcwIcon, Trash2Icon, Undo2Icon } from 'lucide-react';
import { PokemonSearch } from './PokemonSearch';
import { NatureSelect } from './NatureSelect';
import { StatBars } from './StatBars';
import { EvMatrix } from './EvMatrix';
import { MAX_TOTAL_EVS } from '../data/stats';
import { effectiveGain, remainingEvs } from '../utils/ev';
import type { PokemonCardState, StatKey } from '../types/pokemon';

interface PokemonCardProps {
  card: PokemonCardState;
  onSelectPokemon: (slug: string) => void;
  onLevelChange: (level: number) => void;
  onNatureChange: (nature: string) => void;
  onToggleItem: (item: 'powerItem' | 'machoBrace') => void;
  onBump: (stat: StatKey, delta: number) => void;
  onWrite: (stat: StatKey, value: number) => void;
  onUndo: () => void;
  onReset: () => void;
  onRemove: () => void;
}

export function PokemonCard({
  card,
  onSelectPokemon,
  onLevelChange,
  onNatureChange,
  onToggleItem,
  onBump,
  onWrite,
  onUndo,
  onReset,
  onRemove
}: PokemonCardProps) {
  const remaining = remainingEvs(card.evs);
  const spent = MAX_TOTAL_EVS - remaining;
  const perKo = effectiveGain(1, card.powerItem, card.machoBrace);

  return (
    <article className="flex flex-col rounded-lg border border-line bg-surface">
      {/* Identity */}
      <header className="flex items-start gap-3 p-4">
        <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-md border border-line bg-canvas">
          {card.spriteUrl ?
          <img
            src={card.spriteUrl}
            alt={card.name}
            width={96}
            height={96}
            className="h-14 w-14 object-contain" /> :


          <span className="font-mono text-[10px] text-faint">?</span>
          }
        </div>

        <div className="min-w-0 flex-1">
          <PokemonSearch
            inputId={`search-${card.id}`}
            value={card.name}
            loading={card.status === 'loading'}
            onSelect={onSelectPokemon} />
          
          <div className="mt-2 flex items-center gap-3">
            <div className="flex items-center gap-1.5">
              <label
                htmlFor={`level-${card.id}`}
                className="text-[10px] font-semibold uppercase tracking-wider text-faint">
                
                Lv
              </label>
              <input
                id={`level-${card.id}`}
                type="number"
                min={1}
                max={100}
                value={card.level}
                onChange={(event) => onLevelChange(Number(event.target.value))}
                className="w-12 rounded border border-line bg-canvas py-0.5 text-center font-mono text-xs tabular-nums text-ink transition-colors duration-150 ease-snap hover:border-faint focus:border-accent focus:outline-none" />
              
            </div>
            <NatureSelect value={card.nature} onChange={onNatureChange} />
          </div>
        </div>

        <button
          type="button"
          onClick={onRemove}
          aria-label={`Remove ${card.name || 'card'}`}
          className="rounded p-1 text-faint transition-colors duration-150 ease-snap hover:bg-down/10 hover:text-down">
          
          <Trash2Icon className="h-4 w-4" aria-hidden="true" />
        </button>
      </header>

      {card.status === 'error' &&
      <p className="mx-4 mb-3 flex items-center gap-1.5 rounded border border-down/40 bg-down/10 px-2 py-1.5 text-[11px] text-down">
          <AlertCircleIcon className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
          {card.error}
        </p>
      }

      {/* EV budget — the number the user is actually managing */}
      <div className="border-y border-line bg-canvas/60 px-4 py-3">
        <div className="flex items-end justify-between">
          <div>
            <span className="block text-[10px] font-semibold uppercase tracking-widest text-faint">
              EVs remaining
            </span>
            <span
              className={`font-mono text-3xl font-bold leading-none tabular-nums ${
              remaining === 0 ? 'text-accent' : 'text-ink'}`
              }>
              
              {remaining}
            </span>
          </div>
          <div className="flex items-center gap-1">
            <button
              type="button"
              onClick={onUndo}
              disabled={card.history.length === 0}
              className="flex items-center gap-1 rounded border border-line px-2 py-1 text-[11px] font-medium text-muted transition-colors duration-150 ease-snap hover:border-faint hover:text-ink disabled:cursor-not-allowed disabled:text-faint/60">
              
              <Undo2Icon className="h-3 w-3" aria-hidden="true" />
              Undo
            </button>
            <button
              type="button"
              onClick={onReset}
              disabled={spent === 0}
              className="flex items-center gap-1 rounded border border-line px-2 py-1 text-[11px] font-medium text-muted transition-colors duration-150 ease-snap hover:border-down hover:text-down disabled:cursor-not-allowed disabled:text-faint/60">
              
              <RotateCcwIcon className="h-3 w-3" aria-hidden="true" />
              Reset
            </button>
          </div>
        </div>
        <div className="mt-2 h-1 overflow-hidden rounded-full bg-line">
          <span
            className="block h-full bg-accent transition-[width] duration-200 ease-snap"
            style={{ width: `${spent / MAX_TOTAL_EVS * 100}%` }} />
          
        </div>
        <span className="mt-1 block font-mono text-[10px] text-faint">
          {spent} / {MAX_TOTAL_EVS} spent · 252 cap per stat
        </span>
      </div>

      {/* Multipliers */}
      <div className="flex flex-wrap items-center gap-2 px-4 py-3">
        <ToggleChip
          active={card.powerItem}
          label="Power item"
          hint="+8"
          onClick={() => onToggleItem('powerItem')} />
        
        <ToggleChip
          active={card.machoBrace}
          label="Macho Brace"
          hint="×2"
          onClick={() => onToggleItem('machoBrace')} />
        
        <span className="ml-auto font-mono text-[10px] text-faint">
          1 EV yield → +{perKo}
        </span>
      </div>

      {/* EV matrix */}
      <div className="px-4 pb-3">
        <EvMatrix
          cardId={card.id}
          evs={card.evs}
          nature={card.nature}
          powerItem={card.powerItem}
          machoBrace={card.machoBrace}
          remaining={remaining}
          onBump={onBump}
          onWrite={onWrite} />
        
      </div>

      {/* Resulting stats */}
      <div className="mt-auto border-t border-line px-4 py-3">
        {card.baseStats ?
        <StatBars
          baseStats={card.baseStats}
          evs={card.evs}
          level={card.level}
          nature={card.nature} /> :


        <p className="text-[11px] text-faint">
            Search a Pokémon to pull base stats and see projected totals at level {card.level}.
          </p>
        }
      </div>
    </article>);

}

interface ToggleChipProps {
  active: boolean;
  label: string;
  hint: string;
  onClick: () => void;
}

function ToggleChip({ active, label, hint, onClick }: ToggleChipProps) {
  return (
    <button
      type="button"
      aria-pressed={active}
      onClick={onClick}
      className={`flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-[11px] font-medium transition-colors duration-150 ease-snap ${
      active ?
      'border-accent bg-accent/15 text-accent' :
      'border-line text-muted hover:border-faint hover:text-ink'}`
      }>
      
      {label}
      <span className="font-mono">{hint}</span>
    </button>);

}