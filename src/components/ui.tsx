import type { ReactNode } from 'react';
import {
  AlertTriangle,
  ArrowLeft,
  ChevronDown,
  Inbox,
  Search,
} from 'lucide-react';

export function Spinner({ label }: { label?: string }) {
  return (
    <div className="flex flex-col items-center justify-center gap-3 py-16">
      <div className="h-9 w-9 animate-spin rounded-full border-4 border-lemon border-t-transparent" />
      {label && <p className="text-sm font-bold text-muted">{label}</p>}
    </div>
  );
}

export function ErrorState({
  message,
  onRetry,
}: {
  message?: string;
  onRetry?: () => void;
}) {
  return (
    <div className="flex flex-col items-center justify-center gap-4 rounded-3xl border border-line bg-cream px-6 py-14 text-center">
      <div className="flex h-14 w-14 items-center justify-center rounded-full bg-lemon/25">
        <AlertTriangle className="h-7 w-7 text-lemon-dark" />
      </div>
      <div>
        <p className="text-lg font-extrabold">Could not load data</p>
        <p className="mt-1 max-w-sm text-sm font-semibold text-muted">
          {message ?? 'The TCGdex API is unavailable right now.'}
        </p>
      </div>
      {onRetry && (
        <button
          type="button"
          onClick={onRetry}
          className="rounded-full bg-ink px-5 py-2.5 text-sm font-extrabold text-cream transition hover:bg-black"
        >
          Try again
        </button>
      )}
    </div>
  );
}

export function EmptyState({
  icon,
  title,
  subtitle,
  action,
}: {
  icon?: ReactNode;
  title: string;
  subtitle?: string;
  action?: ReactNode;
}) {
  return (
    <div className="flex flex-col items-center justify-center gap-4 rounded-3xl border border-dashed border-line bg-cream/60 px-6 py-16 text-center">
      <div className="flex h-14 w-14 items-center justify-center rounded-full bg-lemon/25 text-lemon-dark">
        {icon ?? <Inbox className="h-7 w-7" />}
      </div>
      <div>
        <p className="text-lg font-extrabold">{title}</p>
        {subtitle && (
          <p className="mt-1 max-w-sm text-sm font-semibold text-muted">
            {subtitle}
          </p>
        )}
      </div>
      {action}
    </div>
  );
}

export function BackButton({
  onClick,
  label,
}: {
  onClick: () => void;
  label?: string;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="mb-4 inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-sm font-extrabold text-ink/70 transition hover:bg-ink/5 hover:text-ink"
    >
      <ArrowLeft className="h-4 w-4" />
      {label ?? 'Back'}
    </button>
  );
}

export function SectionTitle({
  title,
  subtitle,
}: {
  title: string;
  subtitle?: string;
}) {
  return (
    <div className="mb-5">
      <h1 className="text-2xl font-black tracking-tight sm:text-3xl">
        {title}
      </h1>
      {subtitle && (
        <p className="mt-1 text-sm font-semibold text-muted">{subtitle}</p>
      )}
    </div>
  );
}

export function SearchInput({
  value,
  onChange,
  placeholder,
}: {
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
}) {
  return (
    <div className="relative min-w-0 flex-1">
      <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted" />
      <input
        type="search"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder ?? 'Search…'}
        aria-label={placeholder ?? 'Search'}
        className="w-full rounded-full border border-line bg-cream py-2.5 pl-10 pr-4 text-sm font-bold text-ink placeholder:text-muted/70 focus:border-lemon focus:outline-none"
      />
    </div>
  );
}

export interface SelectOption {
  value: string;
  label: string;
}

export function Select({
  value,
  onChange,
  options,
  ariaLabel,
}: {
  value: string;
  onChange: (value: string) => void;
  options: SelectOption[];
  ariaLabel?: string;
}) {
  return (
    <div className="relative shrink-0">
      <select
        value={value}
        onChange={(e) => onChange(e.target.value)}
        aria-label={ariaLabel}
        className="appearance-none rounded-full border border-line bg-cream py-2.5 pl-4 pr-9 text-sm font-bold text-ink focus:border-lemon focus:outline-none"
      >
        {options.map((o) => (
          <option key={o.value} value={o.value}>
            {o.label}
          </option>
        ))}
      </select>
      <ChevronDown className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted" />
    </div>
  );
}

export function ProgressBar({ value }: { value: number }) {
  const pct = Math.max(0, Math.min(1, value));
  return (
    <div className="h-2 w-full overflow-hidden rounded-full bg-ink/10">
      <div
        className="h-full rounded-full bg-lemon transition-[width] duration-300"
        style={{ width: `${Math.round(pct * 100)}%` }}
      />
    </div>
  );
}

export function RarityBadge({ rarity }: { rarity: string }) {
  return (
    <span className="inline-block max-w-full truncate rounded-full bg-ink/5 px-2 py-0.5 text-[10px] font-extrabold uppercase tracking-wide text-ink/60">
      {rarity}
    </span>
  );
}

export function LogoFallback({ name }: { name: string }) {
  const initial = name.trim().charAt(0).toUpperCase() || '?';
  return (
    <div className="flex h-14 w-14 items-center justify-center rounded-full border-2 border-line bg-ink/5 text-xl font-black text-muted">
      {initial}
    </div>
  );
}
