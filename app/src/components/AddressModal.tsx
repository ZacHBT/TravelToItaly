import { Copy, ExternalLink, Phone, X } from 'lucide-react';
import type { HotelBooking } from '../types/trip';

interface AddressModalProps {
  hotel: HotelBooking | null;
  onClose: () => void;
  onCopy: (text: string, label: string) => void;
}

export function AddressModal({ hotel, onClose, onCopy }: AddressModalProps) {
  if (!hotel) return null;

  return (
    <div className="fixed inset-0 z-50 bg-[#1B1917]/95 text-white flex flex-col justify-between p-6 safe-top safe-bottom">
      <div className="flex items-center justify-between">
        <span className="text-xs tracking-widest uppercase text-amber-300 font-semibold">
          TAXI / DRIVER CARD · 給司機看
        </span>
        <button
          type="button"
          onClick={onClose}
          className="w-10 h-10 rounded-full bg-white/10 flex items-center justify-center active:scale-95"
          aria-label="關閉"
        >
          <X className="w-5 h-5" />
        </button>
      </div>

      <div className="my-auto py-8 space-y-5">
        <div className="text-sm text-stone-300">
          Per favore, mi porti a questo hotel（請載我到這間飯店）：
        </div>
        <h2 className="text-3xl font-bold leading-tight tracking-tight text-white">
          {hotel.name}
        </h2>
        <div className="text-2xl font-medium leading-snug text-amber-200 break-words">
          {hotel.address}
        </div>
        {hotel.phone && (
          <a
            href={`tel:${hotel.phone.replace(/\s+/g, '')}`}
            className="inline-flex items-center gap-2 text-base text-stone-200 underline underline-offset-4"
          >
            <Phone className="w-4 h-4" />
            {hotel.phone}
          </a>
        )}
      </div>

      <div className="grid grid-cols-2 gap-3 max-w-md w-full mx-auto">
        <button
          type="button"
          onClick={() => onCopy(`${hotel.name}, ${hotel.address}`, '飯店地址')}
          className="py-3.5 px-4 rounded-2xl bg-white/15 font-semibold text-sm flex items-center justify-center gap-2 active:scale-95"
        >
          <Copy className="w-4 h-4" />
          複製地址
        </button>
        {hotel.mapUrl && (
          <a
            href={hotel.mapUrl}
            target="_blank"
            rel="noreferrer"
            className="py-3.5 px-4 rounded-2xl bg-[#C85A32] font-semibold text-sm flex items-center justify-center gap-2 active:scale-95"
          >
            <ExternalLink className="w-4 h-4" />
            Google Maps
          </a>
        )}
      </div>
    </div>
  );
}
