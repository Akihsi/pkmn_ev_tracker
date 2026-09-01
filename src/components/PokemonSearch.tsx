import React, { useEffect, useRef, useState } from 'react';
import { Loader2Icon, SearchIcon } from 'lucide-react';
import { usePokemonSearch } from '../hooks/usePokemonSearch';
import { displayName } from '../utils/pokeapi';

interface PokemonSearchProps {
  inputId: string;
  value: string;
  loading: boolean;
  onSelect: (slug: string) => void;
}

export function PokemonSearch({ inputId, value, loading, onSelect }: PokemonSearchProps) {
  const [query, setQuery] = useState(value);
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(0);
  const containerRef = useRef<HTMLDivElement>(null);
  const { suggestions } = usePokemonSearch(query);

  useEffect(() => {
    setQuery(value);
  }, [value]);

  useEffect(() => {
    function handleClick(event: MouseEvent) {
      if (!containerRef.current?.contains(event.target as Node)) setOpen(false);
    }
    document.addEventListener('mousedown', handleClick);
    return () => document.removeEventListener('mousedown', handleClick);
  }, []);

  const commit = (slug: string) => {
    setQuery(displayName(slug));
    setOpen(false);
    onSelect(slug);
  };

  const handleKeyDown = (event: React.KeyboardEvent<HTMLInputElement>) => {
    if (event.key === 'ArrowDown') {
      event.preventDefault();
      setOpen(true);
      setActive((i) => Math.min(suggestions.length - 1, i + 1));
    } else if (event.key === 'ArrowUp') {
      event.preventDefault();
      setActive((i) => Math.max(0, i - 1));
    } else if (event.key === 'Enter') {
      event.preventDefault();
      commit(open && suggestions[active] ? suggestions[active] : query);
    } else if (event.key === 'Escape') {
      setOpen(false);
    }
  };

  return (
    <div ref={containerRef} className="relative flex-1">
      <label className="sr-only" htmlFor={inputId}>
        Pokémon name
      </label>
      <div className="flex items-center gap-2 border-b border-line pb-1 transition-colors duration-150 ease-snap focus-within:border-accent">
        {loading ?
        <Loader2Icon className="h-4 w-4 shrink-0 animate-spin text-accent" aria-hidden="true" /> :

        <SearchIcon className="h-4 w-4 shrink-0 text-faint" aria-hidden="true" />
        }
        <input
          id={inputId}
          value={query}
          onChange={(event) => {
            setQuery(event.target.value);
            setActive(0);
            setOpen(true);
          }}
          onFocus={() => setOpen(true)}
          onKeyDown={handleKeyDown}
          placeholder="Search Pokémon…"
          autoComplete="off"
          className="w-full bg-transparent text-lg font-semibold text-ink placeholder:font-normal placeholder:text-faint focus:outline-none" />
        
      </div>

      {open && suggestions.length > 0 &&
      <ul
        role="listbox"
        className="absolute left-0 right-0 top-full z-20 mt-1 overflow-hidden rounded-md border border-line bg-raised shadow-xl shadow-black/40">
        
          {suggestions.map((slug, index) =>
        <li key={slug}>
              <button
            type="button"
            role="option"
            aria-selected={index === active}
            onMouseEnter={() => setActive(index)}
            onClick={() => commit(slug)}
            className={`flex w-full items-center px-3 py-1.5 text-left text-sm transition-colors duration-100 ease-snap ${
            index === active ? 'bg-accent/15 text-accent' : 'text-muted hover:text-ink'}`
            }>
            
                {displayName(slug)}
              </button>
            </li>
        )}
        </ul>
      }
    </div>);

}