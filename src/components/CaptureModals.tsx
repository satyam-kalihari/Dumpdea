import React, { useEffect, useMemo, useRef, useState } from 'react';
import { ExternalLink, Mic, Square, Trash2, X } from 'lucide-react';
import { AccentColor, IdeaItem } from '../types/idea';
import { ACCENTS, ACCENT_HEX, formatDuration } from '../utils/helpers';

interface AccentPickerProps {
  value: AccentColor;
  onChange: (c: AccentColor) => void;
}

const AccentPicker: React.FC<AccentPickerProps> = ({ value, onChange }) => (
  <div className="flex items-center gap-2">
    {ACCENTS.map((c) => (
      <button
        key={c}
        type="button"
        onClick={() => onChange(c)}
        className="w-6 h-6 rounded-full border-2 cursor-pointer transition-transform"
        style={{
          backgroundColor: ACCENT_HEX[c],
          borderColor: 'var(--border-ink)',
          transform: value === c ? 'scale(1.22)' : 'scale(1)',
          boxShadow: value === c ? '0 0 0 2px var(--bg-surface), 0 0 0 4px var(--border-ink)' : 'none',
        }}
        title={c}
      />
    ))}
  </div>
);

/* ---------------- TEXT NOTE MODAL ---------------- */
interface TextModalProps {
  onClose: () => void;
  onSubmit: (data: { title: string; content: string; accent: AccentColor; tags: string[] }) => void;
}

export const TextIdeaModal: React.FC<TextModalProps> = ({ onClose, onSubmit }) => {
  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
  const [tagsRaw, setTagsRaw] = useState('');
  const [accent, setAccent] = useState<AccentColor>('sakura');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() && !content.trim()) return;
    const tags = tagsRaw
      .split(',')
      .map((t) => t.trim().replace(/^#/, ''))
      .filter(Boolean);
    onSubmit({
      title: title.trim() || 'Quick Thought',
      content: content.trim(),
      accent,
      tags,
    });
  };

  return (
    <div
      className="fixed inset-0 z-[100000] bg-black/55 backdrop-blur-sm flex items-center justify-center p-4"
      onClick={onClose}
    >
      <form
        onSubmit={handleSubmit}
        onClick={(e) => e.stopPropagation()}
        className="cel-box animate-pop w-full max-w-md rounded-2xl p-5"
      >
        <div className="flex items-center justify-between mb-4">
          <h2 className="font-bold text-lg">New Text Spark</h2>
          <button type="button" onClick={onClose} className="cel-btn w-8 h-8">
            <X size={16} />
          </button>
        </div>

        <div className="space-y-3">
          <input
            type="text"
            placeholder="Title (e.g., Character concept)"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            autoFocus
            className="w-full px-3 py-2 rounded-xl border-2 outline-none font-semibold"
            style={{ borderColor: 'var(--border-ink)', backgroundColor: 'var(--bg-surface-alt)' }}
          />
          <textarea
            rows={5}
            placeholder="Dump your raw idea, dialogue, lyrics, or sketch notes..."
            value={content}
            onChange={(e) => setContent(e.target.value)}
            className="w-full px-3 py-2 rounded-xl border-2 outline-none font-hand text-xl leading-snug resize-none"
            style={{ borderColor: 'var(--border-ink)', backgroundColor: 'var(--bg-surface-alt)' }}
          />
          <input
            type="text"
            placeholder="Tags (comma separated: story, ui, sketch)"
            value={tagsRaw}
            onChange={(e) => setTagsRaw(e.target.value)}
            className="w-full px-3 py-1.5 rounded-xl border-2 outline-none text-sm"
            style={{ borderColor: 'var(--border-ink)', backgroundColor: 'var(--bg-surface-alt)' }}
          />

          <div className="flex items-center justify-between pt-2">
            <AccentPicker value={accent} onChange={setAccent} />
            <button
              type="submit"
              className="cel-btn px-4 py-2 text-sm"
              style={{ backgroundColor: ACCENT_HEX[accent], color: '#161224' }}
            >
              Scatter Note
            </button>
          </div>
        </div>
      </form>
    </div>
  );
};

