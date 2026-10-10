import type { CardSummary } from '../types';

const COLLECTION_KEY = 'pokebinder.collection.v1';
const CARD_CACHE_KEY = 'pokebinder.cards.v1';
const CARD_CACHE_LIMIT = 1500;

function readJSON<T>(key: string): T | null {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return null;
    return JSON.parse(raw) as T;
  } catch {
    return null;
  }
}

function writeJSON(key: string, value: unknown): void {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Storage may be full or unavailable; the in-memory state still works.
  }
}

export function loadCollection(): CardSummary[] {
  const record = readJSON<Record<string, CardSummary>>(COLLECTION_KEY);
  if (!record) return [];
  return Object.values(record);
}

export function saveCollection(cards: CardSummary[]): void {
  const record: Record<string, CardSummary> = {};
  for (const card of cards) record[card.id] = card;
  writeJSON(COLLECTION_KEY, record);
}

export function loadCardCache(): Record<string, CardSummary> {
  return readJSON<Record<string, CardSummary>>(CARD_CACHE_KEY) ?? {};
}

export function saveCardCache(cache: Record<string, CardSummary>): void {
  const keys = Object.keys(cache);
  if (keys.length <= CARD_CACHE_LIMIT) {
    writeJSON(CARD_CACHE_KEY, cache);
    return;
  }
  const trimmed: Record<string, CardSummary> = {};
  for (const key of keys.slice(keys.length - CARD_CACHE_LIMIT)) {
    trimmed[key] = cache[key];
  }
  writeJSON(CARD_CACHE_KEY, trimmed);
}
