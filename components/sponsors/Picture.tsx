import type { CSSProperties } from "react";

/** One of the pictures painted in art/village/. It is only loaded near the screen, and only if it is shown at all. */
export default function Picture({ name, className, style }: { name: string; className?: string; style?: CSSProperties }) {
  // eslint-disable-next-line @next/next/no-img-element -- already sized and compressed
  return <img className={className} style={style} src={`/art/${name}.webp`} alt="" loading="lazy" decoding="async" />;
}
