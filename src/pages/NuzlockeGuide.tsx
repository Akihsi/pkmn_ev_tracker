import React from 'react';
import { ExternalLinkIcon } from 'lucide-react';

const NUZLOCKE_URL = 'https://nuzlocke-redux.vercel.app/game';

export function NuzlockeGuide() {
  return (
    <main className="mx-auto flex h-[calc(100vh-53px)] max-w-[1400px] flex-col px-6 py-6">
      <div className="mb-3 flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-xl font-semibold tracking-tight text-ink">Nuzlocke Redux</h1>
          <p className="mt-0.5 text-xs text-muted">
            Run tracker embedded alongside your EV board. If it does not load, the site blocks
            embedding — open it in a new tab.
          </p>
        </div>
        <a
          href={NUZLOCKE_URL}
          target="_blank"
          rel="noreferrer"
          className="flex items-center gap-1.5 rounded border border-line px-3 py-1.5 text-xs font-medium text-ink transition-colors duration-150 ease-snap hover:border-accent hover:text-accent">
          
          Open in new tab
          <ExternalLinkIcon className="h-3.5 w-3.5" aria-hidden="true" />
        </a>
      </div>

      <div className="min-h-0 flex-1 overflow-hidden rounded-lg border border-line bg-surface">
        <iframe
          src={NUZLOCKE_URL}
          title="Nuzlocke Redux game tracker"
          className="h-full w-full border-0" />
        
      </div>
    </main>);

}