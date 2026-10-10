import type {
  CardBrief,
  CardDetail,
  CardSummary,
  Serie,
  SerieBrief,
  Set,
} from '../types';
import { loadCardCache, saveCardCache } from './storage';

const API = 'https://api.tcgdex.net/v2/en';

const memoryCache = new Map<string, unknown>();

async function fetchJson<T>(path: string): Promise<T> {
  const url = `${API}${path}`;
  const cached = memoryCache.get(url);
  if (cached !== undefined) return cached as T;

  const res = await fetch(url);
  if (!res.ok) {
    throw new Error(`Request failed with status ${res.status}`);
  }
  const data = (await res.json()) as T;
  memoryCache.set(url, data);
  return data;
}

export function getSeriesList(): Promise<SerieBrief[]> {
  return fetchJson<SerieBrief[]>('/series');
}

export function getSeries(id: string): Promise<Serie> {
  return fetchJson<Serie>(`/series/${id}`);
}

export function getSet(id: string): Promise<Set> {
  return fetchJson<Set>(`/sets/${id}`);
}

export function getCard(id: string): Promise<CardDetail> {
  return fetchJson<CardDetail>(`/cards/${id}`);
}

async function mapWithConcurrency<T>(
  items: T[],
  limit: number,
  worker: (item: T, index: number) => Promise<void>,
  onProgress?: (done: number, total: number) => void,
): Promise<void> {
  let next = 0;
  let done = 0;
  const total = items.length;

  async function run(): Promise<void> {
    while (next < total) {
      const index = next;
      next += 1;
      await worker(items[index], index);
      done += 1;
      onProgress?.(done, total);
    }
  }

  const workers = Array.from(
    { length: Math.min(limit, total) },
    () => run(),
  );
  await Promise.all(workers);
}

function toSummary(
  brief: CardBrief,
  detail: CardDetail | undefined,
  set: Set,
): CardSummary {
  return {
    id: brief.id,
    localId: String(brief.localId ?? ''),
    name: brief.name,
    image: detail?.image ?? brief.image,
    rarity: detail?.rarity,
    category: detail?.category,
    illustrator: detail?.illustrator,
    hp: detail?.hp,
    types: detail?.types,
    stage: detail?.stage,
    setId: set.id,
    setName: set.name,
    seriesId: set.serie?.id ?? '',
    seriesName: set.serie?.name ?? '',
    setOfficial: set.cardCount?.official ?? 0,
    setTotal: set.cardCount?.total ?? 0,
  };
}

export async function fetchSetCards(
  set: Set,
  onProgress?: (done: number, total: number) => void,
): Promise<CardSummary[]> {
  const cache = loadCardCache();
  let changed = false;
  const summaries = new Array<CardSummary>(set.cards.length);

  await mapWithConcurrency(
    set.cards,
    8,
    async (brief, index) => {
      const cached = cache[brief.id];
      if (cached) {
        summaries[index] = cached;
        return;
      }
      let detail: CardDetail | undefined;
      try {
        detail = await getCard(brief.id);
      } catch {
        detail = undefined;
      }
      const summary = toSummary(brief, detail, set);
      cache[brief.id] = summary;
      changed = true;
      summaries[index] = summary;
    },
    onProgress,
  );

  if (changed) saveCardCache(cache);
  return summaries;
}
