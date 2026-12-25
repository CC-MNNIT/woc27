import { people } from "@/content/team";

type Props = { frame: string; name: string; photo?: string };

const art = (src: string, className?: string) => (
  // oxlint-disable-next-line nextjs/no-img-element -- already sized and compressed
  <img className={className} src={src} alt="" loading="lazy" decoding="async" />
);

/**
 * A painted frame with a photo in it, or a candle for someone without one. Under it lies the same frame in the dark:
 * the light only fades the finished picture in. Openings and colours: styles/people.css
 */
export default function Portrait({ frame, name, photo }: Props) {
  return (
    <span className={`portrait portrait-${frame}`}>
      {art(`/art/people-dark-${frame}.webp`, "portrait-dark")}
      <span className="portrait-lit">
        <span className={photo ? "portrait-photo" : "portrait-candle"}>
          {photo ? (
            // oxlint-disable-next-line nextjs/no-img-element -- already sized and compressed
            <img src={`/people/${photo}`} alt={people.photo.replace("{name}", name)} loading="lazy" decoding="async" />
          ) : (
            art("/art/people-candle.webp")
          )}
        </span>
        {art(`/art/people-frame-${frame}.webp`, "portrait-frame")}
      </span>
    </span>
  );
}
