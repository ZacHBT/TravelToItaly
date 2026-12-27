import { useState } from 'react';
import {
  Briefcase,
  CheckSquare,
  ChevronDown,
  ChevronUp,
  Eye,
  EyeOff,
  Luggage,
  Minus,
  Plus,
  RotateCcw,
  Square,
  Trash2,
} from 'lucide-react';
import {
  INITIAL_PACKING_ITEMS,
  PACKING_CATEGORY_META,
  PACKING_CATEGORY_ORDER,
} from '../data/packing';
import type { BagType, PackingCategory, PackingItem } from '../types/trip';

interface PackingPageProps {
  checkedIds: string[];
  customItems: PackingItem[];
  qtyOverrides: Record<string, number>;
  onToggleItem: (id: string) => void;
  onUpdateQty: (id: string, nextQty: number) => void;
  onAddCustomItem: (item: Omit<PackingItem, 'id' | 'isCustom'>) => void;
  onDeleteCustomItem: (id: string) => void;
  onResetChecked: () => void;
}

export function PackingPage({
  checkedIds,
  customItems,
  qtyOverrides,
  onToggleItem,
  onUpdateQty,
  onAddCustomItem,
  onDeleteCustomItem,
  onResetChecked,
}: PackingPageProps) {
  const [catFilter, setCatFilter] = useState<'all' | PackingCategory>('all');
  const [bagFilter, setBagFilter] = useState<'all' | BagType>('all');
  const [hideChecked, setHideChecked] = useState(false);
  const [collapsedCats, setCollapsedCats] = useState<PackingCategory[]>([]);
  const [showAddForm, setShowAddForm] = useState(false);

  const [newName, setNewName] = useState('');
  const [newCategory, setNewCategory] = useState<PackingCategory>('shopping_misc');
  const [newBag, setNewBag] = useState<BagType>('checked');
  const [newQty, setNewQty] = useState(1);
  const [newUnit, setNewUnit] = useState('個');
  const [newNote, setNewNote] = useState('');

  const allItems: PackingItem[] = [...customItems, ...INITIAL_PACKING_ITEMS].map(
    (item) => ({
      ...item,
      quantity: qtyOverrides[item.id] ?? item.quantity ?? 1,
      unit: item.unit || '個',
    })
  );

  const checkedCount = allItems.filter((item) => checkedIds.includes(item.id)).length;
  const totalPieceCount = allItems.reduce((sum, item) => sum + item.quantity, 0);
  const pct =
    allItems.length > 0 ? Math.round((checkedCount / allItems.length) * 100) : 0;

  const toggleCollapse = (cat: PackingCategory) => {
    setCollapsedCats((prev) =>
      prev.includes(cat) ? prev.filter((c) => c !== cat) : [...prev, cat]
    );
  };

  const handleAdd = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newName.trim()) return;
    onAddCustomItem({
      name: newName.trim(),
      category: newCategory,
      bag: newBag,
      quantity: Math.max(1, newQty),
      unit: newUnit.trim() || '個',
      note: newNote.trim() || undefined,
    });
    setNewName('');
    setNewQty(1);
    setNewUnit('個');
    setNewNote('');
    setShowAddForm(false);
  };

  const visibleCategories =
    catFilter === 'all' ? PACKING_CATEGORY_ORDER : [catFilter];

  const groupedSections = visibleCategories
    .map((cat) => {
      const catAll = allItems.filter((item) => item.category === cat);
      const catFiltered = catAll.filter((item) => {
        const matchBag = bagFilter === 'all' || item.bag === bagFilter;
        const matchHidden = !hideChecked || !checkedIds.includes(item.id);
        return matchBag && matchHidden;
      });
      const catDoneCount = catAll.filter((item) =>
        checkedIds.includes(item.id)
      ).length;
      const catPieces = catFiltered.reduce((s, i) => s + i.quantity, 0);
      return {
        category: cat,
        meta: PACKING_CATEGORY_META[cat],
        items: catFiltered,
        totalCount: catAll.length,
        doneCount: catDoneCount,
        totalPieces: catPieces,
      };
    })
    .filter((sec) => sec.items.length > 0);

  return (
    <div className="space-y-4">
      {/* Progress Hero */}
      <section className="rounded-3xl bg-gradient-to-br from-[#262320] to-[#3B342E] text-white p-5 space-y-3 shadow-sm">
        <div className="flex items-center justify-between gap-2">
          <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-amber-300">
            <Luggage className="w-4 h-4" />
            3 月義大利 17 天行李清單（1 人份基準）
          </div>
          <span className="text-xs font-bold text-white shrink-0">
            {checkedCount}/{allItems.length} 項（{pct}%）
          </span>
        </div>

        <div className="h-2.5 rounded-full bg-white/15 overflow-hidden">
          <div
            className="h-full bg-[#E38B5B] rounded-full transition-all duration-300"
            style={{ width: `${pct}%` }}
          />
        </div>

        <div className="flex items-center justify-between text-[11px] text-stone-300">
          <span>6 大分類 · 共 {allItems.length} 品項（合計 {totalPieceCount} 件）</span>
          <span>可點 ± 自由調整數量</span>
        </div>

        <div className="flex items-center gap-2 pt-0.5">
          <button
            type="button"
            onClick={() => setShowAddForm((v) => !v)}
            className="flex-1 py-2 px-3 rounded-xl bg-[#C85A32] text-white text-xs font-bold flex items-center justify-center gap-1.5 active:scale-98"
          >
            <Plus className="w-4 h-4" />
            新增自訂品項
          </button>
          <button
            type="button"
            onClick={() => setHideChecked((v) => !v)}
            className="py-2 px-3 rounded-xl bg-white/12 text-white text-xs font-semibold flex items-center gap-1 active:scale-95"
          >
            {hideChecked ? (
              <>
                <Eye className="w-3.5 h-3.5" />
                顯示全部
              </>
            ) : (
              <>
                <EyeOff className="w-3.5 h-3.5" />
                只看未帶
              </>
            )}
          </button>
          {checkedCount > 0 && (
            <button
              type="button"
              onClick={onResetChecked}
              aria-label="重置打包勾選"
              title="重置打包勾選"
              className="p-2 rounded-xl bg-white/12 text-stone-200 active:scale-95"
            >
              <RotateCcw className="w-3.5 h-3.5" />
            </button>
          )}
        </div>
      </section>

      {/* Add Custom Item Form */}
      {showAddForm && (
        <form
          onSubmit={handleAdd}
          className="bg-white rounded-2xl border border-[#E4DDD2] p-4 space-y-3 shadow-xs"
        >
          <div className="text-sm font-bold text-[#2A2622]">新增行李品項</div>
          <input
            type="text"
            value={newName}
            onChange={(e) => setNewName(e.target.value)}
            placeholder="品項名稱（例：日拋隱形眼鏡、拍立得底片）"
            className="w-full bg-[#FAF7F2] border border-[#E4DDD2] rounded-xl px-3 py-2.5 text-sm focus:outline-none focus:border-[#C85A32]"
            required
          />
          <div className="grid grid-cols-2 gap-2">
            <select
              value={newCategory}
              onChange={(e) => setNewCategory(e.target.value as PackingCategory)}
              className="bg-[#FAF7F2] border border-[#E4DDD2] rounded-xl px-2.5 py-2 text-xs font-medium"
            >
              {PACKING_CATEGORY_ORDER.map((cat) => (
                <option key={cat} value={cat}>
                  {PACKING_CATEGORY_META[cat].emoji}{' '}
                  {PACKING_CATEGORY_META[cat].label}
                </option>
              ))}
            </select>
            <select
              value={newBag}
              onChange={(e) => setNewBag(e.target.value as BagType)}
              className="bg-[#FAF7F2] border border-[#E4DDD2] rounded-xl px-2.5 py-2 text-xs font-medium"
            >
              <option value="carry_on">🎒 隨身手提登機</option>
              <option value="checked">🧳 托運行李箱</option>
            </select>
          </div>
          <div className="grid grid-cols-2 gap-2">
            <label className="flex items-center justify-between bg-[#FAF7F2] border border-[#E4DDD2] rounded-xl px-3 py-2 text-xs">
              <span className="text-stone-500 font-medium">數量</span>
              <input
                type="number"
                min={1}
                max={99}
                value={newQty}
                onChange={(e) => setNewQty(Math.max(1, Number(e.target.value) || 1))}
                className="w-14 text-right font-bold text-[#2A2622] bg-transparent focus:outline-none"
              />
            </label>
            <label className="flex items-center justify-between bg-[#FAF7F2] border border-[#E4DDD2] rounded-xl px-3 py-2 text-xs">
              <span className="text-stone-500 font-medium">單位</span>
              <input
                type="text"
                value={newUnit}
                onChange={(e) => setNewUnit(e.target.value)}
                placeholder="件/個/雙"
                className="w-16 text-right font-bold text-[#2A2622] bg-transparent focus:outline-none"
              />
            </label>
          </div>
          <input
            type="text"
            value={newNote}
            onChange={(e) => setNewNote(e.target.value)}
            placeholder="備註（選填）"
            className="w-full bg-[#FAF7F2] border border-[#E4DDD2] rounded-xl px-3 py-2 text-xs focus:outline-none focus:border-[#C85A32]"
          />
          <div className="flex justify-end gap-2">
            <button
              type="button"
              onClick={() => setShowAddForm(false)}
              className="px-3.5 py-2 rounded-xl bg-stone-100 text-xs font-semibold text-stone-600"
            >
              取消
            </button>
            <button
              type="submit"
              className="px-4 py-2 rounded-xl bg-[#2A2622] text-white text-xs font-bold"
            >
              加入清單
            </button>
          </div>
        </form>
      )}

      {/* Bag Type Switcher */}
      <div className="bg-white rounded-2xl border border-[#EAE3D8] p-1.5 grid grid-cols-3 gap-1 text-xs font-semibold">
        {[
          { id: 'all' as const, label: '全部行李' },
          { id: 'carry_on' as const, label: '🎒 手提隨身' },
          { id: 'checked' as const, label: '🧳 托運大箱' },
        ].map((opt) => (
          <button
            key={opt.id}
            type="button"
            onClick={() => setBagFilter(opt.id)}
            className={`py-2 rounded-xl transition-colors ${
              bagFilter === opt.id
                ? 'bg-[#2A2622] text-white'
                : 'text-stone-600'
            }`}
          >
            {opt.label}
          </button>
        ))}
      </div>

      {/* Category Filter Pills */}
      <div className="flex gap-1.5 overflow-x-auto no-scrollbar -mx-4 px-4">
        <button
          type="button"
          onClick={() => setCatFilter('all')}
          className={`shrink-0 px-3 py-1.5 rounded-full text-xs font-semibold border ${
            catFilter === 'all'
              ? 'bg-[#C85A32] text-white border-[#C85A32]'
              : 'bg-white text-stone-600 border-[#E7E0D5]'
          }`}
        >
          全部 6 區
        </button>
        {PACKING_CATEGORY_ORDER.map((cat) => (
          <button
            key={cat}
            type="button"
            onClick={() => setCatFilter(cat)}
            className={`shrink-0 px-3 py-1.5 rounded-full text-xs font-semibold border ${
              catFilter === cat
                ? 'bg-[#C85A32] text-white border-[#C85A32]'
                : 'bg-white text-stone-600 border-[#E7E0D5]'
            }`}
          >
            {PACKING_CATEGORY_META[cat].emoji} {PACKING_CATEGORY_META[cat].label}
          </button>
        ))}
      </div>

      {/* Grouped Category Sections */}
      <div className="space-y-3.5">
        {groupedSections.map((sec) => {
          const isCollapsed =
            catFilter === 'all' && collapsedCats.includes(sec.category);
          const secAllDone = sec.doneCount === sec.totalCount && sec.totalCount > 0;

          return (
            <section
              key={sec.category}
              className="bg-white rounded-2xl border border-[#EAE3D8] overflow-hidden shadow-xs"
            >
              {/* Section Header */}
              <button
                type="button"
                onClick={() => toggleCollapse(sec.category)}
                className="w-full px-4 py-3.5 bg-[#FAF7F2] border-b border-[#EFE8DC] flex items-center justify-between gap-2 text-left"
              >
                <div className="min-w-0">
                  <div className="flex items-center gap-2">
                    <span className="text-base">{sec.meta.emoji}</span>
                    <h2 className="text-sm font-extrabold text-[#2A2622]">
                      {sec.meta.label}
                    </h2>
                    <span
                      className={`text-[11px] font-bold px-2 py-0.5 rounded-full ${
                        secAllDone
                          ? 'bg-emerald-100 text-emerald-700'
                          : 'bg-white text-stone-600 border border-[#E4DDD2]'
                      }`}
                    >
                      {sec.doneCount}/{sec.totalCount} 項
                    </span>
                  </div>
                  <p className="text-[11px] text-stone-500 mt-0.5 truncate">
                    {sec.meta.subtitle} · 本區共 {sec.totalPieces} 件
                  </p>
                </div>
                {catFilter === 'all' &&
                  (isCollapsed ? (
                    <ChevronDown className="w-4 h-4 text-stone-400 shrink-0" />
                  ) : (
                    <ChevronUp className="w-4 h-4 text-stone-400 shrink-0" />
                  ))}
              </button>

              {/* Section Items */}
              {!isCollapsed && (
                <div className="divide-y divide-[#F2ECE3]">
                  {sec.items.map((item) => {
                    const checked = checkedIds.includes(item.id);
                    return (
                      <div
                        key={item.id}
                        className={`px-4 py-3 flex items-start gap-3 transition-colors ${
                          checked ? 'bg-emerald-50/50' : 'bg-white'
                        }`}
                      >
                        <button
                          type="button"
                          onClick={() => onToggleItem(item.id)}
                          className="flex items-start gap-2.5 flex-1 min-w-0 text-left"
                        >
                          {checked ? (
                            <CheckSquare className="w-5 h-5 text-emerald-600 shrink-0 mt-0.5" />
                          ) : (
                            <Square className="w-5 h-5 text-stone-400 shrink-0 mt-0.5" />
                          )}
                          <div className="min-w-0 flex-1">
                            <div className="flex items-center flex-wrap gap-1.5">
                              <span
                                className={`text-sm font-bold leading-snug ${
                                  checked
                                    ? 'line-through text-stone-400'
                                    : 'text-[#2A2622]'
                                }`}
                              >
                                {item.name}
                              </span>
                              <span
                                className={`text-[10px] font-semibold px-1.5 py-0.5 rounded-md inline-flex items-center gap-0.5 ${
                                  item.bag === 'carry_on'
                                    ? 'bg-sky-50 text-sky-700 border border-sky-200'
                                    : 'bg-stone-100 text-stone-600'
                                }`}
                              >
                                <Briefcase className="w-2.5 h-2.5" />
                                {item.bag === 'carry_on' ? '手提' : '托運'}
                              </span>
                            </div>
                            {item.note && (
                              <p className="text-[11px] text-stone-500 mt-1 leading-relaxed">
                                {item.note}
                              </p>
                            )}
                          </div>
                        </button>

                        {/* Quantity Stepper + Optional Delete */}
                        <div className="flex items-center gap-1 shrink-0 pt-0.5">
                          <div className="inline-flex items-center rounded-xl border border-[#E4DDD2] bg-[#FAF7F2] overflow-hidden">
                            <button
                              type="button"
                              onClick={() =>
                                onUpdateQty(item.id, Math.max(1, item.quantity - 1))
                              }
                              aria-label="減少數量"
                              className="px-1.5 py-1 text-stone-500 hover:bg-stone-200/60 active:scale-95"
                            >
                              <Minus className="w-3 h-3" />
                            </button>
                            <span className="px-1.5 text-xs font-bold text-[#2A2622] min-w-[40px] text-center">
                              {item.quantity} {item.unit}
                            </span>
                            <button
                              type="button"
                              onClick={() =>
                                onUpdateQty(item.id, Math.min(99, item.quantity + 1))
                              }
                              aria-label="增加數量"
                              className="px-1.5 py-1 text-stone-500 hover:bg-stone-200/60 active:scale-95"
                            >
                              <Plus className="w-3 h-3" />
                            </button>
                          </div>

                          {item.isCustom && (
                            <button
                              type="button"
                              onClick={() => onDeleteCustomItem(item.id)}
                              aria-label="刪除自訂品項"
                              className="p-1 text-stone-400 hover:text-rose-600"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </section>
          );
        })}

        {groupedSections.length === 0 && (
          <div className="bg-white rounded-2xl border border-[#EAE3D8] p-8 text-center space-y-1.5">
            <div className="text-2xl">🎉</div>
            <div className="text-sm font-bold text-[#2A2622]">
              {hideChecked ? '這個篩選條件下全都打包完成啦！' : '沒有符合條件的行李項目'}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