/* ---------------- LINK MODAL ---------------- */
interface LinkModalProps {
  onClose: () => void;
  onSubmit: (data: { url: string; title: string; content: string; accent: AccentColor; tags: string[] }) => void;
}

export const LinkIdeaModal: React.FC<LinkModalProps> = ({ onClose, onSubmit }) => {
  const [url, setUrl] = useState('');
  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
  const [tagsRaw, setTagsRaw] = useState('');
  const [accent, setAccent] = useState<AccentColor>('matcha');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!url.trim()) return;
    const tags = tagsRaw
      .split(',')
      .map((t) => t.trim().replace(/^#/, ''))
      .filter(Boolean);
    onSubmit({
      url: url.trim(),
      title: title.trim(),
      content: content.trim(),
      accent,
      tags,
    });
  };

  return (
    <div
      className="fixed inset-0 z-[100000] bg-black/55 backdrop-blur-sm flex items-center justify-center p-4"
      onClick={onClose}
    >
      <form
        onSubmit={handleSubmit}
        onClick={(e) => e.stopPropagation()}
        className="cel-box animate-pop w-full max-w-md rounded-2xl p-5"
      >
        <div className="flex items-center justify-between mb-4">
          <h2 className="font-bold text-lg">Save Web Link</h2>
          <button type="button" onClick={onClose} className="cel-btn w-8 h-8">
            <X size={16} />
          </button>
        </div>

        <div className="space-y-3">
          <input
            type="text"
            placeholder="https://example.com/inspiration"
            value={url}
            onChange={(e) => setUrl(e.target.value)}
            autoFocus
            required
            className="w-full px-3 py-2 rounded-xl border-2 outline-none font-mono-tech text-sm"
            style={{ borderColor: 'var(--border-ink)', backgroundColor: 'var(--bg-surface-alt)' }}
          />
          <input
            type="text"
            placeholder="Title (optional)"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            className="w-full px-3 py-2 rounded-xl border-2 outline-none font-semibold text-sm"
            style={{ borderColor: 'var(--border-ink)', backgroundColor: 'var(--bg-surface-alt)' }}
          />
          <textarea
            rows={3}
            placeholder="Why did you save this?"
            value={content}
            onChange={(e) => setContent(e.target.value)}
            className="w-full px-3 py-2 rounded-xl border-2 outline-none text-sm resize-none"
            style={{ borderColor: 'var(--border-ink)', backgroundColor: 'var(--bg-surface-alt)' }}
          />
          <input
            type="text"
            placeholder="Tags (comma separated)"
            value={tagsRaw}
            onChange={(e) => setTagsRaw(e.target.value)}
            className="w-full px-3 py-1.5 rounded-xl border-2 outline-none text-sm"
            style={{ borderColor: 'var(--border-ink)', backgroundColor: 'var(--bg-surface-alt)' }}
          />

          <div className="flex items-center justify-between pt-2">
            <AccentPicker value={accent} onChange={setAccent} />
            <button
              type="submit"
              className="cel-btn px-4 py-2 text-sm"
              style={{ backgroundColor: ACCENT_HEX[accent], color: '#161224' }}
            >
              Pin Link
            </button>
          </div>
        </div>
      </form>
    </div>
  );
};

/* ---------------- VOICE RECORDER MODAL ---------------- */
interface VoiceModalProps {
  onClose: () => void;
  onSubmit: (data: {
    title: string;
    blob: Blob;
    duration: number;
    waveform: number[];
    accent: AccentColor;
  }) => void;
}

