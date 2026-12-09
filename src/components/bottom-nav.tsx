"use client";

import { Gift, House, MessageCircle, Wallet, type LucideIcon } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { cx } from "@/lib/format";
import { useUI } from "@/lib/ui";
import { Emoji } from "./emoji";

const itemClass =
  "flex min-h-[3.75rem] w-full flex-col items-center justify-center gap-0.5 text-[0.75rem] font-medium transition-colors";

function NavLink({ href, label, Icon, active }: { href: string; label: string; Icon: LucideIcon; active: boolean }) {
  return (
    <Link
      href={href}
      aria-current={active ? "page" : undefined}
      className={cx(itemClass, active ? "text-gold-300" : "text-mist hover:text-cream")}
    >
      <Icon className="size-[1.375rem]" strokeWidth={active ? 2.25 : 1.75} aria-hidden />
      <span>{label}</span>
      <span className={cx("h-1 w-1 rounded-full", active ? "bg-gold-400" : "bg-transparent")} aria-hidden />
    </Link>
  );
}

export function BottomNav() {
  const pathname = usePathname();
  const { openContact } = useUI();

  return (
    <nav aria-label="เมนูหลัก" className="fixed inset-x-0 bottom-0 z-(--z-nav) mx-auto w-full max-w-[30rem]">
      <ul className="grid grid-cols-5 items-end border-t border-gold-700 bg-velvet-900 px-1 pb-[env(safe-area-inset-bottom)] shadow-[0_-0.75rem_2rem_oklch(0.05_0.02_18/0.6)]">
        <li>
          <NavLink href="/" label="หน้าแรก" Icon={House} active={pathname === "/"} />
        </li>
        <li>
          <NavLink href="/promotions" label="โปรโมชั่น" Icon={Gift} active={pathname === "/promotions"} />
        </li>
        <li className="flex justify-center">
          <Link href="/#games" className="group -mt-7 flex flex-col items-center gap-1 pb-2">
            <span className="glow-pulse relative rounded-full">
              <span className="grid size-16 place-items-center rounded-full bg-[radial-gradient(circle_at_50%_32%,var(--color-ruby-500),var(--color-ruby-800))] shadow-[inset_0_0_0_3px_var(--color-gold-400),0_0.5rem_1.25rem_oklch(0.05_0.02_18/0.6)] transition-transform duration-200 group-active:scale-95">
                <Emoji name="slot-machine" size={40} className="w-10" />
              </span>
            </span>
            <span className="text-[0.75rem] font-semibold text-gold-300">เล่นเกม</span>
          </Link>
        </li>
        <li>
          <NavLink href="/wallet" label="ฝาก-ถอน" Icon={Wallet} active={pathname === "/wallet"} />
        </li>
        <li>
          <button type="button" onClick={openContact} className={cx(itemClass, "text-mist hover:text-cream")}>
            <MessageCircle className="size-[1.375rem]" strokeWidth={1.75} aria-hidden />
            <span>ติดต่อเรา</span>
            <span className="h-1 w-1" aria-hidden />
          </button>
        </li>
      </ul>
    </nav>
  );
}
