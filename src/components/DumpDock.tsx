import React, { useRef } from 'react';
import { Camera, Film, Link2, Mic, Monitor, Sparkles, StickyNote } from 'lucide-react';

interface DumpDockProps {
  onFilesSelected: (files: FileList, forcedType?: 'photo' | 'screenshot' | 'video') => void;
  onCaptureScreen: () => void;
  onOpenVoiceModal: () => void;
  onOpenTextModal: () => void;
  onOpenLinkModal: () => void;
}

export const DumpDock: React.FC<DumpDockProps> = ({
  onFilesSelected,
  onCaptureScreen,
  onOpenVoiceModal,
  onOpenTextModal,
  onOpenLinkModal,
}) => {
  const photoInputRef = useRef<HTMLInputElement | null>(null);
  const videoInputRef = useRef<HTMLInputElement | null>(null);

  return (
    <div className="fixed bottom-5 left-1/2 -translate-x-1/2 z-50 max-w-[95vw]">
      <div
        className="cel-box rounded-2xl px-3 py-2 flex items-center gap-2 flex-wrap justify-center"
        style={{ backgroundColor: 'var(--bg-glass)', backdropFilter: 'blur(10px)' }}
      >
        <div className="hidden md:flex items-center gap-1.5 pr-2 mr-1 border-r-2" style={{ borderColor: 'var(--border-ink)' }}>
          <Sparkles size={16} style={{ color: 'var(--accent-sakura)' }} />
          <span className="font-mono-tech text-xs font-bold tracking-wider uppercase">
            DUMP IDEA
          </span>
        </div>

        {/* Hidden file inputs */}
        <input
          ref={photoInputRef}
          type="file"
          accept="image/*"
          multiple
          className="hidden"
          onChange={(e) => {
            if (e.target.files && e.target.files.length > 0) {
              onFilesSelected(e.target.files, 'photo');
              e.target.value = '';
            }
          }}
        />
        <input
          ref={videoInputRef}
          type="file"
          accept="video/*"
          multiple
          className="hidden"
          onChange={(e) => {
            if (e.target.files && e.target.files.length > 0) {
              onFilesSelected(e.target.files, 'video');
              e.target.value = '';
            }
          }}
        />

        <button
          type="button"
          onClick={() => photoInputRef.current?.click()}
          className="cel-btn px-3 py-2 text-xs sm:text-sm"
          style={{ backgroundColor: 'var(--accent-amber)', color: '#161224' }}
          title="Upload Photos"
        >
          <Camera size={16} />
          <span>Photo</span>
        </button>

        <button
          type="button"
          onClick={onCaptureScreen}
          className="cel-btn px-3 py-2 text-xs sm:text-sm"
          style={{ backgroundColor: 'var(--accent-violet)', color: '#ffffff' }}
          title="Capture Screen or Paste Ctrl+V"
        >
          <Monitor size={16} />
          <span>Screenshot</span>
        </button>

        <button
          type="button"
          onClick={onOpenVoiceModal}
          className="cel-btn px-3 py-2 text-xs sm:text-sm"
          style={{ backgroundColor: 'var(--accent-cyan)', color: '#161224' }}
          title="Record Voice Memo"
        >
          <Mic size={16} />
          <span>Voice</span>
        </button>

        <button
          type="button"
          onClick={onOpenTextModal}
          className="cel-btn px-3 py-2 text-xs sm:text-sm"
          style={{ backgroundColor: 'var(--accent-sakura)', color: '#161224' }}
          title="Write Text Note"
        >
          <StickyNote size={16} />
          <span>Text</span>
        </button>

        <button
          type="button"
          onClick={() => videoInputRef.current?.click()}
          className="cel-btn px-3 py-2 text-xs sm:text-sm"
          style={{ backgroundColor: 'var(--bg-surface-alt)' }}
          title="Upload Video"
        >
          <Film size={16} />
          <span>Video</span>
        </button>

        <button
          type="button"
          onClick={onOpenLinkModal}
          className="cel-btn px-3 py-2 text-xs sm:text-sm"
          style={{ backgroundColor: 'var(--accent-matcha)', color: '#161224' }}
          title="Save Link"
        >
          <Link2 size={16} />
          <span>Link</span>
        </button>
      </div>
    </div>
  );
};