export const VoiceRecorderModal: React.FC<VoiceModalProps> = ({ onClose, onSubmit }) => {
  const [status, setStatus] = useState<'idle' | 'recording' | 'recorded'>('idle');
  const [seconds, setSeconds] = useState(0);
  const [title, setTitle] = useState('Voice Spark');
  const [accent, setAccent] = useState<AccentColor>('cyan');
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [liveBars, setLiveBars] = useState<number[]>(new Array(18).fill(0.2));
  const [recordedBlob, setRecordedBlob] = useState<Blob | null>(null);

  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const chunksRef = useRef<BlobPart[]>([]);
  const streamRef = useRef<MediaStream | null>(null);
  const timerRef = useRef<number | null>(null);
  const waveformSamplesRef = useRef<number[]>([]);
  const animFrameRef = useRef<number | null>(null);
  const audioCtxRef = useRef<AudioContext | null>(null);

  const previewUrl = useMemo(() => (recordedBlob ? URL.createObjectURL(recordedBlob) : null), [recordedBlob]);

  useEffect(() => {
    return () => {
      if (previewUrl) URL.revokeObjectURL(previewUrl);
      if (timerRef.current) window.clearInterval(timerRef.current);
      if (animFrameRef.current) cancelAnimationFrame(animFrameRef.current);
      streamRef.current?.getTracks().forEach((t) => t.stop());
      audioCtxRef.current?.close().catch(() => {});
    };
  }, [previewUrl]);

  const startRecording = async () => {
    setErrorMsg(null);
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      streamRef.current = stream;

      const audioCtx = new AudioContext();
      audioCtxRef.current = audioCtx;
      const source = audioCtx.createMediaStreamSource(stream);
      const analyser = audioCtx.createAnalyser();
      analyser.fftSize = 64;
      source.connect(analyser);
      const dataArray = new Uint8Array(analyser.frequencyBinCount);

      const recorder = new MediaRecorder(stream);
      mediaRecorderRef.current = recorder;
      chunksRef.current = [];
      waveformSamplesRef.current = [];

      recorder.ondataavailable = (e) => {
        if (e.data.size > 0) chunksRef.current.push(e.data);
      };

      recorder.onstop = () => {
        const blob = new Blob(chunksRef.current, { type: recorder.mimeType || 'audio/webm' });
        setRecordedBlob(blob);
        setStatus('recorded');
        stream.getTracks().forEach((t) => t.stop());
      };

      recorder.start();
      setStatus('recording');
      setSeconds(0);

      timerRef.current = window.setInterval(() => {
        setSeconds((s) => s + 1);
      }, 1000);

      const updateMeter = () => {
        analyser.getByteFrequencyData(dataArray);
        const bars: number[] = [];
        for (let i = 0; i < 18; i++) {
          const val = dataArray[i % dataArray.length] / 255;
          bars.push(Math.max(0.15, val));
        }
        setLiveBars(bars);
        const avg = bars.reduce((a, b) => a + b, 0) / bars.length;
        waveformSamplesRef.current.push(avg);
        animFrameRef.current = requestAnimationFrame(updateMeter);
      };
      updateMeter();
    } catch {
      setErrorMsg('Microphone permission denied or unavailable.');
    }
  };

  const stopRecording = () => {
    if (timerRef.current) window.clearInterval(timerRef.current);
    if (animFrameRef.current) cancelAnimationFrame(animFrameRef.current);
    mediaRecorderRef.current?.stop();
  };

  const handleSave = () => {
    if (!recordedBlob) return;
    const raw = waveformSamplesRef.current;
    const targetLen = 16;
    const waveform: number[] = [];
    if (raw.length === 0) {
      waveform.push(...new Array(targetLen).fill(0.5));
    } else {
      for (let i = 0; i < targetLen; i++) {
        const idx = Math.floor((i / targetLen) * raw.length);
        waveform.push(Number(Math.min(1, Math.max(0.2, raw[idx])).toFixed(2)));
      }
    }
    onSubmit({
      title: title.trim() || 'Voice Spark',
      blob: recordedBlob,
      duration: Math.max(1, seconds),
      waveform,
      accent,
    });
  };

  return (
    <div
      className="fixed inset-0 z-[100000] bg-black/55 backdrop-blur-sm flex items-center justify-center p-4"
      onClick={onClose}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="cel-box animate-pop w-full max-w-md rounded-2xl p-5"
      >
        <div className="flex items-center justify-between mb-4">
          <h2 className="font-bold text-lg">Voice Cassette Recorder</h2>
          <button type="button" onClick={onClose} className="cel-btn w-8 h-8">
            <X size={16} />
          </button>
        </div>

        <input
          type="text"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder="Voice memo title..."
          className="w-full px-3 py-2 rounded-xl border-2 outline-none font-semibold text-sm mb-3"
          style={{ borderColor: 'var(--border-ink)', backgroundColor: 'var(--bg-surface-alt)' }}
        />

        <div
          className="rounded-2xl border-2 p-4 mb-4 flex flex-col items-center gap-3 screentone-bg"
          style={{ borderColor: 'var(--border-ink)', backgroundColor: 'var(--bg-surface-alt)' }}
        >
          <div className="font-mono-tech text-2xl font-bold">{formatDuration(seconds)}</div>

          <div className="flex items-center justify-center gap-1 h-12 w-full px-4">
            {liveBars.map((bar, i) => (
              <div
                key={i}
                className="flex-1 rounded-full transition-all duration-75"
                style={{
                  height: `${Math.round(bar * 100)}%`,
                  backgroundColor: status === 'recording' ? 'var(--accent-sakura)' : ACCENT_HEX[accent],
                }}
              />
            ))}
          </div>

          {errorMsg && <p className="text-xs text-rose-500 font-semibold">{errorMsg}</p>}

          {status === 'idle' && (
            <button
              type="button"
              onClick={startRecording}
              className="cel-btn px-5 py-2.5 text-sm"
              style={{ backgroundColor: 'var(--accent-sakura)', color: '#161224' }}
            >
              <Mic size={16} />
              Start Recording
            </button>
          )}

          {status === 'recording' && (
            <button
              type="button"
              onClick={stopRecording}
              className="cel-btn px-5 py-2.5 text-sm"
              style={{ backgroundColor: 'var(--accent-amber)', color: '#161224' }}
            >
              <Square size={15} fill="currentColor" />
              Stop Recording
            </button>
          )}

          {status === 'recorded' && previewUrl && (
            <div className="w-full space-y-2">
              <audio src={previewUrl} controls className="w-full h-9" />
              <div className="flex justify-center">
                <button
                  type="button"
                  onClick={() => {
                    setRecordedBlob(null);
                    setStatus('idle');
                    setSeconds(0);
                  }}
                  className="text-xs underline opacity-75 cursor-pointer"
                >
                  Re-record
                </button>
              </div>
            </div>
          )}
        </div>

        <div className="flex items-center justify-between">
          <AccentPicker value={accent} onChange={setAccent} />
          <button
            type="button"
            disabled={!recordedBlob}
            onClick={handleSave}
            className="cel-btn px-4 py-2 text-sm disabled:opacity-40 disabled:cursor-not-allowed"
            style={{ backgroundColor: ACCENT_HEX[accent], color: '#161224' }}
          >
            Pin Voice Memo
          </button>
        </div>
      </div>
    </div>
  );
};

