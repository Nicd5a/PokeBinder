import { useMemo, useState } from 'react';
import { BookOpen, LayoutGrid, List } from 'lucide-react';
import type { CardSummary } from '../types';
import { numericCompare } from '../lib/format';
import { useCollection } from '../context/CollectionContext';
import { CardRow, CardTile } from './CardTile';
import { CardModal } from './CardModal';
import {
  EmptyState,
  ProgressBar,
  SearchInput,
  SectionTitle,
  Select,
} from './ui';

type SortKey = 'recent' | 'name' | 'number' | 'set' | 'rarity';
type ViewMode = 'grid' | 'list';

function sortCards(list: CardSummary[], sort: SortKey): CardSummary[] {
  const arr = [...list];
  switch (sort) {
    case 'recent':
      return arr.reverse();
    case 'name':
      return arr.sort(
        (a, b) =>
          a.name.localeCompare(b.name) ||
          numericCompare(a.localId, b.localId),
      );
    case 'number':
      return arr.sort(
        (a, b) =>
          numericCompare(a.localId, b.localId) || a.name.localeCompare(b.name),
      );
    case 'set':
      return arr.sort(
        (a, b) =>
          a.setName.localeCompare(b.setName) ||
          numericCompare(a.localId, b.localId),
      );
    case 'rarity':
      return arr.sort(
        (a, b) =>
          (a.rarity ?? '').localeCompare(b.rarity ?? '') ||
          a.name.localeCompare(b.name),
      );
  }
}

