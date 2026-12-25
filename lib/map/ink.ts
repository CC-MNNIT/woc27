// Inks the country, the road and the castle on the map, in one canvas. A small picture says for every spot when the pen gets there
// (art/map/order.js), so nothing is ever cut in half. Rules: docs/04-quality.md

import { buildProgram, createTexture, loadBitmap, nextFrame, uniformsOf } from "../scene/gl";
import { DRAWN, MAPS, type Shape, TIMES } from "./layout";

const FRAGMENT = `#version 300 es
precision highp float;
uniform sampler2D uOrder, uLand, uRoad, uInk, uCastle;
uniform vec2 uSize;
uniform float uPen, uColour;
out vec4 o;
float drawn(float when, float soft){ float t=when*1.2; return smoothstep(t, t+soft, uPen); }
void lay(sampler2D part, ivec2 p, float k){ vec4 c=texelFetch(part, p, 0)*k; o=c+o*(1.-c.a); }
void main(){
  ivec2 p=ivec2(gl_FragCoord.x, uSize.y-gl_FragCoord.y);
  vec3 when=texture(uOrder, (vec2(p)+.5)/uSize).rgb;
  o=vec4(0.);
  lay(uLand, p, drawn(when.r, .036));
  lay(uRoad, p, drawn(when.g, .007));
  lay(uInk, p, drawn(when.b, .012));
  lay(uCastle, p, uColour);
}`;

const PARTS = ["order", "land", "road", "ink", "castle"] as const;
const UNIFORMS = ["uOrder", "uLand", "uRoad", "uInk", "uCastle"];
/** Seconds the ink takes to catch up with the pen, so that the steps of a mouse wheel don't show */
const LAG = 0.07;
/** Further behind than this it doesn't try. */
const FAR = 0.3;

export type Ink = { move: (at: number) => void; close: () => void };

/** Resolves once the map can be drawn. Throws if this browser can't. `move` takes how far the pen is, from 0 to 1. */
export async function openInk(canvas: HTMLCanvasElement, shape: Shape, signal: AbortSignal): Promise<Ink> {
  const pictures = await Promise.all(PARTS.map((name) => loadBitmap(`/art/map-${shape}-${name}.webp`, signal)));
  signal.throwIfAborted();
  // As big as the pictures: one pixel of theirs is one of the canvas.
  const { width, height } = pictures[1];
  canvas.width = width;
  canvas.height = height;
  const gl = canvas.getContext("webgl2", { antialias: false, depth: false, stencil: false });
  if (!gl) throw new Error("No WebGL");

  const program = buildProgram(gl, FRAGMENT);
  const u = uniformsOf(gl, program);
  gl.useProgram(program);
  const textures: WebGLTexture[] = [];
  let frame = 0;
  const close = () => {
    cancelAnimationFrame(frame);
    textures.forEach((texture) => gl.deleteTexture(texture));
    gl.deleteProgram(program);
  };
  try {
    for (const [i, picture] of pictures.entries()) {
      await nextFrame(signal);
      gl.activeTexture(gl.TEXTURE0 + i);
      textures.push(createTexture(gl, picture));
      gl.uniform1i(u[UNIFORMS[i]], i);
      picture.close();
    }
  } catch (error) {
    close();
    throw error;
  }
  gl.uniform2f(u.uSize, width, height);
  gl.viewport(0, 0, width, height);

  const castle = MAPS[shape].spots[9].on;
  const [from, to] = TIMES.castle.colour;
  let goal = 0;
  let shown = -1;
  let last = 0;

  const paint = () => {
    const pen = shown * DRAWN[shape];
    const k = Math.min(1, Math.max(0, (pen - castle - from) / (to - from)));
    // The last bit of ink dries at the very end.
    gl.uniform1f(u.uPen, shown >= 1 ? 9 : pen);
    gl.uniform1f(u.uColour, shown >= 1 ? 1 : k);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
  };
  const step = (time: number) => {
    const dt = Math.min(0.05, (time - last) / 1000);
    last = time;
    shown += (goal - shown) * (1 - Math.exp(-dt / LAG));
    if (Math.abs(goal - shown) < 0.0004) shown = goal;
    paint();
    frame = shown === goal ? 0 : requestAnimationFrame(step);
  };
  const move = (at: number) => {
    goal = at;
    if (shown === goal) return;
    if (shown < 0 || Math.abs(goal - shown) > FAR) {
      shown = goal;
      return paint();
    }
    if (frame) return;
    last = performance.now();
    frame = requestAnimationFrame(step);
  };
  return { move, close };
}
