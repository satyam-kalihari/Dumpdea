export type IdeaType = 'photo' | 'screenshot' | 'voice' | 'text' | 'video' | 'link';

export type AccentColor = 'sakura' | 'cyan' | 'amber' | 'matcha' | 'violet';

export interface IdeaItem {
  id: string;
  type: IdeaType;
  title: string;
  content?: string;
  url?: string;
  domain?: string;
  mimeType?: string;
  blob?: Blob;
  duration?: number;
  waveform?: number[];
  accent: AccentColor;
  tags: string[];
  x: number;
  y: number;
  rotation: number;
  zIndex: number;
  width?: number;
  createdAt: number;
  updatedAt: number;
  pinned?: boolean;
}

export interface CanvasViewport {
  x: number;
  y: number;
  zoom: number;
}

export type ThemeMode = 'sakura' | 'akiba';
