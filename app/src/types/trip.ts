export type CityId =
  | 'transit'
  | 'florence'
  | 'rome'
  | 'naples'
  | 'venice'
  | 'milan'
  | 'taipei';

export type BookingStatus =
  | 'booked'
  | 'to_book'
  | 'queue'
  | 'reserve_table'
  | 'optional'
  | 'info';

export type ActivityType =
  | 'transport'
  | 'sight'
  | 'food'
  | 'shopping'
  | 'tour'
  | 'hotel';

export interface ActivityItem {
  id: string;
  time?: string;
  title: string;
  type: ActivityType;
  status: BookingStatus;
  ticketPriceEur?: number;
  mapUrl?: string;
  notes?: string;
  planGroup?: 'A' | 'B';
  guideId?: string;
}

export interface GuideChapter {
  id: string;
  title: string;
  durationMin: number;
  script: string;
  audioUrl?: string;
}

export interface MustSeeHighlight {
  id: string;
  name: string;
  locationHint?: string;
  whySpecial: string;
}

export interface SightGuide {
  id: string;
  cityId: CityId;
  title: string;
  italianName?: string;
  dayRef: number;
  recommendedDuration: string;
  quickSummary: string;
  chapters: GuideChapter[];
  mustSeeList?: MustSeeHighlight[];
  photoTips?: string[];
  onSiteTips?: string[];
  funFacts?: string[];
}

export interface HotelBooking {
  id: string;
  cityId: CityId;
  cityName: string;
  name: string;
  address: string;
  phone?: string;
  checkInDate: string;
  checkOutDate: string;
  nights: number;
  checkInTime?: string;
  checkOutTime?: string;
  status: 'booked' | 'pending';
  freeCancelBefore?: string;
  confirmationCodes?: string[];
  roomFeeEurTotal?: number;
  roomFeeBreakdown?: string;
  cityTaxEurTotal?: number;
  cityTaxNote?: string;
  cityTaxIncluded?: boolean;
  mapUrl?: string;
  bookingUrl?: string;
  driveUrl?: string;
  notes?: string;
}

export interface TransportLeg {
  id: string;
  day: number;
  date: string;
  mode: 'flight' | 'train' | 'shuttle' | 'charter';
  from: string;
  to: string;
  timeWindow?: string;
  duration?: string;
  estimatedCost?: string;
  status: 'booked' | 'to_book' | 'info';
  notes?: string;
}

export interface TripDay {
  day: number;
  date: string;
  weekday: string;
  cityId: CityId;
  cityLabel: string;
  hotelId?: string;
  summary: string;
  dressCodeAlert?: string;
  activities: ActivityItem[];
}

export interface ChecklistItem {
  id: string;
  category: 'cancel_deadline' | 'ticket' | 'restaurant' | 'transport' | 'hotel';
  dayRef?: number;
  dueDate?: string;
  title: string;
  detail: string;
  defaultDone?: boolean;
}

export interface PhraseItem {
  id: string;
  category: 'restaurant' | 'hotel' | 'transport' | 'shopping' | 'emergency';
  zh: string;
  it: string;
  pronunciation?: string;
  note?: string;
}

export type NoteTag = 'diary' | 'food' | 'shopping' | 'transport' | 'change';

export interface TravelNote {
  id: string;
  createdAt: string;
  updatedAt: string;
  day?: number;
  cityId?: CityId;
  activityId?: string;
  guideId?: string;
  title: string;
  content: string;
  tags: NoteTag[];
  rating?: number;
}

export type PackingCategory =
  | 'documents'
  | 'electronics'
  | 'clothing'
  | 'health_safety'
  | 'toiletries'
  | 'shopping_misc';

export type BagType = 'carry_on' | 'checked';

export interface PackingItem {
  id: string;
  category: PackingCategory;
  name: string;
  quantity: number;
  unit: string;
  bag: BagType;
  note?: string;
  isCustom?: boolean;
}

export type MainTab = 'itinerary' | 'guide' | 'vault' | 'packing' | 'tools';
