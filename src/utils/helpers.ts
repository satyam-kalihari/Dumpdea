import { AccentColor, CanvasViewport, IdeaType } from '../types/idea';

export const ACCENT_HEX: Record<AccentColor, string> = {
  sakura: 'var(--accent-sakura)',
  cyan: 'var(--accent-cyan)',
  amber: 'var(--accent-amber)',
  matcha: 'var(--accent-matcha)',
  violet: 'var(--accent-violet)',
};

export const ACCENTS: AccentColor[] = ['sakura', 'cyan', 'amber', 'matcha', 'violet'];

export function randomAccent(): AccentColor {
  return ACCENTS[Math.floor(Math.random() * ACCENTS.length)];
}

export function uid(): string {
  return `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`;
}

export function formatDuration(seconds = 0): string {
  const s = Math.max(0, Math.floor(seconds));
  const m = Math.floor(s / 60);
  const rem = s % 60;
  return `${m}:${rem.toString().padStart(2, '0')}`;
}

export function extractDomain(rawUrl: string): string {
  try {
    const withProto = /^https?:\/\//i.test(rawUrl) ? rawUrl : `https://${rawUrl}`;
    const u = new URL(withProto);
    return u.hostname.replace(/^www\./, '');
  } catch {
    return rawUrl;
  }
}

export function normalizeUrl(rawUrl: string): string {
  if (/^https?:\/\//i.test(rawUrl)) return rawUrl;
  return `https://${rawUrl}`;
}

export function isValidUrl(text: string): boolean {
  const trimmed = text.trim();
  if (!trimmed || /\s/.test(trimmed)) return false;
  try {
    const candidate = /^https?:\/\//i.test(trimmed) ? trimmed : `https://${trimmed}`;
    const u = new URL(candidate);
    return u.hostname.includes('.');
  } catch {
    return false;
  }
}

/**
 * Computes a scattered world position near the center of the current viewport,
 * with organic tilt so newly dumped ideas feel like they landed on an artist's desk.
 */
export function getScatterPlacement(
  viewport: CanvasViewport,
  screenWidth: number,
  screenHeight: number,
  existingCount: number
): { x: number; y: number; rotation: number } {
  const centerX = (screenWidth / 2 - viewport.x) / viewport.zoom;
  const centerY = (screenHeight / 2 - viewport.y) / viewport.zoom;

  const angle = existingCount * 2.39996 + (Math.random() - 0.5) * 0.7;
  const radius = 40 + (existingCount % 5) * 55 + Math.random() * 60;
  const x = Math.round(centerX + Math.cos(angle) * radius - 135);
  const y = Math.round(centerY + Math.sin(angle) * radius - 110);
  const rotation = Number(((Math.random() - 0.5) * 9).toFixed(1));

  return { x, y, rotation };
}

export function classifyFileType(file: File): IdeaType | null {
  if (file.type.startsWith('image/')) {
    const name = file.name.toLowerCase();
    if (name.includes('screenshot') || name.includes('screen') || name.includes('capture')) {
      return 'screenshot';
    }
    return 'photo';
  }
  if (file.type.startsWith('video/')) return 'video';
  if (file.type.startsWith('audio/')) return 'voice';
  return null;
}
