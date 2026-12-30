import type { CSSProperties } from "react";
import Picture from "./Picture";

type Span = { from: number; to: number };
const MAN = { stride: 108, comes: 1288, leaves: 1500 }; // how far his poses take him, and his ways, in his own units: styles/village.css
const CAT = { stride: 66, late: 1.5 };

/** He comes past the shop's window, puts his flame in the lantern, and walks on without it. His cat follows, and sits down to watch. */
export default function Lamplighter({ comes, lights, leaves }: { comes: Span; lights: number; leaves: Span }) {
  const walk = (stride: number, late = 0) =>
    ({
      "--comes": comes.from + late,
      "--stands": comes.to + late,
      "--leaves": leaves.from + late,
      "--gone": leaves.to + late,
      "--lights": lights,
      "--steps-in": Math.round(MAN.comes / stride),
      "--steps-out": Math.round(MAN.leaves / stride),
    }) as CSSProperties;
  return (
    <>
      <div className="walker walker-cat" style={walk(CAT.stride, CAT.late)}>
        <span>
          <Picture name="village-cat" />
        </span>
      </div>
      <div className="walker" style={walk(MAN.stride)}>
        <span className="walker-flame">
          <Picture name="village-lamplighter" />
        </span>
        <span className="walker-out">
          <Picture name="village-lamplighter-out" />
        </span>
      </div>
    </>
  );
}
