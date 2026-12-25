// The lit windows, on their own so that lighting one never means repainting the castle.

import { bars, lancet, windows } from "./buildings.js";
import { canvas, H, rng, W } from "./tools.js";

/** `teams` is how many ordinary windows are lit. The three rooms and the lamps are always lit. */
export function paintLights(scale, teams) {
  const R = rng(5);
  const order = windows.filter((w) => !w.room).map((w) => [R(), w]).sort((a, b) => a[0] - b[0]).map((x) => x[1]);
  const on = [...windows.filter((w) => w.room), ...order.slice(0, teams)];

  const lit = canvas(W * scale, H * scale);
  const c = lit.getContext("2d");
  c.scale(scale, scale);
  for (const w of on) {
    const g = c.createLinearGradient(0, w.y, 0, w.y - w.h);
    g.addColorStop(0, "#ffffff");
    g.addColorStop(1, "#7a7a7a");
    c.fillStyle = g;
    lancet(c, w.x, w.y, w.w, w.h, w.tilt);
    c.fill();
  }
  // glazing bars stay dark against the light
  c.globalCompositeOperation = "destination-out";
  for (const w of on.filter((v) => v.w > 7.6 && v.room !== "lamp")) {
    c.lineWidth = w.w > 17 ? 1.5 : 1.1;
    for (const [a, b] of bars(w.x, w.y, w.w, w.h, w.tilt)) {
      c.beginPath();
      c.moveTo(...a);
      c.lineTo(...b);
      c.stroke();
    }
  }

  const glow = canvas(W / 2, H / 2);
  const g = glow.getContext("2d");
  g.fillStyle = "#000";
  g.fillRect(0, 0, W, H);
  g.scale(0.5, 0.5);
  g.globalCompositeOperation = "lighter";
  for (const w of on) {
    const y = w.y - w.h / 2;
    const size = Math.sqrt(w.w * w.h);
    const k = w.room === "lamp" ? 0.6 : 1;
    for (const [r, a] of [[size * 1.4 + 5, 0.42 * k], [size * 2.6 + 12, 0.16 * k]]) {
      const q = g.createRadialGradient(w.x, y, 0, w.x, y, r);
      q.addColorStop(0, `rgba(255,255,255,${a})`);
      q.addColorStop(0.4, `rgba(255,255,255,${a * 0.42})`);
      q.addColorStop(1, "rgba(255,255,255,0)");
      g.fillStyle = q;
      g.fillRect(w.x - r, y - r, r * 2, r * 2);
    }
  }
  return { lit, glow, total: order.length };
}
