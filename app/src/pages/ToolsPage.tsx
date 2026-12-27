import { useState } from 'react';
import {
  Calculator,
  CheckSquare,
  Copy,
  ExternalLink,
  Languages,
  Map,
  NotebookPen,
  PhoneCall,
  ShieldAlert,
  Square,
  Volume2,
} from 'lucide-react';
import { TRIP_MAP_URL } from '../data/cities';
import { INITIAL_CHECKLIST } from '../data/checklist';
import { EMERGENCY_CONTACTS, ITALIAN_PHRASES } from '../data/phrases';
import { TRIP_DAYS } from '../data/tripDays';
import { NotesPage } from './NotesPage';
import type { NoteDraftContext } from '../components/QuickNoteModal';
import type { PhraseItem, TravelNote } from '../types/trip';

export type ToolsSubTab = 'notes' | 'checklist' | 'currency' | 'phrases' | 'emergency';

interface ToolsPageProps {
  subTab: ToolsSubTab;
  onChangeSubTab: (tab: ToolsSubTab) => void;
  notes: TravelNote[];
  checklistDoneIds: string[];
  eurRate: number;
  simulatedDay: number | null;
  onSetEurRate: (rate: number) => void;
  onToggleChecklist: (id: string) => void;
  onSetSimulatedDay: (day: number | null) => void;
  onOpenNoteModal: (ctx: NoteDraftContext) => void;
  onExportNotesMarkdown: () => void;
  onCopy: (text: string, label: string) => void;
  onSpeakPhrase: (phraseId: string, text: string, lang?: 'it-IT' | 'en-US') => void;
}

const SUB_TABS: { id: ToolsSubTab; label: string; Icon: typeof NotebookPen }[] = [
  { id: 'notes', label: '筆記', Icon: NotebookPen },
  { id: 'checklist', label: '待辦', Icon: CheckSquare },
  { id: 'currency', label: '匯率退稅', Icon: Calculator },
  { id: 'phrases', label: '義語句卡', Icon: Languages },
  { id: 'emergency', label: '急救設定', Icon: ShieldAlert },
];

const PHRASE_CATS: { id: 'all' | PhraseItem['category']; label: string }[] = [
  { id: 'all', label: '全部' },
  { id: 'restaurant', label: '餐廳' },
  { id: 'hotel', label: '飯店' },
  { id: 'shopping', label: '購物退稅' },
  { id: 'transport', label: '交通' },
  { id: 'emergency', label: '緊急' },
];

