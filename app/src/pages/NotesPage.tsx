import { useState } from 'react';
import { Download, Plus, Search, Star } from 'lucide-react';
import { CITY_THEMES } from '../data/cities';
import { NOTE_TAG_META } from '../components/QuickNoteModal';
import type { NoteDraftContext } from '../components/QuickNoteModal';
import type { NoteTag, TravelNote } from '../types/trip';

interface NotesPageProps {
  notes: TravelNote[];
  onOpenNoteModal: (ctx: NoteDraftContext) => void;
  onExportMarkdown: () => void;
}

export function NotesPage({
  notes,
  onOpenNoteModal,
  onExportMarkdown,
}: NotesPageProps) {
  const [tagFilter, setTagFilter] = useState<'all' | NoteTag>('all');
  const [query, setQuery] = useState('');

  const filtered = notes
    .filter((n) => {
      const matchTag = tagFilter === 'all' || n.tags.includes(tagFilter);
      const q = query.trim().toLowerCase();
      const matchQuery =
        !q ||
        n.title.toLowerCase().includes(q) ||
        n.content.toLowerCase().includes(q);
      return matchTag && matchQuery;
    })
    .sort((a, b) => b.updatedAt.localeCompare(a.updatedAt));

  return (
    <div className="space-y-3.5">
      {/* Header Actions */}
      <div className="flex items-center gap-2">
        <button
          type="button"
          onClick={() => onOpenNoteModal({ defaultTags: ['diary'] })}
          className="flex-1 py-2.5 px-4 rounded-2xl bg-[#C85A32] text-white text-xs font-bold flex items-center justify-center gap-1.5 active:scale-98 shadow-xs"
        >
          <Plus className="w-4 h-4" />
          新增旅遊筆記
        </button>
        <button
          type="button"
          onClick={onExportMarkdown}
          disabled={notes.length === 0}
          className="py-2.5 px-3.5 rounded-2xl bg-white border border-[#E4DDD2] disabled:opacity-40 text-xs font-semibold text-[#2A2622] flex items-center gap-1.5 active:scale-95"
        >
          <Download className="w-3.5 h-3.5" />
          匯出遊記 .md
        </button>
      </div>

      {/* Search */}
      <div className="relative">
        <Search className="w-4 h-4 text-stone-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
        <input
          type="text"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="搜尋筆記關鍵字（餐廳、伴手禮、月台…）"
          className="w-full bg-white border border-[#E7E0D5] rounded-2xl pl-10 pr-4 py-2.5 text-sm focus:outline-none focus:border-[#C85A32]"
        />
      </div>

      {/* Tag Pills */}
      <div className="flex gap-1.5 overflow-x-auto no-scrollbar -mx-4 px-4">
        <button
          type="button"
          onClick={() => setTagFilter('all')}
          className={`shrink-0 px-3 py-1.5 rounded-full text-xs font-semibold border ${
            tagFilter === 'all'
              ? 'bg-[#2A2622] text-white border-[#2A2622]'
              : 'bg-white text-stone-600 border-[#E7E0D5]'
          }`}
        >
          全部（{notes.length}）
        </button>
        {(Object.keys(NOTE_TAG_META) as NoteTag[]).map((tag) => {
          const active = tagFilter === tag;
          return (
            <button
              key={tag}
              type="button"
              onClick={() => setTagFilter(tag)}
              className={`shrink-0 px-3 py-1.5 rounded-full text-xs font-semibold border ${
                active
                  ? 'bg-[#2A2622] text-white border-[#2A2622]'
                  : 'bg-white text-stone-600 border-[#E7E0D5]'
              }`}
            >
              {NOTE_TAG_META[tag].emoji} {NOTE_TAG_META[tag].label}
            </button>
          );
        })}
      </div>

      {/* Notes List */}
      {filtered.length === 0 ? (
        <div className="bg-white rounded-2xl border border-[#EAE3D8] p-8 text-center space-y-2">
          <div className="text-2xl">📝</div>
          <div className="text-sm font-bold text-[#2A2622]">
            {notes.length === 0 ? '還沒有任何旅遊筆記' : '找不到符合條件的筆記'}
          </div>
          <p className="text-xs text-stone-500 leading-relaxed">
            在高鐵上、餐廳裡或看完名畫時隨時記一筆，所有筆記皆離線保存於手機，回台還能一鍵匯出成義大利蜜月遊記！
          </p>
        </div>
      ) : (
        <div className="space-y-2.5">
          {filtered.map((note) => {
            const theme = note.cityId ? CITY_THEMES[note.cityId] : null;
            return (
              <button
                key={note.id}
                type="button"
                onClick={() => onOpenNoteModal({ editingNote: note })}
                className="w-full text-left bg-white rounded-2xl border border-[#EAE3D8] p-4 shadow-xs space-y-2 active:scale-99"
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="flex items-center flex-wrap gap-1.5">
                    {note.day && (
                      <span
                        className="text-[10px] font-bold px-2 py-0.5 rounded-full text-white"
                        style={{ backgroundColor: theme?.accent ?? '#5C6B7A' }}
                      >
                        Day {note.day}
                        {theme ? ` · ${theme.name}` : ''}
                      </span>
                    )}
                    {note.tags.map((t) => (
                      <span
                        key={t}
                        className="text-[10px] font-medium px-2 py-0.5 rounded-full bg-[#FAF7F2] text-stone-600 border border-[#E7E0D5]"
                      >
                        {NOTE_TAG_META[t].emoji} {NOTE_TAG_META[t].label}
                      </span>
                    ))}
                  </div>
                  {note.rating && (
                    <span className="inline-flex items-center gap-0.5 text-xs font-bold text-amber-500 shrink-0">
                      <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-400" />
                      {note.rating}
                    </span>
                  )}
                </div>

                <div className="text-sm font-bold text-[#2A2622]">{note.title}</div>
                <p className="text-xs text-stone-600 leading-relaxed whitespace-pre-line line-clamp-4">
                  {note.content}
                </p>
                <div className="text-[10px] text-stone-400 pt-1">
                  更新於 {new Date(note.updatedAt).toLocaleString('zh-TW')}
                </div>
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}
