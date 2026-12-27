import {
  Briefcase,
  CalendarDays,
  Headphones,
  Luggage,
  Wrench,
} from 'lucide-react';
import type { MainTab } from '../types/trip';

interface BottomNavProps {
  activeTab: MainTab;
  onChange: (tab: MainTab) => void;
  accentColor: string;
}

const TABS: { id: MainTab; label: string; Icon: typeof CalendarDays }[] = [
  { id: 'itinerary', label: '行程', Icon: CalendarDays },
  { id: 'guide', label: '導覽', Icon: Headphones },
  { id: 'vault', label: '住宿票券', Icon: Briefcase },
  { id: 'packing', label: '行李', Icon: Luggage },
  { id: 'tools', label: '工具', Icon: Wrench },
];

export function BottomNav({ activeTab, onChange, accentColor }: BottomNavProps) {
  return (
    <nav className="fixed bottom-0 inset-x-0 z-40 bg-white/95 backdrop-blur-md border-t border-[#E9E2D8] safe-bottom">
      <div className="max-w-md mx-auto grid grid-cols-5">
        {TABS.map(({ id, label, Icon }) => {
          const active = activeTab === id;
          return (
            <button
              key={id}
              type="button"
              onClick={() => onChange(id)}
              className="flex flex-col items-center justify-center py-2.5 gap-1 min-h-[56px] transition-colors active:scale-95"
              style={{ color: active ? accentColor : '#8A8178' }}
            >
              <Icon className="w-5 h-5" strokeWidth={active ? 2.3 : 1.8} />
              <span
                className={`text-[11px] leading-none ${
                  active ? 'font-semibold' : 'font-medium'
                }`}
              >
                {label}
              </span>
            </button>
          );
        })}
      </div>
    </nav>
  );
}
