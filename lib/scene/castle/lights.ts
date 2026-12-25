// The lit windows, drawn on their own small picture, so lighting one never means repainting the castle.
// Red: the window panes. Green: the light they throw on the stone around them.

export type Pane = { x: number; y: number; w: number; h: number; tilt: number; room?: string };

const SCALE = 0.8;

function pane(c: CanvasRenderingContext2D, { x, y, w, h, tilt }: Pane) {
  c.save();
  c.translate(x, y);
  c.transform(1, tilt * 0.6, -tilt, 1, 0, 0);
  c.beginPath();
  c.moveTo(-w / 2, 0);
  c.quadraticCurveTo(-w / 2 - w * tilt, -h * 0.4, -w / 2, -h + w * 0.7);
  c.quadraticCurveTo(-w / 2, -h + w * 0.15, 0, -h);
  c.quadraticCurveTo(w / 2, -h + w * 0.15, w / 2, -h + w * 0.7);
  c.lineTo(w / 2, 0);
  c.closePath();
  c.fill();
  c.restore();
}

function glow(c: CanvasRenderingContext2D, p: Pane) {
  const y = p.y - p.h / 2;
  const size = Math.sqrt(p.w * p.h);
  const strength = p.room === "lamp" ? 0.6 : 1;
  for (const [r, a] of [
    [size * 1.4 + 5, 0.42 * strength],
    [size * 2.6 + 12, 0.16 * strength],
  ]) {
    const g = c.createRadialGradient(p.x, y, 0, p.x, y, r);
    g.addColorStop(0, `rgba(0,255,0,${a})`);
    g.addColorStop(0.4, `rgba(0,255,0,${a * 0.42})`);
    g.addColorStop(1, "rgba(0,255,0,0)");
    c.fillStyle = g;
    c.fillRect(p.x - r, y - r, r * 2, r * 2);
  }
}

export class Lights {
  readonly canvas = document.createElement("canvas");
  private c: CanvasRenderingContext2D;
  private always: number;
  private lit = 0;

  /** `panes` starts with the rooms and lamps, then the ordinary windows in the order they light up. */
  constructor(private panes: Pane[], [x, y, width, height]: number[]) {
    this.canvas.width = Math.round(width * SCALE);
    this.canvas.height = Math.round(height * SCALE);
    this.c = this.canvas.getContext("2d", { alpha: false })!;
    this.c.setTransform(SCALE, 0, 0, SCALE, -x * SCALE, -y * SCALE);
    this.c.globalCompositeOperation = "lighter";
    this.always = panes.filter((p) => p.room).length;
    for (; this.lit < this.always; this.lit++) this.light(panes[this.lit]);
  }

  /** Lights this part of the ordinary windows, from 0 to 1. Returns true if the picture changed. */
  show(part: number) {
    const target = this.always + Math.floor(part * (this.panes.length - this.always));
    if (target <= this.lit) return false;
    for (; this.lit < target; this.lit++) this.light(this.panes[this.lit]);
    return true;
  }

  private light(p: Pane) {
    glow(this.c, p);
    this.c.fillStyle = "#f00";
    pane(this.c, p);
  }
}
