export function cardImage(
  base: string | undefined,
  quality: 'high' | 'low' = 'high',
): string {
  if (!base) return '';
  return `${base}/${quality}.webp`;
}

export function assetUrl(
  base: string | undefined,
  ext: 'webp' | 'png' | 'jpg' = 'webp',
): string {
  if (!base) return '';
  return `${base}.${ext}`;
}

export function formatDate(iso?: string): string {
  if (!iso) return '';
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return '';
  return date.toLocaleDateString(undefined, {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  });
}

export function numericCompare(a: string, b: string): number {
  const na = Number.parseFloat(a);
  const nb = Number.parseFloat(b);
  if (!Number.isNaN(na) && !Number.isNaN(nb)) return na - nb;
  return a.localeCompare(b);
}
