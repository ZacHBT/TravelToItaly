import { useState } from 'react';
import {
  CheckCircle2,
  Clock,
  Download,
  Headphones,
  Loader2,
  Play,
  Search,
} from 'lucide-react';
import { AUDIO_TOTAL_MB, AUDIO_VOICE_LABEL } from '../data/audioManifest';
import { CITY_THEMES } from '../data/cities';
import { SIGHT_GUIDES } from '../data/guides';
import type { OfflineCacheStatus } from '../hooks/useAudioGuide';
import type { CityId } from '../types/trip';

interface GuideListPageProps {
  activeGuideId?: string;
  isPlaying: boolean;
  checkedMustSeeIds: string[];
  offlineStatus: OfflineCacheStatus;
  onDownloadOfflineAudio: () => void;
  onOpenGuide: (guideId: string) => void;
  onQuickPlay: (guideId: string) => void;
}

const CITY_FILTERS: { id: 'all' | CityId; label: string }[] = [
  { id: 'all', label: '全部 5 城' },
  { id: 'florence', label: '🏛️ 佛羅倫斯' },
  { id: 'rome', label: '🏟️ 羅馬' },
  { id: 'naples', label: '🍕 拿坡里' },
  { id: 'venice', label: '🚤 威尼斯' },
  { id: 'milan', label: '🛍️ 米蘭' },
];

