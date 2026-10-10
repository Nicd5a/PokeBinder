import { type SyntheticEvent } from 'react';
import { Check, Plus } from 'lucide-react';
import type { CardSummary } from '../types';
import { cardImage } from '../lib/format';
import { RarityBadge } from './ui';

function ToggleButton({
  owned,
  onToggle,
  name,
}: {
  owned: boolean;
  onToggle: () => void;
  name: string;
}) {
  const label = owned
    ? `Remove ${name} from collection`
    : `Add ${name} to collection`;
  return (
    <button
      type="button"
      onClick={(e) => {
        e.stopPropagation();
        onToggle();
      }}
      aria-label={label}
      title={label}
      className={`inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-full border-2 transition active:scale-95 ${
        owned
          ? 'border-ink bg-ink text-cream'
          : 'border-ink/15 bg-cream text-ink hover:border-lemon hover:bg-lemon'
      }`}
    >
      {owned ? (
        <Check className="h-4 w-4" strokeWidth={3} />
      ) : (
        <Plus className="h-4 w-4" strokeWidth={3} />
      )}
    </button>
  );
}

function hideImage(e: SyntheticEvent<HTMLImageElement>) {
  e.currentTarget.style.display = 'none';
}

export interface CardHandlers {
  owned: boolean;
  onToggle: () => void;
  onOpen: () => void;
}

export function CardTile({
  card,
  owned,
  onToggle,
  onOpen,
}: { card: CardSummary } & CardHandlers) {
  return (
    <div className="overflow-hidden rounded-2xl border border-line bg-cream shadow-card transition hover:-translate-y-0.5 hover:shadow-pop">
      <button
        type="button"
        onClick={onOpen}
        aria-label={`View ${card.name}`}
        className="relative block aspect-[10/14] w-full overflow-hidden bg-ink/5"
      >
        <div className="absolute inset-0 flex items-center justify-center px-2 text-center text-xs font-bold text-muted">
          No image
        </div>
        {card.image && (
          <img
            src={cardImage(card.image, 'low')}
            alt={card.name}
            loading="lazy"
            className="relative h-full w-full object-cover"
            onError={hideImage}
          />
        )}
        {owned && (
          <span className="absolute left-2 top-2 inline-flex h-6 w-6 items-center justify-center rounded-full bg-ink text-lemon shadow">
            <Check className="h-3.5 w-3.5" strokeWidth={3} />
          </span>
        )}
      </button>
      <div className="flex items-start justify-between gap-2 p-3">
        <button type="button" onClick={onOpen} className="min-w-0 text-left">
          <p className="truncate text-sm font-extrabold leading-tight">
            {card.name}
          </p>
          <p className="mt-0.5 text-xs font-bold text-muted">#{card.localId}</p>
          {card.rarity && (
            <div className="mt-1.5">
              <RarityBadge rarity={card.rarity} />
            </div>
          )}
        </button>
        <ToggleButton
          owned={owned}
          onToggle={onToggle}
          name={card.name}
        />
      </div>
    </div>
  );
}

export function CardRow({
  card,
  owned,
  onToggle,
  onOpen,
}: { card: CardSummary } & CardHandlers) {
  return (
    <div className="flex items-center gap-3 rounded-xl border border-line bg-cream p-2 shadow-card">
      <button
        type="button"
        onClick={onOpen}
        aria-label={`View ${card.name}`}
        className="relative h-16 w-12 shrink-0 overflow-hidden rounded-lg bg-ink/5"
      >
        <div className="absolute inset-0 flex items-center justify-center text-[9px] font-bold text-muted">
          N/A
        </div>
        {card.image && (
          <img
            src={cardImage(card.image, 'low')}
            alt={card.name}
            loading="lazy"
            className="relative h-full w-full object-cover"
            onError={hideImage}
          />
        )}
      </button>
      <button type="button" onClick={onOpen} className="min-w-0 flex-1 text-left">
        <p className="truncate text-sm font-extrabold leading-tight">
          {card.name}
        </p>
        <p className="truncate text-xs font-semibold text-muted">
          {card.setName} · #{card.localId}
          {card.rarity ? ` · ${card.rarity}` : ''}
        </p>
      </button>
      <ToggleButton owned={owned} onToggle={onToggle} name={card.name} />
    </div>
  );
}
