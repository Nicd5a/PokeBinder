import { useEffect, useMemo, useState } from 'react';
import { ChevronRight } from 'lucide-react';
import type { CardSummary, Serie, SerieBrief, Set, SetBrief } from '../types';
import {
  fetchSetCards,
  getSeries,
  getSeriesList,
  getSet,
} from '../lib/tcgdex';
import { assetUrl, formatDate } from '../lib/format';
import { useCollection } from '../context/CollectionContext';
import { CardTile } from './CardTile';
import { CardModal } from './CardModal';
import {
  BackButton,
  ErrorState,
  LogoFallback,
  ProgressBar,
  SearchInput,
  SectionTitle,
  Select,
  Spinner,
} from './ui';

type Route =
  | { kind: 'series' }
  | { kind: 'sets'; serieId: string; serieName: string }
  | { kind: 'set'; setId: string; serieId: string; serieName: string };

export function Explore() {
  const [route, setRoute] = useState<Route>({ kind: 'series' });

  if (route.kind === 'sets') {
    return (
      <SetsView
        serieId={route.serieId}
        serieName={route.serieName}
        onBack={() => setRoute({ kind: 'series' })}
        onSelect={(set) =>
          setRoute({
            kind: 'set',
            setId: set.id,
            serieId: route.serieId,
            serieName: route.serieName,
          })
        }
      />
    );
  }

  if (route.kind === 'set') {
    return (
      <SetView
        setId={route.setId}
        serieName={route.serieName}
        onBack={() =>
          setRoute({
            kind: 'sets',
            serieId: route.serieId,
            serieName: route.serieName,
          })
        }
      />
    );
  }

  return (
    <SeriesView
      onSelect={(serie) =>
        setRoute({ kind: 'sets', serieId: serie.id, serieName: serie.name })
      }
    />
  );
}

function SeriesView({ onSelect }: { onSelect: (serie: SerieBrief) => void }) {
  const [series, setSeries] = useState<SerieBrief[] | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [reload, setReload] = useState(0);

  useEffect(() => {
    let cancelled = false;
    setSeries(null);
    setError(null);
    getSeriesList()
      .then((data) => {
        if (!cancelled) setSeries(data);
      })
      .catch((e: unknown) => {
        if (!cancelled) setError((e as Error).message);
      });
    return () => {
      cancelled = true;
    };
  }, [reload]);

  if (error) {
    return (
      <ErrorState message={error} onRetry={() => setReload((n) => n + 1)} />
    );
  }
  if (!series) return <Spinner label="Loading series…" />;

  return (
    <div>
      <SectionTitle
        title="Explore"
        subtitle="Browse by series, then dive into sets and cards."
      />
      <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
        {series.map((serie) => (
          <button
            key={serie.id}
            type="button"
            onClick={() => onSelect(serie)}
            className="group flex flex-col items-center gap-3 rounded-2xl border border-line bg-cream p-5 shadow-card transition hover:-translate-y-0.5 hover:shadow-pop"
          >
            <div className="flex h-20 w-20 items-center justify-center">
              {serie.logo ? (
                <img
                  src={assetUrl(serie.logo)}
                  alt={serie.name}
                  className="max-h-20 max-w-20 object-contain"
                  onError={(e) => {
                    e.currentTarget.style.display = 'none';
                  }}
                />
              ) : (
                <LogoFallback name={serie.name} />
              )}
            </div>
            <span className="text-center text-sm font-extrabold leading-tight">
              {serie.name}
            </span>
          </button>
        ))}
      </div>
    </div>
  );
}

function SetsView({
  serieId,
  onBack,
  onSelect,
}: {
  serieId: string;
  serieName: string;
  onBack: () => void;
  onSelect: (set: SetBrief) => void;
}) {
  const [serie, setSerie] = useState<Serie | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [reload, setReload] = useState(0);

  useEffect(() => {
    let cancelled = false;
    setSerie(null);
    setError(null);
    getSeries(serieId)
      .then((data) => {
        if (!cancelled) setSerie(data);
      })
      .catch((e: unknown) => {
        if (!cancelled) setError((e as Error).message);
      });
    return () => {
      cancelled = true;
    };
  }, [serieId, reload]);

  return (
    <div>
      <BackButton onClick={onBack} label="Series" />
      {error ? (
        <ErrorState message={error} onRetry={() => setReload((n) => n + 1)} />
      ) : !serie ? (
        <Spinner label="Loading sets…" />
      ) : (
        <>
          <div className="mb-5 flex items-center gap-4">
            <div className="flex h-16 w-16 shrink-0 items-center justify-center">
              {serie.logo ? (
                <img
                  src={assetUrl(serie.logo)}
                  alt={serie.name}
                  className="max-h-16 max-w-16 object-contain"
                  onError={(e) => {
                    e.currentTarget.style.display = 'none';
                  }}
                />
              ) : (
                <LogoFallback name={serie.name} />
              )}
            </div>
            <div>
              <h1 className="text-2xl font-black tracking-tight sm:text-3xl">
                {serie.name}
              </h1>
              <p className="text-sm font-semibold text-muted">
                {serie.sets.length} sets
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {serie.sets.map((set) => (
              <button
                key={set.id}
                type="button"
                onClick={() => onSelect(set)}
                className="group flex items-center gap-4 rounded-2xl border border-line bg-cream p-4 text-left shadow-card transition hover:-translate-y-0.5 hover:shadow-pop"
              >
                <div className="flex h-14 w-14 shrink-0 items-center justify-center">
                  {set.logo ? (
                    <img
                      src={assetUrl(set.logo)}
                      alt={set.name}
                      className="max-h-14 max-w-14 object-contain"
                      onError={(e) => {
                        e.currentTarget.style.display = 'none';
                      }}
                    />
                  ) : (
                    <LogoFallback name={set.name} />
                  )}
                </div>
                <div className="min-w-0">
                  <p className="truncate font-extrabold leading-tight">
                    {set.name}
                  </p>
                  <p className="text-xs font-semibold text-muted">
                    {set.cardCount?.official ?? set.cardCount?.total ?? 0} cards
                  </p>
                </div>
                <ChevronRight className="ml-auto h-5 w-5 shrink-0 text-muted transition group-hover:translate-x-0.5" />
              </button>
            ))}
          </div>
        </>
      )}
    </div>
  );
}

