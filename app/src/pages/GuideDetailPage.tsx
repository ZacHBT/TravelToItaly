import {
  AlertTriangle,
  ArrowLeft,
  Camera,
  CheckSquare,
  Headphones,
  Lightbulb,
  NotebookPen,
  Pause,
  Play,
  RotateCcw,
  RotateCw,
  SkipBack,
  SkipForward,
  Square,
} from 'lucide-react';
import { AUDIO_VOICE_LABEL } from '../data/audioManifest';
import { CITY_THEMES } from '../data/cities';
import { formatAudioTime } from '../hooks/useAudioGuide';
import type { ActiveAudioState } from '../hooks/useAudioGuide';
import type { NoteDraftContext } from '../components/QuickNoteModal';
import type { SightGuide, TravelNote } from '../types/trip';

interface GuideDetailPageProps {
  guide: SightGuide;
  audioState: ActiveAudioState | null;
  checkedMustSeeIds: string[];
  notes: TravelNote[];
  onBack: () => void;
  onPlayChapter: (guideId: string, chapterIndex: number) => void;
  onTogglePlayPause: () => void;
  onSeek: (seconds: number) => void;
  onSkipBy: (delta: number) => void;
  onNextChapter: () => void;
  onPrevChapter: () => void;
  onCycleRate: () => void;
  onToggleMustSee: (id: string) => void;
  onOpenNoteModal: (ctx: NoteDraftContext) => void;
}

