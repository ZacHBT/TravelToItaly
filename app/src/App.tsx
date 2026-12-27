import { useCallback, useMemo, useState } from 'react';
import { NotebookPen } from 'lucide-react';
import { CITY_THEMES } from './data/cities';
import { INITIAL_CHECKLIST } from './data/checklist';
import { SIGHT_GUIDES } from './data/guides';
import { HOTELS } from './data/hotels';
import { TRIP_DAYS } from './data/tripDays';
import { useAudioGuide } from './hooks/useAudioGuide';
import { useLocalStorage } from './hooks/useLocalStorage';
import { AddressModal } from './components/AddressModal';
import { BottomNav } from './components/BottomNav';
import { MiniAudioPlayer } from './components/MiniAudioPlayer';
import { NOTE_TAG_META, QuickNoteModal } from './components/QuickNoteModal';
import type { NoteDraftContext } from './components/QuickNoteModal';
import { Toast } from './components/Toast';
import { GuideDetailPage } from './pages/GuideDetailPage';
import { GuideListPage } from './pages/GuideListPage';
import { ItineraryPage } from './pages/ItineraryPage';
import { PackingPage } from './pages/PackingPage';
import { ToolsPage } from './pages/ToolsPage';
import type { ToolsSubTab } from './pages/ToolsPage';
import { VaultPage } from './pages/VaultPage';
import type { MainTab, PackingItem, TravelNote } from './types/trip';

const DEFAULT_DONE_CHECKLIST = INITIAL_CHECKLIST.filter((c) => c.defaultDone).map(
  (c) => c.id
);

