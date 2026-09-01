import React from 'react';
import { ChevronDownIcon } from 'lucide-react';
import { NATURES, getNature } from '../data/natures';
import { STATS } from '../data/stats';

interface NatureSelectProps {
  value: string;
  onChange: (nature: string) => void;
}

export function NatureSelect({ value, onChange }: NatureSelectProps) {
  const nature = getNature(value);
  const upLabel = STATS.find((s) => s.key === nature.up)?.short;
  const downLabel = STATS.find((s) => s.key === nature.down)?.short;

  return (
    <div className="flex items-center gap-2">
      <div className="relative">
        <select
          aria-label="Nature"
          value={value}
          onChange={(event) => onChange(event.target.value)}
          className="appearance-none rounded border border-line bg-raised py-1 pl-2 pr-7 text-xs font-medium text-ink transition-colors duration-150 ease-snap hover:border-faint focus:border-accent focus:outline-none">
          
          {NATURES.map((n) =>
          <option key={n.name} value={n.name}>
              {n.name}
            </option>
          )}
        </select>
        <ChevronDownIcon
          className="pointer-events-none absolute right-1.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-faint"
          aria-hidden="true" />
        
      </div>

      {upLabel && downLabel ?
      <div className="flex items-center gap-1 font-mono text-[11px]">
          <span className="rounded bg-up/15 px-1.5 py-0.5 text-up">+10% {upLabel}</span>
          <span className="rounded bg-down/15 px-1.5 py-0.5 text-down">−10% {downLabel}</span>
        </div> :

      <span className="font-mono text-[11px] text-faint">neutral</span>
      }
    </div>);

}