export function GuideDetailPage({
  guide,
  audioState,
  checkedMustSeeIds,
  notes,
  onBack,
  onPlayChapter,
  onTogglePlayPause,
  onSeek,
  onSkipBy,
  onNextChapter,
  onPrevChapter,
  onCycleRate,
  onToggleMustSee,
  onOpenNoteModal,
}: GuideDetailPageProps) {
  const theme = CITY_THEMES[guide.cityId];
  const isThisGuideActive = audioState?.guideId === guide.id;
  const activeChapterIdx = isThisGuideActive ? audioState.chapterIndex : 0;
  const isPlayingThis = isThisGuideActive && audioState.isPlaying;
  const currentRate = audioState?.rate ?? 1.0;
  const currentTime = isThisGuideActive ? audioState.currentTime : 0;
  const duration = isThisGuideActive ? audioState.duration : 0;
  const isMp3 = !isThisGuideActive || audioState.mode === 'mp3';

  const guideNotes = notes.filter((n) => n.guideId === guide.id);

  return (
    <div className="space-y-4">
      {/* Subpage Header */}
      <div className="flex items-center justify-between gap-2">
        <button
          type="button"
          onClick={onBack}
          className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#3C352E] py-1.5 pr-3"
        >
          <ArrowLeft className="w-4 h-4" />
          返回導覽列表
        </button>
        <button
          type="button"
          onClick={() =>
            onOpenNoteModal({
              day: guide.dayRef,
              cityId: guide.cityId,
              guideId: guide.id,
              defaultTitle: `${guide.title} 參觀心得`,
              defaultTags: ['diary'],
            })
          }
          className="px-3 py-1.5 rounded-full bg-white border border-[#E4DDD2] text-xs font-semibold text-[#2A2622] flex items-center gap-1 active:scale-95"
        >
          <NotebookPen className="w-3.5 h-3.5 text-[#C85A32]" />
          記心得
        </button>
      </div>

      {/* Hero + Real Audio Player */}
      <section
        className="rounded-3xl text-white p-5 space-y-4 shadow-md"
        style={{
          background: `linear-gradient(145deg, ${theme.accent}, #221F1C)`,
        }}
      >
        <div>
          <div className="text-xs text-white/80 font-medium">
            Day {guide.dayRef} · {theme.emoji} {theme.name} · 建議停留{' '}
            {guide.recommendedDuration}
          </div>
          <h1 className="text-xl font-bold mt-1 leading-tight">{guide.title}</h1>
          {guide.italianName && (
            <div className="text-xs text-white/75 mt-0.5">{guide.italianName}</div>
          )}
        </div>

        {/* Audio Control Bar */}
        <div className="bg-black/25 backdrop-blur-sm rounded-2xl p-3.5 space-y-3">
          <div className="flex items-center justify-between gap-2">
            <div className="min-w-0">
              <div className="text-[11px] text-amber-200 font-semibold flex items-center gap-1">
                <Headphones className="w-3.5 h-3.5" />
                {AUDIO_VOICE_LABEL}
              </div>
              <div className="text-xs font-semibold truncate mt-0.5">
                第 {activeChapterIdx + 1}/{guide.chapters.length} 章 ·{' '}
                {guide.chapters[activeChapterIdx]?.title}
              </div>
            </div>
            <button
              type="button"
              onClick={onCycleRate}
              className="shrink-0 px-2.5 py-1 rounded-lg bg-white/15 text-xs font-bold active:scale-95"
            >
              {currentRate}x
            </button>
          </div>

          {/* Seek Progress Bar */}
          {isMp3 && (
            <div className="space-y-1">
              <input
                type="range"
                min={0}
                max={duration > 0 ? duration : 100}
                step={0.5}
                value={duration > 0 ? currentTime : 0}
                disabled={!isThisGuideActive || duration === 0}
                onChange={(e) => onSeek(Number(e.target.value))}
                className="w-full h-1.5 accent-white bg-white/25 rounded-lg cursor-pointer"
                aria-label="語音進度條"
              />
              <div className="flex justify-between text-[10px] text-white/70 font-mono">
                <span>{formatAudioTime(currentTime)}</span>
                <span>
                  {isThisGuideActive && audioState.isLoading
                    ? '載入語音中...'
                    : formatAudioTime(duration)}
                </span>
              </div>
            </div>
          )}

          {/* Playback Buttons */}
          <div className="flex items-center justify-center gap-2.5">
            <button
              type="button"
              onClick={onPrevChapter}
              disabled={!isThisGuideActive || activeChapterIdx === 0}
              className="w-9 h-9 rounded-full bg-white/10 disabled:opacity-35 flex items-center justify-center active:scale-95"
              aria-label="上一章"
            >
              <SkipBack className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={() => onSkipBy(-10)}
              disabled={!isThisGuideActive || !isMp3}
              className="w-9 h-9 rounded-full bg-white/10 disabled:opacity-35 flex items-center justify-center active:scale-95"
              aria-label="倒退 10 秒"
              title="倒退 10 秒"
            >
              <RotateCcw className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={() => {
                if (isThisGuideActive) {
                  onTogglePlayPause();
                } else {
                  onPlayChapter(guide.id, 0);
                }
              }}
              className="px-5 py-2.5 rounded-full bg-white text-[#262320] text-sm font-bold flex items-center gap-2 shadow-sm active:scale-95"
            >
              {isPlayingThis ? (
                <>
                  <Pause className="w-4 h-4 fill-current" />
                  暫停
                </>
              ) : (
                <>
                  <Play className="w-4 h-4 fill-current" />
                  {isThisGuideActive ? '繼續' : '開始聽導覽'}
                </>
              )}
            </button>
            <button
              type="button"
              onClick={() => onSkipBy(10)}
              disabled={!isThisGuideActive || !isMp3}
              className="w-9 h-9 rounded-full bg-white/10 disabled:opacity-35 flex items-center justify-center active:scale-95"
              aria-label="快轉 10 秒"
              title="快轉 10 秒"
            >
              <RotateCw className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={onNextChapter}
              disabled={
                !isThisGuideActive ||
                activeChapterIdx >= guide.chapters.length - 1
              }
              className="w-9 h-9 rounded-full bg-white/10 disabled:opacity-35 flex items-center justify-center active:scale-95"
              aria-label="下一章"
            >
              <SkipForward className="w-4 h-4" />
            </button>
          </div>
        </div>
      </section>

      {/* Queue 30s Summary */}
      <section className="bg-[#FFFDF8] border border-amber-200/80 rounded-2xl p-4 space-y-1.5">
        <div className="text-xs font-bold text-amber-800">⚡ 排隊 30 秒速讀</div>
        <p className="text-sm text-[#2A2622] leading-relaxed">{guide.quickSummary}</p>
      </section>

      {/* Chapters Script */}
      <section className="space-y-2.5">
        <h2 className="text-sm font-bold text-[#2A2622] px-1">
          📖 分章節導覽講稿（點擊播放曉臻語音）
        </h2>
        {guide.chapters.map((ch, idx) => {
          const playingThisChapter =
            isThisGuideActive && activeChapterIdx === idx;
          return (
            <div
              key={ch.id}
              className={`bg-white rounded-2xl border p-4 space-y-2 transition-colors ${
                playingThisChapter ? 'ring-1' : 'border-[#EAE3D8]'
              }`}
              style={
                playingThisChapter
                  ? { borderColor: theme.accent, boxShadow: `0 0 0 1px ${theme.accent}` }
                  : undefined
              }
            >
              <div className="flex items-center justify-between gap-2">
                <div className="text-sm font-bold text-[#2A2622]">
                  {idx + 1}. {ch.title}
                </div>
                <button
                  type="button"
                  onClick={() => onPlayChapter(guide.id, idx)}
                  className="shrink-0 px-2.5 py-1 rounded-full text-[11px] font-semibold flex items-center gap-1 active:scale-95"
                  style={{
                    backgroundColor: playingThisChapter ? theme.accent : theme.softBg,
                    color: playingThisChapter ? '#FFFFFF' : theme.text,
                  }}
                >
                  <Play className="w-3 h-3 fill-current" />
                  {playingThisChapter && isPlayingThis ? '播放中' : `約 ${ch.durationMin} 分`}
                </button>
              </div>
              <p className="text-[13px] text-stone-700 leading-relaxed">
                {ch.script}
              </p>
            </div>
          );
        })}
      </section>

      {/* Must-See Walkthrough Checklist */}
      {guide.mustSeeList && guide.mustSeeList.length > 0 && (
        <section className="bg-white rounded-2xl border border-[#EAE3D8] p-4 space-y-3">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-bold text-[#2A2622]">
              🖼️ 必看鎮館重點動線（可打勾追蹤）
            </h2>
            <span className="text-xs font-semibold text-emerald-700">
              {guide.mustSeeList.filter((m) => checkedMustSeeIds.includes(m.id)).length}/
              {guide.mustSeeList.length}
            </span>
          </div>
          <div className="space-y-2.5">
            {guide.mustSeeList.map((item) => {
              const checked = checkedMustSeeIds.includes(item.id);
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => onToggleMustSee(item.id)}
                  className={`w-full text-left flex items-start gap-3 p-3 rounded-xl border transition-colors ${
                    checked
                      ? 'bg-emerald-50/70 border-emerald-200'
                      : 'bg-[#FAF7F2] border-[#ECE5D9]'
                  }`}
                >
                  {checked ? (
                    <CheckSquare className="w-5 h-5 text-emerald-600 shrink-0 mt-0.5" />
                  ) : (
                    <Square className="w-5 h-5 text-stone-400 shrink-0 mt-0.5" />
                  )}
                  <div className="min-w-0">
                    <div
                      className={`text-sm font-bold ${
                        checked ? 'line-through text-stone-500' : 'text-[#2A2622]'
                      }`}
                    >
                      {item.name}
                    </div>
                    {item.locationHint && (
                      <div className="text-[11px] font-medium text-[#C85A32] mt-0.5">
                        📍 {item.locationHint}
                      </div>
                    )}
                    <p className="text-xs text-stone-600 mt-1 leading-relaxed">
                      {item.whySpecial}
                    </p>
                  </div>
                </button>
              );
            })}
          </div>
        </section>
      )}

      {/* Photo Tips */}
      {guide.photoTips && guide.photoTips.length > 0 && (
        <section className="bg-white rounded-2xl border border-[#EAE3D8] p-4 space-y-2">
          <h3 className="text-sm font-bold text-[#2A2622] flex items-center gap-1.5">
            <Camera className="w-4 h-4 text-[#1E6FA8]" />
            最佳拍照機位
          </h3>
          <ul className="space-y-1.5 text-xs text-stone-700 leading-relaxed list-disc pl-4">
            {guide.photoTips.map((tip, i) => (
              <li key={i}>{tip}</li>
            ))}
          </ul>
        </section>
      )}

      {/* On-Site Tips */}
      {guide.onSiteTips && guide.onSiteTips.length > 0 && (
        <section className="bg-amber-50/80 rounded-2xl border border-amber-200 p-4 space-y-2">
          <h3 className="text-sm font-bold text-amber-900 flex items-center gap-1.5">
            <AlertTriangle className="w-4 h-4 text-amber-600" />
            現場防雷與入場提醒
          </h3>
          <ul className="space-y-1.5 text-xs text-amber-950 leading-relaxed list-disc pl-4">
            {guide.onSiteTips.map((tip, i) => (
              <li key={i}>{tip}</li>
            ))}
          </ul>
        </section>
      )}

      {/* Fun Facts */}
      {guide.funFacts && guide.funFacts.length > 0 && (
        <section className="bg-white rounded-2xl border border-[#EAE3D8] p-4 space-y-2">
          <h3 className="text-sm font-bold text-[#2A2622] flex items-center gap-1.5">
            <Lightbulb className="w-4 h-4 text-amber-500" />
            冷知識與彩蛋
          </h3>
          <ul className="space-y-1.5 text-xs text-stone-700 leading-relaxed list-disc pl-4">
            {guide.funFacts.map((fact, i) => (
              <li key={i}>{fact}</li>
            ))}
          </ul>
        </section>
      )}

      {/* Notes for this sight */}
      <section className="bg-white rounded-2xl border border-[#EAE3D8] p-4 space-y-2.5">
        <div className="flex items-center justify-between">
          <h3 className="text-sm font-bold text-[#2A2622]">
            📝 我的景點筆記（{guideNotes.length}）
          </h3>
          <button
            type="button"
            onClick={() =>
              onOpenNoteModal({
                day: guide.dayRef,
                cityId: guide.cityId,
                guideId: guide.id,
                defaultTitle: `${guide.title} 心得`,
                defaultTags: ['diary'],
              })
            }
            className="text-xs font-semibold text-[#C85A32]"
          >
            + 新增筆記
          </button>
        </div>
        {guideNotes.length === 0 ? (
          <p className="text-xs text-stone-500">
            看完展品或拍完美照，隨時在這裡記下你們的蜜月心情！
          </p>
        ) : (
          <div className="space-y-2">
            {guideNotes.map((n) => (
              <button
                key={n.id}
                type="button"
                onClick={() => onOpenNoteModal({ editingNote: n })}
                className="w-full text-left bg-[#FAF7F2] rounded-xl p-3 space-y-1"
              >
                <div className="text-xs font-bold text-[#2A2622]">{n.title}</div>
                <p className="text-xs text-stone-600 whitespace-pre-line">{n.content}</p>
              </button>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
