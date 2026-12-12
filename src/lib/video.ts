import { FFmpeg } from '@ffmpeg/ffmpeg';
import { fetchFile, toBlobURL } from '@ffmpeg/util';

const CORE_VERSION = '0.12.10';
const CORE_BASE = `https://cdn.jsdelivr.net/npm/@ffmpeg/core@${CORE_VERSION}/dist/esm`;
const AUDIO_KBPS = 64;

export type CompressPhase = 'engine' | 'encoding' | 'retry';

export interface VideoMeta {
  duration: number;
  width: number;
  height: number;
}

export interface CompressOptions {
  targetBytes: number;
  maxHeight?: number;
  onPhase?: (phase: CompressPhase) => void;
  onProgress?: (ratio: number) => void;
}

export interface CompressResult {
  blob: Blob;
  meta: VideoMeta;
  videoKbps: number;
  attempts: number;
}

let engine: FFmpeg | null = null;
let engineLoading: Promise<FFmpeg> | null = null;

async function ensureEngine(): Promise<FFmpeg> {
  if (engine) return engine;
  if (!engineLoading) {
    const ffmpeg = new FFmpeg();
    engineLoading = (async () => {
      await ffmpeg.load({
        coreURL: await toBlobURL(
          `${CORE_BASE}/ffmpeg-core.js`,
          'text/javascript',
        ),
        wasmURL: await toBlobURL(
          `${CORE_BASE}/ffmpeg-core.wasm`,
          'application/wasm',
        ),
      });
      engine = ffmpeg;
      return ffmpeg;
    })();
    engineLoading.catch(() => {
      engineLoading = null;
    });
  }
  return engineLoading;
}

export function isEngineLoaded(): boolean {
  return engine !== null;
}

export function getVideoMeta(file: File): Promise<VideoMeta> {
  return new Promise((resolve, reject) => {
    const url = URL.createObjectURL(file);
    const video = document.createElement('video');
    video.preload = 'metadata';
    video.muted = true;

    const cleanup = () => {
      URL.revokeObjectURL(url);
      video.removeAttribute('src');
    };

    video.onloadedmetadata = () => {
      const meta: VideoMeta = {
        duration: video.duration,
        width: video.videoWidth,
        height: video.videoHeight,
      };
      cleanup();
      if (!Number.isFinite(meta.duration) || meta.duration <= 0) {
        reject(new Error('Could not read the video duration.'));
        return;
      }
      resolve(meta);
    };

    video.onerror = () => {
      cleanup();
      reject(new Error('This file does not look like a playable video.'));
    };

    video.src = url;
  });
}

export function computeVideoKbps(
  targetBytes: number,
  durationSec: number,
  audioKbps = AUDIO_KBPS,
): number {
  const safeBytes = targetBytes * 0.95;
  const totalKbps = (safeBytes * 8) / Math.max(0.001, durationSec) / 1000;
  return Math.max(100, Math.floor(totalKbps - audioKbps));
}

function extname(name: string): string {
  const i = name.lastIndexOf('.');
  if (i <= 0) return '.mp4';
  const ext = name.slice(i).toLowerCase();
  return /^\.[a-z0-9]{1,5}$/.test(ext) ? ext : '.mp4';
}

function buildArgs(params: {
  inputName: string;
  outputName: string;
  videoKbps: number;
  maxHeight?: number;
  sourceHeight: number;
}): string[] {
  const { inputName, outputName, videoKbps, maxHeight, sourceHeight } = params;
  const args = ['-i', inputName, '-sn'];

  if (maxHeight && sourceHeight > maxHeight) {
    args.push('-vf', `scale=-2:${maxHeight}`);
  }

  args.push(
    '-c:v',
    'libx264',
    '-preset',
    'veryfast',
    '-b:v',
    `${videoKbps}k`,
    '-maxrate',
    `${Math.floor(videoKbps * 1.5)}k`,
    '-bufsize',
    `${videoKbps * 2}k`,
    '-pix_fmt',
    'yuv420p',
    '-c:a',
    'aac',
    '-b:a',
    `${AUDIO_KBPS}k`,
    '-movflags',
    '+faststart',
    outputName,
  );

  return args;
}

export async function compressVideo(
  file: File,
  options: CompressOptions,
): Promise<CompressResult> {
  const { targetBytes, maxHeight, onPhase, onProgress } = options;

  const meta = await getVideoMeta(file);
  if (!(meta.duration > 0)) {
    throw new Error('Could not read the video duration.');
  }

  if (!engine) onPhase?.('engine');
  const ffmpeg = await ensureEngine();

  const inputName = `input${extname(file.name)}`;
  const outputName = 'output.mp4';

  await ffmpeg.writeFile(inputName, await fetchFile(file));

  let videoKbps = computeVideoKbps(targetBytes, meta.duration);
  let attempts = 0;
  let blob: Blob | null = null;

  const progressHandler = ({ progress }: { progress: number }) => {
    if (Number.isFinite(progress)) {
      onProgress?.(Math.max(0, Math.min(1, progress)));
    }
  };
  ffmpeg.on('progress', progressHandler);

  try {
    for (;;) {
      attempts += 1;
      onPhase?.(attempts === 1 ? 'encoding' : 'retry');
      if (attempts > 1) {
        onProgress?.(0);
        try {
          await ffmpeg.deleteFile(outputName);
        } catch {
          // ignore
        }
      }

      const args = buildArgs({
        inputName,
        outputName,
        videoKbps,
        maxHeight,
        sourceHeight: meta.height,
      });

      const code = await ffmpeg.exec(args);
      if (code !== 0) {
        throw new Error('FFmpeg could not process this video.');
      }

      const out = await ffmpeg.readFile(outputName);
      if (!(out instanceof Uint8Array)) {
        throw new Error('Unexpected output from FFmpeg.');
      }
      const bytes = new Uint8Array(out);
      blob = new Blob([bytes], { type: 'video/mp4' });

      if (blob.size <= targetBytes || attempts >= 2) break;

      const factor = (targetBytes / blob.size) * 0.97;
      videoKbps = Math.max(100, Math.floor(videoKbps * factor));
    }
  } finally {
    ffmpeg.off('progress', progressHandler);
    try {
      await ffmpeg.deleteFile(inputName);
    } catch {
      // ignore
    }
    try {
      await ffmpeg.deleteFile(outputName);
    } catch {
      // ignore
    }
  }

  if (!blob) {
    throw new Error('Compression produced no output.');
  }

  return { blob, meta, videoKbps, attempts };
}
