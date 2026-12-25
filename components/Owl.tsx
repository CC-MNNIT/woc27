import type { CSSProperties } from "react";

// The owl is painted in parts on one sheet of 330 x 490 units: art/post/post.js. The numbers are where each part lies
// on it: x, y, width, height. Standing still, the parts make one picture, so it needs no script.
const SHEET = [330, 490];
const PARTS = {
  body: [70, 180, 210, 310],
  wings: [60, 176, 216, 264],
  head: [72, 44, 180, 184],
  face: [82, 90, 164, 170],
  pupils: [120, 126, 88, 32],
  shut: [112, 120, 104, 44],
  lids: [106, 114, 116, 36],
  bundle: [86, 402, 156, 88],
};

// An open wing has a sheet of its own, 360 x 270, with its shoulder on the owl's.
const OPEN = [360, 270];
const WINGS = {
  "arm-left": [150, 24, 200, 206],
  "hand-left": [0, 24, 210, 236],
  "arm-right": [10, 24, 200, 206],
  "hand-right": [150, 24, 210, 236],
};

const place = ([x, y, w, h]: number[], [W, H]: number[]): CSSProperties => ({
  left: `${(x / W) * 100}%`,
  top: `${(y / H) * 100}%`,
  width: `${(w / W) * 100}%`,
  height: `${(h / H) * 100}%`,
});

function Part({ name }: { name: keyof typeof PARTS | keyof typeof WINGS }) {
  const style = name in WINGS ? place(WINGS[name as keyof typeof WINGS], OPEN) : place(PARTS[name as keyof typeof PARTS], SHEET);
  // eslint-disable-next-line @next/next/no-img-element -- already sized and compressed
  return <img className={`owl-${name}`} style={style} src={`/art/post/owl-${name}.webp`} alt="" loading="lazy" decoding="async" />;
}

export default function Owl() {
  return (
    <div className="post-owl" aria-hidden="true">
      {(["left", "right"] as const).map((side) => (
        <span key={side} className={`owl-open owl-open-${side}`}>
          <span className="owl-hand">
            <Part name={`hand-${side}`} />
          </span>
          <Part name={`arm-${side}`} />
        </span>
      ))}
      <Part name="body" />
      <Part name="wings" />
      <Part name="bundle" />
      <span className="owl-turn">
        <Part name="head" />
        <span className="owl-look">
          <Part name="face" />
          <Part name="pupils" />
          <Part name="shut" />
          <Part name="lids" />
        </span>
      </span>
    </div>
  );
}
