import { useState } from 'react';
import {
  Car,
  CheckCircle2,
  Clock,
  Copy,
  ExternalLink,
  FolderOpen,
  Hotel,
  MapPin,
  Plane,
  Sparkles,
  Train,
} from 'lucide-react';
import { CITY_THEMES, HONEYMOON_REQUEST_EN } from '../data/cities';
import { HOTELS, TRANSPORT_LEGS } from '../data/hotels';
import type { TransportLeg } from '../types/trip';

interface VaultPageProps {
  onOpenAddress: (hotelId: string) => void;
  onCopy: (text: string, label: string) => void;
}

const MODE_ICON: Record<TransportLeg['mode'], typeof Train> = {
  flight: Plane,
  train: Train,
  shuttle: Car,
  charter: Car,
};

export function VaultPage({ onOpenAddress, onCopy }: VaultPageProps) {
  const [section, setSection] = useState<'hotels' | 'transport'>('hotels');

  const bookedRoomTotal = HOTELS.reduce(
    (sum, h) => sum + (h.roomFeeEurTotal ?? 0),
    0
  );
  const bookedTaxTotal = HOTELS.reduce(
    (sum, h) => sum + (h.cityTaxEurTotal ?? 0),
    0
  );

  return (
    <div className="space-y-4">
      {/* Segmented Switch */}
      <div className="bg-white rounded-2xl border border-[#EAE3D8] p-1.5 grid grid-cols-2 gap-1.5">
        <button
          type="button"
          onClick={() => setSection('hotels')}
          className={`py-2.5 rounded-xl text-xs font-bold flex items-center justify-center gap-1.5 transition-colors ${
            section === 'hotels'
              ? 'bg-[#2A2622] text-white'
              : 'text-stone-600'
          }`}
        >
          <Hotel className="w-4 h-4" />5 城住宿（{HOTELS.length}）
        </button>
        <button
          type="button"
          onClick={() => setSection('transport')}
          className={`py-2.5 rounded-xl text-xs font-bold flex items-center justify-center gap-1.5 transition-colors ${
            section === 'transport'
              ? 'bg-[#2A2622] text-white'
              : 'text-stone-600'
          }`}
        >
          <Train className="w-4 h-4" />
          跨城交通（{TRANSPORT_LEGS.length}）
        </button>
      </div>

      {section === 'hotels' ? (
        <div className="space-y-3.5">
          {/* Summary + Honeymoon Request Card */}
          <section className="rounded-2xl bg-[#262320] text-white p-4 space-y-3">
            <div className="flex items-center justify-between text-xs text-stone-300">
              <span>已記錄 4 城住宿（2 間房合計）</span>
              <span className="text-amber-300 font-bold">14 晚義大利住宿</span>
            </div>
            <div className="grid grid-cols-2 gap-2.5">
              <div className="bg-white/10 rounded-xl p-3">
                <div className="text-[11px] text-stone-300">已記房費合計</div>
                <div className="text-lg font-bold mt-0.5">
                  €{bookedRoomTotal.toLocaleString('en-US', { minimumFractionDigits: 1 })}
                </div>
              </div>
              <div className="bg-white/10 rounded-xl p-3">
                <div className="text-[11px] text-stone-300">現場城市稅合計</div>
                <div className="text-lg font-bold text-amber-200 mt-0.5">
                  €{bookedTaxTotal}
                </div>
              </div>
            </div>
            <button
              type="button"
              onClick={() => onCopy(HONEYMOON_REQUEST_EN, '蜜月高樓層英文請求')}
              className="w-full py-2.5 px-3 rounded-xl bg-white/12 hover:bg-white/20 text-xs font-medium flex items-center justify-between gap-2 text-left active:scale-98"
            >
              <span className="flex items-center gap-1.5 truncate">
                <Sparkles className="w-3.5 h-3.5 text-amber-300 shrink-0" />
                一鍵複製「蜜月高樓層房」英文備註
              </span>
              <Copy className="w-3.5 h-3.5 shrink-0 text-stone-300" />
            </button>
          </section>

          {/* Hotel Cards */}
          {HOTELS.map((hotel) => {
            const theme = CITY_THEMES[hotel.cityId];
            return (
              <article
                key={hotel.id}
                className="bg-white rounded-2xl border border-[#EAE3D8] p-4 shadow-xs space-y-3"
              >
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <div className="flex items-center flex-wrap gap-1.5">
                      <span
                        className="text-[11px] font-bold px-2 py-0.5 rounded-full text-white"
                        style={{ backgroundColor: theme.accent }}
                      >
                        {theme.emoji} {hotel.cityName} · {hotel.nights} 晚
                      </span>
                      {hotel.status === 'booked' ? (
                        <span className="text-[11px] font-semibold px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200 inline-flex items-center gap-1">
                          <CheckCircle2 className="w-3 h-3" />
                          已訂房
                        </span>
                      ) : (
                        <span className="text-[11px] font-semibold px-2 py-0.5 rounded-full bg-amber-50 text-amber-800 border border-amber-200">
                          訂單待補齊
                        </span>
                      )}
                    </div>
                    <h3 className="text-base font-bold text-[#2A2622] mt-1.5">
                      {hotel.name}
                    </h3>
                    <div className="text-xs text-stone-500 mt-0.5">
                      {hotel.checkInDate} → {hotel.checkOutDate}
                    </div>
                  </div>
                </div>

                {/* Check-in / Check-out & Cancellation */}
                <div className="bg-[#FAF7F2] rounded-xl p-3 space-y-1.5 text-xs">
                  <div className="flex items-start gap-2 text-stone-700">
                    <Clock className="w-3.5 h-3.5 text-stone-400 shrink-0 mt-0.5" />
                    <div>
                      <div>入住：{hotel.checkInTime ?? '待確認'}</div>
                      <div>退房：{hotel.checkOutTime ?? '待確認'}</div>
                    </div>
                  </div>
                  {hotel.freeCancelBefore && (
                    <div className="text-rose-700 font-semibold pt-1">
                      ⏰ 免費取消期限：{hotel.freeCancelBefore} 前
                    </div>
                  )}
                  {hotel.roomFeeBreakdown && (
                    <div className="text-stone-700 pt-1">
                      💶 房費：{hotel.roomFeeBreakdown}
                    </div>
                  )}
                  {hotel.cityTaxNote && (
                    <div className="text-stone-700">
                      🏛️ 城市稅：{hotel.cityTaxNote}
                    </div>
                  )}
                </div>

                {/* Confirmation codes */}
                {hotel.confirmationCodes && hotel.confirmationCodes.length > 0 && (
                  <div className="flex flex-wrap gap-1.5">
                    {hotel.confirmationCodes.map((code) => (
                      <button
                        key={code}
                        type="button"
                        onClick={() => onCopy(code.split(' ')[0], '訂房確認號')}
                        className="px-2.5 py-1.5 rounded-lg bg-emerald-50 border border-emerald-200 text-[11px] font-mono font-semibold text-emerald-900 flex items-center gap-1.5 active:scale-95"
                      >
                        {code}
                        <Copy className="w-3 h-3 text-emerald-700" />
                      </button>
                    ))}
                  </div>
                )}

                {hotel.notes && (
                  <p className="text-xs text-stone-600 leading-relaxed">
                    {hotel.notes}
                  </p>
                )}

                {/* Action buttons */}
                <div className="flex flex-wrap gap-2 pt-1">
                  <button
                    type="button"
                    onClick={() => onOpenAddress(hotel.id)}
                    className="flex-1 min-w-[130px] py-2.5 px-3 rounded-xl bg-[#2A2622] text-white text-xs font-semibold active:scale-95"
                  >
                    大字地址（給司機）
                  </button>
                  {hotel.mapUrl && (
                    <a
                      href={hotel.mapUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="py-2.5 px-3 rounded-xl bg-[#FAF7F2] border border-[#E4DDD2] text-xs font-semibold text-[#3C352E] flex items-center gap-1 active:scale-95"
                    >
                      <MapPin className="w-3.5 h-3.5" />
                      地圖
                    </a>
                  )}
                  {hotel.driveUrl && (
                    <a
                      href={hotel.driveUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="py-2.5 px-3 rounded-xl bg-[#FAF7F2] border border-[#E4DDD2] text-xs font-semibold text-[#3C352E] flex items-center gap-1 active:scale-95"
                    >
                      <FolderOpen className="w-3.5 h-3.5" />
                      訂單 PDF
                    </a>
                  )}
                  {hotel.bookingUrl && !hotel.driveUrl && (
                    <a
                      href={hotel.bookingUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="py-2.5 px-3 rounded-xl bg-[#FAF7F2] border border-[#E4DDD2] text-xs font-semibold text-[#3C352E] flex items-center gap-1 active:scale-95"
                    >
                      <ExternalLink className="w-3.5 h-3.5" />
                      訂房網
                    </a>
                  )}
                </div>
              </article>
            );
          })}
        </div>
      ) : (
        <div className="space-y-3">
          {TRANSPORT_LEGS.map((leg) => {
            const Icon = MODE_ICON[leg.mode];
            return (
              <article
                key={leg.id}
                className="bg-white rounded-2xl border border-[#EAE3D8] p-4 shadow-xs space-y-2"
              >
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <div className="w-8 h-8 rounded-xl bg-[#FAF7F2] border border-[#E7E0D5] flex items-center justify-center text-[#C85A32]">
                      <Icon className="w-4 h-4" />
                    </div>
                    <div>
                      <div className="text-xs font-bold text-[#2A2622]">
                        Day {leg.day} · {leg.date}
                      </div>
                      {leg.timeWindow && (
                        <div className="text-[11px] text-stone-500">
                          {leg.timeWindow}
                        </div>
                      )}
                    </div>
                  </div>
                  <span
                    className={`text-[11px] font-semibold px-2.5 py-0.5 rounded-full border ${
                      leg.status === 'booked'
                        ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                        : 'bg-blue-50 text-blue-700 border-blue-200'
                    }`}
                  >
                    {leg.status === 'booked' ? '已訂妥' : '待購票／預訂'}
                  </span>
                </div>

                <div className="bg-[#FAF7F2] rounded-xl px-3 py-2.5 text-sm font-bold text-[#2A2622]">
                  {leg.from} → {leg.to}
                </div>

                <div className="flex items-center flex-wrap gap-2 text-[11px] text-stone-500">
                  {leg.duration && <span>⏱️ {leg.duration}</span>}
                  {leg.estimatedCost && <span>💶 {leg.estimatedCost}</span>}
                </div>

                {leg.notes && (
                  <p className="text-xs text-stone-600 leading-relaxed">
                    {leg.notes}
                  </p>
                )}
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}
