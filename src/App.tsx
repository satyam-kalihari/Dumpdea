import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  Compass,
  Maximize,
  Moon,
  Search,
  Shuffle,
  Sparkles,
  Sun,
  ZoomIn,
  ZoomOut,
} from 'lucide-react';
import { IdeaCard } from './components/IdeaCard';
import { DumpDock } from './components/DumpDock';
import { Minimap } from './components/Minimap';
import {
  InspectorModal,
  LinkIdeaModal,
  TextIdeaModal,
  VoiceRecorderModal,
} from './components/CaptureModals';
import { deleteIdeaFromDb, getAllIdeas, putIdea, putManyIdeas } from './db/ideaDb';
import { CanvasViewport, IdeaItem, IdeaType, ThemeMode } from './types/idea';
import {
  classifyFileType,
  extractDomain,
  getScatterPlacement,
  isValidUrl,
  normalizeUrl,
  randomAccent,
  uid,
} from './utils/helpers';
import { createStarterIdeas } from './utils/seedIdeas';

const FILTER_TABS: { key: 'all' | IdeaType; label: string }[] = [
  { key: 'all', label: 'All' },
  { key: 'photo', label: 'Photos' },
  { key: 'screenshot', label: 'Snaps' },
  { key: 'voice', label: 'Voice' },
  { key: 'text', label: 'Text' },
  { key: 'video', label: 'Videos' },
  { key: 'link', label: 'Links' },
];

