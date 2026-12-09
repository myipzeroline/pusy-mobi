export const SITE = {
  name: "pussykh",
  /** TODO: เปลี่ยนเป็นโดเมนจริงก่อนเปิดใช้งาน */
  url: "https://pussykh.com",
  /** TODO: เปลี่ยนเป็น LINE Official Account จริง */
  lineId: "@pussykh",
} as const;

export const LINE_CHAT_URL = `https://line.me/R/ti/p/${encodeURIComponent(SITE.lineId)}`;

export function lineShareUrl(text: string) {
  return `https://line.me/R/share?text=${encodeURIComponent(text)}`;
}