export function Collection() {
  const { cards, isOwned, toggle } = useCollection();
  const [query, setQuery] = useState('');
  const [rarity, setRarity] = useState('all');
  const [sort, setSort] = useState<SortKey>('recent');
  const [view, setView] = useState<ViewMode>('grid');
  const [selected, setSelected] = useState<CardSummary | null>(null);

  const rarities = useMemo(() => {
    const values = new Set<string>();
    for (const card of cards) {
      if (card.rarity) values.add(card.rarity);
    }
    return Array.from(values).sort();
  }, [cards]);

  const filtered = useMemo(() => {
    let list = [...cards];
    const q = query.trim().toLowerCase();
    if (q) {
      list = list.filter(
        (c) =>
          c.name.toLowerCase().includes(q) ||
          c.localId.toLowerCase().includes(q) ||
          c.setName.toLowerCase().includes(q),
      );
    }
    if (rarity !== 'all') list = list.filter((c) => c.rarity === rarity);
    return sortCards(list, sort);
  }, [cards, query, rarity, sort]);

  const stats = useMemo(() => {
    const sets = new Map<
      string,
      { name: string; seriesName: string; total: number; owned: number }
    >();
    for (const card of cards) {
      const total = card.setOfficial || card.setTotal || 0;
      const existing = sets.get(card.setId);
      if (existing) {
        existing.owned += 1;
      } else {
        sets.set(card.setId, {
          name: card.setName,
          seriesName: card.seriesName,
          total,
          owned: 1,
        });
      }
    }
    const setList = Array.from(sets.values()).sort(
      (a, b) =>
        b.owned / Math.max(1, b.total) - a.owned / Math.max(1, a.total) ||
        a.name.localeCompare(b.name),
    );
    const totalPossible = setList.reduce((sum, s) => sum + s.total, 0);
    const completion =
      totalPossible > 0 ? Math.round((cards.length / totalPossible) * 100) : 0;
    return {
      totalCards: cards.length,
      setCount: setList.length,
      completion,
      sets: setList,
    };
  }, [cards]);

  if (cards.length === 0) {
    return (
      <div>
        <SectionTitle title="My Collection" subtitle="Cards you own appear here." />
        <EmptyState
          icon={<BookOpen className="h-7 w-7" />}
          title="Your collection is empty"
          subtitle="Browse the Explore tab to start adding cards. Your collection is saved locally in this browser."
        />
      </div>
    );
  }

  return (
    <div>
      <SectionTitle
        title="My Collection"
        subtitle="Search, sort, and track your cards."
      />

      <div className="mb-5 grid grid-cols-3 gap-3">
        <StatCard label="Cards" value={String(stats.totalCards)} />
        <StatCard label="Sets" value={String(stats.setCount)} />
        <StatCard label="Completion" value={`${stats.completion}%`} />
      </div>

      <div className="mb-3 flex flex-wrap items-center gap-2">
        <SearchInput
          value={query}
          onChange={setQuery}
          placeholder="Search by name, number, or set…"
        />
        <Select
          value={rarity}
          onChange={setRarity}
          ariaLabel="Filter by rarity"
          options={[
            { value: 'all', label: 'All rarities' },
            ...rarities.map((r) => ({ value: r, label: r })),
          ]}
        />
        <Select
          value={sort}
          onChange={(v) => setSort(v as SortKey)}
          ariaLabel="Sort cards"
          options={[
            { value: 'recent', label: 'Recently added' },
            { value: 'name', label: 'Name A–Z' },
            { value: 'number', label: 'Card number' },
            { value: 'set', label: 'Set' },
            { value: 'rarity', label: 'Rarity' },
          ]}
        />
        <div className="flex shrink-0 items-center gap-1 rounded-full border border-line bg-cream p-1">
          <button
            type="button"
            onClick={() => setView('grid')}
            aria-label="Grid view"
            aria-pressed={view === 'grid'}
            className={`inline-flex h-8 w-8 items-center justify-center rounded-full transition ${
              view === 'grid' ? 'bg-ink text-cream' : 'text-ink/50 hover:text-ink'
            }`}
          >
            <LayoutGrid className="h-4 w-4" />
          </button>
          <button
            type="button"
            onClick={() => setView('list')}
            aria-label="List view"
            aria-pressed={view === 'list'}
            className={`inline-flex h-8 w-8 items-center justify-center rounded-full transition ${
              view === 'list' ? 'bg-ink text-cream' : 'text-ink/50 hover:text-ink'
            }`}
          >
            <List className="h-4 w-4" />
          </button>
        </div>
      </div>

      {filtered.length === 0 ? (
        <EmptyState
          title="No matching cards"
          subtitle="Try a different search, rarity, or sort option."
        />
      ) : view === 'grid' ? (
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5">
          {filtered.map((card) => (
            <CardTile
              key={card.id}
              card={card}
              owned={isOwned(card.id)}
              onToggle={() => toggle(card)}
              onOpen={() => setSelected(card)}
            />
          ))}
        </div>
      ) : (
        <div className="flex flex-col gap-2">
          {filtered.map((card) => (
            <CardRow
              key={card.id}
              card={card}
              owned={isOwned(card.id)}
              onToggle={() => toggle(card)}
              onOpen={() => setSelected(card)}
            />
          ))}
        </div>
      )}

      <div className="mt-8">
        <h2 className="mb-3 text-lg font-black tracking-tight">
          Set completion
        </h2>
        <div className="flex flex-col gap-3">
          {stats.sets.map((set) => {
            const pct = Math.round((set.owned / Math.max(1, set.total)) * 100);
            return (
              <div
                key={set.name + set.seriesName}
                className="rounded-2xl border border-line bg-cream p-4"
              >
                <div className="mb-1.5 flex items-center justify-between gap-3">
                  <p className="truncate text-sm font-extrabold">
                    {set.name}
                    <span className="ml-2 text-xs font-bold text-muted">
                      {set.seriesName}
                    </span>
                  </p>
                  <p className="shrink-0 text-sm font-extrabold">
                    {set.owned}
                    <span className="text-muted">/{set.total}</span>{' '}
                    <span className="text-muted">({pct}%)</span>
                  </p>
                </div>
                <ProgressBar value={set.owned / Math.max(1, set.total)} />
              </div>
            );
          })}
        </div>
      </div>

      {selected && (
        <CardModal
          card={selected}
          owned={isOwned(selected.id)}
          onToggle={() => toggle(selected)}
          onClose={() => setSelected(null)}
        />
      )}
    </div>
  );
}

function StatCard({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-2xl border border-line bg-cream p-4 text-center shadow-card">
      <p className="text-2xl font-black">{value}</p>
      <p className="mt-0.5 text-xs font-bold uppercase tracking-wide text-muted">
        {label}
      </p>
    </div>
  );
}
