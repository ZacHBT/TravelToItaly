import type { CityId } from '../types/trip';

export interface CityTheme {
  id: CityId;
  name: string;
  enName: string;
  accent: string;
  softBg: string;
  border: string;
  text: string;
  emoji: string;
}

export const CITY_THEMES: Record<CityId, CityTheme> = {
  transit: {
    id: 'transit',
    name: '飛航中',
    enName: 'Flight',
    accent: '#5C6B7A',
    softBg: '#F1F4F7',
    border: '#D5DEE6',
    text: '#3F4C59',
    emoji: '✈️',
  },
  florence: {
    id: 'florence',
    name: '佛羅倫斯',
    enName: 'Firenze',
    accent: '#C85A32',
    softBg: '#FDF2ED',
    border: '#F2CFC1',
    text: '#9B3F1D',
    emoji: '🏛️',
  },
  rome: {
    id: 'rome',
    name: '羅馬',
    enName: 'Roma',
    accent: '#9E3B33',
    softBg: '#FBF0EF',
    border: '#EAC5C2',
    text: '#7B2922',
    emoji: '🏟️',
  },
  naples: {
    id: 'naples',
    name: '拿坡里',
    enName: 'Napoli',
    accent: '#1E6FA8',
    softBg: '#EDF5FB',
    border: '#C1DCF0',
    text: '#14517D',
    emoji: '🍕',
  },
  venice: {
    id: 'venice',
    name: '威尼斯',
    enName: 'Venezia',
    accent: '#1B7F79',
    softBg: '#ECF7F6',
    border: '#BCE3E0',
    text: '#125B57',
    emoji: '🚤',
  },
  milan: {
    id: 'milan',
    name: '米蘭',
    enName: 'Milano',
    accent: '#2C2F36',
    softBg: '#F2F3F5',
    border: '#D4D7DD',
    text: '#1E2025',
    emoji: '🛍️',
  },
  taipei: {
    id: 'taipei',
    name: '台北',
    enName: 'Taipei',
    accent: '#4F6D5A',
    softBg: '#EFF5F1',
    border: '#C9DDCE',
    text: '#334B3C',
    emoji: '🏠',
  },
};

export const TRIP_MAP_URL = '';

export const HONEYMOON_REQUEST_EN =
  'We are on our honeymoon. Could you please arrange a high-floor room for us? Thank you!';
