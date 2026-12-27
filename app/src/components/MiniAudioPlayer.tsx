import { Headphones, Pause, Play, SkipForward, X } from 'lucide-react';
import { CITY_THEMES } from '../data/cities';
import { formatAudioTime } from '../hooks/useAudioGuide';
import type { GuideChapter, SightGuide } from '../types/trip';

interface MiniAudioPlayerProps {
  guide: SightGuide;
  chapter: GuideChapter;
  chapterIndex: number;
  isPlaying: boolean;
  currentTime: number;
  duration: number;
  rate: number;
  onTogglePlay: () => void;
  onNext: () => void;
  onStop: () => void;
  onOpenGuide: (guideId: string) => void;
}

export function MiniAudioPlayer({
  guide,
  chapter,
  chapterIndex,
  isPlaying,
  currentTime,
  duration,
  rate,
  onTogglePlay,
  onNext,
  onStop,
  onOpenGuide,
}: MiniAudioPlayerProps) {
  const theme = CITY_THEMES[guide.cityId];
  const hasNext = chapterIndex + 1 < guide.chapters.length;
  const pct = duration > 0 ? Math.min(100, (currentTime / duration) * 100) : 0;

  return (
    <div className="fixed bottom-[68px] inset-x-0 z-40 px-3 pointer-events-none">
      <div
        className="max-w-md mx-auto pointer-events-auto rounded-2xl shadow-lg border bg-[#262320] text-white overflow-hidden"
        style={{ borderColor: theme.accent }}
      >
        {/* Slim progress bar */}
        <div className="h-1 w-full bg-white/10">
          <div
            className="h-full transition-all duration-200"
            style={{ width: `${pct}%`, backgroundColor: theme.accent }}
          />
        </div>

        <div className="px-3 py-2 flex items-center gap-2.5">
          <button
            type="button"
            onClick={() => onOpenGuide(guide.id)}
            className="flex items-center gap-2.5 flex-1 min-w-0 text-left"
          >
            <div
              className="w-9 h-9 rounded-xl flex items-center justify-center shrink-0"
              style={{ backgroundColor: theme.accent }}
            >
              <Headphones className="w-4 h-4 text-white" />
            </div>
            <div className="min-w-0">
              <div className="text-xs font-semibold truncate">{guide.title}</div>
              <div className="text-[11px] text-stone-300 truncate">
                {chapterIndex + 1}/{guide.chapters.length} · {chapter.title}
                {duration > 0
                  ? ` · ${formatAudioTime(currentTime)}/${formatAudioTime(duration)}`
                  : ` (${rate}x)`}
              </div>
            </div>
          </button>

          <div className="flex items-center gap-1 shrink-0">
            <button
              type="button"
              onClick={onTogglePlay}
              aria-label={isPlaying ? '暫停導覽' : '繼續播放'}
              className="w-9 h-9 rounded-full bg-white text-[#262320] flex items-center justify-center active:scale-95"
            >
              {isPlaying ? (
                <Pause className="w-4 h-4 fill-current" />
              ) : (
                <Play className="w-4 h-4 fill-current ml-0.5" />
              )}
            </button>
            {hasNext && (
              <button
                type="button"
                onClick={onNext}
                aria-label="下一章"
                className="w-8 h-8 rounded-full text-stone-200 hover:bg-white/10 flex items-center justify-center"
              >
                <SkipForward className="w-4 h-4" />
              </button>
            )}
            <button
              type="button"
              onClick={onStop}
              aria-label="關閉播放器"
              className="w-8 h-8 rounded-full text-stone-400 hover:bg-white/10 flex items-center justify-center"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
