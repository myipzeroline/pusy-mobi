/*
 * Sample content for the lobby. Replace with real data from the pussy888 agent API.
 * Game titles are examples; game art uses Microsoft Fluent Emoji 3D (MIT) as stand-ins.
 */

export type GameTag = "hot" | "new" | "jackpot";

export type Game = {
  id: string;
  name: string;
  /** file name in /public/emoji without extension */
  art: string;
  /** OKLCH hue for the tile background */
  hue: number;
  tags: GameTag[];
  rtp: number;
  volatility: "ต่ำ" | "กลาง" | "สูง";
  maxWin: number;
  lines: string;
  blurb: string;
};

export const GAMES: Game[] = [
  { id: "great-blue", name: "Great Blue", art: "spouting-whale", hue: 245, tags: ["hot", "jackpot"], rtp: 96.0, volatility: "สูง", maxWin: 5000, lines: "25 ไลน์", blurb: "ฟรีสปินสูงสุด 33 รอบ ตัวคูณสูงสุด x15 ใต้ทะเลลึก" },
  { id: "dolphin-reef", name: "Dolphin Reef", art: "dolphin", hue: 200, tags: ["hot"], rtp: 95.8, volatility: "กลาง", maxWin: 2500, lines: "20 ไลน์", blurb: "โลมาเป็นไวลด์ คูณสองทุกไลน์ที่ชนะ" },
  { id: "panther-moon", name: "Panther Moon", art: "leopard", hue: 300, tags: ["hot"], rtp: 96.4, volatility: "สูง", maxWin: 3000, lines: "15 ไลน์", blurb: "เสือดำใต้แสงจันทร์ ฟรีสปินคูณสาม" },
  { id: "safari-heat", name: "Safari Heat", art: "lion", hue: 65, tags: ["hot"], rtp: 96.2, volatility: "กลาง", maxWin: 2000, lines: "25 ไลน์", blurb: "ซาฟารีกลางแดด ได้ฟรีสปินครั้งละ 10 รอบ" },
  { id: "thai-paradise", name: "Thai Paradise", art: "elephant", hue: 175, tags: ["hot"], rtp: 96.3, volatility: "กลาง", maxWin: 2400, lines: "25 ไลน์", blurb: "ช้างไทยนำโชค ฟรีสปินพร้อมตัวคูณ" },
  { id: "highway-kings", name: "Highway Kings", art: "racing-car", hue: 95, tags: ["hot"], rtp: 95.5, volatility: "ต่ำ", maxWin: 1000, lines: "9 ไลน์", blurb: "สล็อตคลาสสิก 9 ไลน์ เล่นง่าย จ่ายถี่" },
  { id: "bonus-bears", name: "Bonus Bears", art: "bear", hue: 55, tags: ["hot"], rtp: 95.9, volatility: "กลาง", maxWin: 2000, lines: "25 ไลน์", blurb: "หมีขโมยน้ำผึ้ง โบนัสเกมเข้าง่าย" },
  { id: "fortune-panda", name: "Fortune Panda", art: "panda", hue: 145, tags: ["new", "hot"], rtp: 96.5, volatility: "กลาง", maxWin: 2800, lines: "30 ไลน์", blurb: "แพนด้านำโชค ฟรีสปินพร้อมไวลด์เพิ่ม" },
  { id: "fa-fa-fa", name: "Fa Fa Fa", art: "red-envelope", hue: 25, tags: ["hot"], rtp: 95.4, volatility: "ต่ำ", maxWin: 888, lines: "1 ไลน์", blurb: "สล็อต 3 รีลคลาสสิก ไลน์เดียว" },
  { id: "wukong", name: "Wukong", art: "monkey-face", hue: 35, tags: ["new", "jackpot"], rtp: 96.6, volatility: "สูง", maxWin: 8888, lines: "50 ไลน์", blurb: "ราชาวานร ฟรีสปินพร้อมตัวคูณต่อเนื่อง" },
  { id: "dragon-gold", name: "Dragon Gold", art: "dragon", hue: 160, tags: ["new", "jackpot"], rtp: 96.4, volatility: "สูง", maxWin: 6600, lines: "243 วิธีชนะ", blurb: "มังกรทอง ไวลด์ขยายเต็มรีล" },
  { id: "lucky-tiger", name: "Lucky Tiger", art: "tiger-face", hue: 50, tags: ["new"], rtp: 96.2, volatility: "กลาง", maxWin: 3500, lines: "25 ไลน์", blurb: "เสือทองนำโชค ฟรีสปินสูงสุด 25 รอบ" },
  { id: "wild-fox", name: "Wild Fox", art: "fox", hue: 40, tags: ["new"], rtp: 95.9, volatility: "กลาง", maxWin: 2200, lines: "20 ไลน์", blurb: "จิ้งจอกเจ้าเล่ห์ ไวลด์ย้ายตำแหน่งทุกสปิน" },
  { id: "monkey-thunderbolt", name: "Monkey Thunderbolt", art: "monkey", hue: 285, tags: ["jackpot"], rtp: 96.1, volatility: "สูง", maxWin: 6000, lines: "25 ไลน์", blurb: "สายฟ้าฟาด ไวลด์ขยายเต็มรีล" },
  { id: "god-of-wealth", name: "God of Wealth", art: "money-bag", hue: 85, tags: ["jackpot"], rtp: 96.0, volatility: "สูง", maxWin: 5888, lines: "243 วิธีชนะ", blurb: "เทพเจ้าแห่งโชคลาภ ลุ้นแจ็คพอตสะสม" },
  { id: "captains-treasure", name: "Captain's Treasure", art: "parrot", hue: 225, tags: [], rtp: 95.7, volatility: "กลาง", maxWin: 1500, lines: "9 ไลน์", blurb: "ล่าสมบัติโจรสลัด เปิดแผนที่รับโบนัส" },
  { id: "golden-tour", name: "Golden Tour", art: "flag-in-hole", hue: 130, tags: [], rtp: 95.6, volatility: "ต่ำ", maxWin: 1200, lines: "5 ไลน์", blurb: "ออกรอบกอล์ฟ เลือกหลุมลุ้นโบนัส" },
  { id: "pharaohs-gold", name: "Pharaoh's Gold", art: "amphora", hue: 75, tags: [], rtp: 95.8, volatility: "กลาง", maxWin: 2000, lines: "20 ไลน์", blurb: "สมบัติฟาโรห์ ปลดล็อกโบนัสพีระมิด" },
  { id: "halloween-fortune", name: "Halloween Fortune", art: "jack-o-lantern", hue: 45, tags: [], rtp: 95.9, volatility: "กลาง", maxWin: 2500, lines: "25 ไลน์", blurb: "ฟักทองนำโชค ฟรีสปินคืนวันฮาโลวีน" },
];

