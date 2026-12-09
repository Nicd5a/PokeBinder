import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import {
  Area,
  CartesianGrid,
  ComposedChart,
  Legend,
  Line,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import {
  computeDca,
  type ContributionFrequency,
} from '../lib/dca';
import {
  formatEuro,
  formatEuroCompact,
  formatPercent,
} from '../lib/format';

function parseNum(value: string): number {
  const n = Number.parseFloat(value);
  return Number.isFinite(n) ? n : 0;
}

function NumberField({
  id,
  label,
  value,
  onChange,
  suffix,
  step,
}: {
  id: string;
  label: string;
  value: string;
  onChange: (value: string) => void;
  suffix?: string;
  step?: string;
}) {
  return (
    <label htmlFor={id} className="block">
      <span className="text-sm font-extrabold">{label}</span>
      <div className="relative mt-1.5">
        <input
          id={id}
          type="number"
          inputMode="decimal"
          min="0"
          step={step ?? 'any'}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          className={`w-full rounded-xl border border-line bg-paper px-3.5 py-2.5 text-sm font-bold text-ink placeholder:text-muted/60 focus:border-money focus:outline-none ${
            suffix ? 'pr-12' : ''
          }`}
        />
        {suffix && (
          <span className="pointer-events-none absolute right-3.5 top-1/2 -translate-y-1/2 text-sm font-extrabold text-muted">
            {suffix}
          </span>
        )}
      </div>
    </label>
  );
}

function Stat({
  label,
  value,
  sub,
  accent,
}: {
  label: string;
  value: string;
  sub?: string;
  accent?: boolean;
}) {
  return (
    <div
      className={`rounded-2xl border p-4 text-center shadow-card ${
        accent ? 'border-money/40 bg-money/10' : 'border-line bg-cream'
      }`}
    >
      <p className="text-xl font-black leading-tight sm:text-2xl">{value}</p>
      {sub && <p className="mt-0.5 text-xs font-extrabold text-money-dark">{sub}</p>}
      <p className="mt-1 text-[11px] font-bold uppercase tracking-wide text-muted">
        {label}
      </p>
    </div>
  );
}

export function Dca() {
  const [initial, setInitial] = useState('0');
  const [contribution, setContribution] = useState('100');
  const [frequency, setFrequency] = useState<ContributionFrequency>('monthly');
  const [annualReturn, setAnnualReturn] = useState('7');
  const [years, setYears] = useState('10');
  const [annualIncrease, setAnnualIncrease] = useState('0');

  const result = useMemo(
    () =>
      computeDca({
        initial: parseNum(initial),
        contribution: parseNum(contribution),
        frequency,
        annualReturn: parseNum(annualReturn),
        years: parseNum(years),
        annualIncrease: parseNum(annualIncrease),
      }),
    [initial, contribution, frequency, annualReturn, years, annualIncrease],
  );

  const yearsNum = Math.max(0, parseNum(years));
  const profitPct =
    result.totalInvested > 0
      ? (result.profit / result.totalInvested) * 100
      : 0;

  const chartData = useMemo(
    () =>
      result.points.map((p) => ({
        year: Number(p.year.toFixed(2)),
        invested: Math.round(p.invested),
        value: Math.round(p.value),
      })),
    [result],
  );

  return (
    <div className="mx-auto min-h-screen max-w-6xl px-4 pb-16 sm:px-6">
      <header className="py-4">
        <Link
          to="/"
          className="inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-sm font-extrabold text-ink/60 transition hover:bg-ink/5 hover:text-ink"
        >
          <ArrowLeft className="h-4 w-4" />
          nicdev
        </Link>
      </header>

      <div className="mb-6">
        <h1 className="text-2xl font-black tracking-tight sm:text-3xl">
          DCA Calculator
        </h1>
        <p className="mt-1 text-sm font-semibold text-muted">
          Project a dollar-cost-averaging plan in euros and watch your
          contributions compound.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-5 lg:grid-cols-[340px_1fr]">
        <section className="h-fit rounded-3xl border border-line bg-cream p-5 shadow-card sm:p-6">
          <h2 className="text-xs font-extrabold uppercase tracking-wide text-muted">
            Your plan
          </h2>
          <div className="mt-4 flex flex-col gap-4">
            <NumberField
              id="initial"
              label="Initial investment"
              value={initial}
              onChange={setInitial}
              suffix="€"
              step="100"
            />

            <div>
              <span className="text-sm font-extrabold">
                Contribution frequency
              </span>
              <div className="mt-1.5 flex gap-1 rounded-xl border border-line bg-paper p-1">
                {(['monthly', 'yearly'] as const).map((f) => (
                  <button
                    key={f}
                    type="button"
                    onClick={() => setFrequency(f)}
                    aria-pressed={frequency === f}
                    className={`flex-1 rounded-lg py-2 text-sm font-extrabold transition ${
                      frequency === f
                        ? 'bg-money text-cream'
                        : 'text-ink/60 hover:text-ink'
                    }`}
                  >
                    {f === 'monthly' ? 'Monthly' : 'Yearly'}
                  </button>
                ))}
              </div>
            </div>

            <NumberField
              id="contribution"
              label={
                frequency === 'monthly'
                  ? 'Monthly contribution'
                  : 'Yearly contribution'
              }
              value={contribution}
              onChange={setContribution}
              suffix="€"
              step="50"
            />

            <div className="grid grid-cols-2 gap-4">
              <NumberField
                id="return"
                label="Annual return"
                value={annualReturn}
                onChange={setAnnualReturn}
                suffix="%"
                step="0.5"
              />
              <NumberField
                id="years"
                label="Period"
                value={years}
                onChange={setYears}
                suffix="yrs"
                step="1"
              />
            </div>

            <NumberField
              id="increase"
              label="Yearly contribution increase"
              value={annualIncrease}
              onChange={setAnnualIncrease}
              suffix="%"
              step="0.5"
            />
          </div>
        </section>

        <section className="flex flex-col gap-4">
          <div className="grid grid-cols-3 gap-3">
            <Stat label="Invested" value={formatEuro(result.totalInvested)} />
            <Stat
              label="Final value"
              value={formatEuro(result.finalValue)}
              accent
            />
            <Stat
              label="Profit"
              value={formatEuro(result.profit)}
              sub={`${profitPct >= 0 ? '+' : ''}${formatPercent(profitPct)}`}
              accent
            />
          </div>

          <div className="rounded-3xl border border-line bg-cream p-4 shadow-card sm:p-6">
            <h2 className="text-xs font-extrabold uppercase tracking-wide text-muted">
              Growth over time
            </h2>
            <div className="mt-4 h-72 sm:h-80">
              <ResponsiveContainer width="100%" height="100%">
                <ComposedChart
                  data={chartData}
                  margin={{ top: 8, right: 8, left: 8, bottom: 0 }}
                >
                  <defs>
                    <linearGradient id="valueFill" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor="#10B981" stopOpacity={0.35} />
                      <stop offset="100%" stopColor="#10B981" stopOpacity={0.02} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid
                    strokeDasharray="3 3"
                    stroke="#EFE3C4"
                    vertical={false}
                  />
                  <XAxis
                    dataKey="year"
                    type="number"
                    domain={[0, yearsNum]}
                    tickFormatter={(v) => `${Math.round(Number(v))}y`}
                    tick={{ fontSize: 12, fill: '#8A7A52', fontWeight: 700 }}
                    tickLine={false}
                    axisLine={false}
                  />
                  <YAxis
                    tickFormatter={(v) => formatEuroCompact(Number(v))}
                    tick={{ fontSize: 12, fill: '#8A7A52', fontWeight: 700 }}
                    tickLine={false}
                    axisLine={false}
                    width={72}
                  />
                  <Tooltip
                    formatter={(value) => formatEuro(Number(value))}
                    labelFormatter={(label) => `Year ${Number(label).toFixed(1)}`}
                    contentStyle={{
                      background: '#FFFDF7',
                      border: '1px solid #EFE3C4',
                      borderRadius: 14,
                      boxShadow: '0 8px 24px rgba(26,21,9,0.12)',
                      fontWeight: 700,
                    }}
                  />
                  <Legend
                    wrapperStyle={{ fontSize: 13, fontWeight: 700 }}
                    iconType="circle"
                  />
                  <Area
                    type="monotone"
                    dataKey="value"
                    name="Portfolio value"
                    stroke="#059669"
                    strokeWidth={2.5}
                    fill="url(#valueFill)"
                    dot={false}
                    activeDot={{ r: 4 }}
                  />
                  <Line
                    type="monotone"
                    dataKey="invested"
                    name="Invested"
                    stroke="#1A1509"
                    strokeWidth={2}
                    strokeDasharray="6 4"
                    dot={false}
                    activeDot={{ r: 4 }}
                  />
                </ComposedChart>
              </ResponsiveContainer>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}
