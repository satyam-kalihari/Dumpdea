import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  Camera,
  ExternalLink,
  Film,
  Link2,
  Maximize2,
  Mic,
  Monitor,
  Pause,
  Pin,
  Play,
  StickyNote,
  Trash2,
} from 'lucide-react';
import { IdeaItem, IdeaType } from '../types/idea';
import { ACCENT_HEX, formatDuration } from '../utils/helpers';

interface IdeaCardProps {
  idea: IdeaItem;
  zoom: number;
  isDimmed: boolean;
  isSelected: boolean;
  onBringToFront: (id: string) => void;
  onMove: (id: string, x: number, y: number) => void;
  onMoveEnd: (id: string, x: number, y: number) => void;
  onInspect: (idea: IdeaItem) => void;
  onDelete: (id: string) => void;
  onTogglePin: (id: string) => void;
}

const TYPE_META: Record<IdeaType, { label: string; icon: React.ReactNode }> = {
  photo: { label: 'PHOTO', icon: <Camera size={12} /> },
  screenshot: { label: 'SNAP', icon: <Monitor size={12} /> },
  voice: { label: 'VOICE', icon: <Mic size={12} /> },
  text: { label: 'NOTE', icon: <StickyNote size={12} /> },
  video: { label: 'CLIP', icon: <Film size={12} /> },
  link: { label: 'LINK', icon: <Link2 size={12} /> },
};

