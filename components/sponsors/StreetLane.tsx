import type { CSSProperties } from "react";
import { strides, walkFrames, type Lane } from "@/lib/street";
import Picture from "./Picture";

/** The lamplighter: one picture walks, the other stands with the pole up, and they take turns. */
export function Lamplighter({ style }: { style?: CSSProperties }) {
  return (
    <div className="lamplighter" style={style}>
      <div className="lamplighter-walks">
        <Picture name="village-lamplighter" />
      </div>
      <div className="lamplighter-stands">
        <Picture name="village-lamplighter" />
      </div>
    </div>
  );
}

export function StreetLamp({ style }: { style?: CSSProperties }) {
  return (
    <div className="street-lamp" style={style}>
      <Picture name="village-lamp-ink" />
      <Picture name="village-lamp-light" className="street-lamp-light" />
      <Picture name="village-lamp" className="street-lamp-lit" />
    </div>
  );
}

/** The far row of houses with the cobbles, and the lamplighter on them. Only in the wide picture of the street. */
export default function StreetLane({ lane, stay, back }: { lane: Lane; stay: number; back: boolean }) {
  const name = back ? "village-back" : "village-front";
  const last = lane.walk[lane.walk.length - 1];
  const walk = {
    "--x": last.x,
    "--from": lane.walk[0].at,
    "--to": last.at,
    "--strides": strides(lane),
    "--walk": `${name}-walk`,
    "--steps": `${name}-steps`,
    "--stands": `${name}-stands`,
    "--seen": `${name}-seen`,
  } as CSSProperties;
  return (
    <>
      <style>{walkFrames(name, lane, stay)}</style>
      <div className="street-lane" data-back={back || undefined}>
        {lane.stretches.map(({ x, tile }) => (
          <Picture key={x} name={`village-lane-${tile}-ink`} style={{ "--x": x } as CSSProperties} />
        ))}
        {lane.stretches.map(({ x, at, tile }) => (
          <Picture key={x} name={`village-lane-${tile}`} className="street-stretch" style={{ "--x": x, "--at": at } as CSSProperties} />
        ))}
      </div>
      <div className="village-lamps" data-back={back || undefined}>
        <Lamplighter style={walk} />
      </div>
    </>
  );
}
