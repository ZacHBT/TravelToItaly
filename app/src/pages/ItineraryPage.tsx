import { useEffect, useRef, useState } from 'react';
import {
  AlertTriangle,
  CalendarClock,
  ChevronDown,
  ChevronUp,
  Compass,
  ExternalLink,
  Headphones,
  Hotel,
  Map,
  MapPin,
  Navigation,
  NotebookPen,
  ShoppingBag,
  Sparkles,
  Train,
  Utensils,
} from 'lucide-react';
import { CITY_THEMES, TRIP_MAP_URL } from '../data/cities';
import { HOTELS } from '../data/hotels';
import { TRIP_DAYS } from '../data/tripDays';
import { StatusBadge } from '../components/StatusBadge';
import type { NoteDraftContext } from '../components/QuickNoteModal';
import type { ActivityType, TravelNote } from '../types/trip';

interface ItineraryPageProps {
  selectedDay: number;
  simulatedDay: number | null;
  onSelectDay: (day: number) => void;
  onSetSimulatedDay: (day: number | null) => void;
  notes: TravelNote[];
  checklistDoneIds: string[];
  onOpenGuide: (guideId: string) => void;
  onOpenAddress: (hotelId: string) => void;
  onOpenNoteModal: (ctx: NoteDraftContext) => void;
  onGoToChecklist: () => void;
}

const TYPE_ICON: Record<ActivityType, typeof MapPin> = {
  transport: Train,
  sight: Compass,
  food: Utensils,
  shopping: ShoppingBag,
  tour: Compass,
  hotel: Hotel,
};

