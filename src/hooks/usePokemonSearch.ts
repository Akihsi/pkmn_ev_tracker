import { useEffect, useMemo, useState } from 'react';
import { fetchPokemonNames, toSlug } from '../utils/pokeapi';

const MAX_SUGGESTIONS = 7;

export function usePokemonSearch(query: string) {
  const [names, setNames] = useState<string[]>([]);
  const [listError, setListError] = useState(false);

  useEffect(() => {
    let active = true;
    fetchPokemonNames().
    then((result) => {
      if (active) setNames(result);
    }).
    catch(() => {
      if (active) setListError(true);
    });
    return () => {
      active = false;
    };
  }, []);

  const suggestions = useMemo(() => {
    const needle = toSlug(query);
    if (needle.length < 2 || names.length === 0) return [];
    const starts: string[] = [];
    const contains: string[] = [];
    for (const name of names) {
      if (name.startsWith(needle)) starts.push(name);else
      if (name.includes(needle)) contains.push(name);
      if (starts.length >= MAX_SUGGESTIONS) break;
    }
    return [...starts, ...contains].slice(0, MAX_SUGGESTIONS);
  }, [names, query]);

  return { suggestions, listError };
}