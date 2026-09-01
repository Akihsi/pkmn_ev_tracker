import React from 'react';
import { STATS } from '../data/stats';
import { getNature } from '../data/natures';
import { computeStat, natureMultiplier, statCeiling } from '../utils/stats';
import type { StatMap } from '../types/pokemon';

interface StatBarsProps {
  baseStats: StatMap;
  evs: StatMap;
  level: number;
  nature: string;
}

export function StatBars({ baseStats, evs, level, nature }: StatBarsProps) {
  const natureDef = getNature(nature);

  return (
    <dl className="grid grid-cols-3 gap-x-3 gap-y-2">
      {STATS.map((stat) => {
        const final = computeStat(stat.key, baseStats[stat.key], evs[stat.key], level, natureDef);
        const withoutEvs = computeStat(stat.key, baseStats[stat.key], 0, level, natureDef);
        const ceiling = statCeiling(stat.key);
        const basePct = Math.min(100, withoutEvs / ceiling * 100);
        const evPct = Math.min(100 - basePct, (final - withoutEvs) / ceiling * 100);
        const mod = natureMultiplier(natureDef, stat.key);

        return (
          <div key={stat.key}>
            <div className="flex items-baseline justify-between">
              <dt
                className={`text-[10px] font-semibold uppercase tracking-wider ${
                mod > 1 ? 'text-up' : mod < 1 ? 'text-down' : 'text-faint'}`
                }>
                
                {stat.short}
              </dt>
              <dd className="font-mono text-xs font-medium tabular-nums text-ink">{final}</dd>
            </div>
            <div
              className="mt-1 flex h-1 overflow-hidden rounded-full bg-line"
              role="img"
              aria-label={`${stat.label} ${final}`}>
              
              <span
                className="h-full bg-muted/70 transition-[width] duration-200 ease-snap"
                style={{ width: `${basePct}%` }} />
              
              <span
                className="h-full bg-accent transition-[width] duration-200 ease-snap"
                style={{ width: `${Math.max(0, evPct)}%` }} />
              
            </div>
          </div>);

      })}
    </dl>);

}