function getInitialSelectedDay(): number {
  const now = new Date();
  const todayStr = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(
    2,
    '0'
  )}-${String(now.getDate()).padStart(2, '0')}`;
  const liveMatch = TRIP_DAYS.find((d) => d.date === todayStr);
  return liveMatch ? liveMatch.day : 2;
}

export default function App() {
  const [activeTab, setActiveTab] = useState<MainTab>('itinerary');
  const [toolsSubTab, setToolsSubTab] = useState<ToolsSubTab>('notes');
  const [selectedDay, setSelectedDay] = useState<number>(getInitialSelectedDay);
  const [selectedGuideId, setSelectedGuideId] = useState<string | null>(null);
  const [addressHotelId, setAddressHotelId] = useState<string | null>(null);
  const [noteModalContext, setNoteModalContext] = useState<NoteDraftContext | null>(
    null
  );
  const [toastMsg, setToastMsg] = useState<string | null>(null);

  // Persisted offline state
  const [simulatedDay, setSimulatedDay] = useLocalStorage<number | null>(
    'italy2027_sim_day',
    null
  );
  const [notes, setNotes] = useLocalStorage<TravelNote[]>('italy2027_notes', []);
  const [checklistDoneIds, setChecklistDoneIds] = useLocalStorage<string[]>(
    'italy2027_checklist_done',
    DEFAULT_DONE_CHECKLIST
  );
  const [checkedMustSeeIds, setCheckedMustSeeIds] = useLocalStorage<string[]>(
    'italy2027_mustsee_done',
    []
  );
  const [packingCheckedIds, setPackingCheckedIds] = useLocalStorage<string[]>(
    'italy2027_packing_done',
    []
  );
  const [customPackingItems, setCustomPackingItems] = useLocalStorage<PackingItem[]>(
    'italy2027_packing_custom',
    []
  );
  const [packingQtyOverrides, setPackingQtyOverrides] = useLocalStorage<
    Record<string, number>
  >('italy2027_packing_qty', {});
  const [eurRate, setEurRate] = useLocalStorage<number>('italy2027_eur_rate', 35.5);

  const audio = useAudioGuide();

  const showToast = useCallback((msg: string) => {
    setToastMsg(msg);
    window.setTimeout(() => {
      setToastMsg((curr) => (curr === msg ? null : curr));
    }, 2200);
  }, []);

  const handleCopy = useCallback(
    async (text: string, label: string) => {
      try {
        await navigator.clipboard.writeText(text);
        showToast(`已複製${label}`);
      } catch {
        showToast('無法自動複製，請長按文字複製');
      }
    },
    [showToast]
  );

  const handleGoToTab = useCallback((tab: MainTab, day?: number) => {
    if (day !== undefined) setSelectedDay(day);
    if (tab !== 'guide') setSelectedGuideId(null);
    setActiveTab(tab);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  const handleOpenGuide = useCallback((guideId: string) => {
    setSelectedGuideId(guideId);
    setActiveTab('guide');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  const handleQuickPlayGuide = useCallback(
    (guideId: string) => {
      audio.playChapter(guideId, 0);
      showToast('正在播放台灣女聲（曉臻）導覽');
    },
    [audio, showToast]
  );

  const handleDownloadOfflineAudio = useCallback(async () => {
    showToast('開始背景下載離線語音...');
    const ok = await audio.downloadAllOfflineAudio();
    showToast(ok ? '全套離線語音下載完成！' : '部分語音下載失敗，請確認網路後重試');
  }, [audio, showToast]);

  const handleToggleChecklist = useCallback(
    (id: string) => {
      setChecklistDoneIds((prev) =>
        prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]
      );
    },
    [setChecklistDoneIds]
  );

  const handleToggleMustSee = useCallback(
    (id: string) => {
      setCheckedMustSeeIds((prev) =>
        prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]
      );
    },
    [setCheckedMustSeeIds]
  );

  const handleTogglePacking = useCallback(
    (id: string) => {
      setPackingCheckedIds((prev) =>
        prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]
      );
    },
    [setPackingCheckedIds]
  );

  const handleUpdatePackingQty = useCallback(
    (id: string, nextQty: number) => {
      setPackingQtyOverrides((prev) => ({ ...prev, [id]: nextQty }));
    },
    [setPackingQtyOverrides]
  );

  const handleAddCustomPacking = useCallback(
    (draft: Omit<PackingItem, 'id' | 'isCustom'>) => {
      const newItem: PackingItem = {
        ...draft,
        id: `pk-custom-${Date.now()}`,
        isCustom: true,
      };
      setCustomPackingItems((prev) => [newItem, ...prev]);
      showToast('已加入行李清單');
    },
    [setCustomPackingItems, showToast]
  );

  const handleDeleteCustomPacking = useCallback(
    (id: string) => {
      setCustomPackingItems((prev) => prev.filter((x) => x.id !== id));
      setPackingCheckedIds((prev) => prev.filter((x) => x !== id));
      showToast('已刪除自訂行李項目');
    },
    [setCustomPackingItems, setPackingCheckedIds, showToast]
  );

  const handleResetPacking = useCallback(() => {
    setPackingCheckedIds([]);
    showToast('已重設行李打包勾選狀態');
  }, [setPackingCheckedIds, showToast]);

  const handleSaveNote = useCallback(
    (
      draft: Omit<TravelNote, 'id' | 'createdAt' | 'updatedAt'>,
      existingId?: string
    ) => {
      const now = new Date().toISOString();
      if (existingId) {
        setNotes((prev) =>
          prev.map((n) =>
            n.id === existingId ? { ...n, ...draft, updatedAt: now } : n
          )
        );
        showToast('已更新旅遊筆記');
      } else {
        const newNote: TravelNote = {
          ...draft,
          id: `note-${Date.now()}`,
          createdAt: now,
          updatedAt: now,
        };
        setNotes((prev) => [newNote, ...prev]);
        showToast('已儲存旅遊筆記（離線保存）');
      }
    },
    [setNotes, showToast]
  );

  const handleDeleteNote = useCallback(
    (id: string) => {
      setNotes((prev) => prev.filter((n) => n.id !== id));
      showToast('已刪除筆記');
    },
    [setNotes, showToast]
  );

  const handleExportNotesMarkdown = useCallback(() => {
    if (notes.length === 0) return;
    const sorted = [...notes].sort((a, b) => {
      const da = a.day ?? 99;
      const db = b.day ?? 99;
      if (da !== db) return da - db;
      return a.createdAt.localeCompare(b.createdAt);
    });

    const lines: string[] = [
      '# 義大利蜜月旅行｜旅遊筆記與日記',
      '',
      `> 匯出時間：${new Date().toLocaleString('zh-TW')}｜共 ${notes.length} 筆筆記`,
      '',
    ];

    for (const n of sorted) {
      const dayTag = n.day ? `Day ${n.day}` : '通用筆記';
      const tagsStr = n.tags
        .map((t) => `#${NOTE_TAG_META[t].label}`)
        .join(' ');
      const stars = n.rating ? ` ｜ ${'★'.repeat(n.rating)}` : '';
      lines.push(`## [${dayTag}] ${n.title}`);
      lines.push(`- 分類：${tagsStr}${stars}`);
      lines.push(`- 時間：${new Date(n.updatedAt).toLocaleString('zh-TW')}`);
      lines.push('');
      lines.push(n.content);
      lines.push('');
      lines.push('---');
      lines.push('');
    }

    const blob = new Blob([lines.join('\n')], {
      type: 'text/markdown;charset=utf-8',
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `義大利蜜月筆記_${new Date().toISOString().slice(0, 10)}.md`;
    a.click();
    URL.revokeObjectURL(url);
    showToast('已匯出 Markdown 蜜月遊記！');
  }, [notes, showToast]);

  const currentThemeAccent = useMemo(() => {
    if (activeTab === 'itinerary') {
      const day = TRIP_DAYS.find((d) => d.day === selectedDay);
      if (day) return CITY_THEMES[day.cityId].accent;
    }
    if (activeTab === 'guide' && selectedGuideId) {
      const g = SIGHT_GUIDES.find((item) => item.id === selectedGuideId);
      if (g) return CITY_THEMES[g.cityId].accent;
    }
    return '#C85A32';
  }, [activeTab, selectedDay, selectedGuideId]);

  const activeGuideDetail = selectedGuideId
    ? SIGHT_GUIDES.find((g) => g.id === selectedGuideId)
    : undefined;

  const addressHotel = addressHotelId
    ? HOTELS.find((h) => h.id === addressHotelId) ?? null
    : null;

  const hasMiniPlayer = Boolean(
    audio.state &&
      audio.activeGuide &&
      audio.activeChapter &&
      !(activeTab === 'guide' && selectedGuideId === audio.activeGuide.id)
  );

  return (
    <div className="min-h-screen bg-[#FAF7F2] text-[#2A2622]">
      {/* Sticky Top Header */}
      <header className="sticky top-0 z-30 bg-[#FAF7F2]/95 backdrop-blur-md border-b border-[#EAE3D8] safe-top">
        <div className="max-w-md mx-auto px-4 pb-3 flex items-center justify-between">
          <button
            type="button"
            onClick={() => handleGoToTab('itinerary')}
            className="text-left"
          >
            <div className="text-[11px] font-bold tracking-wider text-[#C85A32] uppercase">
              ITALIA 2027 · HONEYMOON
            </div>
            <h1 className="text-base font-extrabold text-[#2A2622] leading-tight">
              義大利蜜月隨身手冊
            </h1>
          </button>

          <button
            type="button"
            onClick={() => {
              setToolsSubTab('notes');
              handleGoToTab('tools');
            }}
            className="px-3 py-1.5 rounded-full bg-white border border-[#E4DDD2] text-xs font-semibold text-[#2A2622] flex items-center gap-1.5 shadow-2xs active:scale-95"
            aria-label="開啟筆記本"
          >
            <NotebookPen className="w-3.5 h-3.5 text-[#C85A32]" />
            筆記 {notes.length > 0 ? `(${notes.length})` : ''}
          </button>
        </div>
      </header>

      {/* Main Content */}
      <main
        className={`max-w-md mx-auto px-4 pt-4 ${
          hasMiniPlayer ? 'pb-40' : 'pb-24'
        }`}
      >
        {activeTab === 'itinerary' && (
          <ItineraryPage
            selectedDay={selectedDay}
            simulatedDay={simulatedDay}
            onSelectDay={setSelectedDay}
            onSetSimulatedDay={(d) => {
              setSimulatedDay(d);
              if (d !== null) {
                setSelectedDay(d);
                showToast(`已模擬今天為 Day ${d}`);
              } else {
                showToast('已恢復自動日期模式');
              }
            }}
            notes={notes}
            checklistDoneIds={checklistDoneIds}
            onOpenGuide={handleOpenGuide}
            onOpenAddress={setAddressHotelId}
            onOpenNoteModal={setNoteModalContext}
            onGoToChecklist={() => {
              setToolsSubTab('checklist');
              handleGoToTab('tools');
            }}
          />
        )}

        {activeTab === 'guide' &&
          (activeGuideDetail ? (
            <GuideDetailPage
              guide={activeGuideDetail}
              audioState={audio.state}
              checkedMustSeeIds={checkedMustSeeIds}
              notes={notes}
              onBack={() => setSelectedGuideId(null)}
              onPlayChapter={audio.playChapter}
              onTogglePlayPause={audio.togglePlayPause}
              onSeek={audio.seek}
              onSkipBy={audio.skipBy}
              onNextChapter={audio.nextChapter}
              onPrevChapter={audio.prevChapter}
              onCycleRate={() => {
                const r = audio.cycleRate();
                showToast(`語音速度已切換為 ${r}x`);
              }}
              onToggleMustSee={handleToggleMustSee}
              onOpenNoteModal={setNoteModalContext}
            />
          ) : (
            <GuideListPage
              activeGuideId={audio.state?.guideId}
              isPlaying={Boolean(audio.state?.isPlaying)}
              checkedMustSeeIds={checkedMustSeeIds}
              offlineStatus={audio.offlineStatus}
              onDownloadOfflineAudio={() => void handleDownloadOfflineAudio()}
              onOpenGuide={handleOpenGuide}
              onQuickPlay={handleQuickPlayGuide}
            />
          ))}

        {activeTab === 'vault' && (
          <VaultPage onOpenAddress={setAddressHotelId} onCopy={handleCopy} />
        )}

        {activeTab === 'packing' && (
          <PackingPage
            checkedIds={packingCheckedIds}
            customItems={customPackingItems}
            qtyOverrides={packingQtyOverrides}
            onToggleItem={handleTogglePacking}
            onUpdateQty={handleUpdatePackingQty}
            onAddCustomItem={handleAddCustomPacking}
            onDeleteCustomItem={handleDeleteCustomPacking}
            onResetChecked={handleResetPacking}
          />
        )}

        {activeTab === 'tools' && (
          <ToolsPage
            subTab={toolsSubTab}
            onChangeSubTab={setToolsSubTab}
            notes={notes}
            checklistDoneIds={checklistDoneIds}
            eurRate={eurRate}
            simulatedDay={simulatedDay}
            onSetEurRate={setEurRate}
            onToggleChecklist={handleToggleChecklist}
            onSetSimulatedDay={(d) => {
              setSimulatedDay(d);
              if (d !== null) {
                setSelectedDay(d);
                showToast(`已切換模擬 Day ${d}，可至「行程」分頁查看`);
              } else {
                showToast('已恢復自動日期模式');
              }
            }}
            onOpenNoteModal={setNoteModalContext}
            onExportNotesMarkdown={handleExportNotesMarkdown}
            onCopy={handleCopy}
            onSpeakPhrase={(id, text, lang) => audio.speakPhrase(id, text, lang)}
          />
        )}
      </main>

      {/* Floating Mini Audio Player */}
      {hasMiniPlayer && audio.state && audio.activeGuide && audio.activeChapter && (
        <MiniAudioPlayer
          guide={audio.activeGuide}
          chapter={audio.activeChapter}
          chapterIndex={audio.state.chapterIndex}
          isPlaying={audio.state.isPlaying}
          currentTime={audio.state.currentTime}
          duration={audio.state.duration}
          rate={audio.state.rate}
          onTogglePlay={audio.togglePlayPause}
          onNext={audio.nextChapter}
          onStop={audio.stop}
          onOpenGuide={handleOpenGuide}
        />
      )}

      {/* Bottom 5-Tab Navigation */}
      <BottomNav
        activeTab={activeTab}
        onChange={(tab) => handleGoToTab(tab)}
        accentColor={currentThemeAccent}
      />

      {/* Fullscreen Taxi / Driver Address Card */}
      <AddressModal
        hotel={addressHotel}
        onClose={() => setAddressHotelId(null)}
        onCopy={handleCopy}
      />

      {/* Quick Travel Note Modal */}
      <QuickNoteModal
        context={noteModalContext}
        onClose={() => setNoteModalContext(null)}
        onSave={handleSaveNote}
        onDelete={handleDeleteNote}
      />

      {/* Toast Feedback */}
      <Toast message={toastMsg} />
    </div>
  );
}