function SetView({
  setId,
  serieName,
  onBack,
}: {
  setId: string;
  serieName: string;
  onBack: () => void;
}) {
  const { isOwned, toggle, cards: ownedCards } = useCollection();
  const [set, setSet] = useState<Set | null>(null);
  const [cards, setCards] = useState<CardSummary[] | null>(null);
  const [progress, setProgress] = useState<{ done: number; total: number } | null>(
    null,
  );
  const [error, setError] = useState<string | null>(null);
  const [reload, setReload] = useState(0);
  const [query, setQuery] = useState('');
  const [rarity, setRarity] = useState('all');
  const [selected, setSelected] = useState<CardSummary | null>(null);

  useEffect(() => {
    let cancelled = false;
    setSet(null);
    setCards(null);
    setProgress(null);
    setError(null);
    setQuery('');
    setRarity('all');
    (async () => {
      try {
        const loadedSet = await getSet(setId);
        if (cancelled) return;
        setSet(loadedSet);
        setProgress({ done: 0, total: loadedSet.cards.length });
        const list = await fetchSetCards(loadedSet, (done, total) => {
          if (!cancelled) setProgress({ done, total });
        });
        if (cancelled) return;
        setCards(list);
        setProgress(null);
      } catch (e) {
        if (!cancelled) setError((e as Error).message);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [setId, reload]);

  const rarities = useMemo(() => {
    const values = new Set<string>();
    for (const card of cards ?? []) {
      if (card.rarity) values.add(card.rarity);
    }
    return Array.from(values).sort();
  }, [cards]);

  const filtered = useMemo(() => {
    let list = cards ?? [];
    const q = query.trim().toLowerCase();
    if (q) {
      list = list.filter(
        (c) =>
          c.name.toLowerCase().includes(q) || c.localId.toLowerCase().includes(q),
      );
    }
    if (rarity !== 'all') list = list.filter((c) => c.rarity === rarity);
    return list;
  }, [cards, query, rarity]);

  const ownedInSet = useMemo(
    () => ownedCards.filter((c) => c.setId === setId).length,
    [ownedCards, setId],
  );

  return (
    <div>
      <BackButton onClick={onBack} label={serieName} />

      {error ? (
        <ErrorState message={error} onRetry={() => setReload((n) => n + 1)} />
      ) : !set ? (
        <Spinner label="Loading set…" />
      ) : (
        <>
          <div className="mb-5 flex flex-wrap items-center gap-4">
            <div className="flex h-16 w-16 shrink-0 items-center justify-center">
              {set.logo ? (
                <img
                  src={assetUrl(set.logo)}
                  alt={set.name}
                  className="max-h-16 max-w-16 object-contain"
                  onError={(e) => {
                    e.currentTarget.style.display = 'none';
                  }}
                />
              ) : (
                <LogoFallback name={set.name} />
              )}
            </div>
            <div className="min-w-0 flex-1">
              <h1 className="text-2xl font-black leading-tight tracking-tight sm:text-3xl">
                {set.name}
              </h1>
              <p className="text-sm font-semibold text-muted">
                {formatDate(set.releaseDate)}
                {set.releaseDate ? ' · ' : ''}
                {set.cardCount?.official ?? set.cardCount?.total ?? 0} cards
              </p>
            </div>
            <div className="w-full sm:w-44">
              <p className="mb-1 text-xs font-extrabold text-muted">
                Collected {ownedInSet} of{' '}
                {set.cardCount?.official ?? set.cardCount?.total ?? 0}
              </p>
              <ProgressBar
                value={
                  ownedInSet /
                  Math.max(1, set.cardCount?.official ?? set.cardCount?.total ?? 1)
                }
              />
            </div>
          </div>

          {!cards ? (
            <div className="rounded-3xl border border-line bg-cream p-8">
              <p className="mb-3 text-center text-sm font-extrabold text-muted">
                Loading card details…{' '}
                {progress
                  ? `${progress.done} / ${progress.total}`
                  : ''}
              </p>
              <ProgressBar
                value={
                  progress && progress.total > 0
                    ? progress.done / progress.total
                    : 0
                }
              />
            </div>
          ) : (
            <>
              <div className="mb-4 flex flex-wrap items-center gap-2">
                <SearchInput
                  value={query}
                  onChange={setQuery}
                  placeholder="Search by name or number…"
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
              </div>
              <p className="mb-3 text-sm font-bold text-muted">
                {filtered.length} card{filtered.length === 1 ? '' : 's'}
              </p>
              {filtered.length === 0 ? (
                <div className="rounded-3xl border border-dashed border-line bg-cream/60 px-6 py-14 text-center">
                  <p className="text-lg font-extrabold">No cards found</p>
                  <p className="mt-1 text-sm font-semibold text-muted">
                    Try a different search or rarity filter.
                  </p>
                </div>
              ) : (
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
              )}
            </>
          )}
        </>
      )}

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
