import { useEffect, useRef, useState, type ChangeEvent, type DragEvent } from 'react';
import { Link } from 'react-router-dom';
import {
  AlertTriangle,
  ArrowLeft,
  Download,
  Film,
  RotateCcw,
  Upload,
} from 'lucide-react';
import {
  compressVideo,
  computeVideoKbps,
  getVideoMeta,
  type CompressPhase,
  type VideoMeta,
} from '../lib/video';
import { formatBytes } from '../lib/format';

type Status = 'idle' | 'ready' | 'working' | 'done' | 'error';
type MaxRes = 'original' | '1080' | '720' | '480';

interface DoneResult {
  url: string;
  size: number;
  originalSize: number;
  downloadName: string;
  alreadySmall: boolean;
}

const PRESETS = [10, 20, 25, 50];

function resToHeight(res: MaxRes): number | undefined {
  return res === 'original' ? undefined : Number(res);
}

function outputNameFor(name: string, targetMb: number): string {
  const base = name.replace(/\.[^.]+$/, '');
  return `${base}-${targetMb}MB.mp4`;
}

export function VideoCompress() {
  const [file, setFile] = useState<File | null>(null);
  const [meta, setMeta] = useState<VideoMeta | null>(null);
  const [metaError, setMetaError] = useState<string | null>(null);
  const [targetMb, setTargetMb] = useState(20);
  const [maxRes, setMaxRes] = useState<MaxRes>('original');
  const [status, setStatus] = useState<Status>('idle');
  const [phase, setPhase] = useState<CompressPhase | null>(null);
  const [progress, setProgress] = useState(0);
  const [result, setResult] = useState<DoneResult | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [dragOver, setDragOver] = useState(false);

  const fileInputRef = useRef<HTMLInputElement>(null);
  const resultUrlRef = useRef<string | null>(null);

  useEffect(() => {
    return () => {
      if (resultUrlRef.current) URL.revokeObjectURL(resultUrlRef.current);
    };
  }, []);

  useEffect(() => {
    if (!file) {
      setMeta(null);
      setMetaError(null);
      return;
    }
    let cancelled = false;
    setMeta(null);
    setMetaError(null);
    getVideoMeta(file)
      .then((m) => {
        if (!cancelled) setMeta(m);
      })
      .catch((e: unknown) => {
        if (!cancelled) setMetaError((e as Error).message);
      });
    return () => {
      cancelled = true;
    };
  }, [file]);

  const clearResultUrl = () => {
    if (resultUrlRef.current) {
      URL.revokeObjectURL(resultUrlRef.current);
      resultUrlRef.current = null;
    }
  };

  const selectFile = (next: File | null) => {
    if (!next) return;
    const looksVideo =
      next.type.startsWith('video/') ||
      /\.(mp4|mov|webm|mkv|avi|m4v|3gp|ogv|wmv|flv|ts)$/i.test(next.name);
    if (!looksVideo) {
      setError('Please choose a video file.');
      return;
    }
    clearResultUrl();
    setResult(null);
    setError(null);
    setPhase(null);
    setProgress(0);
    setFile(next);
    setStatus('ready');
  };

  const openPicker = () => fileInputRef.current?.click();

  const onInputChange = (e: ChangeEvent<HTMLInputElement>) => {
    selectFile(e.target.files?.[0] ?? null);
    e.currentTarget.value = '';
  };

  const onDrop = (e: DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setDragOver(false);
    selectFile(e.dataTransfer.files?.[0] ?? null);
  };

  const handleCompress = async () => {
    if (!file || !meta || status === 'working') return;
    const targetBytes = Math.round(targetMb * 1024 * 1024);
    setError(null);
    clearResultUrl();
    setResult(null);

    if (file.size <= targetBytes) {
      const url = URL.createObjectURL(file);
      resultUrlRef.current = url;
      setResult({
        url,
        size: file.size,
        originalSize: file.size,
        downloadName: file.name,
        alreadySmall: true,
      });
      setStatus('done');
      return;
    }

    setStatus('working');
    setProgress(0);
    try {
      const res = await compressVideo(file, {
        targetBytes,
        maxHeight: resToHeight(maxRes),
        onPhase: setPhase,
        onProgress: setProgress,
      });
      const url = URL.createObjectURL(res.blob);
      resultUrlRef.current = url;
      setResult({
        url,
        size: res.blob.size,
        originalSize: file.size,
        downloadName: outputNameFor(file.name, targetMb),
        alreadySmall: false,
      });
      setStatus('done');
    } catch (e) {
      setError((e as Error).message || 'Something went wrong.');
      setStatus('error');
    } finally {
      setPhase(null);
    }
  };

  const resetAll = () => {
    clearResultUrl();
    setResult(null);
    setFile(null);
    setMeta(null);
    setMetaError(null);
    setStatus('idle');
    setPhase(null);
    setProgress(0);
    setError(null);
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  const estimatedKbps = meta
    ? computeVideoKbps(Math.round(targetMb * 1024 * 1024), meta.duration)
    : null;

  const phaseLabel = (() => {
    if (status !== 'working') return '';
    if (phase === 'engine') {
      return 'Preparing video engine… first use downloads ~31 MB';
    }
    if (phase === 'retry') {
      return `Refining to hit target… ${Math.round(progress * 100)}%`;
    }
    return progress > 0
      ? `Compressing… ${Math.round(progress * 100)}%`
      : 'Compressing…';
  })();

  const overTarget =
    result && !result.alreadySmall && result.size > targetMb * 1024 * 1024;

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
          Video Compressor
        </h1>
        <p className="mt-1 text-sm font-semibold text-muted">
          Shrink a video to a target file size — handy for Discord uploads. It
          all happens in your browser.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-5 lg:grid-cols-[380px_1fr]">
        <section className="h-fit rounded-3xl border border-line bg-cream p-5 shadow-card sm:p-6">
          <div
            onDragOver={(e) => {
              e.preventDefault();
              setDragOver(true);
            }}
            onDragLeave={() => setDragOver(false)}
            onDrop={onDrop}
            className={`rounded-2xl border-2 border-dashed p-5 text-center transition ${
              dragOver ? 'border-grape bg-grape/5' : 'border-line bg-paper'
            }`}
          >
            {file ? (
              <div className="flex flex-col items-center gap-1">
                <Film className="h-8 w-8 text-grape" />
                <p className="mt-1 break-all text-sm font-extrabold">
                  {file.name}
                </p>
                <p className="text-xs font-semibold text-muted">
                  {formatBytes(file.size)}
                  {meta
                    ? ` · ${Math.round(meta.duration)}s · ${meta.width}×${meta.height}`
                    : ''}
                </p>
                <button
                  type="button"
                  onClick={openPicker}
                  className="mt-2 text-xs font-extrabold text-grape-dark underline"
                >
                  Choose another
                </button>
              </div>
            ) : (
              <button
                type="button"
                onClick={openPicker}
                className="flex w-full flex-col items-center gap-2 py-4"
              >
                <Upload className="h-8 w-8 text-grape" />
                <span className="text-sm font-extrabold">
                  Drop a video or click to choose
                </span>
                <span className="text-xs font-semibold text-muted">
                  MP4, MOV, WebM, MKV…
                </span>
              </button>
            )}
          </div>
          <input
            ref={fileInputRef}
            type="file"
            accept="video/*"
            className="hidden"
            onChange={onInputChange}
          />
          {metaError && (
            <p className="mt-2 text-xs font-semibold text-red-600">
              {metaError}
            </p>
          )}

          <div className="mt-5">
            <span className="text-sm font-extrabold">Target size</span>
            <div className="mt-1.5 flex flex-wrap gap-2">
              {PRESETS.map((mb) => (
                <button
                  key={mb}
                  type="button"
                  onClick={() => setTargetMb(mb)}
                  aria-pressed={targetMb === mb}
                  className={`rounded-full border px-3 py-1.5 text-sm font-extrabold transition ${
                    targetMb === mb
                      ? 'border-grape bg-grape text-cream'
                      : 'border-line bg-paper text-ink/70 hover:border-grape/50'
                  }`}
                >
                  {mb} MB
                </button>
              ))}
            </div>
            <div className="mt-2 flex items-center gap-2">
              <label
                htmlFor="customTarget"
                className="text-xs font-bold text-muted"
              >
                Custom
              </label>
              <div className="relative">
                <input
                  id="customTarget"
                  type="number"
                  min="1"
                  max="2048"
                  step="1"
                  value={targetMb}
                  onChange={(e) =>
                    setTargetMb(
                      Math.max(
                        1,
                        Math.min(2048, Math.floor(Number(e.target.value) || 1)),
                      ),
                    )
                  }
                  className="w-24 rounded-xl border border-line bg-paper py-2 pl-3 pr-9 text-sm font-bold focus:border-grape focus:outline-none"
                />
                <span className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-xs font-extrabold text-muted">
                  MB
                </span>
              </div>
              {estimatedKbps !== null && (
                <span className="text-xs font-semibold text-muted">
                  ≈ {estimatedKbps.toLocaleString()} kbps
                </span>
              )}
            </div>
          </div>

          <div className="mt-5">
            <span className="text-sm font-extrabold">Max resolution</span>
            <div className="mt-1.5 grid grid-cols-4 gap-1 rounded-xl border border-line bg-paper p-1">
              {(['original', '1080', '720', '480'] as const).map((r) => (
                <button
                  key={r}
                  type="button"
                  onClick={() => setMaxRes(r)}
                  aria-pressed={maxRes === r}
                  className={`rounded-lg py-2 text-xs font-extrabold transition ${
                    maxRes === r
                      ? 'bg-grape text-cream'
                      : 'text-ink/60 hover:text-ink'
                  }`}
                >
                  {r === 'original' ? 'Original' : `${r}p`}
                </button>
              ))}
            </div>
          </div>

          <button
            type="button"
            onClick={handleCompress}
            disabled={!file || !meta || status === 'working'}
            className="mt-5 inline-flex w-full items-center justify-center gap-2 rounded-full bg-grape px-5 py-3 text-sm font-extrabold text-cream transition hover:bg-grape-dark disabled:opacity-40"
          >
            <Film className="h-4 w-4" />
            {status === 'working' ? 'Compressing…' : 'Compress video'}
          </button>

          <p className="mt-3 text-center text-xs font-semibold text-muted">
            Your video is processed in your browser and never uploaded.
          </p>
          {file && file.size > 300 * 1024 * 1024 && (
            <p className="mt-1 text-center text-xs font-semibold text-red-600">
              Large file — compression may exceed browser memory.
            </p>
          )}
        </section>

        <section className="flex min-h-[340px] flex-col rounded-3xl border border-line bg-cream p-5 shadow-card sm:p-6">
          {status === 'working' ? (
            <div className="flex flex-1 flex-col items-center justify-center gap-4 text-center">
              <p className="text-sm font-extrabold">{phaseLabel}</p>
              <div className="w-full max-w-xs">
                <div className="h-2 w-full overflow-hidden rounded-full bg-ink/10">
                  <div
                    className="h-full rounded-full bg-grape transition-[width] duration-200"
                    style={{ width: `${Math.round(progress * 100)}%` }}
                  />
                </div>
              </div>
              <p className="text-xs font-semibold text-muted">
                Longer videos take longer. Keep this tab open.
              </p>
            </div>
          ) : result ? (
            <div className="flex flex-1 flex-col">
              <video
                src={result.url}
                controls
                className="mx-auto max-h-[320px] w-full rounded-xl bg-black object-contain"
              />
              <div className="mt-4 flex flex-wrap items-end justify-between gap-3">
                <div>
                  <p className="text-lg font-black">
                    {formatBytes(result.size)}
                  </p>
                  <p className="text-xs font-semibold text-muted">
                    {result.alreadySmall
                      ? 'Already under target — no compression needed.'
                      : `${formatBytes(result.originalSize)} → ${formatBytes(result.size)}`}
                  </p>
                  {overTarget && (
                    <p className="text-xs font-extrabold text-red-600">
                      Still slightly over {targetMb} MB.
                    </p>
                  )}
                </div>
                <div className="flex gap-2">
                  <a
                    href={result.url}
                    download={result.downloadName}
                    className="inline-flex items-center gap-2 rounded-full bg-grape px-4 py-2.5 text-sm font-extrabold text-cream transition hover:bg-grape-dark"
                  >
                    <Download className="h-4 w-4" />
                    Download
                  </a>
                  <button
                    type="button"
                    onClick={resetAll}
                    className="inline-flex items-center gap-2 rounded-full border border-line bg-paper px-4 py-2.5 text-sm font-extrabold transition hover:bg-ink/5"
                  >
                    <RotateCcw className="h-4 w-4" />
                    Another
                  </button>
                </div>
              </div>
            </div>
          ) : status === 'error' ? (
            <div className="flex flex-1 flex-col items-center justify-center gap-3 text-center">
              <div className="flex h-12 w-12 items-center justify-center rounded-full bg-red-100 text-red-600">
                <AlertTriangle className="h-6 w-6" />
              </div>
              <p className="text-sm font-extrabold text-red-700">
                Compression failed
              </p>
              <p className="max-w-sm text-xs font-semibold text-muted">
                {error}
              </p>
              <button
                type="button"
                onClick={handleCompress}
                className="mt-1 rounded-full bg-grape px-4 py-2 text-sm font-extrabold text-cream transition hover:bg-grape-dark"
              >
                Try again
              </button>
            </div>
          ) : (
            <div className="flex flex-1 flex-col items-center justify-center gap-3 text-center text-muted">
              <Film className="h-10 w-10" />
              <p className="text-sm font-extrabold">
                Your compressed video will appear here.
              </p>
              <p className="max-w-xs text-xs font-semibold">
                Pick a video and a target size, then hit Compress.
              </p>
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
