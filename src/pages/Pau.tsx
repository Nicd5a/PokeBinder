import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { AlertTriangle, ArrowLeft, Check, GraduationCap, Plus, X } from 'lucide-react';
import { computePau, type Coefficient } from '../lib/pau';

const MANDATORY_LABELS = [
  'Spanish Language & Literature II',
  'History of Spain / Philosophy',
  'First Foreign Language II',
  'Modality subject',
  'Co-official language',
];

function parseNum(value: string): number {
  const n = Number.parseFloat(value);
  return Number.isFinite(n) ? n : 0;
}

function formatGrade(value: number): string {
  return String(Number.parseFloat(value.toFixed(2)));
}

interface VoluntaryRow {
  id: string;
  grade: string;
  coefficient: '0.1' | '0.2';
}

let voluntaryCounter = 0;
function nextVoluntaryId(): string {
  voluntaryCounter += 1;
  return `vol-${voluntaryCounter}`;
}

function GradeField({
  label,
  value,
  onChange,
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
}) {
  return (
    <label className="block">
      <span className="text-sm font-extrabold">{label}</span>
      <div className="relative mt-1.5">
        <input
          type="number"
          inputMode="decimal"
          min="0"
          max="10"
          step="0.01"
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder="0–10"
          className="w-full rounded-xl border border-line bg-paper py-2.5 pl-3.5 pr-12 text-sm font-bold text-ink placeholder:text-muted/60 focus:border-academy focus:outline-none"
        />
        <span className="pointer-events-none absolute right-3.5 top-1/2 -translate-y-1/2 text-sm font-extrabold text-muted">
          /10
        </span>
      </div>
    </label>
  );
}

