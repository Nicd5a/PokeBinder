import { useState, type ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft, BookOpen, Bookmark } from 'lucide-react';
import { Explore } from '../components/Explore';
import { Collection } from '../components/Collection';
import { useCollection } from '../context/CollectionContext';

type Tab = 'explore' | 'collection';

function PokeBall({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 100 100" className={className} aria-hidden="true">
      <circle cx="50" cy="50" r="48" fill="#FFCB05" />
      <path d="M2 50 a48 48 0 0 0 96 0 z" fill="#FFFDF7" />
      <circle cx="50" cy="50" r="48" fill="none" stroke="#1A1509" strokeWidth="6" />
      <path d="M2 50 h96" stroke="#1A1509" strokeWidth="6" />
      <circle cx="50" cy="50" r="13" fill="#1A1509" />
      <circle cx="50" cy="50" r="6" fill="#FFFDF7" />
    </svg>
  );
}

function TabButton({
  active,
  onClick,
  icon,
  label,
  badge,
}: {
  active: boolean;
  onClick: () => void;
  icon: ReactNode;
  label: string;
  badge?: number;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-current={active ? 'page' : undefined}
      className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-sm font-extrabold transition sm:px-4 ${
        active ? 'bg-ink text-cream' : 'text-ink/55 hover:text-ink'
      }`}
    >
      {icon}
      <span>{label}</span>
      {badge !== undefined && badge > 0 && (
        <span className="inline-flex h-5 min-w-5 items-center justify-center rounded-full bg-lemon px-1 text-[11px] font-black text-ink">
          {badge}
        </span>
      )}
    </button>
  );
}

export function PokeBinder() {
  const [tab, setTab] = useState<Tab>('explore');
  const { count } = useCollection();

  return (
    <div className="mx-auto flex min-h-screen max-w-6xl flex-col px-4 pb-16 sm:px-6">
      <header className="sticky top-0 z-40 -mx-4 mb-6 border-b border-line bg-paper/90 px-4 py-3 backdrop-blur sm:-mx-6 sm:px-6">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-3">
          <div className="flex min-w-0 items-center gap-2.5">
            <Link
              to="/"
              aria-label="Back to nicdev home"
              className="inline-flex shrink-0 items-center gap-1 rounded-full px-2.5 py-1.5 text-sm font-extrabold text-ink/60 transition hover:bg-ink/5 hover:text-ink"
            >
              <ArrowLeft className="h-4 w-4" />
              <span className="hidden sm:inline">nicdev</span>
            </Link>
            <div className="flex min-w-0 items-center gap-2.5">
              <PokeBall className="h-8 w-8 shrink-0" />
              <div className="min-w-0 leading-tight">
                <p className="truncate text-lg font-black tracking-tight">
                  PokéBinder
                </p>
                <p className="hidden text-[11px] font-bold text-muted md:block">
                  Pokémon TCG collection
                </p>
              </div>
            </div>
          </div>
          <nav className="flex shrink-0 items-center gap-1 rounded-full border border-line bg-cream p-1">
            <TabButton
              active={tab === 'explore'}
              onClick={() => setTab('explore')}
              icon={<BookOpen className="h-4 w-4" />}
              label="Explore"
            />
            <TabButton
              active={tab === 'collection'}
              onClick={() => setTab('collection')}
              icon={<Bookmark className="h-4 w-4" />}
              label="Collection"
              badge={count}
            />
          </nav>
        </div>
      </header>

      <main className="flex-1">
        {tab === 'explore' ? <Explore /> : <Collection />}
      </main>
    </div>
  );
}
