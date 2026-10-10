import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react';
import type { CardSummary } from '../types';
import { loadCollection, saveCollection } from '../lib/storage';

interface CollectionValue {
  cards: CardSummary[];
  ownedIds: Set<string>;
  isOwned: (id: string) => boolean;
  add: (card: CardSummary) => void;
  remove: (id: string) => void;
  toggle: (card: CardSummary) => void;
  count: number;
}

const CollectionContext = createContext<CollectionValue | null>(null);

export function CollectionProvider({ children }: { children: ReactNode }) {
  const [cards, setCards] = useState<CardSummary[]>(() => loadCollection());

  useEffect(() => {
    saveCollection(cards);
  }, [cards]);

  const ownedIds = useMemo(() => new Set(cards.map((c) => c.id)), [cards]);

  const add = useCallback((card: CardSummary) => {
    setCards((prev) =>
      prev.some((c) => c.id === card.id) ? prev : [...prev, card],
    );
  }, []);

  const remove = useCallback((id: string) => {
    setCards((prev) => prev.filter((c) => c.id !== id));
  }, []);

  const toggle = useCallback((card: CardSummary) => {
    setCards((prev) =>
      prev.some((c) => c.id === card.id)
        ? prev.filter((c) => c.id !== card.id)
        : [...prev, card],
    );
  }, []);

  const isOwned = useCallback(
    (id: string) => ownedIds.has(id),
    [ownedIds],
  );

  const value = useMemo(
    () => ({ cards, ownedIds, isOwned, add, remove, toggle, count: cards.length }),
    [cards, ownedIds, isOwned, add, remove, toggle],
  );

  return (
    <CollectionContext.Provider value={value}>
      {children}
    </CollectionContext.Provider>
  );
}

export function useCollection(): CollectionValue {
  const ctx = useContext(CollectionContext);
  if (!ctx) {
    throw new Error('useCollection must be used within a CollectionProvider');
  }
  return ctx;
}
