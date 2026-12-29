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
  // the dark over it, when there is no light
  "body-night": [60, 176, 220, 314],
  "head-night": [72, 44, 180, 216],
};
const SHINE = [99, 102, 130, 76];

const place = ([x, y, w, h]: number[]): CSSProperties => ({
  left: `${(x / SHEET[0]) * 100}%`,
  top: `${(y / SHEET[1]) * 100}%`,
  width: `${(w / SHEET[0]) * 100}%`,
  height: `${(h / SHEET[1]) * 100}%`,
});

function Part({ name }: { name: keyof typeof PARTS }) {
  // eslint-disable-next-line @next/next/no-img-element -- already sized and compressed
  return <img className={`owl-${name}`} style={place(PARTS[name])} src={`/art/post/owl-${name}.webp`} alt="" loading="lazy" decoding="async" />;
}

export default function Owl() {
  return (
    <div className="post-owl" aria-hidden="true">
      <Part name="body" />
      <Part name="wings" />
      <Part name="body-night" />
      <span className="owl-turn">
        <Part name="head" />
        <span className="owl-look">
          <Part name="face" />
          <Part name="pupils" />
          <Part name="shut" />
          <Part name="lids" />
        </span>
        <Part name="head-night" />
        <i className="shine owl-shine" style={place(SHINE)} />
      </span>
    </div>
  );
}
