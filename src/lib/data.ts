/*
 * Sample content for the lobby. Replace with real data from the pussy888 agent API.
 * Game covers live in /public/games; the figures marked TODO below are placeholders.
 */

export type GameTag = "hot" | "new" | "jackpot";

export type Game = {
  id: string;
  name: string;
  /**
   * Cover art in /public/games, e.g. "/games/buffalo-blitz.webp". Portrait 3:4 (600x800):
   * the tile matches that shape so titles at the top or bottom of the art are never cropped.
   */
  image: string;
  /** OKLCH hue for the tile and game sheet background */
  hue: number;
  tags: GameTag[];
  rtp: number;
  volatility: "ต่ำ" | "กลาง" | "สูง";
  /** Shown in the game sheet only when known */
  maxWin?: number;
  /** Shown in the game sheet only when known */
  lines?: string;
  blurb: string;
};

export const GAMES: Game[] = [
  /*
   * Popular games with cover art (the ยอดนิยม tab shows them in a fresh random order every visit).
   * TODO: rtp and volatility are placeholders; replace them with the provider's real figures before launch.
   */
  { id: "buffalo-blitz", name: "Buffalo Blitz", image: "/games/buffalo-blitz.webp", hue: 45, tags: ["hot"], rtp: 96.0, volatility: "สูง", blurb: "ฝูงควายป่าวิ่งทะลุทุ่งหญ้ากลางพายุสายฟ้า" },
  { id: "jin-qian-wa", name: "Jin Qian Wa", image: "/games/jin-qian-wa.webp", hue: 145, tags: ["hot"], rtp: 96.2, volatility: "กลาง", blurb: "คางคกทองคาบเหรียญเรียกทรัพย์ ท่ามกลางกองทองและน้ำตก" },
  { id: "archer", name: "Archer", image: "/games/archer.webp", hue: 60, tags: ["hot"], rtp: 95.8, volatility: "กลาง", blurb: "นักธนูแห่งป่าใหญ่ เล็งเป้ายามตะวันลับฟ้า" },
  { id: "white-king", name: "White King", image: "/games/white-king.webp", hue: 25, tags: ["hot"], rtp: 96.3, volatility: "สูง", blurb: "ราชสีห์ขาวสวมมงกุฎ ผู้ครองอาณาจักรทองคำ" },
  { id: "roaring-wilds", name: "Roaring Wilds", image: "/games/roaring-wilds.webp", hue: 270, tags: ["hot"], rtp: 96.1, volatility: "สูง", blurb: "หมีกริซลี่คำรามใต้แสงจันทร์ กลางป่าสนบนภูเขา" },
  { id: "fortune-lions", name: "Fortune Lions", image: "/games/fortune-lions.webp", hue: 30, tags: ["hot"], rtp: 96.5, volatility: "กลาง", blurb: "สิงโตหินเฝ้าวังทอง กับหีบสมบัติล้นเหรียญ" },
  { id: "gaelic-luck", name: "Gaelic Luck", image: "/games/gaelic-luck.webp", hue: 300, tags: ["hot"], rtp: 95.9, volatility: "ต่ำ", blurb: "หม้อทองปลายสายรุ้ง กับใบโคลเวอร์นำโชค" },
  { id: "halloween-party", name: "Halloween Party", image: "/games/halloween-party.webp", hue: 295, tags: ["hot"], rtp: 96.0, volatility: "กลาง", blurb: "ปาร์ตี้ฟักทองยักษ์ ผีน้อย และปราสาทใต้จันทร์เต็มดวง" },
  { id: "neptune-treasure", name: "Neptune Treasure", image: "/games/neptune-treasure.webp", hue: 235, tags: ["hot"], rtp: 96.4, volatility: "สูง", blurb: "เทพแห่งท้องทะเลกับหีบสมบัติใต้มหาสมุทร" },

  /*
   * New games with cover art (the มาใหม่ tab keeps this order: put the newest first).
   * TODO: rtp and volatility are placeholders; replace them with the provider's real figures before launch.
   */
  { id: "seaworld", name: "Seaworld", image: "/games/seaworld.webp", hue: 230, tags: ["new"], rtp: 96.1, volatility: "กลาง", blurb: "หีบสมบัติในหอยยักษ์ใต้ท้องทะเล ท่ามกลางปะการังและเต่าทะเล" },
  { id: "desert-treasure", name: "Desert Treasure", image: "/games/desert-treasure.webp", hue: 70, tags: ["new"], rtp: 95.9, volatility: "กลาง", blurb: "สมบัติกลางทะเลทราย กับอูฐ ตะเกียงวิเศษ และโอเอซิส" },
  { id: "green-light", name: "Green Light", image: "/games/green-light.webp", hue: 145, tags: ["new"], rtp: 96.3, volatility: "สูง", blurb: "ไฟเขียวเมื่อไหร่ ซิ่งเต็มสปีดกลางเมืองยามค่ำคืน" },
  { id: "yun-cong-long", name: "Yun Cong Long", image: "/games/yun-cong-long.webp", hue: 25, tags: ["new"], rtp: 96.5, volatility: "สูง", blurb: "มังกรทองทะยานเหนือเมฆ ท่ามกลางโคมแดงและวังจีน" },
  { id: "phoenix-rebirth", name: "Phoenix Rebirth", image: "/games/phoenix-rebirth.webp", hue: 255, tags: ["new"], rtp: 96.2, volatility: "กลาง", blurb: "หงส์ฟ้าคืนชีพใต้แสงจันทร์ ริมสระบัวและซากุระ" },
  { id: "cat-queen", name: "Cat Queen", image: "/games/cat-queen.webp", hue: 75, tags: ["new"], rtp: 96.0, volatility: "กลาง", blurb: "ราชินีอียิปต์กับแมวศักดิ์สิทธิ์ เฝ้ากองทองหน้าพีระมิด" },

  /*
   * Jackpot games with cover art (the แจ็คพอต tab keeps this order).
   * TODO: rtp, volatility and any maxWin/lines are placeholders; replace them with the provider's real figures before launch.
   */
  { id: "dragon-gold", name: "Dragon Gold", image: "/games/dragon-gold.webp", hue: 30, tags: ["jackpot"], rtp: 96.4, volatility: "สูง", maxWin: 6600, lines: "243 วิธีชนะ", blurb: "มังกรทอง ไวลด์ขยายเต็มรีล" },
  { id: "arctic-treasure", name: "Arctic Treasure", image: "/games/arctic-treasure.webp", hue: 240, tags: ["jackpot"], rtp: 96.2, volatility: "สูง", blurb: "ราชินีน้ำแข็งแห่งวังคริสตัล ใต้แสงเหนือขั้วโลก" },
  { id: "cherry-love", name: "Cherry Love", image: "/games/cherry-love.webp", hue: 355, tags: ["jackpot"], rtp: 95.9, volatility: "กลาง", blurb: "เชอร์รี่หวานกับหัวใจนีออน ในคืนสีชมพู" },
  { id: "golden-lotus", name: "Golden Lotus", image: "/games/golden-lotus.webp", hue: 340, tags: ["jackpot"], rtp: 96.3, volatility: "กลาง", blurb: "สาวงามถือพัดใต้จันทร์เต็มดวง ริมสระบัวทอง" },
  { id: "cookie-pop", name: "Cookie Pop", image: "/games/cookie-pop.webp", hue: 300, tags: ["jackpot"], rtp: 96.1, volatility: "กลาง", blurb: "ขนม ลูกอม และน้ำอัดลม ป๊อปออกมาเป็นเหรียญทอง" },
  { id: "god-of-wealth", name: "God of Wealth", image: "/games/god-of-wealth.webp", hue: 35, tags: ["jackpot"], rtp: 96.0, volatility: "สูง", maxWin: 5888, lines: "243 วิธีชนะ", blurb: "เทพเจ้าแห่งโชคลาภ ลุ้นแจ็คพอตสะสม" },
  { id: "fortune", name: "Fortune", image: "/games/fortune.webp", hue: 30, tags: ["jackpot"], rtp: 96.5, volatility: "สูง", blurb: "ประตูห้าพรเปิดรับทรัพย์ อ่างทองล้นเหรียญ" },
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
  { id: "t1", kind: "win", phone: "08x-xxx-4521", amount: 12500, game: "Buffalo Blitz" },
  { id: "t2", kind: "withdraw", phone: "09x-xxx-1187", amount: 3000, seconds: 28 },
  { id: "t3", kind: "win", phone: "06x-xxx-7734", amount: 48200, game: "Neptune Treasure" },
  { id: "t4", kind: "win", phone: "08x-xxx-9902", amount: 6880, game: "Cat Queen" },
  { id: "t5", kind: "withdraw", phone: "09x-xxx-3310", amount: 15000, seconds: 41 },
  { id: "t6", kind: "win", phone: "08x-xxx-6120", amount: 22750, game: "Dragon Gold" },
  { id: "t7", kind: "win", phone: "06x-xxx-0458", amount: 3450, game: "Jin Qian Wa" },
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

export type Winner = { phone: string; game: string; amount: number };

/** Cover of a game by its display name, if that game is in GAMES */
export const gameImage = (name: string) => GAMES.find((game) => game.name === name)?.image;

export const WINNERS: Winner[] = [
  { phone: "06x-xxx-7734", game: "God of Wealth", amount: 128_450 },
  { phone: "08x-xxx-2219", game: "Buffalo Blitz", amount: 86_200 },
  { phone: "09x-xxx-5061", game: "Dragon Gold", amount: 54_880 },
  { phone: "08x-xxx-4521", game: "White King", amount: 32_100 },
  { phone: "09x-xxx-8843", game: "Fortune Lions", amount: 25_640 },
  { phone: "06x-xxx-1290", game: "Neptune Treasure", amount: 18_900 },
  { phone: "08x-xxx-6120", game: "Cat Queen", amount: 12_500 },
  { phone: "09x-xxx-3310", game: "Roaring Wilds", amount: 9_880 },
  { phone: "08x-xxx-7405", game: "Seaworld", amount: 7_450 },
  { phone: "06x-xxx-0458", game: "Jin Qian Wa", amount: 5_320 },
];

export const REFERRAL_RATE = 0.5;
