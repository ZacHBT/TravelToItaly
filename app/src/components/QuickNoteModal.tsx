import { useEffect, useState } from 'react';
import { Star, Trash2, X } from 'lucide-react';
import type { CityId, NoteTag, TravelNote } from '../types/trip';

export const NOTE_TAG_META: Record<NoteTag, { label: string; emoji: string }> = {
  diary: { label: '蜜月日記', emoji: '💍' },
  food: { label: '美食評價', emoji: '🍝' },
  shopping: { label: '購物清單', emoji: '🛍️' },
  transport: { label: '交通備忘', emoji: '🚄' },
  change: { label: '臨時調整', emoji: '📌' },
};

export interface NoteDraftContext {
  editingNote?: TravelNote;
  day?: number;
  cityId?: CityId;
  activityId?: string;
  guideId?: string;
  defaultTitle?: string;
  defaultTags?: NoteTag[];
}

interface QuickNoteModalProps {
  context: NoteDraftContext | null;
  onClose: () => void;
  onSave: (note: Omit<TravelNote, 'id' | 'createdAt' | 'updatedAt'>, existingId?: string) => void;
  onDelete?: (id: string) => void;
}

export function QuickNoteModal({
  context,
  onClose,
  onSave,
  onDelete,
}: QuickNoteModalProps) {
  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
  const [day, setDay] = useState<number | ''>('');
  const [tags, setTags] = useState<NoteTag[]>(['diary']);
  const [rating, setRating] = useState<number>(0);

  useEffect(() => {
    if (!context) return;
    if (context.editingNote) {
      setTitle(context.editingNote.title);
      setContent(context.editingNote.content);
      setDay(context.editingNote.day ?? '');
      setTags(context.editingNote.tags.length ? context.editingNote.tags : ['diary']);
      setRating(context.editingNote.rating ?? 0);
    } else {
      setTitle(context.defaultTitle ?? '');
      setContent('');
      setDay(context.day ?? '');
      setTags(context.defaultTags ?? ['diary']);
      setRating(0);
    }
  }, [context]);

  if (!context) return null;

  const toggleTag = (tag: NoteTag) => {
    setTags((prev) =>
      prev.includes(tag)
        ? prev.length > 1
          ? prev.filter((t) => t !== tag)
          : prev
        : [...prev, tag]
    );
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() && !content.trim()) return;
    onSave(
      {
        title: title.trim() || '義大利旅行筆記',
        content: content.trim(),
        day: day === '' ? undefined : Number(day),
        cityId: context.editingNote?.cityId ?? context.cityId,
        activityId: context.editingNote?.activityId ?? context.activityId,
        guideId: context.editingNote?.guideId ?? context.guideId,
        tags,
        rating: rating > 0 ? rating : undefined,
      },
      context.editingNote?.id
    );
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-[2px] flex items-end sm:items-center justify-center">
      <form
        onSubmit={handleSubmit}
        className="w-full max-w-md bg-[#FAF7F2] rounded-t-3xl sm:rounded-3xl p-5 space-y-4 max-h-[90vh] overflow-y-auto shadow-2xl safe-bottom"
      >
        <div className="flex items-center justify-between">
          <h3 className="text-base font-bold text-[#2A2622]">
            {context.editingNote ? '編輯旅遊筆記' : '寫一筆旅遊筆記'}
          </h3>
          <button
            type="button"
            onClick={onClose}
            className="w-9 h-9 rounded-full bg-white border border-[#E9E2D8] flex items-center justify-center"
            aria-label="關閉"
          >
            <X className="w-4 h-4 text-stone-600" />
          </button>
        </div>

        <div className="space-y-3">
          <div className="flex gap-2">
            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="標題（例：Trattoria Zà Zà 必點筆記）"
              className="flex-1 bg-white border border-[#E4DDD2] rounded-xl px-3.5 py-2.5 text-sm focus:outline-none focus:border-[#C85A32]"
              required
            />
            <select
              value={day}
              onChange={(e) => setDay(e.target.value ? Number(e.target.value) : '')}
              className="w-24 bg-white border border-[#E4DDD2] rounded-xl px-2.5 py-2.5 text-sm focus:outline-none focus:border-[#C85A32]"
            >
              <option value="">不限日</option>
              {Array.from({ length: 17 }, (_, i) => i + 1).map((d) => (
                <option key={d} value={d}>
                  Day {d}
                </option>
              ))}
            </select>
          </div>

          <textarea
            value={content}
            onChange={(e) => setContent(e.target.value)}
            rows={5}
            placeholder="寫下心得、推薦菜色、高鐵月台、代買清單或蜜月小日記…（離線也會自動保存）"
            className="w-full bg-white border border-[#E4DDD2] rounded-xl px-3.5 py-3 text-sm leading-relaxed focus:outline-none focus:border-[#C85A32]"
            required
          />

          <div>
            <div className="text-xs font-medium text-stone-500 mb-1.5">標籤分類</div>
            <div className="flex flex-wrap gap-1.5">
              {(Object.keys(NOTE_TAG_META) as NoteTag[]).map((tag) => {
                const active = tags.includes(tag);
                return (
                  <button
                    key={tag}
                    type="button"
                    onClick={() => toggleTag(tag)}
                    className={`px-2.5 py-1.5 rounded-full text-xs font-medium border transition-colors ${
                      active
                        ? 'bg-[#C85A32] text-white border-[#C85A32]'
                        : 'bg-white text-stone-600 border-[#E4DDD2]'
                    }`}
                  >
                    {NOTE_TAG_META[tag].emoji} {NOTE_TAG_META[tag].label}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="flex items-center justify-between bg-white border border-[#E4DDD2] rounded-xl px-3.5 py-2.5">
            <span className="text-xs font-medium text-stone-600">
              評價星星（選填）
            </span>
            <div className="flex items-center gap-1">
              {[1, 2, 3, 4, 5].map((n) => (
                <button
                  key={n}
                  type="button"
                  onClick={() => setRating((prev) => (prev === n ? 0 : n))}
                  className="p-1"
                  aria-label={`${n} 顆星`}
                >
                  <Star
                    className={`w-5 h-5 ${
                      n <= rating
                        ? 'text-amber-400 fill-amber-400'
                        : 'text-stone-300'
                    }`}
                  />
                </button>
              ))}
            </div>
          </div>
        </div>

        <div className="flex items-center gap-2 pt-1">
          {context.editingNote && onDelete && (
            <button
              type="button"
              onClick={() => {
                onDelete(context.editingNote!.id);
                onClose();
              }}
              className="px-3.5 py-3 rounded-xl bg-rose-50 text-rose-600 border border-rose-200 text-sm font-medium flex items-center gap-1.5 active:scale-95"
            >
              <Trash2 className="w-4 h-4" />
              刪除
            </button>
          )}
          <button
            type="submit"
            className="flex-1 py-3 rounded-xl bg-[#2A2622] text-white text-sm font-semibold active:scale-98"
          >
            儲存筆記
          </button>
        </div>
      </form>
    </div>
  );
}