/* ---------------- INSPECTOR / LIGHTBOX MODAL ---------------- */
interface InspectorModalProps {
  idea: IdeaItem;
  onClose: () => void;
  onUpdate: (updated: IdeaItem) => void;
  onDelete: (id: string) => void;
}

export const InspectorModal: React.FC<InspectorModalProps> = ({
  idea,
  onClose,
  onUpdate,
  onDelete,
}) => {
  const [title, setTitle] = useState(idea.title);
  const [content, setContent] = useState(idea.content || '');
  const [tagsRaw, setTagsRaw] = useState(idea.tags.join(', '));
  const [accent, setAccent] = useState<AccentColor>(idea.accent);

  const objectUrl = useMemo(() => (idea.blob ? URL.createObjectURL(idea.blob) : null), [idea.blob]);
  useEffect(() => {
    return () => {
      if (objectUrl) URL.revokeObjectURL(objectUrl);
    };
  }, [objectUrl]);

  const handleSave = () => {
    const tags = tagsRaw
      .split(',')
      .map((t) => t.trim().replace(/^#/, ''))
      .filter(Boolean);
    onUpdate({
      ...idea,
      title: title.trim() || idea.title,
      content: content.trim(),
      tags,
      accent,
      updatedAt: Date.now(),
    });
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-[100000] bg-black/65 backdrop-blur-sm flex items-center justify-center p-4"
      onClick={onClose}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="cel-box animate-pop w-full max-w-2xl max-h-[90vh] overflow-y-auto rounded-2xl p-5"
      >
        <div className="flex items-center justify-between mb-4">
          <span
            className="font-mono-tech text-xs font-bold uppercase px-2.5 py-1 rounded-full border-2"
            style={{
              backgroundColor: ACCENT_HEX[accent],
              borderColor: 'var(--border-ink)',
              color: '#161224',
            }}
          >
            {idea.type} // INSPECTOR
          </span>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => {
                onDelete(idea.id);
                onClose();
              }}
              className="cel-btn px-2.5 py-1.5 text-xs text-rose-500"
            >
              <Trash2 size={14} />
              Delete
            </button>
            <button type="button" onClick={onClose} className="cel-btn w-8 h-8">
              <X size={16} />
            </button>
          </div>
        </div>

        {(idea.type === 'photo' || idea.type === 'screenshot') && objectUrl && (
          <div
            className="mb-4 rounded-xl overflow-hidden border-2 bg-black/15"
            style={{ borderColor: 'var(--border-ink)' }}
          >
            <img src={objectUrl} alt={idea.title} className="w-full max-h-[45vh] object-contain mx-auto" />
          </div>
        )}

        {idea.type === 'video' && objectUrl && (
          <div
            className="mb-4 rounded-xl overflow-hidden border-2 bg-black"
            style={{ borderColor: 'var(--border-ink)' }}
          >
            <video src={objectUrl} controls className="w-full max-h-[45vh] mx-auto" />
          </div>
        )}

        {idea.type === 'voice' && objectUrl && (
          <div className="mb-4 p-3 rounded-xl border-2" style={{ borderColor: 'var(--border-ink)' }}>
            <audio src={objectUrl} controls className="w-full" />
          </div>
        )}

        {idea.type === 'link' && idea.url && (
          <div
            className="mb-4 p-3 rounded-xl border-2 flex items-center justify-between gap-3"
            style={{ borderColor: 'var(--border-ink)', backgroundColor: 'var(--bg-surface-alt)' }}
          >
            <span className="font-mono-tech text-xs truncate">{idea.url}</span>
            <a
              href={idea.url}
              target="_blank"
              rel="noopener noreferrer"
              className="cel-btn px-3 py-1.5 text-xs shrink-0"
              style={{ backgroundColor: ACCENT_HEX[accent], color: '#161224' }}
            >
              <ExternalLink size={13} />
              Open
            </a>
          </div>
        )}

        <div className="space-y-3">
          <input
            type="text"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            className="w-full px-3 py-2 rounded-xl border-2 outline-none font-bold"
            style={{ borderColor: 'var(--border-ink)', backgroundColor: 'var(--bg-surface-alt)' }}
          />
          <textarea
            rows={4}
            value={content}
            onChange={(e) => setContent(e.target.value)}
            placeholder="Add notes or context..."
            className="w-full px-3 py-2 rounded-xl border-2 outline-none text-sm resize-none"
            style={{ borderColor: 'var(--border-ink)', backgroundColor: 'var(--bg-surface-alt)' }}
          />
          <input
            type="text"
            value={tagsRaw}
            onChange={(e) => setTagsRaw(e.target.value)}
            placeholder="Tags (comma separated)"
            className="w-full px-3 py-1.5 rounded-xl border-2 outline-none text-sm"
            style={{ borderColor: 'var(--border-ink)', backgroundColor: 'var(--bg-surface-alt)' }}
          />

          <div className="flex items-center justify-between pt-2">
            <AccentPicker value={accent} onChange={setAccent} />
            <button
              type="button"
              onClick={handleSave}
              className="cel-btn px-4 py-2 text-sm"
              style={{ backgroundColor: ACCENT_HEX[accent], color: '#161224' }}
            >
              Save Changes
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
