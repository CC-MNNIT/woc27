import { people } from "@/data/site";

type Props = { frame: string; name: string; photo?: string };

/** A painted frame with a photo in it, or a candle for someone without one. Openings and colours: styles/people.css */
export default function Portrait({ frame, name, photo }: Props) {
  return (
    <div className={`portrait portrait-${frame}`}>
      <div className={photo ? "portrait-photo" : "portrait-candle"}>
        {/* eslint-disable-next-line @next/next/no-img-element -- already sized and compressed */}
        <img
          src={photo ? `/people/${photo}` : "/art/people-candle.webp"}
          alt={photo ? people.photo.replace("{name}", name) : ""}
          loading="lazy"
          decoding="async"
        />
      </div>
      {/* eslint-disable-next-line @next/next/no-img-element -- already sized and compressed */}
      <img
        className="portrait-frame"
        src={frame === "great" ? "/art/speaker-frame.webp" : `/art/people-frame-${frame}.webp`}
        alt=""
        loading="lazy"
        decoding="async"
      />
    </div>
  );
}
