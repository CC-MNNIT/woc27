import Owl from "@/components/Owl";
import { ALL_EYES, CANDLE, FIRST_EYES, HOPPER, LANTERN, LURKERS, place, ROOSTS, type Eyes } from "./places";

// The room of the owl post, painted in art/owlery/. What moves in it is in layers of its own: styles/owlery.css says how it all looks and
// what scrolling does, lib/post/ who moves when. Without a script everybody sits still in a lit room.

/** One picture for wide and one for small screens, or the same for both. */
function Picture({ name, tall, className }: { name: string; tall?: boolean; className?: string }) {
  return (
    <picture className={className}>
      {tall && <source media="(max-width: 71.99rem)" srcSet={`/art/owlery-tall-${name}.webp`} />}
      {/* oxlint-disable-next-line nextjs/no-img-element -- already sized and compressed */}
      <img src={`/art/owlery-${name}.webp`} alt="" loading="lazy" decoding="async" />
    </picture>
  );
}

const Layer = ({ name, tall = true }: { name: string; tall?: boolean }) => <Picture name={name} tall={tall} className={`owlery-layer owlery-${name}`} />;

/** A window on one picture of a strip. `--col` and `--row` say which. */
const Strip = ({ className, name, tall }: { className: string; name: string; tall?: boolean }) => (
  <span className={`strip ${className}`}>
    <Picture name={name} tall={tall} />
  </span>
);

const Shining = ({ eyes, className }: { eyes: Eyes[]; className: string }) => (
  <div className={className}>
    {eyes.map(({ pair, ...at }, i) => (
      <span key={i} className="at" {...place(at, { "--col": pair, "--i": i })}>
        <i className="shine" />
      </span>
    ))}
  </div>
);

/** Owls that come home as the page is scrolled: over the roof, past the houses of the street and through the room. The first one goes in at the lit window. */
const Fliers = () => (
  <div className="fliers">
    {["in", "over", "far", "street", "room"].map((way) => (
      <span key={way} className={`flier flier-${way}`}>
        <span className="flier-look">
          <span className="flier-bob">
            <Strip className="flying" name="flight" tall />
          </span>
        </span>
      </span>
    ))}
  </div>
);

export default function Room() {
  return (
    <div className="owlery-room" aria-hidden="true">
      <Layer name="sky" />
      <div className="owlery-clouds">
        <Picture name="clouds" />
        <Picture name="clouds" />
      </div>
      <Layer name="wall" />
      <Layer name="near" tall={false} />
      <Layer name="front" />

      {ROOSTS.map(({ id, sleepy, wide, tall }) => (
        <span key={id} className="at roost" data-owl={id} data-sleepy={sleepy} {...place({ wide, tall }, { "--wr": wide?.row, "--tr": tall?.row, "--wc": wide?.sits, "--tc": tall?.sits })}>
          <Strip className="roost-puff" name="puffs" />
          <Strip className="roost-head" name="heads" tall />
        </span>
      ))}
      <span className="at hopper" {...place(HOPPER)}>
        <Strip className="hopping" name="hop" tall />
      </span>
      {LURKERS.map((at, i) => (
        <span key={i} className="at lurker" {...place(at, { "--col": i })}>
          <i className="shine" />
        </span>
      ))}

      <span className="at glow glow-lantern" {...place(LANTERN)}>
        <i />
      </span>
      <span className="at glow glow-candle" {...place(CANDLE)}>
        <i />
      </span>
      <span className="at candle-fire" {...place(CANDLE)}>
        <Strip className="flames" name="flames" />
        <span className="smoke" />
      </span>

      {[2, 1, 0].map((piece) => (
        <Layer key={piece} name={`dark-${piece}`} />
      ))}
      <div className="owlery-gloom" />
      <Shining className="eyes-first" eyes={FIRST_EYES} />
      <Shining className="eyes-all" eyes={ALL_EYES} />

      <Layer name="roof" />
      <Fliers />

      <span className="courier">
        <span className="courier-look">
          <Strip className="flying" name="flight" />
        </span>
        <span className="courier-post" />
      </span>
      <span className="wax">
        <i />
        <i />
      </span>
      <span className="falling" />
      <div className="owlery-owl">
        <Owl />
      </div>
    </div>
  );
}
