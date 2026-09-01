import type { NatureDef } from '../types/pokemon';

export const NATURES: NatureDef[] = [
{ name: 'Hardy', up: null, down: null },
{ name: 'Lonely', up: 'atk', down: 'def' },
{ name: 'Brave', up: 'atk', down: 'spd' },
{ name: 'Adamant', up: 'atk', down: 'spatk' },
{ name: 'Naughty', up: 'atk', down: 'spdef' },
{ name: 'Bold', up: 'def', down: 'atk' },
{ name: 'Docile', up: null, down: null },
{ name: 'Relaxed', up: 'def', down: 'spd' },
{ name: 'Impish', up: 'def', down: 'spatk' },
{ name: 'Lax', up: 'def', down: 'spdef' },
{ name: 'Timid', up: 'spd', down: 'atk' },
{ name: 'Hasty', up: 'spd', down: 'def' },
{ name: 'Serious', up: null, down: null },
{ name: 'Jolly', up: 'spd', down: 'spatk' },
{ name: 'Naive', up: 'spd', down: 'spdef' },
{ name: 'Modest', up: 'spatk', down: 'atk' },
{ name: 'Mild', up: 'spatk', down: 'def' },
{ name: 'Quiet', up: 'spatk', down: 'spd' },
{ name: 'Bashful', up: null, down: null },
{ name: 'Rash', up: 'spatk', down: 'spdef' },
{ name: 'Calm', up: 'spdef', down: 'atk' },
{ name: 'Gentle', up: 'spdef', down: 'def' },
{ name: 'Sassy', up: 'spdef', down: 'spd' },
{ name: 'Careful', up: 'spdef', down: 'spatk' },
{ name: 'Quirky', up: null, down: null }];


export function getNature(name: string): NatureDef {
  return NATURES.find((n) => n.name === name) ?? NATURES[0];
}