export type PromoSlide = {
  id: string;
  tag: string;
  title: string;
  body: string;
  cta: string;
  /** "register" opens the sign-up sheet for guests and links to /promotions for members */
  action: { kind: "register" } | { kind: "link"; href: string };
  tone: "ruby" | "wine" | "gold" | "plum";
  art: { main: string; accent: string };
};

export const PROMO_SLIDES: PromoSlide[] = [
  { id: "welcome", tag: "สมาชิกใหม่", title: "โบนัสต้อนรับ 100%", body: "ฝากครั้งแรก ฿100 รับเพิ่มอีก ฿100 ทำเทิร์น 3 เท่า", cta: "รับโบนัส", action: { kind: "register" }, tone: "ruby", art: { main: "money-bag", accent: "coin" } },
  { id: "cashback", tag: "ทุกวัน", title: "คืนยอดเสีย 10%", body: "ยอดเสียของเมื่อวาน คืนเป็นเครดิตทุกเช้า 10 โมง", cta: "ดูเงื่อนไข", action: { kind: "link", href: "/promotions" }, tone: "wine", art: { main: "money-with-wings", accent: "coin" } },
  { id: "wheel", tag: "ฟรีทุกวัน", title: "หมุนกงล้อนำโชค", body: "หมุนฟรีวันละครั้ง ลุ้นเครดิตสูงสุด ฿500", cta: "ไปหมุนเลย", action: { kind: "link", href: "#wheel" }, tone: "gold", art: { main: "ferris-wheel", accent: "glowing-star" } },
  { id: "referral", tag: "ค่าคอม", title: "ชวนเพื่อน รับ 0.5%", body: "ทุกยอดเล่นของเพื่อน โอนเข้ากระเป๋าคุณทุกวัน", cta: "รับลิงก์ชวนเพื่อน", action: { kind: "link", href: "#referral" }, tone: "plum", art: { main: "handshake", accent: "wrapped-gift" } },
];

export type TickerItem =
  | { id: string; kind: "win"; phone: string; amount: number; game: string }
  | { id: string; kind: "withdraw"; phone: string; amount: number; seconds: number };