export const IdeaCard: React.FC<IdeaCardProps> = ({
  idea,
  zoom,
  isDimmed,
  isSelected,
  onBringToFront,
  onMove,
  onMoveEnd,
  onInspect,
  onDelete,
  onTogglePin,
}) => {
  const [isDragging, setIsDragging] = useState(false);
  const [isPlayingAudio, setIsPlayingAudio] = useState(false);
  const [audioProgress, setAudioProgress] = useState(0);
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const dragStartRef = useRef<{
    pointerX: number;
    pointerY: number;
    origX: number;
    origY: number;
    moved: boolean;
  } | null>(null);

  const objectUrl = useMemo(() => {
    if (!idea.blob) return null;
    return URL.createObjectURL(idea.blob);
  }, [idea.blob]);

  useEffect(() => {
    return () => {
      if (objectUrl) URL.revokeObjectURL(objectUrl);
    };
  }, [objectUrl]);

  useEffect(() => {
    const audio = audioRef.current;
    if (!audio) return;
    const onTime = () => {
      if (audio.duration && Number.isFinite(audio.duration)) {
        setAudioProgress(audio.currentTime / audio.duration);
      }
    };
    const onEnd = () => {
      setIsPlayingAudio(false);
      setAudioProgress(0);
    };
    audio.addEventListener('timeupdate', onTime);
    audio.addEventListener('ended', onEnd);
    return () => {
      audio.removeEventListener('timeupdate', onTime);
      audio.removeEventListener('ended', onEnd);
    };
  }, [objectUrl]);

  const handlePointerDown = (e: React.PointerEvent) => {
    if (e.button !== 0) return;
    const target = e.target as HTMLElement;
    if (target.closest('[data-no-drag="true"]')) return;

    e.stopPropagation();
    onBringToFront(idea.id);
    setIsDragging(true);
    dragStartRef.current = {
      pointerX: e.clientX,
      pointerY: e.clientY,
      origX: idea.x,
      origY: idea.y,
      moved: false,
    };
    (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);
  };

  const handlePointerMove = (e: React.PointerEvent) => {
    if (!isDragging || !dragStartRef.current) return;
    const dx = (e.clientX - dragStartRef.current.pointerX) / zoom;
    const dy = (e.clientY - dragStartRef.current.pointerY) / zoom;
    if (Math.abs(dx) > 2 || Math.abs(dy) > 2) {
      dragStartRef.current.moved = true;
    }
    onMove(idea.id, Math.round(dragStartRef.current.origX + dx), Math.round(dragStartRef.current.origY + dy));
  };

  const handlePointerUp = (e: React.PointerEvent) => {
    if (!isDragging || !dragStartRef.current) return;
    const dx = (e.clientX - dragStartRef.current.pointerX) / zoom;
    const dy = (e.clientY - dragStartRef.current.pointerY) / zoom;
    const finalX = Math.round(dragStartRef.current.origX + dx);
    const finalY = Math.round(dragStartRef.current.origY + dy);
    setIsDragging(false);
    dragStartRef.current = null;
    onMoveEnd(idea.id, finalX, finalY);
  };

  const toggleAudio = (e: React.MouseEvent) => {
    e.stopPropagation();
    const audio = audioRef.current;
    if (!audio) return;
    if (isPlayingAudio) {
      audio.pause();
      setIsPlayingAudio(false);
    } else {
      audio.play().then(() => setIsPlayingAudio(true)).catch(() => {});
    }
  };

  const accentColor = ACCENT_HEX[idea.accent] || 'var(--accent-sakura)';
  const meta = TYPE_META[idea.type];
  const cardWidth = idea.width || (idea.type === 'video' ? 300 : idea.type === 'text' ? 255 : 265);

  const tapeColor =
    idea.accent === 'cyan'
      ? 'var(--tape-cyan)'
      : idea.accent === 'amber'
        ? 'var(--tape-amber)'
        : 'var(--tape-sakura)';

  return (
    <div
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
      onPointerUp={handlePointerUp}
      onDoubleClick={(e) => {
        e.stopPropagation();
        onInspect(idea);
      }}
      style={{
        position: 'absolute',
        left: 0,
        top: 0,
        width: `${cardWidth}px`,
        transform: `translate3d(${idea.x}px, ${idea.y}px, 0) rotate(${isDragging ? 0 : idea.rotation}deg) scale(${isDragging ? 1.03 : 1})`,
        zIndex: isDragging ? 99999 : idea.zIndex,
        opacity: isDimmed ? 0.22 : 1,
        transition: isDragging
          ? 'opacity 0.2s ease'
          : 'transform 0.18s cubic-bezier(0.22, 1, 0.36, 1), opacity 0.2s ease',
        cursor: isDragging ? 'grabbing' : 'grab',
      }}
      className="group"
    >
      {/* Washi tape for photos and notes */}
      {(idea.type === 'photo' || idea.type === 'text') && (
        <div className="washi-tape" style={{ backgroundColor: tapeColor }} />
      )}

      <div
        className={`cel-box relative rounded-2xl overflow-hidden ${
          idea.type === 'text' ? 'manga-tail' : ''
        }`}
        style={{
          outline: isSelected ? `3px solid ${accentColor}` : 'none',
          outlineOffset: '3px',
        }}
      >
        {/* Top Anime Header Strip */}
        <div
          className="flex items-center justify-between px-3 py-1.5 border-b-2"
          style={{
            borderColor: 'var(--border-ink)',
            backgroundColor:
              idea.type === 'screenshot' ? 'var(--bg-surface-alt)' : 'var(--bg-surface)',
          }}
        >
          <div className="flex items-center gap-1.5">
            <span
              className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold tracking-wider uppercase border"
              style={{
                backgroundColor: accentColor,
                color: '#161224',
                borderColor: 'var(--border-ink)',
              }}
            >
              {meta.icon}
              {meta.label}
            </span>
            {idea.pinned && (
              <span
                title="Pinned"
                className="inline-flex items-center justify-center w-5 h-5 rounded-full"
                style={{ color: accentColor }}
              >
                <Pin size={12} fill="currentColor" />
              </span>
            )}
          </div>

          {/* Hover Action Controls */}
          <div
            data-no-drag="true"
            className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity"
          >
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                onTogglePin(idea.id);
              }}
              title={idea.pinned ? 'Unpin' : 'Pin'}
              className="p-1 rounded-md hover:bg-black/10 transition-colors"
            >
              <Pin size={13} fill={idea.pinned ? 'currentColor' : 'none'} />
            </button>
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                onInspect(idea);
              }}
              title="Inspect / Edit"
              className="p-1 rounded-md hover:bg-black/10 transition-colors"
            >
              <Maximize2 size={13} />
            </button>
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                onDelete(idea.id);
              }}
              title="Delete idea"
              className="p-1 rounded-md hover:bg-rose-500/20 text-rose-500 transition-colors"
            >
              <Trash2 size={13} />
            </button>
          </div>
        </div>

        {/* Body by Idea Type */}
        {(idea.type === 'photo' || idea.type === 'screenshot') && (
          <div className="p-2.5">
            {objectUrl ? (
              <div
                className="relative rounded-xl overflow-hidden border-2 bg-black/10"
                style={{ borderColor: 'var(--border-ink)' }}
              >
                <img
                  src={objectUrl}
                  alt={idea.title}
                  draggable={false}
                  className="w-full h-44 object-cover block"
                />
                {idea.type === 'screenshot' && (
                  <span className="font-mono-tech absolute bottom-1.5 right-1.5 text-[10px] px-1.5 py-0.5 rounded bg-black/75 text-cyan-300">
                    CAPTURE
                  </span>
                )}
              </div>
            ) : (
              <div className="h-32 rounded-xl flex items-center justify-center screentone-bg text-xs opacity-60">
                No image data
              </div>
            )}
            <div className="mt-2 px-0.5">
              <div className="font-bold text-sm leading-snug truncate">{idea.title}</div>
              {idea.content && (
                <p className="font-hand text-base leading-tight mt-0.5 opacity-85 line-clamp-2">
                  {idea.content}
                </p>
              )}
            </div>
          </div>
        )}

        {idea.type === 'text' && (
          <div className="p-3.5 screentone-bg">
            <h3 className="font-bold text-sm leading-snug mb-1.5">{idea.title}</h3>
            <p className="font-hand text-lg leading-snug whitespace-pre-wrap break-words opacity-95">
              {idea.content || 'Empty thought...'}
            </p>
          </div>
        )}

        {idea.type === 'voice' && (
          <div className="p-3.5">
            {objectUrl && <audio ref={audioRef} src={objectUrl} preload="metadata" />}
            <div className="font-bold text-sm truncate mb-2">{idea.title}</div>
            <div
              data-no-drag="true"
              className="flex items-center gap-2.5 p-2 rounded-xl border-2"
              style={{
                borderColor: 'var(--border-ink)',
                backgroundColor: 'var(--bg-surface-alt)',
              }}
            >
              <button
                type="button"
                onClick={toggleAudio}
                className="w-9 h-9 rounded-full flex items-center justify-center shrink-0 border-2 cursor-pointer transition-transform active:scale-95"
                style={{
                  backgroundColor: accentColor,
                  borderColor: 'var(--border-ink)',
                  color: '#161224',
                }}
              >
                {isPlayingAudio ? <Pause size={16} /> : <Play size={16} className="ml-0.5" />}
              </button>

              {/* Waveform Bars */}
              <div className="flex-1 flex items-center gap-[3px] h-7 overflow-hidden">
                {(idea.waveform && idea.waveform.length > 0
                  ? idea.waveform
                  : [0.4, 0.7, 0.5, 0.9, 0.6, 0.8, 0.3, 0.75, 0.5, 0.85, 0.4, 0.6]
                ).map((amp, idx, arr) => {
                  const filled = idx / arr.length <= audioProgress;
                  return (
                    <div
                      key={idx}
                      className={`flex-1 rounded-full ${isPlayingAudio ? 'eq-bar-active' : ''}`}
                      style={{
                        height: `${Math.max(22, Math.round(amp * 100))}%`,
                        backgroundColor: filled || isPlayingAudio ? accentColor : 'var(--ink-muted)',
                        opacity: filled ? 1 : 0.45,
                        animationDelay: `${idx * 45}ms`,
                      }}
                    />
                  );
                })}
              </div>

              <span className="font-mono-tech text-[11px] font-semibold shrink-0">
                {formatDuration(idea.duration)}
              </span>
            </div>
            {idea.content && (
              <p className="text-xs mt-2 opacity-75 line-clamp-2">{idea.content}</p>
            )}
          </div>
        )}

        {idea.type === 'video' && (
          <div className="p-2.5">
            {objectUrl ? (
              <div
                data-no-drag="true"
                className="relative rounded-xl overflow-hidden border-2 bg-black"
                style={{ borderColor: 'var(--border-ink)' }}
              >
                <video
                  src={objectUrl}
                  controls
                  playsInline
                  className="w-full max-h-48 object-cover block"
                />
              </div>
            ) : (
              <div className="h-32 rounded-xl flex items-center justify-center screentone-bg text-xs opacity-60">
                No video data
              </div>
            )}
            <div className="mt-2 px-0.5">
              <div className="font-bold text-sm truncate">{idea.title}</div>
              {idea.content && <p className="text-xs opacity-75 line-clamp-2 mt-0.5">{idea.content}</p>}
            </div>
          </div>
        )}

        {idea.type === 'link' && (
          <div className="p-3.5">
            <div className="flex items-start justify-between gap-2">
              <div className="min-w-0">
                <div className="font-mono-tech text-[11px] uppercase tracking-wide opacity-70 truncate">
                  {idea.domain || 'web-link'}
                </div>
                <div className="font-bold text-sm leading-snug mt-0.5 line-clamp-2">{idea.title}</div>
              </div>
              <a
                data-no-drag="true"
                href={idea.url}
                target="_blank"
                rel="noopener noreferrer"
                onClick={(e) => e.stopPropagation()}
                className="cel-btn w-8 h-8 shrink-0 rounded-lg"
                style={{ backgroundColor: accentColor, color: '#161224' }}
                title="Open link"
              >
                <ExternalLink size={14} />
              </a>
            </div>
            {idea.content && (
              <p className="text-xs mt-2 opacity-80 line-clamp-2">{idea.content}</p>
            )}
          </div>
        )}

        {/* Tags Footer */}
        {idea.tags.length > 0 && (
          <div className="px-3 pb-2.5 pt-0.5 flex flex-wrap gap-1">
            {idea.tags.slice(0, 3).map((tag) => (
              <span
                key={tag}
                className="font-mono-tech text-[10px] px-1.5 py-0.5 rounded-md border"
                style={{
                  borderColor: 'var(--border-ink)',
                  backgroundColor: 'var(--bg-surface-alt)',
                }}
              >
                #{tag}
              </span>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};
