import React from 'react';
import { MAX_STAT_EVS, STATS } from '../data/stats';
import { getNature } from '../data/natures';
import { effectiveGain } from '../utils/ev';
import { natureMultiplier } from '../utils/stats';
import type { StatKey, StatMap } from '../types/pokemon';

interface EvMatrixProps {
  cardId: string;
  evs: StatMap;
  nature: string;
  powerItem: boolean;
  machoBrace: boolean;
  remaining: number;
  onBump: (stat: StatKey, delta: number) => void;
  onWrite: (stat: StatKey, value: number) => void;
}

const QUICK_YIELDS = [1, 2, 3];

export function EvMatrix({
  cardId,
  evs,
  nature,
  powerItem,
  machoBrace,
  remaining,
  onBump,
  onWrite
}: EvMatrixProps) {
  const natureDef = getNature(nature);

  return (
    <div className="divide-y divide-line/70">
      {STATS.map((stat) => {
        const value = evs[stat.key];
        const mod = natureMultiplier(natureDef, stat.key);
        const maxed = value >= MAX_STAT_EVS;
        const capped = remaining <= 0;

        return (
          <div key={stat.key} className="flex items-center gap-2 py-1.5">
            <span
              className={`w-[68px] shrink-0 text-xs font-medium ${
              mod > 1 ? 'text-up' : mod < 1 ? 'text-down' : 'text-muted'}`
              }>
              
              {stat.label}
            </span>

            <label className="sr-only" htmlFor={`ev-${cardId}-${stat.key}`}>
              {stat.label} EVs
            </label>
            <input
              id={`ev-${cardId}-${stat.key}`}
              type="number"
              min={0}
              max={MAX_STAT_EVS}
              value={value}
              onChange={(event) => onWrite(stat.key, Number(event.target.value))}
              className={`w-12 shrink-0 rounded border bg-canvas py-1 text-center font-mono text-xs tabular-nums transition-colors duration-150 ease-snap focus:outline-none ${
              maxed ?
              'border-accent/60 text-accent' :
              'border-line text-ink focus:border-accent hover:border-faint'}`
              } />
            

            <div className="flex flex-1 items-center justify-end gap-1">
              {QUICK_YIELDS.map((yieldValue) => {
                const gain = effectiveGain(yieldValue, powerItem, machoBrace);
                return (
                  <button
                    key={yieldValue}
                    type="button"
                    disabled={maxed || capped}
                    onClick={() => onBump(stat.key, gain)}
                    title={`+${gain} EVs to ${stat.label}`}
                    className="h-7 w-9 rounded border border-line bg-raised font-mono text-[11px] font-medium text-ink transition-colors duration-150 ease-snap hover:border-accent hover:bg-accent hover:text-canvas disabled:cursor-not-allowed disabled:border-line/60 disabled:bg-transparent disabled:text-faint">
                    
                    +{yieldValue}
                  </button>);

              })}
              <button
                type="button"
                disabled={value === 0}
                onClick={() => onBump(stat.key, -10)}
                title={`Remove 10 EVs from ${stat.label}`}
                className="ml-1 h-7 w-10 rounded border border-line bg-raised font-mono text-[11px] font-medium text-muted transition-colors duration-150 ease-snap hover:border-down hover:bg-down hover:text-canvas disabled:cursor-not-allowed disabled:border-line/60 disabled:bg-transparent disabled:text-faint">
                
                −10
              </button>
            </div>
          </div>);

      })}
    </div>);

}