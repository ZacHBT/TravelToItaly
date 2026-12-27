import type { PhraseItem } from '../types/trip';

export const ITALIAN_PHRASES: PhraseItem[] = [
  {
    id: 'ph-1',
    category: 'restaurant',
    zh: '您好，我們四個人，有訂位。',
    it: 'Buongiorno, siamo in quattro, abbiamo una prenotazione.',
    pronunciation: '崩揪諾，西阿莫 硬 瓜特羅，阿比阿莫 烏納 普雷諾塔齊歐內',
  },
  {
    id: 'ph-2',
    category: 'restaurant',
    zh: '請給我一瓶無氣泡水（常溫）／氣泡水。',
    it: 'Una bottiglia di acqua naturale / frizzante, per favore.',
    pronunciation: '烏納 博提利亞 迪 阿瓜 納圖拉雷 / 弗里贊泰，佩 法沃雷',
    note: '在義大利點水通常會問 naturale（無氣泡）還是 frizzante（氣泡）。',
  },
  {
    id: 'ph-3',
    category: 'restaurant',
    zh: '請結帳，我們要刷卡。',
    it: 'Il conto, per favore. Possiamo pagare con la carta?',
    pronunciation: '伊爾 孔托，佩 法沃雷。波西亞莫 帕加雷 孔 拉 卡塔？',
  },
  {
    id: 'ph-4',
    category: 'restaurant',
    zh: '請問洗手間在哪裡？',
    it: 'Mi scusi, dov’è il bagno?',
    pronunciation: '米 斯庫吉，多維 伊爾 巴紐？',
  },
  {
    id: 'ph-5',
    category: 'hotel',
    zh: '蜜月高樓層房型請求（英文範本）',
    it: 'We are on our honeymoon. Could you please arrange a high-floor room for us? Thank you!',
    note: '原試算表備註分享的訂房特殊要求寫法，點一下即可複製！',
  },
  {
    id: 'ph-6',
    category: 'hotel',
    zh: '我們可以先寄放行李嗎？',
    it: 'Possiamo lasciare i bagagli qui per favore?',
    pronunciation: '波西亞莫 拉夏雷 伊 巴加利 奎 佩 法沃雷？',
  },
  {
    id: 'ph-7',
    category: 'hotel',
    zh: '請問可以幫我們叫計程車嗎？',
    it: 'Può chiamare un taxi per noi, per favore?',
    pronunciation: '普歐 基阿馬雷 翁 塔克西 佩 諾伊，佩 法沃雷？',
  },
  {
    id: 'ph-8',
    category: 'shopping',
    zh: '請問這可以辦理退稅（Tax-Free）嗎？',
    it: 'Posso fare il Tax-Free? Ho il passaporto.',
    pronunciation: '波索 法雷 伊爾 Tax-Free？歐 伊爾 帕薩波托',
    note: '購物結帳前主動出示護照（或護照照片確認規定）請店員開立退稅單。',
  },
  {
    id: 'ph-9',
    category: 'transport',
    zh: '請問這班火車是開往羅馬／佛羅倫斯嗎？',
    it: 'Scusi, questo treno va a Roma / Firenze?',
    pronunciation: '斯庫吉，奎斯托 特雷諾 瓦 阿 羅馬 / 菲倫采？',
  },
  {
    id: 'ph-10',
    category: 'emergency',
    zh: '不好意思／請幫幫我！',
    it: 'Mi scusi! / Aiuto, per favore!',
    pronunciation: '米 斯庫吉！/ 阿優托，佩 法沃雷！',
  },
];

export const EMERGENCY_CONTACTS = [
  {
    title: '歐盟／義大利通用緊急救援（警消醫）',
    number: '112',
    note: '手機免解鎖、免 SIM 卡皆可撥打，可要求英語服務。',
  },
  {
    title: '駐義大利代表處 急難救助專線',
    number: '+39-366-8066434',
    note: '旅外國人護照遺失、遭竊或緊急事故 24 小時聯繫。',
  },
  {
    title: '駐米蘭辦事處 急難救助專線',
    number: '+39-334-3865564',
    note: '北義（米蘭、威尼斯、多洛米蒂）緊急聯絡。',
  },
  {
    title: '羅馬 The Hive Hotel 櫃檯',
    number: '+39 06 4041 2000',
    note: 'Via Torino, 6, Roma（若晚間入住可先致電通知）。',
  },
];