export function App() {
  const [ideas, setIdeas] = useState<IdeaItem[]>([]);
  const [loaded, setLoaded] = useState(false);
  const [theme, setTheme] = useState<ThemeMode>('sakura');
  const [filterType, setFilterType] = useState<'all' | IdeaType>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [isDragOver, setIsDragOver] = useState(false);
  const [toast, setToast] = useState<string | null>(null);

  // Modals
  const [showTextModal, setShowTextModal] = useState(false);
  const [showLinkModal, setShowLinkModal] = useState(false);
  const [showVoiceModal, setShowVoiceModal] = useState(false);
  const [inspectedIdea, setInspectedIdea] = useState<IdeaItem | null>(null);

  // Screen size & infinite viewport
  const [screenSize, setScreenSize] = useState({
    w: typeof window !== 'undefined' ? window.innerWidth : 1280,
    h: typeof window !== 'undefined' ? window.innerHeight : 800,
  });

  const [viewport, setViewport] = useState<CanvasViewport>(() => ({
    x: typeof window !== 'undefined' ? window.innerWidth / 2 : 640,
    y: typeof window !== 'undefined' ? window.innerHeight / 2 : 400,
    zoom: 1,
  }));

  const isPanningRef = useRef(false);
  const panStartRef = useRef({ pointerX: 0, pointerY: 0, origX: 0, origY: 0 });
  const maxZRef = useRef(10);

  const showToast = useCallback((msg: string) => {
    setToast(msg);
    window.setTimeout(() => {
      setToast((curr) => (curr === msg ? null : curr));
    }, 2600);
  }, []);

  // Load persisted ideas or seed starter gallery
  useEffect(() => {
    let mounted = true;
    (async () => {
      try {
        const stored = await getAllIdeas();
        if (!mounted) return;
        if (stored.length === 0 && !localStorage.getItem('dumpdea_seeded')) {
          const starters = await createStarterIdeas();
          await putManyIdeas(starters);
          localStorage.setItem('dumpdea_seeded', '1');
          if (!mounted) return;
          setIdeas(starters);
          maxZRef.current = starters.length + 5;
        } else {
          setIdeas(stored);
          maxZRef.current = stored.reduce((m, i) => Math.max(m, i.zIndex), 10);
        }
      } catch (err) {
        console.error('Failed to load ideas:', err);
      } finally {
        if (mounted) setLoaded(true);
      }
    })();
    return () => {
      mounted = false;
    };
  }, []);

  // Track window resize
  useEffect(() => {
    const onResize = () => setScreenSize({ w: window.innerWidth, h: window.innerHeight });
    window.addEventListener('resize', onResize);
    return () => window.removeEventListener('resize', onResize);
  }, []);

  // Apply theme attribute
  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
  }, [theme]);

  const addIdea = useCallback(
    async (partial: Omit<IdeaItem, 'id' | 'x' | 'y' | 'rotation' | 'zIndex' | 'createdAt' | 'updatedAt'>, dropClientPos?: { x: number; y: number }) => {
      const now = Date.now();
      maxZRef.current += 1;

      let x: number;
      let y: number;
      let rotation: number;

      if (dropClientPos) {
        x = Math.round((dropClientPos.x - viewport.x) / viewport.zoom - 130);
        y = Math.round((dropClientPos.y - viewport.y) / viewport.zoom - 100);
        rotation = Number(((Math.random() - 0.5) * 8).toFixed(1));
      } else {
        const pos = getScatterPlacement(viewport, screenSize.w, screenSize.h, ideas.length);
        x = pos.x;
        y = pos.y;
        rotation = pos.rotation;
      }

      const newIdea: IdeaItem = {
        ...partial,
        id: uid(),
        x,
        y,
        rotation,
        zIndex: maxZRef.current,
        createdAt: now,
        updatedAt: now,
      };

      setIdeas((prev) => [...prev, newIdea]);
      await putIdea(newIdea);
      return newIdea;
    },
    [ideas.length, screenSize.h, screenSize.w, viewport]
  );

  // Handle uploaded or dropped files
  const handleFiles = useCallback(
    async (files: FileList | File[], forcedType?: 'photo' | 'screenshot' | 'video', dropPos?: { x: number; y: number }) => {
      const list = Array.from(files);
      let count = 0;
      for (let i = 0; i < list.length; i++) {
        const file = list[i];
        const detected = forcedType || classifyFileType(file);
        if (!detected) continue;

        const offsetPos = dropPos
          ? { x: dropPos.x + i * 28, y: dropPos.y + i * 24 }
          : undefined;

        await addIdea(
          {
            type: detected,
            title: file.name.replace(/\.[^.]+$/, '') || `Untitled ${detected}`,
            mimeType: file.type,
            blob: file,
            accent: randomAccent(),
            tags: [detected],
          },
          offsetPos
        );
        count++;
      }
      if (count > 0) {
        showToast(`Scattered ${count} ${count === 1 ? 'item' : 'items'} onto canvas!`);
      }
    },
    [addIdea, showToast]
  );

  // Global Ctrl+V paste handler for screenshots, links, and text
  useEffect(() => {
    const onPaste = async (e: ClipboardEvent) => {
      const active = document.activeElement;
      if (active && (active.tagName === 'INPUT' || active.tagName === 'TEXTAREA')) {
        return;
      }

      const items = e.clipboardData?.items;
      if (!items) return;

      for (const item of Array.from(items)) {
        if (item.type.startsWith('image/')) {
          const blob = item.getAsFile();
          if (blob) {
            e.preventDefault();
            await addIdea({
              type: 'screenshot',
              title: `Screenshot ${new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}`,
              content: 'Pasted from clipboard',
              mimeType: blob.type,
              blob,
              accent: 'violet',
              tags: ['screenshot', 'pasted'],
            });
            showToast('Screenshot pasted onto canvas!');
            return;
          }
        }
      }

      const text = e.clipboardData?.getData('text/plain')?.trim();
      if (text) {
        e.preventDefault();
        if (isValidUrl(text)) {
          const normalized = normalizeUrl(text);
          await addIdea({
            type: 'link',
            title: extractDomain(normalized),
            url: normalized,
            domain: extractDomain(normalized),
            accent: 'matcha',
            tags: ['link'],
          });
          showToast('Link pinned onto canvas!');
        } else {
          await addIdea({
            type: 'text',
            title: 'Pasted Note',
            content: text,
            accent: 'sakura',
            tags: ['note'],
          });
          showToast('Text note scattered onto canvas!');
        }
      }
    };

    window.addEventListener('paste', onPaste);
    return () => window.removeEventListener('paste', onPaste);
  }, [addIdea, showToast]);

  // Live screen capture frame
  const handleCaptureScreen = async () => {
    try {
      if (!navigator.mediaDevices?.getDisplayMedia) {
        showToast('Press Ctrl+V anytime to paste a screenshot!');
        return;
      }
      const stream = await navigator.mediaDevices.getDisplayMedia({ video: true });
      const video = document.createElement('video');
      video.srcObject = stream;
      await video.play();

      const canvas = document.createElement('canvas');
      canvas.width = video.videoWidth || 1280;
      canvas.height = video.videoHeight || 720;
      const ctx = canvas.getContext('2d');
      ctx?.drawImage(video, 0, 0, canvas.width, canvas.height);

      stream.getTracks().forEach((t) => t.stop());

      canvas.toBlob(async (blob) => {
        if (!blob) return;
        await addIdea({
          type: 'screenshot',
          title: `Screen Snap ${new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}`,
          content: 'Captured live screen frame',
          mimeType: 'image/png',
          blob,
          accent: 'violet',
          tags: ['screenshot'],
        });
        showToast('Screen snapped onto canvas!');
      }, 'image/png');
    } catch {
      showToast('Tip: Take a screenshot & press Ctrl+V anywhere!');
    }
  };

  // Card manipulation handlers
  const handleBringToFront = useCallback((id: string) => {
    maxZRef.current += 1;
    const nextZ = maxZRef.current;
    setIdeas((prev) => prev.map((it) => (it.id === id ? { ...it, zIndex: nextZ } : it)));
  }, []);

  const handleMoveCard = useCallback((id: string, x: number, y: number) => {
    setIdeas((prev) => prev.map((it) => (it.id === id ? { ...it, x, y } : it)));
  }, []);

  const handleMoveEnd = useCallback(async (id: string, x: number, y: number) => {
    setIdeas((prev) => {
      const target = prev.find((it) => it.id === id);
      if (target) {
        putIdea({ ...target, x, y, updatedAt: Date.now() }).catch(() => {});
      }
      return prev;
    });
  }, []);

  const handleUpdateIdea = useCallback(async (updated: IdeaItem) => {
    setIdeas((prev) => prev.map((it) => (it.id === updated.id ? updated : it)));
    await putIdea(updated);
    showToast('Idea updated!');
  }, [showToast]);

  const handleDeleteIdea = useCallback(async (id: string) => {
    setIdeas((prev) => prev.filter((it) => it.id !== id));
    await deleteIdeaFromDb(id);
    showToast('Removed from gallery');
  }, [showToast]);

  const handleTogglePin = useCallback(async (id: string) => {
    setIdeas((prev) =>
      prev.map((it) => {
        if (it.id !== id) return it;
        const updated = { ...it, pinned: !it.pinned, updatedAt: Date.now() };
        putIdea(updated).catch(() => {});
        return updated;
      })
    );
  }, []);

  // Re-scatter unpinned items organically
  const handleScatterAll = async () => {
    const updated = ideas.map((item, idx) => {
      if (item.pinned) return item;
      const angle = idx * 2.39996 + Math.random() * 0.6;
      const radius = 140 + Math.sqrt(idx + 1) * 185 + Math.random() * 70;
      return {
        ...item,
        x: Math.round(Math.cos(angle) * radius - 130),
        y: Math.round(Math.sin(angle) * radius - 100),
        rotation: Number(((Math.random() - 0.5) * 10).toFixed(1)),
      };
    });
    setIdeas(updated);
    await putManyIdeas(updated);
    setViewport({ x: screenSize.w / 2, y: screenSize.h / 2, zoom: 0.92 });
    showToast('Ideas scattered across the desk!');
  };

  // Fit all ideas into view
  const handleFitAll = () => {
    if (ideas.length === 0) {
      setViewport({ x: screenSize.w / 2, y: screenSize.h / 2, zoom: 1 });
      return;
    }
    let minX = Infinity;
    let minY = Infinity;
    let maxX = -Infinity;
    let maxY = -Infinity;
    for (const it of ideas) {
      minX = Math.min(minX, it.x);
      minY = Math.min(minY, it.y);
      maxX = Math.max(maxX, it.x + 280);
      maxY = Math.max(maxY, it.y + 260);
    }
    const contentW = Math.max(300, maxX - minX);
    const contentH = Math.max(300, maxY - minY);
    const pad = 120;
    const zoom = Math.min(
      1.15,
      Math.max(0.3, Math.min((screenSize.w - pad * 2) / contentW, (screenSize.h - pad * 2) / contentH))
    );
    const centerX = (minX + maxX) / 2;
    const centerY = (minY + maxY) / 2;
    setViewport({
      x: screenSize.w / 2 - centerX * zoom,
      y: screenSize.h / 2 - centerY * zoom,
      zoom,
    });
  };

  // Infinite Canvas Pan & Wheel Zoom
  const handleCanvasPointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.button !== 0 && e.button !== 1) return;
    isPanningRef.current = true;
    panStartRef.current = {
      pointerX: e.clientX,
      pointerY: e.clientY,
      origX: viewport.x,
      origY: viewport.y,
    };
    e.currentTarget.setPointerCapture(e.pointerId);
  };

  const handleCanvasPointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!isPanningRef.current) return;
    const dx = e.clientX - panStartRef.current.pointerX;
    const dy = e.clientY - panStartRef.current.pointerY;
    setViewport((v) => ({
      ...v,
      x: panStartRef.current.origX + dx,
      y: panStartRef.current.origY + dy,
    }));
  };

  const handleCanvasPointerUp = () => {
    isPanningRef.current = false;
  };

  const handleWheel = (e: React.WheelEvent<HTMLDivElement>) => {
    if (e.ctrlKey || Math.abs(e.deltaY) > 0) {
      const factor = e.deltaY < 0 ? 1.09 : 0.92;
      setViewport((v) => {
        const nextZoom = Math.min(2.4, Math.max(0.25, v.zoom * factor));
        const ratio = nextZoom / v.zoom;
        const nextX = e.clientX - (e.clientX - v.x) * ratio;
        const nextY = e.clientY - (e.clientY - v.y) * ratio;
        return { x: nextX, y: nextY, zoom: nextZoom };
      });
    }
  };

  const zoomBy = (factor: number) => {
    setViewport((v) => {
      const nextZoom = Math.min(2.4, Math.max(0.25, v.zoom * factor));
      const ratio = nextZoom / v.zoom;
      const cx = screenSize.w / 2;
      const cy = screenSize.h / 2;
      return {
        x: cx - (cx - v.x) * ratio,
        y: cy - (cy - v.y) * ratio,
        zoom: nextZoom,
      };
    });
  };

  // Matching filter logic (dims non-matching cards while preserving scattered layout)
  const matchingIds = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    const set = new Set<string>();
    for (const it of ideas) {
      const typeOk = filterType === 'all' || it.type === filterType;
      const queryOk =
        !q ||
        it.title.toLowerCase().includes(q) ||
        (it.content || '').toLowerCase().includes(q) ||
        (it.domain || '').toLowerCase().includes(q) ||
        it.tags.some((t) => t.toLowerCase().includes(q));
      if (typeOk && queryOk) set.add(it.id);
    }
    return set;
  }, [filterType, ideas, searchQuery]);

  const gridSize = 36 * viewport.zoom;

  return (
    <div
      className="relative w-full h-full overflow-hidden"
      onDragOver={(e) => {
        e.preventDefault();
        setIsDragOver(true);
      }}
      onDragLeave={(e) => {
        if (e.currentTarget === e.target) setIsDragOver(false);
      }}
      onDrop={(e) => {
        e.preventDefault();
        setIsDragOver(false);
        if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
          handleFiles(e.dataTransfer.files, undefined, { x: e.clientX, y: e.clientY });
        }
      }}
    >
      {/* INFINITE SCATTERED GALLERY CANVAS */}
      <div
        onPointerDown={handleCanvasPointerDown}
        onPointerMove={handleCanvasPointerMove}
        onPointerUp={handleCanvasPointerUp}
        onWheel={handleWheel}
        className="w-full h-full cursor-grab active:cursor-grabbing relative"
        style={{
          backgroundImage: `radial-gradient(var(--grid-dot) ${Math.max(1.2, 1.8 * viewport.zoom)}px, transparent 0)`,
          backgroundSize: `${gridSize}px ${gridSize}px`,
          backgroundPosition: `${viewport.x}px ${viewport.y}px`,
        }}
      >
        {/* World Origin Transform Layer */}
        <div
          style={{
            position: 'absolute',
            left: 0,
            top: 0,
            transformOrigin: '0 0',
            transform: `translate3d(${viewport.x}px, ${viewport.y}px, 0) scale(${viewport.zoom})`,
          }}
        >
          {/* Subtle Anime Studio Watermark at Origin */}
          <div
            className="pointer-events-none select-none text-center"
            style={{
              position: 'absolute',
              left: '-210px',
              top: '-48px',
              width: '420px',
              opacity: 0.12,
            }}
          >
            <div className="font-mono-tech text-xs tracking-[0.35em] uppercase font-bold">
              STUDIO // INFINITE DESK
            </div>
            <div className="text-4xl font-bold tracking-tight">DUMPDEA</div>
          </div>

          {loaded &&
            ideas.map((idea) => (
              <IdeaCard
                key={idea.id}
                idea={idea}
                zoom={viewport.zoom}
                isDimmed={!matchingIds.has(idea.id)}
                isSelected={inspectedIdea?.id === idea.id}
                onBringToFront={handleBringToFront}
                onMove={handleMoveCard}
                onMoveEnd={handleMoveEnd}
                onInspect={setInspectedIdea}
                onDelete={handleDeleteIdea}
                onTogglePin={handleTogglePin}
              />
            ))}
        </div>
      </div>

      {/* TOP ANIME HUD BAR */}
      <header className="fixed top-4 left-4 right-4 z-40 flex flex-wrap items-center justify-between gap-2 pointer-events-none">
        {/* Brand + Search */}
        <div
          className="cel-box rounded-2xl px-3 py-2 flex items-center gap-3 pointer-events-auto"
          style={{ backgroundColor: 'var(--bg-glass)', backdropFilter: 'blur(10px)' }}
        >
          <div className="flex items-center gap-2">
            <div
              className="w-8 h-8 rounded-xl border-2 flex items-center justify-center"
              style={{
                backgroundColor: 'var(--accent-sakura)',
                borderColor: 'var(--border-ink)',
                color: '#161224',
              }}
            >
              <Sparkles size={17} />
            </div>
            <div className="leading-none">
              <div className="font-bold text-sm tracking-tight">DUMPDEA</div>
              <div className="font-mono-tech text-[10px] opacity-65">INFINITY GALLERY</div>
            </div>
          </div>

          <div
            className="hidden sm:flex items-center gap-1.5 px-2.5 py-1 rounded-xl border-2"
            style={{
              borderColor: 'var(--border-ink)',
              backgroundColor: 'var(--bg-surface-alt)',
            }}
          >
            <Search size={14} className="opacity-60" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search ideas, #tags..."
              className="bg-transparent outline-none text-xs w-36 md:w-44"
            />
          </div>
        </div>

        {/* Filter Pills */}
        <div
          className="cel-box rounded-2xl px-2 py-1.5 hidden lg:flex items-center gap-1 pointer-events-auto"
          style={{ backgroundColor: 'var(--bg-glass)', backdropFilter: 'blur(10px)' }}
        >
          {FILTER_TABS.map((tab) => {
            const active = filterType === tab.key;
            return (
              <button
                key={tab.key}
                type="button"
                onClick={() => setFilterType(tab.key)}
                className="px-2.5 py-1 rounded-xl text-xs font-bold cursor-pointer transition-colors"
                style={{
                  backgroundColor: active ? 'var(--accent-sakura)' : 'transparent',
                  color: active ? '#161224' : 'var(--ink)',
                  border: active ? '2px solid var(--border-ink)' : '2px solid transparent',
                }}
              >
                {tab.label}
              </button>
            );
          })}
        </div>

        {/* Right Controls: Scatter, Fit, Theme */}
        <div
          className="cel-box rounded-2xl px-2 py-1.5 flex items-center gap-1.5 pointer-events-auto"
          style={{ backgroundColor: 'var(--bg-glass)', backdropFilter: 'blur(10px)' }}
        >
          <button
            type="button"
            onClick={handleScatterAll}
            className="cel-btn px-2.5 py-1.5 text-xs"
            title="Organically re-scatter unpinned ideas"
          >
            <Shuffle size={14} />
            <span className="hidden sm:inline">Scatter</span>
          </button>

          <button
            type="button"
            onClick={handleFitAll}
            className="cel-btn px-2.5 py-1.5 text-xs"
            title="Fit all ideas in view"
          >
            <Maximize size={14} />
            <span className="hidden sm:inline">Fit All</span>
          </button>

          <button
            type="button"
            onClick={() => setTheme((t) => (t === 'sakura' ? 'akiba' : 'sakura'))}
            className="cel-btn w-8 h-8"
            title={theme === 'sakura' ? 'Switch to Midnight Akiba theme' : 'Switch to Sakura Washi theme'}
          >
            {theme === 'sakura' ? <Moon size={15} /> : <Sun size={15} />}
          </button>
        </div>
      </header>

      {/* BOTTOM LEFT ZOOM CONTROLS */}
      <div className="fixed bottom-5 left-4 z-40 hidden md:flex items-center gap-1.5">
        <div
          className="cel-box rounded-2xl px-2 py-1.5 flex items-center gap-1"
          style={{ backgroundColor: 'var(--bg-glass)', backdropFilter: 'blur(10px)' }}
        >
          <button type="button" onClick={() => zoomBy(0.85)} className="cel-btn w-7 h-7" title="Zoom out">
            <ZoomOut size={14} />
          </button>
          <span className="font-mono-tech text-xs font-bold w-11 text-center">
            {Math.round(viewport.zoom * 100)}%
          </span>
          <button type="button" onClick={() => zoomBy(1.18)} className="cel-btn w-7 h-7" title="Zoom in">
            <ZoomIn size={14} />
          </button>
          <button
            type="button"
            onClick={() => setViewport({ x: screenSize.w / 2, y: screenSize.h / 2, zoom: 1 })}
            className="cel-btn w-7 h-7 ml-0.5"
            title="Reset to Origin"
          >
            <Compass size={14} />
          </button>
        </div>
      </div>

      {/* BOTTOM RIGHT MINIMAP */}
      <div className="fixed bottom-5 right-4 z-40">
        <Minimap
          ideas={ideas}
          viewport={viewport}
          screenWidth={screenSize.w}
          screenHeight={screenSize.h}
          onJumpTo={(wx, wy) =>
            setViewport((v) => ({
              ...v,
              x: screenSize.w / 2 - wx * v.zoom,
              y: screenSize.h / 2 - wy * v.zoom,
            }))
          }
        />
      </div>

      {/* FLOATING IDEA DUMP DOCK */}
      <DumpDock
        onFilesSelected={(files, forcedType) => handleFiles(files, forcedType)}
        onCaptureScreen={handleCaptureScreen}
        onOpenVoiceModal={() => setShowVoiceModal(true)}
        onOpenTextModal={() => setShowTextModal(true)}
        onOpenLinkModal={() => setShowLinkModal(true)}
      />

      {/* DRAG-AND-DROP OVERLAY */}
      {isDragOver && (
        <div className="fixed inset-0 z-[99999] bg-black/45 backdrop-blur-xs flex items-center justify-center pointer-events-none">
          <div
            className="cel-box rounded-3xl px-8 py-6 text-center screentone-bg"
            style={{ backgroundColor: 'var(--bg-surface)' }}
          >
            <div className="text-2xl font-bold mb-1">Drop Anywhere on the Desk!</div>
            <div className="text-sm opacity-75">Photos, screenshots, videos, or audio files</div>
          </div>
        </div>
      )}

      {/* TOAST */}
      {toast && (
        <div className="fixed top-20 left-1/2 -translate-x-1/2 z-[100001] pointer-events-none">
          <div
            className="cel-box animate-pop rounded-full px-4 py-1.5 text-xs font-bold flex items-center gap-2"
            style={{ backgroundColor: 'var(--accent-amber)', color: '#161224' }}
          >
            <Sparkles size={13} />
            {toast}
          </div>
        </div>
      )}

      {/* CAPTURE & INSPECTOR MODALS */}
      {showTextModal && (
        <TextIdeaModal
          onClose={() => setShowTextModal(false)}
          onSubmit={async (data) => {
            await addIdea({
              type: 'text',
              title: data.title,
              content: data.content,
              accent: data.accent,
              tags: data.tags,
            });
            setShowTextModal(false);
            showToast('Text spark scattered onto canvas!');
          }}
        />
      )}

      {showLinkModal && (
        <LinkIdeaModal
          onClose={() => setShowLinkModal(false)}
          onSubmit={async (data) => {
            const normalized = normalizeUrl(data.url);
            const domain = extractDomain(normalized);
            await addIdea({
              type: 'link',
              title: data.title || domain,
              content: data.content,
              url: normalized,
              domain,
              accent: data.accent,
              tags: data.tags,
            });
            setShowLinkModal(false);
            showToast('Link pinned onto canvas!');
          }}
        />
      )}

      {showVoiceModal && (
        <VoiceRecorderModal
          onClose={() => setShowVoiceModal(false)}
          onSubmit={async (data) => {
            await addIdea({
              type: 'voice',
              title: data.title,
              blob: data.blob,
              mimeType: data.blob.type,
              duration: data.duration,
              waveform: data.waveform,
              accent: data.accent,
              tags: ['voice'],
            });
            setShowVoiceModal(false);
            showToast('Voice memo pinned onto canvas!');
          }}
        />
      )}

      {inspectedIdea && (
        <InspectorModal
          idea={inspectedIdea}
          onClose={() => setInspectedIdea(null)}
          onUpdate={handleUpdateIdea}
          onDelete={handleDeleteIdea}
        />
      )}
    </div>
  );
}

export default App;