export function ToolsPage({
  subTab,
  onChangeSubTab,
  notes,
  checklistDoneIds,
  eurRate,
  simulatedDay,
  onSetEurRate,
  onToggleChecklist,
  onSetSimulatedDay,
  onOpenNoteModal,
  onExportNotesMarkdown,
  onCopy,
  onSpeakPhrase,
}: ToolsPageProps) {
  const [eurInput, setEurInput] = useState('100');
  const [phraseCat, setPhraseCat] = useState<'all' | PhraseItem['category']>('all');

  const eurAmount = Math.max(0, Number.parseFloat(eurInput) || 0);
  const twdAmount = Math.round(eurAmount * eurRate);
  // Italy lowered minimum tax-free shopping threshold to €70.01 (approx 11.5% net refund after operator fee)
  const taxFreeEligible = eurAmount >= 70.01;
  const estRefundEur = taxFreeEligible ? +(eurAmount * 0.115).toFixed(1) : 0;
  const estNetTwd = Math.round((eurAmount - estRefundEur) * eurRate);

  const doneCount = INITIAL_CHECKLIST.filter((c) =>
    checklistDoneIds.includes(c.id)
  ).length;

  return (
    <div className="space-y-4">
      {/* Horizontal Sub-tabs */}
      <div className="flex gap-1.5 overflow-x-auto no-scrollbar -mx-4 px-4">
        {SUB_TABS.map(({ id, label, Icon }) => {
          const active = subTab === id;
          return (
            <button
              key={id}
              type="button"
              onClick={() => onChangeSubTab(id)}
              className={`shrink-0 px-3.5 py-2 rounded-2xl text-xs font-bold border flex items-center gap-1.5 transition-colors ${
                active
                  ? 'bg-[#2A2622] text-white border-[#2A2622]'
                  : 'bg-white text-stone-600 border-[#E7E0D5]'
              }`}
            >
              <Icon className="w-3.5 h-3.5" />
              {label}
            </button>
          );
        })}
      </div>

      {/* 1. NOTES */}
      {subTab === 'notes' && (
        <NotesPage
          notes={notes}
          onOpenNoteModal={onOpenNoteModal}
          onExportMarkdown={onExportNotesMarkdown}
        />
      )}

      {/* 2. CHECKLIST */}
      {subTab === 'checklist' && (
        <div className="space-y-3">
          <div className="bg-white rounded-2xl border border-[#EAE3D8] p-4 space-y-2">
            <div className="flex items-center justify-between text-xs font-bold">
              <span>行前預約與免費取消追蹤</span>
              <span className="text-[#C85A32]">
                已完成 {doneCount} / {INITIAL_CHECKLIST.length}
              </span>
            </div>
            <div className="h-2 rounded-full bg-[#EFE9DF] overflow-hidden">
              <div
                className="h-full bg-[#C85A32] rounded-full transition-all"
                style={{
                  width: `${Math.round((doneCount / INITIAL_CHECKLIST.length) * 100)}%`,
                }}
              />
            </div>
          </div>

          <div className="space-y-2">
            {INITIAL_CHECKLIST.map((item) => {
              const checked = checklistDoneIds.includes(item.id);
              const isDeadline = item.category === 'cancel_deadline';
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => onToggleChecklist(item.id)}
                  className={`w-full text-left rounded-2xl border p-3.5 flex items-start gap-3 transition-colors ${
                    checked
                      ? 'bg-emerald-50/60 border-emerald-200'
                      : isDeadline
                      ? 'bg-rose-50/50 border-rose-200'
                      : 'bg-white border-[#EAE3D8]'
                  }`}
                >
                  {checked ? (
                    <CheckSquare className="w-5 h-5 text-emerald-600 shrink-0 mt-0.5" />
                  ) : (
                    <Square className="w-5 h-5 text-stone-400 shrink-0 mt-0.5" />
                  )}
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center flex-wrap gap-1.5">
                      {item.dueDate && (
                        <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-rose-100 text-rose-800">
                          {item.dueDate} 前
                        </span>
                      )}
                      {item.dayRef && (
                        <span className="text-[10px] font-semibold px-2 py-0.5 rounded-full bg-stone-100 text-stone-600">
                          Day {item.dayRef}
                        </span>
                      )}
                    </div>
                    <div
                      className={`text-sm font-bold mt-1 ${
                        checked ? 'line-through text-stone-400' : 'text-[#2A2622]'
                      }`}
                    >
                      {item.title}
                    </div>
                    <p className="text-xs text-stone-600 mt-0.5 leading-relaxed">
                      {item.detail}
                    </p>
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      )}

      {/* 3. CURRENCY & TAX-FREE CALCULATOR */}
      {subTab === 'currency' && (
        <div className="space-y-3.5">
          <section className="bg-white rounded-2xl border border-[#EAE3D8] p-4 space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-bold text-[#2A2622]">
                💶 歐元 ⇄ 台幣 ＆ 義大利退稅速算
              </h3>
              <label className="text-xs text-stone-500 flex items-center gap-1.5">
                匯率
                <input
                  type="number"
                  step="0.1"
                  value={eurRate}
                  onChange={(e) => onSetEurRate(Number(e.target.value) || 35.5)}
                  className="w-16 text-right font-bold text-[#2A2622] bg-[#FAF7F2] border border-[#E4DDD2] rounded-lg px-2 py-1"
                />
              </label>
            </div>

            <div>
              <label className="text-xs font-medium text-stone-500">
                輸入歐元金額（EUR €）
              </label>
              <input
                type="number"
                inputMode="decimal"
                value={eurInput}
                onChange={(e) => setEurInput(e.target.value)}
                className="w-full mt-1.5 text-2xl font-bold bg-[#FAF7F2] border border-[#E4DDD2] rounded-2xl px-4 py-3 focus:outline-none focus:border-[#C85A32]"
              />
              <div className="flex flex-wrap gap-1.5 mt-2">
                {['5', '18', '40', '100', '300', '1000'].map((val) => (
                  <button
                    key={val}
                    type="button"
                    onClick={() => setEurInput(val)}
                    className="px-2.5 py-1 rounded-lg bg-[#FAF7F2] border border-[#E4DDD2] text-xs font-semibold text-stone-700"
                  >
                    €{val}
                  </button>
                ))}
              </div>
            </div>

            <div className="grid grid-cols-2 gap-2.5">
              <div className="rounded-2xl bg-[#262320] text-white p-3.5">
                <div className="text-[11px] text-stone-300">約合台幣</div>
                <div className="text-xl font-bold mt-1">
                  NT$ {twdAmount.toLocaleString()}
                </div>
              </div>
              <div className="rounded-2xl bg-[#FDF2ED] border border-[#F2CFC1] p-3.5">
                <div className="text-[11px] text-[#9B3F1D]">
                  退稅後實付估算（約 11.5%）
                </div>
                <div className="text-xl font-bold text-[#C85A32] mt-1">
                  {taxFreeEligible
                    ? `NT$ ${estNetTwd.toLocaleString()}`
                    : '未達門檻'}
                </div>
              </div>
            </div>

            <div className="text-xs text-stone-600 bg-[#FAF7F2] rounded-xl p-3 leading-relaxed">
              {taxFreeEligible ? (
                <>
                  ✅ 單筆已達義大利退稅門檻（€70.01 起）！預估可退回約{' '}
                  <strong className="text-[#C85A32]">
                    €{estRefundEur}（約 NT$ {Math.round(estRefundEur * eurRate).toLocaleString()}）
                  </strong>
                  ，記得結帳時出示護照請店員開立退稅單！
                </>
              ) : (
                <>
                  ℹ️ 義大利同店單筆消費滿 <strong>€70.01</strong> 以上即可申請 Tax-Free 退稅（SMN 藥妝、精品街皆適用）。
                </>
              )}
            </div>
          </section>
        </div>
      )}

      {/* 4. ITALIAN PHRASES */}
      {subTab === 'phrases' && (
        <div className="space-y-3">
          <div className="flex gap-1.5 overflow-x-auto no-scrollbar -mx-4 px-4">
            {PHRASE_CATS.map((c) => (
              <button
                key={c.id}
                type="button"
                onClick={() => setPhraseCat(c.id)}
                className={`shrink-0 px-3 py-1.5 rounded-full text-xs font-semibold border ${
                  phraseCat === c.id
                    ? 'bg-[#C85A32] text-white border-[#C85A32]'
                    : 'bg-white text-stone-600 border-[#E7E0D5]'
                }`}
              >
                {c.label}
              </button>
            ))}
          </div>

          <div className="space-y-2.5">
            {ITALIAN_PHRASES.filter(
              (p) => phraseCat === 'all' || p.category === phraseCat
            ).map((p) => {
              const isEnglish = p.id === 'ph-5';
              return (
                <article
                  key={p.id}
                  className="bg-white rounded-2xl border border-[#EAE3D8] p-4 space-y-2"
                >
                  <div className="text-xs font-bold text-stone-500">{p.zh}</div>
                  <div className="text-base font-bold text-[#2A2622] leading-snug">
                    {p.it}
                  </div>
                  {p.pronunciation && (
                    <div className="text-xs text-[#C85A32] font-medium">
                      諧音：{p.pronunciation}
                    </div>
                  )}
                  {p.note && (
                    <div className="text-xs text-stone-500">{p.note}</div>
                  )}
                  <div className="flex gap-2 pt-1">
                    <button
                      type="button"
                      onClick={() =>
                        onSpeakPhrase(p.id, p.it, isEnglish ? 'en-US' : 'it-IT')
                      }
                      className="px-3 py-1.5 rounded-xl bg-[#2A2622] text-white text-xs font-semibold flex items-center gap-1.5 active:scale-95"
                    >
                      <Volume2 className="w-3.5 h-3.5" />
                      唸出來
                    </button>
                    <button
                      type="button"
                      onClick={() => onCopy(p.it, '語句文字')}
                      className="px-3 py-1.5 rounded-xl bg-[#FAF7F2] border border-[#E4DDD2] text-xs font-semibold text-stone-700 flex items-center gap-1 active:scale-95"
                    >
                      <Copy className="w-3.5 h-3.5" />
                      複製
                    </button>
                  </div>
                </article>
              );
            })}
          </div>
        </div>
      )}

      {/* 5. EMERGENCY & SETTINGS */}
      {subTab === 'emergency' && (
        <div className="space-y-3.5">
          {/* Emergency Contacts */}
          <section className="bg-white rounded-2xl border border-[#EAE3D8] p-4 space-y-2.5">
            <h3 className="text-sm font-bold text-rose-700 flex items-center gap-1.5">
              <ShieldAlert className="w-4 h-4" />
              義大利緊急救援與聯絡電話
            </h3>
            {EMERGENCY_CONTACTS.map((c) => (
              <div
                key={c.title}
                className="bg-[#FAF7F2] rounded-xl p-3 flex items-center justify-between gap-2"
              >
                <div className="min-w-0">
                  <div className="text-xs font-bold text-[#2A2622]">{c.title}</div>
                  <div className="text-[11px] text-stone-500 mt-0.5">{c.note}</div>
                </div>
                <a
                  href={`tel:${c.number.replace(/\s+/g, '')}`}
                  className="shrink-0 px-3 py-2 rounded-xl bg-rose-600 text-white text-xs font-bold flex items-center gap-1 active:scale-95"
                >
                  <PhoneCall className="w-3.5 h-3.5" />
                  {c.number}
                </a>
              </div>
            ))}
          </section>

          {/* Shared Map (shown only when configured) */}
          {TRIP_MAP_URL && (
            <a
              href={TRIP_MAP_URL}
              target="_blank"
              rel="noreferrer"
              className="w-full bg-white rounded-2xl border border-[#EAE3D8] p-4 flex items-center justify-between gap-3 active:scale-99"
            >
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-[#EDF5FB] text-[#1E6FA8] flex items-center justify-center">
                  <Map className="w-5 h-5" />
                </div>
                <div>
                  <div className="text-sm font-bold text-[#2A2622]">
                    開啟共用 Google My Maps 總地圖
                  </div>
                  <div className="text-xs text-stone-500">
                    查看所有已標記景點、飯店與美食大頭針
                  </div>
                </div>
              </div>
              <ExternalLink className="w-4 h-4 text-stone-400 shrink-0" />
            </a>
          )}

          {/* Demo Mode Simulator */}
          <section className="bg-white rounded-2xl border border-[#EAE3D8] p-4 space-y-2.5">
            <h3 className="text-sm font-bold text-[#2A2622]">
              🧪 旅途日期模擬器（行前測試「當日行程」用）
            </h3>
            <p className="text-xs text-stone-500 leading-relaxed">
              選擇任意一天即可在「行程」分頁預覽旅途當天的即時狀態與一鍵回飯店功能。
            </p>
            <div className="flex gap-2">
              <select
                value={simulatedDay ?? ''}
                onChange={(e) =>
                  onSetSimulatedDay(e.target.value ? Number(e.target.value) : null)
                }
                className="flex-1 bg-[#FAF7F2] border border-[#E4DDD2] rounded-xl px-3 py-2.5 text-xs font-semibold"
              >
                <option value="">自動判斷實際日期（行前倒數）</option>
                {TRIP_DAYS.map((d) => (
                  <option key={d.day} value={d.day}>
                    模擬 Day {d.day}（{d.date} {d.cityLabel}）
                  </option>
                ))}
              </select>
              {simulatedDay !== null && (
                <button
                  type="button"
                  onClick={() => onSetSimulatedDay(null)}
                  className="px-3 py-2 rounded-xl bg-stone-200 text-xs font-bold text-stone-700"
                >
                  重設
                </button>
              )}
            </div>
          </section>
        </div>
      )}
    </div>
  );
}
