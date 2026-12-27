import { IdeaItem } from '../types/idea';

/**
 * Generates an anime-styled illustration PNG Blob on an offscreen canvas
 * so the starter gallery has crisp local media with zero external broken links.
 */
function createAnimePosterBlob(variant: 'sunset' | 'screenshot'): Promise<Blob | undefined> {
  return new Promise((resolve) => {
    const canvas = document.createElement('canvas');
    canvas.width = 640;
    canvas.height = 440;
    const ctx = canvas.getContext('2d');
    if (!ctx) return resolve(undefined);

    if (variant === 'sunset') {
      // Neo-Tokyo sunset sky gradient
      const grad = ctx.createLinearGradient(0, 0, 0, 440);
      grad.addColorStop(0, '#2B1B4D');
      grad.addColorStop(0.55, '#FF4D8D');
      grad.addColorStop(1, '#FFC46B');
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, 640, 440);

      // Big anime sun
      ctx.fillStyle = '#FFF5C0';
      ctx.beginPath();
      ctx.arc(320, 230, 92, 0, Math.PI * 2);
      ctx.fill();

      // Sun scanlines
      ctx.fillStyle = 'rgba(255, 77, 141, 0.28)';
      for (let y = 175; y < 320; y += 14) {
        ctx.fillRect(215, y, 210, 5);
      }

      // Stylized city skyline silhouettes
      ctx.fillStyle = '#19132B';
      const buildings = [
        [0, 290, 75, 150],
        [68, 250, 62, 190],
        [124, 305, 85, 135],
        [205, 265, 58, 175],
        [375, 258, 66, 182],
        [436, 292, 82, 148],
        [512, 240, 72, 200],
        [578, 285, 65, 155],
      ];
      for (const [bx, by, bw, bh] of buildings) {
        ctx.fillRect(bx, by, bw, bh);
      }

      // Neon window dots
      ctx.fillStyle = '#00E5FF';
      for (let i = 0; i < 24; i++) {
        ctx.fillRect(80 + (i % 5) * 10, 265 + Math.floor(i / 5) * 18, 4, 7);
        ctx.fillRect(524 + (i % 4) * 12, 255 + Math.floor(i / 4) * 18, 5, 8);
      }

      // Powerlines
      ctx.strokeStyle = '#19132B';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(0, 140);
      ctx.quadraticCurveTo(320, 210, 640, 130);
      ctx.stroke();

      // Anime stamp
      ctx.fillStyle = '#FFFFFF';
      ctx.font = 'bold 20px sans-serif';
      ctx.fillText('SCENE // 04 — GOLDEN HOUR', 24, 42);
    } else {
      // Screenshot UI wireframe concept
      ctx.fillStyle = '#131122';
      ctx.fillRect(0, 0, 640, 440);

      // Window chrome
      ctx.fillStyle = '#252040';
      ctx.fillRect(28, 28, 584, 384);
      ctx.strokeStyle = '#00E5FF';
      ctx.lineWidth = 3;
      ctx.strokeRect(28, 28, 584, 384);

      ctx.fillStyle = '#FF4D8D';
      ctx.beginPath();
      ctx.arc(54, 52, 7, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#FFB800';
      ctx.beginPath();
      ctx.arc(76, 52, 7, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#2EF2A4';
      ctx.beginPath();
      ctx.arc(98, 52, 7, 0, Math.PI * 2);
      ctx.fill();

      // Wireframe cards
      ctx.fillStyle = '#322B56';
      ctx.fillRect(54, 90, 240, 140);
      ctx.fillRect(314, 90, 270, 64);
      ctx.fillRect(314, 166, 270, 64);
      ctx.fillRect(54, 250, 530, 134);

      ctx.fillStyle = '#00E5FF';
      ctx.font = 'bold 18px monospace';
      ctx.fillText('UI_CAPTURE_HUD_V2.PNG', 124, 58);
      ctx.fillStyle = '#F7F3FF';
      ctx.font = '16px monospace';
      ctx.fillText('Paste any screenshot with Ctrl+V!', 74, 322);
    }

    canvas.toBlob((blob) => resolve(blob ?? undefined), 'image/png');
  });
}

/**
 * Generates a gentle 2.5-second lo-fi anime chime WAV Blob for the starter voice card.
 */
function createChimeWavBlob(): Blob {
  const sampleRate = 22050;
  const duration = 2.4;
  const numSamples = Math.floor(sampleRate * duration);
  const buffer = new ArrayBuffer(44 + numSamples * 2);
  const view = new DataView(buffer);

  const writeStr = (offset: number, str: string) => {
    for (let i = 0; i < str.length; i++) view.setUint8(offset + i, str.charCodeAt(i));
  };

  writeStr(0, 'RIFF');
  view.setUint32(4, 36 + numSamples * 2, true);
  writeStr(8, 'WAVE');
  writeStr(12, 'fmt ');
  view.setUint32(16, 16, true);
  view.setUint16(20, 1, true);
  view.setUint16(22, 1, true);
  view.setUint32(24, sampleRate, true);
  view.setUint32(28, sampleRate * 2, true);
  view.setUint16(32, 2, true);
  view.setUint16(34, 16, true);
  writeStr(36, 'data');
  view.setUint32(40, numSamples * 2, true);

  const notes = [523.25, 659.25, 783.99, 1046.5];
  for (let i = 0; i < numSamples; i++) {
    const t = i / sampleRate;
    const noteIdx = Math.min(notes.length - 1, Math.floor(t / 0.55));
    const localT = t - noteIdx * 0.55;
    const freq = notes[noteIdx];
    const env = Math.exp(-localT * 3.5) * 0.28;
    const sample = Math.sin(2 * Math.PI * freq * t) * env;
    view.setInt16(44 + i * 2, Math.max(-1, Math.min(1, sample)) * 32767, true);
  }

  return new Blob([buffer], { type: 'audio/wav' });
}

export async function createStarterIdeas(): Promise<IdeaItem[]> {
  const [sunsetBlob, screenBlob] = await Promise.all([
    createAnimePosterBlob('sunset'),
    createAnimePosterBlob('screenshot'),
  ]);
  const chimeBlob = createChimeWavBlob();
  const now = Date.now();

  return [
    {
      id: 'seed-text-1',
      type: 'text',
      title: 'Story Spark // Rooftop Scene',
      content:
        'Opening shot: golden hour wind across the school rooftop, cassette player clicking to life. Dump every wild sketch, voice hum, and reference here before it fades!',
      accent: 'sakura',
      tags: ['story', 'anime', 'mood'],
      x: -140,
      y: -170,
      rotation: -3.2,
      zIndex: 2,
      createdAt: now - 500000,
      updatedAt: now - 500000,
      pinned: true,
    },
    {
      id: 'seed-photo-1',
      type: 'photo',
      title: 'Neo-Tokyo Sunset Palette',
      content: 'Color study: violet twilight into electric sakura & warm amber.',
      mimeType: 'image/png',
      blob: sunsetBlob,
      accent: 'amber',
      tags: ['palette', 'background'],
      x: 190,
      y: -210,
      rotation: 4.1,
      zIndex: 3,
      createdAt: now - 400000,
      updatedAt: now - 400000,
    },
    {
      id: 'seed-voice-1',
      type: 'voice',
      title: 'Melody Hum — Intro Chime',
      content: 'Quick 4-note synth motif idea for the title card.',
      mimeType: 'audio/wav',
      blob: chimeBlob,
      duration: 2.4,
      waveform: [0.3, 0.7, 0.9, 0.5, 0.4, 0.85, 0.95, 0.6, 0.35, 0.8, 0.9, 0.55, 0.3, 0.75, 0.6, 0.25],
      accent: 'cyan',
      tags: ['music', 'ost'],
      x: -340,
      y: 95,
      rotation: 2.8,
      zIndex: 4,
      createdAt: now - 300000,
      updatedAt: now - 300000,
    },
    {
      id: 'seed-screen-1',
      type: 'screenshot',
      title: 'HUD Layout Reference',
      content: 'Captured wireframe — press Ctrl+V anywhere to paste your own screenshots!',
      mimeType: 'image/png',
      blob: screenBlob,
      accent: 'violet',
      tags: ['ui', 'screenshot'],
      x: 120,
      y: 120,
      rotation: -2.4,
      zIndex: 5,
      createdAt: now - 200000,
      updatedAt: now - 200000,
    },
    {
      id: 'seed-link-1',
      type: 'link',
      title: 'SakugaBooru Animation Study',
      content: 'Reference archive for keyframe timing and impact frames.',
      url: 'https://www.sakugabooru.com',
      domain: 'sakugabooru.com',
      accent: 'matcha',
      tags: ['reference', 'animation'],
      x: -60,
      y: 195,
      rotation: 3.5,
      zIndex: 6,
      createdAt: now - 100000,
      updatedAt: now - 100000,
    },
  ];
}
