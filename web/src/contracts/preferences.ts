export const defaultReading = { scale: 100, motion: 'system', spacing: 'comfortable', contrast: 'paper' } satisfies ReadingPreferences;
export type ReadingPreferences = {
  scale: number;
  motion: 'system' | 'reduce';
  spacing: 'comfortable' | 'wide';
  contrast: 'paper' | 'contrast';
};

export function readingPreferences(value: unknown): ReadingPreferences {
  const source = value && typeof value === 'object' && !Array.isArray(value) ? Object.fromEntries(Object.entries(value)) : {};
  const scale = source.scale;
  return {
    scale: typeof scale === 'number' && Number.isInteger(scale) && scale >= 100 && scale <= 125 && scale % 5 === 0 ? scale : 100,
    motion: source.motion === 'reduce' ? 'reduce' : 'system',
    spacing: source.spacing === 'wide' ? 'wide' : 'comfortable',
    contrast: source.contrast === 'contrast' ? 'contrast' : 'paper',
  };
}

export type TurnNotice = { getSnapshot(): string; subscribe(listener: () => void): () => void };
export const noTurnNotice: TurnNotice = { getSnapshot: () => '', subscribe: () => () => {} };