export function Pau() {
  const [bachillerato, setBachillerato] = useState('');
  const [examCount, setExamCount] = useState<4 | 5>(4);
  const [exams, setExams] = useState<string[]>(['', '', '', '', '']);
  const [voluntary, setVoluntary] = useState<VoluntaryRow[]>(() => [
    { id: nextVoluntaryId(), grade: '', coefficient: '0.1' },
    { id: nextVoluntaryId(), grade: '', coefficient: '0.2' },
  ]);

  const result = useMemo(
    () =>
      computePau({
        bachillerato: parseNum(bachillerato),
        mandatoryExams: exams.slice(0, examCount).map((e) => parseNum(e)),
        voluntary: voluntary.map((v) => ({
          id: v.id,
          grade: parseNum(v.grade),
          coefficient: (v.coefficient === '0.1' ? 0.1 : 0.2) as Coefficient,
        })),
      }),
    [bachillerato, exams, examCount, voluntary],
  );

  const updateExam = (index: number, value: string) => {
    setExams((prev) => prev.map((e, i) => (i === index ? value : e)));
  };

  const updateVoluntary = (id: string, patch: Partial<VoluntaryRow>) => {
    setVoluntary((prev) =>
      prev.map((v) => (v.id === id ? { ...v, ...patch } : v)),
    );
  };

  const addVoluntary = () => {
    setVoluntary((prev) => [
      ...prev,
      { id: nextVoluntaryId(), grade: '', coefficient: '0.1' },
    ]);
  };

  const removeVoluntary = (id: string) => {
    setVoluntary((prev) => prev.filter((v) => v.id !== id));
  };

  const failReason = !result.mandatoryOk
    ? `Your mandatory-phase mean (${formatGrade(
        result.mandatoryMean,
      )}) is below 4.`
    : !result.accessOk
      ? `Your access grade (${formatGrade(result.accessGrade)}) is below 5.`
      : null;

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
          PAU Calculator
        </h1>
        <p className="mt-1 text-sm font-semibold text-muted">
          Calculate your Spanish university entrance grades — access (out of
          10) and admission (out of 14).
        </p>
      </div>

      <div className="grid grid-cols-1 gap-5 lg:grid-cols-[340px_1fr]">
        <section className="h-fit rounded-3xl border border-line bg-cream p-5 shadow-card sm:p-6">
          <h2 className="text-xs font-extrabold uppercase tracking-wide text-muted">
            Your grades
          </h2>

          <div className="mt-4 flex flex-col gap-4">
            <GradeField
              label="Bachillerato average"
              value={bachillerato}
              onChange={setBachillerato}
            />

            <div>
              <span className="text-sm font-extrabold">
                Mandatory phase exams
              </span>
              <div className="mt-1.5 flex gap-1 rounded-xl border border-line bg-paper p-1">
                {([4, 5] as const).map((n) => (
                  <button
                    key={n}
                    type="button"
                    onClick={() => setExamCount(n)}
                    aria-pressed={examCount === n}
                    className={`flex-1 rounded-lg py-2 text-sm font-extrabold transition ${
                      examCount === n
                        ? 'bg-academy text-cream'
                        : 'text-ink/60 hover:text-ink'
                    }`}
                  >
                    {n} exams
                  </button>
                ))}
              </div>
              <p className="mt-1.5 text-xs font-semibold text-muted">
                Choose 5 if your region has a co-official language (Valencian,
                Catalan, Galician, Basque).
              </p>
            </div>

            <div className="flex flex-col gap-3">
              {MANDATORY_LABELS.slice(0, examCount).map((label, index) => (
                <GradeField
                  key={label}
                  label={label}
                  value={exams[index] ?? ''}
                  onChange={(v) => updateExam(index, v)}
                />
              ))}
            </div>

            <div>
              <div className="flex items-center justify-between">
                <span className="text-sm font-extrabold">
                  Voluntary phase subjects
                </span>
                <button
                  type="button"
                  onClick={addVoluntary}
                  disabled={voluntary.length >= 6}
                  className="inline-flex items-center gap-1 rounded-full bg-academy/15 px-2.5 py-1 text-xs font-extrabold text-academy-dark transition hover:bg-academy/25 disabled:opacity-40"
                >
                  <Plus className="h-3.5 w-3.5" strokeWidth={3} />
                  Add
                </button>
              </div>
              <p className="mt-1 text-xs font-semibold text-muted">
                Only grades ≥ 5 count; the two best (grade × coefficient) are
                added to your admission grade.
              </p>

              <div className="mt-2 flex flex-col gap-3">
                {voluntary.map((row, index) => (
                  <div
                    key={row.id}
                    className="rounded-xl border border-line bg-paper p-3"
                  >
                    <div className="flex items-start gap-2">
                      <div className="flex-1">
                        <GradeField
                          label={`Subject ${index + 1}`}
                          value={row.grade}
                          onChange={(v) => updateVoluntary(row.id, { grade: v })}
                        />
                      </div>
                      <label className="block w-24">
                        <span className="text-sm font-extrabold">Weight</span>
                        <select
                          value={row.coefficient}
                          onChange={(e) =>
                            updateVoluntary(row.id, {
                              coefficient: e.target.value as '0.1' | '0.2',
                            })
                          }
                          className="mt-1.5 w-full appearance-none rounded-xl border border-line bg-cream px-2 py-2.5 text-sm font-bold focus:border-academy focus:outline-none"
                        >
                          <option value="0.1">0.1</option>
                          <option value="0.2">0.2</option>
                        </select>
                      </label>
                      <button
                        type="button"
                        onClick={() => removeVoluntary(row.id)}
                        aria-label={`Remove subject ${index + 1}`}
                        className="mt-7 inline-flex h-9 w-9 items-center justify-center rounded-lg text-ink/40 transition hover:bg-ink/5 hover:text-ink"
                      >
                        <X className="h-4 w-4" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </section>

        <section className="flex flex-col gap-4">
          <div
            className={`flex items-center gap-3 rounded-3xl border p-4 shadow-card ${
              result.passed
                ? 'border-money/40 bg-money/10'
                : 'border-red-300 bg-red-50'
            }`}
          >
            <div
              className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-full ${
                result.passed
                  ? 'bg-money text-cream'
                  : 'bg-red-500 text-white'
              }`}
            >
              {result.passed ? (
                <Check className="h-6 w-6" strokeWidth={3} />
              ) : (
                <AlertTriangle className="h-6 w-6" strokeWidth={2.5} />
              )}
            </div>
            <div>
              <p
                className={`text-lg font-black ${
                  result.passed ? 'text-money-dark' : 'text-red-700'
                }`}
              >
                {result.passed ? 'Passed' : 'Not passed'}
              </p>
              <p className="text-sm font-semibold text-ink/70">
                {result.passed
                  ? 'Eligible to apply for university admission.'
                  : failReason}
              </p>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div className="rounded-2xl border border-line bg-cream p-4 text-center shadow-card">
              <p className="text-xl font-black leading-tight sm:text-2xl">
                {formatGrade(result.mandatoryMean)}
              </p>
              <p className="mt-1 text-[11px] font-bold uppercase tracking-wide text-muted">
                Mandatory mean
              </p>
              <p
                className={`mt-0.5 text-xs font-extrabold ${
                  result.mandatoryOk ? 'text-money-dark' : 'text-red-600'
                }`}
              >
                {result.mandatoryOk ? '≥ 4 ✓' : '< 4 ✗'}
              </p>
            </div>
            <div className="rounded-2xl border border-line bg-cream p-4 text-center shadow-card">
              <p className="text-xl font-black leading-tight sm:text-2xl">
                {formatGrade(result.accessGrade)}
              </p>
              <p className="mt-1 text-[11px] font-bold uppercase tracking-wide text-muted">
                Access grade
              </p>
              <p
                className={`mt-0.5 text-xs font-extrabold ${
                  result.accessOk ? 'text-money-dark' : 'text-red-600'
                }`}
              >
                {result.accessOk ? '≥ 5 ✓' : '< 5 ✗'}
              </p>
            </div>
          </div>

          <div className="rounded-3xl border border-academy/40 bg-academy/10 p-5 shadow-card sm:p-6">
            <div className="flex items-center gap-2">
              <GraduationCap className="h-5 w-5 text-academy-dark" />
              <h2 className="text-xs font-extrabold uppercase tracking-wide text-academy-dark">
                Admission grade (out of 14)
              </h2>
            </div>
            <p className="mt-2 text-4xl font-black tracking-tight text-academy-dark">
              {formatGrade(result.admissionGrade)}
            </p>
            {!result.passed && (
              <p className="mt-1 text-xs font-semibold text-muted">
                Requires passing the access grade first.
              </p>
            )}

            <div className="mt-4 border-t border-academy/20 pt-3 text-sm">
              {result.usedSubjects.length === 0 ? (
                <p className="font-semibold text-muted">
                  No approved voluntary subjects (grade ≥ 5) to add.
                </p>
              ) : (
                <ul className="flex flex-col gap-1.5">
                  {result.usedSubjects.map((subject, index) => (
                    <li
                      key={index}
                      className="flex items-center justify-between font-bold"
                    >
                      <span>
                        {index === 0 ? 'Best subject' : 'Second subject'}
                      </span>
                      <span className="text-ink/70">
                        {formatGrade(subject.grade)} × {subject.coefficient} = +
                        {formatGrade(subject.contribution)}
                      </span>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}
