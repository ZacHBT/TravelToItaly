import type { BookingStatus } from '../types/trip';

const CONFIG: Record<
  BookingStatus,
  { label: string; className: string } | null
> = {
  booked: {
    label: '已訂票',
    className: 'bg-emerald-50 text-emerald-700 border-emerald-200',
  },
  to_book: {
    label: '需預約',
    className: 'bg-blue-50 text-blue-700 border-blue-200',
  },
  queue: {
    label: '現場排隊',
    className: 'bg-amber-50 text-amber-800 border-amber-200',
  },
  reserve_table: {
    label: '建議訂位',
    className: 'bg-rose-50 text-rose-700 border-rose-200',
  },
  optional: {
    label: '二選一方案',
    className: 'bg-purple-50 text-purple-700 border-purple-200',
  },
  info: null,
};

export function StatusBadge({ status }: { status: BookingStatus }) {
  const item = CONFIG[status];
  if (!item) return null;
  return (
    <span
      className={`inline-flex items-center px-2 py-0.5 text-[11px] font-medium rounded-full border ${item.className}`}
    >
      {item.label}
    </span>
  );
}