export function GuideListPage({
  activeGuideId,
  isPlaying,
  checkedMustSeeIds,
  offlineStatus,
  onDownloadOfflineAudio,
  onOpenGuide,
  onQuickPlay,
}: GuideListPageProps) {
  const [cityFilter, setCityFilter] = useState<'all' | CityId>('all');
  const [query, setQuery] = useState('');

  const filtered = SIGHT_GUIDES.filter((g) => {
    const matchCity = cityFilter === 'all' || g.cityId === cityFilter;
    const q = query.trim().toLowerCase();
    const matchQuery =
      !q ||
      g.title.toLowerCase().includes(q) ||
      (g.italianName && g.italianName.toLowerCase().includes(q)) ||
      g.quickSummary.toLowerCase().includes(q);
    return matchCity && matchQuery;
  });

  const allCached =
    offlineStatus.totalCount > 0 &&
    offlineStatus.cachedCount >= offlineStatus.totalCount;

  return (
    <div className="space-y-4">
      {/* Intro Banner + 1-Tap Offline Audio Download */}
      <section className="rounded-3xl bg-gradient-to-br from-[#262320] to-[#3E3731] text-white p-5 space-y-3">
        <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-amber-300">
          <Headphones className="w-4 h-4" />
          {AUDIO_VOICE_LABEL}
        </div>
        <h2 className="text-lg font-bold">戴上耳機，逛懂義大利 5 大名城</h2>
        <p className="text-xs text-stone-300 leading-relaxed">
          全套 {SIGHT_GUIDES.length} 座必訪地標自然人聲導覽（共 {AUDIO_TOTAL_MB} MB），支援鎖屏背景播放、進度條拖曳與必看鎮館打勾。
        </p>

        <button
          type="button"
          onClick={onDownloadOfflineAudio}
          disabled={offlineStatus.isDownloading || allCached}
          className={`w-full py-2.5 px-3.5 rounded-xl text-xs font-semibold flex items-center justify-center gap-2 transition-colors active:scale-98 ${
            allCached
              ? 'bg-emerald-500/20 text-emerald-200 border border-emerald-400/30'
              : 'bg-white/15 hover:bg-white/25 text-white'
          }`}
        >
          {offlineStatus.isDownloading ? (
            <>
              <Loader2 className="w-4 h-4 animate-spin" />
              下載離線語音中（{offlineStatus.cachedCount}/{offlineStatus.totalCount}）
            </>
          ) : allCached ? (
            <>
              <CheckCircle2 className="w-4 h-4" />
              全套離線語音已下載完成（沒網路也能暢聽）
            </>
          ) : (
            <>
              <Download className="w-4 h-4" />
              一鍵下載全套離線語音（約 {AUDIO_TOTAL_MB} MB）
            </>
          )}
        </button>
      </section>

      {/* Search */}
      <div className="relative">
        <Search className="w-4 h-4 text-stone-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
        <input
          type="text"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="搜尋景點（例：烏菲茲、最後的晚餐、龐貝…）"
          className="w-full bg-white border border-[#E7E0D5] rounded-2xl pl-10 pr-4 py-2.5 text-sm focus:outline-none focus:border-[#C85A32]"
        />
      </div>

      {/* City Filter Pills */}
      <div className="flex gap-2 overflow-x-auto no-scrollbar -mx-4 px-4">
        {CITY_FILTERS.map((f) => {
          const active = cityFilter === f.id;
          return (
            <button
              key={f.id}
              type="button"
              onClick={() => setCityFilter(f.id)}
              className={`shrink-0 px-3.5 py-2 rounded-full text-xs font-semibold border transition-colors ${
                active
                  ? 'bg-[#2A2622] text-white border-[#2A2622]'
                  : 'bg-white text-stone-600 border-[#E7E0D5]'
              }`}
            >
              {f.label}
            </button>
          );
        })}
      </div>

      {/* Guide Cards */}
      <div className="space-y-3">
        {filtered.map((guide) => {
          const theme = CITY_THEMES[guide.cityId];
          const isCurrent = activeGuideId === guide.id;
          const totalMustSee = guide.mustSeeList?.length ?? 0;
          const doneMustSee =
            guide.mustSeeList?.filter((m) => checkedMustSeeIds.includes(m.id)).length ?? 0;

          return (
            <article
              key={guide.id}
              className="bg-white rounded-2xl border border-[#EAE3D8] p-4 shadow-xs space-y-2.5"
            >
              <div className="flex items-start justify-between gap-2">
                <button
                  type="button"
                  onClick={() => onOpenGuide(guide.id)}
                  className="text-left flex-1 min-w-0"
                >
                  <div className="flex items-center flex-wrap gap-1.5">
                    <span
                      className="text-[10px] font-bold px-2 py-0.5 rounded-full text-white"
                      style={{ backgroundColor: theme.accent }}
                    >
                      Day {guide.dayRef} · {theme.name}
                    </span>
                    <span className="text-[11px] text-stone-500 inline-flex items-center gap-1">
                      <Clock className="w-3 h-3" />
                      {guide.recommendedDuration}
                    </span>
                  </div>
                  <h3 className="text-base font-bold text-[#2A2622] mt-1.5 leading-snug">
                    {guide.title}
                  </h3>
                  {guide.italianName && (
                    <div className="text-[11px] text-stone-400 mt-0.5">
                      {guide.italianName}
                    </div>
                  )}
                </button>

                <button
                  type="button"
                  onClick={() => onQuickPlay(guide.id)}
                  aria-label={`播放 ${guide.title} 語音導覽`}
                  className="w-10 h-10 rounded-full flex items-center justify-center shrink-0 text-white active:scale-95 shadow-xs"
                  style={{ backgroundColor: theme.accent }}
                >
                  <Play className="w-4 h-4 fill-current ml-0.5" />
                </button>
              </div>

              <button
                type="button"
                onClick={() => onOpenGuide(guide.id)}
                className="w-full text-left space-y-2"
              >
                <p className="text-xs text-stone-600 leading-relaxed line-clamp-2">
                  {guide.quickSummary}
                </p>

                <div className="flex items-center justify-between text-[11px] pt-1 border-t border-[#F2ECE3]">
                  <span className="text-stone-500 font-medium">
                    🎧 {guide.chapters.length} 段曉臻語音
                    {isCurrent && isPlaying ? ' · 播放中' : ''}
                  </span>
                  {totalMustSee > 0 ? (
                    <span className="text-emerald-700 font-semibold inline-flex items-center gap-1">
                      <CheckCircle2 className="w-3.5 h-3.5" />
                      必看 {doneMustSee}/{totalMustSee}
                    </span>
                  ) : (
                    <span className="font-semibold" style={{ color: theme.accent }}>
                      閱讀完整導覽 →
                    </span>
                  )}
                </div>
              </button>
            </article>
          );
        })}

        {filtered.length === 0 && (
          <div className="text-center py-10 text-xs text-stone-500">
            找不到符合的景點導覽，試試其他關鍵字吧！
          </div>
        )}
      </div>
    </div>
  );
}
