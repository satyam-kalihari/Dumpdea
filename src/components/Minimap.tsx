import React from 'react';
import { CanvasViewport, IdeaItem } from '../types/idea';
import { ACCENT_HEX } from '../utils/helpers';

interface MinimapProps {
  ideas: IdeaItem[];
  viewport: CanvasViewport;
  screenWidth: number;
  screenHeight: number;
  onJumpTo: (worldX: number, worldY: number) => void;
}

export const Minimap: React.FC<MinimapProps> = ({
  ideas,
  viewport,
  screenWidth,
  screenHeight,
  onJumpTo,
}) => {
  const mapW = 164;
  const mapH = 112;
  const worldSpan = 3600; // -1800 to +1800 mapped into radar

  const toMapX = (wx: number) => ((wx + worldSpan / 2) / worldSpan) * mapW;
  const toMapY = (wy: number) => ((wy + worldSpan / 2) / worldSpan) * mapH;

  const viewWorldX = -viewport.x / viewport.zoom;
  const viewWorldY = -viewport.y / viewport.zoom;
  const viewWorldW = screenWidth / viewport.zoom;
  const viewWorldH = screenHeight / viewport.zoom;

  const rectX = toMapX(viewWorldX);
  const rectY = toMapY(viewWorldY);
  const rectW = Math.max(12, (viewWorldW / worldSpan) * mapW);
  const rectH = Math.max(10, (viewWorldH / worldSpan) * mapH);

  const handleClick = (e: React.MouseEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const clickX = e.clientX - rect.left;
    const clickY = e.clientY - rect.top;
    const worldX = (clickX / mapW) * worldSpan - worldSpan / 2;
    const worldY = (clickY / mapH) * worldSpan - worldSpan / 2;
    onJumpTo(worldX, worldY);
  };

  return (
    <div className="cel-box rounded-2xl p-2 hidden sm:block" style={{ backgroundColor: 'var(--bg-glass)' }}>
      <div className="flex items-center justify-between mb-1 px-0.5">
        <span className="font-mono-tech text-[10px] font-bold tracking-wider uppercase opacity-75">
          RADAR // {ideas.length}
        </span>
        <span className="font-mono-tech text-[10px] opacity-60">
          {Math.round(viewport.zoom * 100)}%
        </span>
      </div>
      <div
        onClick={handleClick}
        className="relative rounded-xl border-2 overflow-hidden cursor-crosshair screentone-bg"
        style={{
          width: `${mapW}px`,
          height: `${mapH}px`,
          borderColor: 'var(--border-ink)',
          backgroundColor: 'var(--bg-canvas)',
        }}
      >
        {ideas.map((item) => {
          const left = Math.max(3, Math.min(mapW - 6, toMapX(item.x + 120)));
          const top = Math.max(3, Math.min(mapH - 6, toMapY(item.y + 90)));
          return (
            <div
              key={item.id}
              className="absolute w-2 h-2 rounded-full border"
              style={{
                left: `${left}px`,
                top: `${top}px`,
                backgroundColor: ACCENT_HEX[item.accent],
                borderColor: 'var(--border-ink)',
              }}
            />
          );
        })}

        {/* Current viewport frame */}
        <div
          className="absolute border-2 rounded-sm pointer-events-none"
          style={{
            left: `${rectX}px`,
            top: `${rectY}px`,
            width: `${rectW}px`,
            height: `${rectH}px`,
            borderColor: 'var(--accent-sakura)',
            backgroundColor: 'rgba(255, 77, 141, 0.1)',
          }}
        />
      </div>
    </div>
  );
};