export const TICKER: TickerItem[] = [
  { id: "t1", kind: "win", phone: "08x-xxx-4521", amount: 12500, game: "Great Blue" },
  { id: "t2", kind: "withdraw", phone: "09x-xxx-1187", amount: 3000, seconds: 28 },
  { id: "t3", kind: "win", phone: "06x-xxx-7734", amount: 48200, game: "Wukong" },
  { id: "t4", kind: "win", phone: "08x-xxx-9902", amount: 6880, game: "Panther Moon" },
  { id: "t5", kind: "withdraw", phone: "09x-xxx-3310", amount: 15000, seconds: 41 },
  { id: "t6", kind: "win", phone: "08x-xxx-6120", amount: 22750, game: "Dragon Gold" },
  { id: "t7", kind: "win", phone: "06x-xxx-0458", amount: 3450, game: "Fa Fa Fa" },
];

export const JACKPOT_START = 12_458_930.55;

export type WheelPrize = {
  id: string;
  label: string;
  sub: string;
  /** credit added to the wallet, 0 for non-cash prizes */
  credit: number;
  weight: number;
  tone: "ruby" | "velvet" | "dark" | "gold";
  result: string;
};

/** Clockwise from the pointer at 12 o'clock */
export const WHEEL_PRIZES: WheelPrize[] = [
  { id: "c5", label: "฿5", sub: "เครดิต", credit: 5, weight: 30, tone: "ruby", result: "เครดิตฟรี ฿5" },
  { id: "fs10", label: "10", sub: "ฟรีสปิน", credit: 0, weight: 15, tone: "velvet", result: "ฟรีสปิน 10 รอบ" },
  { id: "c20", label: "฿20", sub: "เครดิต", credit: 20, weight: 13, tone: "ruby", result: "เครดิตฟรี ฿20" },
  { id: "retry", label: "ลองใหม่", sub: "พรุ่งนี้", credit: 0, weight: 8, tone: "dark", result: "ยังไม่ได้รางวัล" },
  { id: "c10", label: "฿10", sub: "เครดิต", credit: 10, weight: 22, tone: "ruby", result: "เครดิตฟรี ฿10" },
  { id: "c50", label: "฿50", sub: "เครดิต", credit: 50, weight: 8, tone: "velvet", result: "เครดิตฟรี ฿50" },
  { id: "c100", label: "฿100", sub: "เครดิต", credit: 100, weight: 3.5, tone: "ruby", result: "เครดิตฟรี ฿100" },
  { id: "c500", label: "฿500", sub: "แจ็คพอต", credit: 500, weight: 0.5, tone: "gold", result: "แจ็คพอต ฿500" },
];

export const CHECKIN_REWARDS = [5, 5, 10, 10, 20, 30, 100] as const;

export type VipTier = {
  id: "bronze" | "silver" | "gold" | "platinum" | "diamond";
  name: string;
  min: number;
  cashback: number;
  withdrawLimit: number | null;
  levelBonus: number;
};

export const VIP_TIERS: VipTier[] = [
  { id: "bronze", name: "Bronze", min: 0, cashback: 5, withdrawLimit: 50_000, levelBonus: 0 },
  { id: "silver", name: "Silver", min: 20_000, cashback: 6, withdrawLimit: 100_000, levelBonus: 88 },
  { id: "gold", name: "Gold", min: 100_000, cashback: 7, withdrawLimit: 200_000, levelBonus: 288 },
  { id: "platinum", name: "Platinum", min: 500_000, cashback: 8, withdrawLimit: 500_000, levelBonus: 888 },
  { id: "diamond", name: "Diamond", min: 2_000_000, cashback: 10, withdrawLimit: null, levelBonus: 2888 },
];

export type Winner = { phone: string; game: string; art: string; amount: number };

export const WINNERS: Winner[] = [
  { phone: "06x-xxx-7734", game: "Wukong", art: "monkey-face", amount: 128_450 },
  { phone: "08x-xxx-2219", game: "Great Blue", art: "spouting-whale", amount: 86_200 },
  { phone: "09x-xxx-5061", game: "Dragon Gold", art: "dragon", amount: 54_880 },
  { phone: "08x-xxx-4521", game: "Safari Heat", art: "lion", amount: 32_100 },
  { phone: "09x-xxx-8843", game: "God of Wealth", art: "money-bag", amount: 25_640 },
  { phone: "06x-xxx-1290", game: "Panther Moon", art: "leopard", amount: 18_900 },
  { phone: "08x-xxx-6120", game: "Thai Paradise", art: "elephant", amount: 12_500 },
  { phone: "09x-xxx-3310", game: "Bonus Bears", art: "bear", amount: 9_880 },
  { phone: "08x-xxx-7405", game: "Dolphin Reef", art: "dolphin", amount: 7_450 },
  { phone: "06x-xxx-0458", game: "Fa Fa Fa", art: "red-envelope", amount: 5_320 },
];

export const REFERRAL_RATE = 0.5;
