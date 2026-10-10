import { useEffect } from 'react';
import { Check, Plus, X } from 'lucide-react';
import type { CardSummary } from '../types';
import { cardImage } from '../lib/format';

function Detail({ label, value }: { label: string; value?: string }) {
  if (!value) return null;
  return (
    <div>
      <dt className="text-[10px] font-extrabold uppercase tracking-wide text-muted">
        {label}
      </dt>
      <dd className="font-bold">{value}</dd>
    </div>
  );
}

export function CardModal({
  card,
  owned,
  onToggle,
  onClose,
}: {
  card: CardSummary;
  owned: boolean;
  onToggle: () => void;
  onClose: () => void;
}) {
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onClose]);

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-label={card.name}
    >
      <div
        className="absolute inset-0 bg-ink/55 backdrop-blur-sm"
        onClick={onClose}
      />
      <div className="relative z-10 flex max-h-full w-full max-w-3xl flex-col overflow-hidden rounded-3xl bg-cream shadow-pop sm:flex-row">
        <button
          type="button"
          onClick={onClose}
          aria-label="Close"
          className="absolute right-3 top-3 z-20 inline-flex h-9 w-9 items-center justify-center rounded-full bg-ink/10 text-ink transition hover:bg-ink hover:text-cream"
        >
          <X className="h-5 w-5" />
        </button>

        <div className="flex shrink-0 items-center justify-center bg-ink/5 p-5 sm:w-1/2 sm:p-8">
          {card.image ? (
            <img
              src={cardImage(card.image, 'high')}
              alt={card.name}
              className="max-h-[52vh] w-auto max-w-full rounded-xl object-contain shadow-card"
            />
          ) : (
            <div className="flex aspect-[10/14] h-56 items-center justify-center rounded-xl text-sm font-bold text-muted">
              No image
            </div>
          )}
        </div>

        <div className="flex flex-1 flex-col gap-5 overflow-y-auto p-6">
          <div>
            <p className="text-[11px] font-extrabold uppercase tracking-wide text-muted">
              #{card.localId}
            </p>
            <h2 className="text-2xl font-black leading-tight">{card.name}</h2>
          </div>

          <dl className="grid grid-cols-2 gap-x-4 gap-y-3 text-sm">
            <Detail label="Rarity" value={card.rarity} />
            <Detail label="Category" value={card.category} />
            <Detail label="HP" value={card.hp ? String(card.hp) : undefined} />
            <Detail label="Type" value={card.types?.join(', ')} />
            <Detail label="Stage" value={card.stage} />
            <Detail label="Illustrator" value={card.illustrator} />
            <Detail label="Set" value={card.setName} />
            <Detail label="Series" value={card.seriesName} />
          </dl>

          <button
            type="button"
            onClick={onToggle}
            className={`mt-auto inline-flex items-center justify-center gap-2 rounded-full px-5 py-3 text-sm font-extrabold transition active:scale-[0.98] ${
              owned
                ? 'bg-ink text-cream hover:bg-black'
                : 'bg-lemon text-ink hover:bg-lemon-dark'
            }`}
          >
            {owned ? (
              <>
                <Check className="h-4 w-4" strokeWidth={3} />
                In collection — remove
              </>
            ) : (
              <>
                <Plus className="h-4 w-4" strokeWidth={3} />
                Add to collection
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
}