function getTodayDateString(): string {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

function getDaysUntil(targetDateStr: string): number {
  const now = new Date();
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const target = new Date(`${targetDateStr}T00:00:00`);
  return Math.ceil((target.getTime() - today.getTime()) / (1000 * 60 * 60 * 24));
}

const CANCEL_DEADLINES = [
  { label: '拿坡里 Agra Suites', date: '2027-03-12' },
  { label: '羅馬 The Hive Hotel', date: '2027-03-14' },
  { label: '米蘭 c-hotels Atlantic', date: '2027-03-16' },
];

export function ItineraryPage({
  selectedDay,
  simulatedDay,
  onSelectDay,
  onSetSimulatedDay,
  notes,
  checklistDoneIds,
  onOpenGuide,
  onOpenAddress,
  onOpenNoteModal,
  onGoToChecklist,
}: ItineraryPageProps) {
  const [day14Plan, setDay14Plan] = useState<'ALL' | 'A' | 'B'>('ALL');
  const [showOverviewDetails, setShowOverviewDetails] = useState(false);
  const pillRefs = useRef<Record<number, HTMLButtonElement | null>>({});

  useEffect(() => {
    const el = pillRefs.current[selectedDay];
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', inline: 'center', block: 'nearest' });
    }
  }, [selectedDay]);

  const todayStr = getTodayDateString();
  const liveDayObj = TRIP_DAYS.find((d) => d.date === todayStr);
  const effectiveTodayDay = simulatedDay ?? liveDayObj?.day ?? null;
  const daysUntilDeparture = getDaysUntil('2027-03-11');

  const currentDay = TRIP_DAYS.find((d) => d.day === selectedDay) ?? TRIP_DAYS[0];
  const theme = CITY_THEMES[currentDay.cityId];
  const hotel = currentDay.hotelId
    ? HOTELS.find((h) => h.id === currentDay.hotelId)
    : undefined;
  const isViewingToday = effectiveTodayDay === currentDay.day;

  const visibleActivities = currentDay.activities.filter((act) => {
    if (currentDay.day !== 14 || day14Plan === 'ALL' || !act.planGroup) return true;
    return act.planGroup === day14Plan;
  });

  const dayNotes = notes.filter((n) => n.day === currentDay.day);

  return (
    <div className="space-y-4">
      {/* Unified Top Status Strip (Countdown before trip OR Active Day banner during trip) */}
      {effectiveTodayDay === null ? (
        <section className="rounded-3xl bg-gradient-to-br from-[#C85A32] via-[#B44A2C] to-[#8F352E] text-white p-4 shadow-sm space-y-3">
          <div className="flex items-center justify-between gap-2">
            <div>
              <div className="text-[11px] text-amber-100/90 font-medium">
                2027 義大利蜜月 · 4 人 2 房 · 17 天 16 晚
              </div>
              <div className="text-2xl font-bold tracking-tight mt-0.5">
                {daysUntilDeparture > 0
                  ? `出發倒數 ${daysUntilDeparture} 天`
                  : '義大利蜜月行程總覽'}
              </div>
            </div>
            {TRIP_MAP_URL && (
              <a
                href={TRIP_MAP_URL}
                target="_blank"
                rel="noreferrer"
                className="shrink-0 bg-white/15 hover:bg-white/25 text-white text-xs font-semibold px-3 py-2 rounded-xl flex items-center gap-1.5"
              >
                <Map className="w-3.5 h-3.5" />
                總地圖
              </a>
            )}
          </div>

          <button
            type="button"
            onClick={() => setShowOverviewDetails((v) => !v)}
            className="w-full pt-2.5 border-t border-white/15 flex items-center justify-between text-xs text-amber-50/95 font-medium"
          >
            <span className="flex items-center gap-1.5">
              <CalendarClock className="w-3.5 h-3.5 text-amber-200" />
              免費取消死線（3/12 起）· 待辦 {checklistDoneIds.length}/18
            </span>
            {showOverviewDetails ? (
              <ChevronUp className="w-4 h-4" />
            ) : (
              <ChevronDown className="w-4 h-4" />
            )}
          </button>

          {showOverviewDetails && (
            <div className="space-y-2 pt-1">
              <div className="space-y-1.5">
                {CANCEL_DEADLINES.map((d) => (
                  <div
                    key={d.label}
                    className="flex items-center justify-between bg-black/20 rounded-xl px-3 py-2 text-xs"
                  >
                    <span>{d.label} 免費取消</span>
                    <span className="font-bold text-amber-200">{d.date} 前</span>
                  </div>
                ))}
              </div>
              <div className="flex items-center justify-between gap-2 pt-1">
                <button
                  type="button"
                  onClick={() => {
                    onSetSimulatedDay(selectedDay);
                  }}
                  className="flex-1 py-2 px-3 rounded-xl bg-white/15 text-xs font-semibold flex items-center justify-center gap-1"
                >
                  <Sparkles className="w-3.5 h-3.5" />
                  模擬今天是 Day {selectedDay}
                </button>
                <button
                  type="button"
                  onClick={onGoToChecklist}
                  className="py-2 px-3 rounded-xl bg-white text-[#8F352E] text-xs font-bold"
                >
                  查看待辦
                </button>
              </div>
            </div>
          )}
        </section>
      ) : (
        <div className="bg-amber-50 border border-amber-200 rounded-2xl px-3.5 py-2.5 flex items-center justify-between gap-2 text-xs">
          <div className="flex items-center gap-1.5 text-amber-950 font-semibold min-w-0">
            <Sparkles className="w-3.5 h-3.5 text-amber-600 shrink-0" />
            <span className="truncate">
              {simulatedDay !== null
                ? `模擬今日：Day ${effectiveTodayDay}`
                : `今天是 Day ${effectiveTodayDay}`}
            </span>
          </div>
          <div className="flex items-center gap-1.5 shrink-0">
            {!isViewingToday && (
              <button
                type="button"
                onClick={() => onSelectDay(effectiveTodayDay)}
                className="px-2.5 py-1 rounded-lg bg-[#C85A32] text-white font-semibold"
              >
                回到今日
              </button>
            )}
            {simulatedDay !== null && (
              <button
                type="button"
                onClick={() => onSetSimulatedDay(null)}
                className="px-2.5 py-1 rounded-lg bg-amber-200/80 text-amber-950 font-semibold"
              >
                結束模擬
              </button>
            )}
          </div>
        </div>
      )}

      {/* Horizontal 17-Day Selector */}
      <div className="flex gap-2 overflow-x-auto no-scrollbar py-1 -mx-4 px-4">
        {TRIP_DAYS.map((d) => {
          const active = d.day === selectedDay;
          const isTodayPill = d.day === effectiveTodayDay;
          const dt = CITY_THEMES[d.cityId];
          return (
            <button
              key={d.day}
              ref={(node) => {
                pillRefs.current[d.day] = node;
              }}
              type="button"
              onClick={() => onSelectDay(d.day)}
              className={`shrink-0 px-3 py-2 rounded-2xl border text-left transition-all active:scale-95 relative ${
                active
                  ? 'text-white shadow-sm'
                  : 'bg-white text-[#3C352E] border-[#E7E0D5]'
              }`}
              style={
                active
                  ? { backgroundColor: dt.accent, borderColor: dt.accent }
                  : undefined
              }
            >
              <div className="text-[11px] font-bold leading-none flex items-center gap-1">
                <span>
                  Day {d.day} · {d.date.slice(5).replace('-', '/')}
                </span>
                {isTodayPill && (
                  <span
                    className={`px-1 py-0.2 rounded text-[9px] font-bold ${
                      active
                        ? 'bg-white/25 text-white'
                        : 'bg-amber-100 text-amber-800'
                    }`}
                  >
                    今
                  </span>
                )}
              </div>
              <div
                className={`text-[11px] mt-1 leading-none ${
                  active ? 'text-white/90' : 'text-stone-500'
                }`}
              >
                {dt.emoji} {dt.name}
              </div>
            </button>
          );
        })}
      </div>

      {/* Active Day Hero + Quick "Back to Tonight's Hotel" Bar */}
      <section
        className="rounded-3xl text-white p-4 shadow-sm space-y-3"
        style={{
          background: `linear-gradient(135deg, ${theme.accent}, #262320)`,
        }}
      >
        <div className="flex items-center justify-between gap-2 text-xs text-white/85">
          <span className="font-semibold">
            {isViewingToday ? '📍 今日 · ' : ''}Day {currentDay.day} ·{' '}
            {currentDay.date} {currentDay.weekday}
          </span>
          <span className="bg-white/15 px-2.5 py-0.5 rounded-full font-semibold shrink-0">
            {theme.emoji} {currentDay.cityLabel}
          </span>
        </div>

        <p className="text-sm font-semibold leading-relaxed text-white">
          {currentDay.summary}
        </p>

        {hotel && (
          <div className="pt-3 border-t border-white/15 flex items-center justify-between gap-2">
            <div className="min-w-0">
              <div className="text-[10px] text-white/75 flex items-center gap-1">
                <Hotel className="w-3 h-3" />
                當晚住宿（{hotel.checkInTime} 入住）
              </div>
              <div className="text-xs font-bold truncate mt-0.5">{hotel.name}</div>
            </div>
            <div className="flex items-center gap-1.5 shrink-0">
              <button
                type="button"
                onClick={() => onOpenAddress(hotel.id)}
                className="px-2.5 py-1.5 rounded-xl bg-white/15 text-[11px] font-semibold active:scale-95"
              >
                給司機看
              </button>
              {hotel.mapUrl && (
                <a
                  href={hotel.mapUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="px-2.5 py-1.5 rounded-xl bg-white text-[#262320] text-[11px] font-bold flex items-center gap-1 active:scale-95"
                >
                  <Navigation className="w-3 h-3" />
                  回飯店
                </a>
              )}
            </div>
          </div>
        )}
      </section>

      {currentDay.dressCodeAlert && (
        <div className="bg-amber-50 border border-amber-200 rounded-2xl p-3.5 flex items-start gap-2.5 text-xs text-amber-900">
          <AlertTriangle className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
          <div>
            <span className="font-bold">當日服裝／安檢提醒：</span>
            {currentDay.dressCodeAlert}
          </div>
        </div>
      )}

      {/* Day 14 Plan A / B Switcher */}
      {currentDay.day === 14 && (
        <div className="bg-white rounded-2xl border border-[#EAE3D8] p-2 grid grid-cols-3 gap-1.5 text-xs font-semibold">
          {[
            { id: 'ALL' as const, label: '比較兩方案' },
            { id: 'A' as const, label: '方案 A 摩納哥' },
            { id: 'B' as const, label: '方案 B 科莫湖' },
          ].map((opt) => (
            <button
              key={opt.id}
              type="button"
              onClick={() => setDay14Plan(opt.id)}
              className={`py-2 rounded-xl transition-colors ${
                day14Plan === opt.id
                  ? 'bg-[#2C2F36] text-white'
                  : 'text-stone-600 hover:bg-stone-100'
              }`}
            >
              {opt.label}
            </button>
          ))}
        </div>
      )}

      {/* Timeline Cards */}
      <div className="space-y-3">
        {visibleActivities.map((act) => {
          const Icon = TYPE_ICON[act.type];
          const actNotes = notes.filter((n) => n.activityId === act.id);

          return (
            <article
              key={act.id}
              className="bg-white rounded-2xl border border-[#EAE3D8] p-4 shadow-xs space-y-2.5"
            >
              <div className="flex items-start gap-3">
                <div
                  className="w-9 h-9 rounded-xl flex items-center justify-center shrink-0 mt-0.5"
                  style={{ backgroundColor: theme.softBg, color: theme.accent }}
                >
                  <Icon className="w-4 h-4" />
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center flex-wrap gap-1.5">
                    {act.time && (
                      <span className="text-xs font-bold text-[#2A2622]">
                        {act.time}
                      </span>
                    )}
                    <StatusBadge status={act.status} />
                    {act.ticketPriceEur !== undefined && (
                      <span className="text-[11px] font-medium px-2 py-0.5 rounded-full bg-stone-100 text-stone-700">
                        約 €{act.ticketPriceEur}/人
                      </span>
                    )}
                  </div>
                  <h3 className="text-sm font-bold text-[#2A2622] mt-1 leading-snug">
                    {act.title}
                  </h3>
                </div>
              </div>

              {act.notes && (
                <p className="text-xs text-stone-600 leading-relaxed pl-12">
                  {act.notes}
                </p>
              )}

              {/* Saved inline notes preview */}
              {actNotes.length > 0 && (
                <div className="pl-12 space-y-1.5">
                  {actNotes.map((n) => (
                    <button
                      key={n.id}
                      type="button"
                      onClick={() => onOpenNoteModal({ editingNote: n })}
                      className="w-full text-left bg-[#FFFDF7] border border-amber-200/80 rounded-xl px-3 py-2 text-xs"
                    >
                      <div className="font-semibold text-amber-900">
                        📝 {n.title}
                      </div>
                      <div className="text-stone-600 line-clamp-2 mt-0.5 whitespace-pre-line">
                        {n.content}
                      </div>
                    </button>
                  ))}
                </div>
              )}

              {/* Actions */}
              <div className="flex items-center flex-wrap gap-2 pl-12 pt-0.5">
                {act.guideId && (
                  <button
                    type="button"
                    onClick={() => onOpenGuide(act.guideId!)}
                    className="px-3 py-1.5 rounded-xl text-xs font-semibold text-white flex items-center gap-1.5 active:scale-95"
                    style={{ backgroundColor: theme.accent }}
                  >
                    <Headphones className="w-3.5 h-3.5" />
                    開啟導覽
                  </button>
                )}
                {act.mapUrl && (
                  <a
                    href={act.mapUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="px-3 py-1.5 rounded-xl bg-[#FAF7F2] border border-[#E4DDD2] text-xs font-semibold text-[#3C352E] flex items-center gap-1 active:scale-95"
                  >
                    <ExternalLink className="w-3.5 h-3.5" />
                    Google Maps
                  </a>
                )}
                <button
                  type="button"
                  onClick={() =>
                    onOpenNoteModal({
                      day: currentDay.day,
                      cityId: currentDay.cityId,
                      activityId: act.id,
                      guideId: act.guideId,
                      defaultTitle: act.title,
                      defaultTags:
                        act.type === 'food'
                          ? ['food']
                          : act.type === 'shopping'
                          ? ['shopping']
                          : ['diary'],
                    })
                  }
                  className="px-3 py-1.5 rounded-xl bg-[#FAF7F2] border border-[#E4DDD2] text-xs font-medium text-stone-600 flex items-center gap-1 active:scale-95"
                >
                  <NotebookPen className="w-3.5 h-3.5" />
                  {actNotes.length > 0 ? `筆記 (${actNotes.length})` : '寫筆記'}
                </button>
              </div>
            </article>
          );
        })}
      </div>

      {/* Day Notes Section */}
      <section className="bg-white rounded-2xl border border-[#EAE3D8] p-4 shadow-xs space-y-2.5">
        <div className="flex items-center justify-between">
          <h3 className="text-sm font-bold text-[#2A2622]">
            📝 Day {currentDay.day} 旅遊筆記（{dayNotes.length}）
          </h3>
          <button
            type="button"
            onClick={() =>
              onOpenNoteModal({
                day: currentDay.day,
                cityId: currentDay.cityId,
                defaultTitle: `Day ${currentDay.day} ${currentDay.cityLabel}小日記`,
                defaultTags: ['diary'],
              })
            }
            className="text-xs font-semibold text-[#C85A32]"
          >
            + 寫當日日記
          </button>
        </div>
        {dayNotes.length === 0 ? (
          <p className="text-xs text-stone-500">
            這一天還沒寫筆記，隨時記下感動時刻、必吃菜單或購物備忘！
          </p>
        ) : (
          <div className="space-y-2">
            {dayNotes.map((n) => (
              <button
                key={n.id}
                type="button"
                onClick={() => onOpenNoteModal({ editingNote: n })}
                className="w-full text-left bg-[#FAF7F2] rounded-xl p-3 space-y-1"
              >
                <div className="text-xs font-bold text-[#2A2622]">{n.title}</div>
                <p className="text-xs text-stone-600 line-clamp-2 whitespace-pre-line">
                  {n.content}
                </p>
              </button>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
