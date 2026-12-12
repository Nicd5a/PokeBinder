import { Link } from 'react-router-dom';
import { ArrowRight, Film, GraduationCap, TrendingUp } from 'lucide-react';
import type { ReactNode } from 'react';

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

function BrandMark({ className }: { className?: string }) {
  return (
    <div
      className={`flex items-center justify-center rounded-2xl bg-ink text-cream ${className ?? ''}`}
      aria-hidden="true"
    >
      <span className="font-black">N</span>
    </div>
  );
}

function ToolCard({
  to,
  icon,
  iconBg,
  title,
  description,
}: {
  to: string;
  icon: ReactNode;
  iconBg: string;
  title: string;
  description: string;
}) {
  return (
    <Link
      to={to}
      className="group flex flex-col gap-4 rounded-3xl border border-line bg-cream p-6 shadow-card transition hover:-translate-y-1 hover:shadow-pop"
    >
      <div
        className={`flex h-14 w-14 items-center justify-center rounded-2xl ${iconBg}`}
      >
        {icon}
      </div>
      <div>
        <h2 className="flex items-center gap-2 text-xl font-black">
          {title}
          <ArrowRight className="h-5 w-5 text-muted transition group-hover:translate-x-1" />
        </h2>
        <p className="mt-1 text-sm font-semibold text-muted">{description}</p>
      </div>
    </Link>
  );
}

export function Home() {
  return (
    <div className="mx-auto flex min-h-screen max-w-5xl flex-col px-4 sm:px-6">
      <header className="py-10 text-center sm:py-16">
        <div className="flex items-center justify-center gap-3">
          <BrandMark className="h-11 w-11 text-2xl" />
          <h1 className="text-4xl font-black tracking-tight sm:text-5xl">
            nicdev
          </h1>
        </div>
        <p className="mt-3 text-base font-semibold text-muted sm:text-lg">
          A small collection of handy tools.
        </p>
      </header>

      <main className="flex-1 pb-16">
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <ToolCard
            to="/pokebinder"
            icon={<PokeBall className="h-7 w-7" />}
            iconBg="bg-lemon"
            title="PokéBinder"
            description="Track your Pokémon TCG collection — browse sets, view cards, and mark what you own."
          />
          <ToolCard
            to="/dca"
            icon={<TrendingUp className="h-7 w-7 text-cream" strokeWidth={2.5} />}
            iconBg="bg-money"
            title="DCA Calculator"
            description="Project a dollar-cost-averaging plan in euros and see invested vs. portfolio value."
          />
          <ToolCard
            to="/pau"
            icon={<GraduationCap className="h-7 w-7 text-cream" strokeWidth={2.25} />}
            iconBg="bg-academy"
            title="PAU Calculator"
            description="Calculate your Spanish university entrance grades — access and admission."
          />
          <ToolCard
            to="/video-compress"
            icon={<Film className="h-7 w-7 text-cream" strokeWidth={2.25} />}
            iconBg="bg-grape"
            title="Video Compressor"
            description="Shrink a video to a target file size in your browser — perfect for Discord."
          />
        </div>
      </main>

      <footer className="pb-8 text-center text-xs font-semibold text-muted">
        nicdev · built with care
      </footer>
    </div>
  );
}
