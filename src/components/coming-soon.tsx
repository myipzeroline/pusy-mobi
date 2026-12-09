import { MessageCircle } from "lucide-react";
import Link from "next/link";
import { ContactButton } from "./contact-button";
import { Emoji } from "./emoji";

type ComingSoonProps = {
  emoji: string;
  title: string;
  body: string;
};

export function ComingSoon({ emoji, title, body }: ComingSoonProps) {
  return (
    <section className="flex min-h-[72dvh] flex-col items-center justify-center px-6 py-12 text-center">
      <span className="relative grid size-36 place-items-center rounded-full bg-[radial-gradient(closest-side,oklch(0.36_0.13_19),transparent)]">
        <Emoji name={emoji} size={112} preload className="float-soft w-28" />
      </span>
      <h1 className="mt-6 font-display text-[1.625rem] text-gold-300">{title}</h1>
      <p className="mt-3 max-w-[32ch] text-mist">{body}</p>
      <div className="mt-8 flex w-full max-w-xs flex-col gap-3">
        <Link href="/" className="btn btn-lg btn-gold">
          กลับไปเลือกเกมที่หน้าแรก
        </Link>
        <ContactButton className="btn btn-lg btn-outline">
          <MessageCircle className="size-5" aria-hidden />
          ทักแอดมินทาง LINE
        </ContactButton>
      </div>
    </section>
  );
}
