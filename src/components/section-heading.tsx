import type { ReactNode } from "react";
import { Emoji } from "./emoji";

type SectionHeadingProps = {
  id: string;
  emoji: string;
  children: ReactNode;
  aside?: ReactNode;
};

export function SectionHeading({ id, emoji, children, aside }: SectionHeadingProps) {
  return (
    <div className="flex items-center justify-between gap-3">
      <h2 id={id} className="flex items-center gap-2 font-display text-[1.3125rem] leading-tight text-cream">
        <Emoji name={emoji} size={32} className="-my-1 w-8 shrink-0" />
        {children}
      </h2>
      {aside}
    </div>
  );
}
