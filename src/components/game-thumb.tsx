import { cx } from "@/lib/format";
import { Picture } from "./picture";

type GameThumbProps = {
  /** Game cover; a plain tile stands in when the game is not in the catalogue */
  image?: string;
  size: number;
  /** Sets the width (e.g. w-8); the thumb is always square */
  className?: string;
};

const frame = "block aspect-square rounded-lg shadow-[0_0_0_1px_oklch(0.84_0.135_86/0.3)]";

/** Small square crop of a game cover for lists and chips. */
export function GameThumb({ image, size, className }: GameThumbProps) {
  if (!image) return <span aria-hidden className={cx(frame, "bg-velvet-800", className)} />;
  return (
    <Picture
      src={image}
      cdnWidth={size * 3}
      alt=""
      width={size}
      height={size}
      draggable={false}
      className={cx(frame, "object-cover", className)}
    />
  );
}
