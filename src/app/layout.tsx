import type { Metadata, Viewport } from "next";
import { Anuphan, Chonburi } from "next/font/google";
import { AppHeader } from "@/components/app-header";
import { AppToaster } from "@/components/app-toaster";
import { BottomNav } from "@/components/bottom-nav";
import { GlobalSheets } from "@/components/global-sheets";
import { Providers } from "@/components/providers";
import { SiteFooter } from "@/components/site-footer";
import { MOTION_INIT_SCRIPT } from "@/lib/motion-script";
import { SITE } from "@/lib/site";
import "./globals.css";

const anuphan = Anuphan({
  subsets: ["thai", "latin"],
  variable: "--font-anuphan",
  display: "swap",
});

const chonburi = Chonburi({
  subsets: ["thai", "latin"],
  weight: "400",
  variable: "--font-chonburi",
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL(SITE.url),
  title: {
    default: "pussykh | เว็บเกม pussy888 ฝาก-ถอนออโต้",
    template: "%s | pussykh",
  },
  description:
    "pussykh เว็บเกมสล็อต pussy888 สมัครด้วยเบอร์มือถือ ฝาก-ถอนอัตโนมัติ หมุนกงล้อและเช็คอินรับเครดิตทุกวัน สำหรับผู้มีอายุ 18 ปีขึ้นไป",
  applicationName: SITE.name,
  openGraph: {
    siteName: SITE.name,
    locale: "th_TH",
    type: "website",
  },
};

export const viewport: Viewport = {
  themeColor: "#140606",
  colorScheme: "dark",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="th" className={`${anuphan.variable} ${chonburi.variable}`} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: MOTION_INIT_SCRIPT }} />
      </head>
      <body>
        <Providers>
          <a href="#main" className="skip-link">
            ข้ามไปยังเนื้อหาหลัก
          </a>
          <div className="app-column">
            <AppHeader />
            <main id="main" tabIndex={-1} className="outline-none">
              {children}
            </main>
            <SiteFooter />
            <BottomNav />
          </div>
          <GlobalSheets />
          <AppToaster />
        </Providers>
      </body>
    </html>
  );
}
