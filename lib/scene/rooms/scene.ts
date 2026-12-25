import { buildProgram, createTexture, loadBitmap, nextFrame, noiseTexture, uniformsOf } from "../gl";
import type { Scene, Surface } from "../stage";
import { roomView } from "./camera";
import type { LayerName, Pose, Room } from "./types";

const LAYERS: LayerName[] = ["back", "mid", "front"];
/** The layers are painted past the page's edges, so they can shift. See art/rooms/README.md */
const PAINTED = [-40, -30, 2000, 1140] as const;
/** How far each layer shifts with the mouse, in painting units */
const SHIFT: Record<LayerName, number> = { back: 4, mid: 10, front: 20 };

// Every layer and part is one rectangle, turned and stretched around its pivot.
const CORNERS = `#version 300 es
precision highp float;
uniform vec4 uAt, uCut, uView;
uniform vec2 uPivot, uMove, uTurn, uSize;
out vec2 vUv, vPage;
void main(){
  vec2 corner=vec2(gl_VertexID&1, gl_VertexID>>1);
  vec2 p=(uAt.xy+corner*uAt.zw-uPivot)*uSize;
  p=vec2(p.x*uTurn.x-p.y*uTurn.y, p.x*uTurn.y+p.y*uTurn.x)+uPivot+uMove;
  vUv=uCut.xy+corner*uCut.zw;
  vPage=p;
  vec2 s=(p-uView.xy)/uView.zw*2.-1.;
  gl_Position=vec4(s.x, -s.y, 0., 1.);
}`;

// Paper grain, as on the castle: pigment settles in the hollows of the paper.
const PAINT = `#version 300 es
precision highp float;
uniform sampler2D uPicture, uNoise;
uniform float uAlpha, uLight;
in vec2 vUv, vPage;
out vec4 o;
void main(){
  vec4 t=texture(uPicture, vUv);
  if(uLight>.5){ o=vec4(t.rgb*uAlpha, 0.); return; }
  float g=texture(uNoise, vPage*.0058).b;
  vec3 c=t.a>.004 ? t.rgb/t.a : t.rgb;
  c=clamp(c-(c-c*c)*(.5-g)*mix(.75,.25,smoothstep(.05,.6,dot(c,vec3(.33)))), 0., 1.);
  c*=mix(vec3(1.), vec3(1.018,.991,.952), .8)*(1.-(.5-g)*.09);
  o=vec4(c*t.a, t.a)*uAlpha;
}`;

export class RoomScene implements Scene {
  private program: WebGLProgram | null = null;
  private at: Record<string, WebGLUniformLocation> = {};
  private textures: WebGLTexture[] = [];
  private poses: Pose[];
  private time = 20;
  private aim = [0, 0];
  private shift = [0, 0];

  constructor(
    private id: string,
    private room: Room,
    /** Where to look when the painting is wider than its place, from 0 (left) to 1 (right) */
    private across: () => number,
  ) {
    this.poses = room.parts.map(() => ({ x: 0, y: 0, turn: 0, wide: 1, tall: 1, alpha: 1 }));
  }

  async load({ gl }: Surface, signal: AbortSignal) {
    const bitmaps = await Promise.all([...LAYERS, "parts"].map((part) => loadBitmap(`/art/room-${this.id}-${part}.webp`, signal)));
    signal.throwIfAborted();
    this.program = buildProgram(gl, PAINT, CORNERS);
    this.at = uniformsOf(gl, this.program);
    gl.useProgram(this.program);
    for (const [unit, bitmap] of bitmaps.entries()) {
      await nextFrame(signal);
      gl.activeTexture(gl.TEXTURE0 + unit);
      this.textures.push(createTexture(gl, bitmap));
      bitmap.close();
    }
    await nextFrame(signal);
    gl.activeTexture(gl.TEXTURE4);
    this.textures.push(noiseTexture(gl));
    gl.uniform1i(this.at.uNoise, 4);
    gl.enable(gl.BLEND);
    gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
  }

  /** Where the mouse is, from -1 to 1 each way */
  look(x: number, y: number) {
    this.aim[0] = x;
    this.aim[1] = y;
  }

  frame({ gl, width, height, still }: Surface, dt: number) {
    const { at, room, poses, shift, aim } = this;
    if (!this.program) return false;
    if (!still) this.time += dt;
    room.move(this.time, poses);

    const follow = still ? 0 : 1 - Math.exp(-3 * dt);
    shift[0] += (aim[0] - shift[0]) * follow;
    shift[1] += (aim[1] - shift[1]) * follow;

    const view = roomView(width, height, this.across());
    gl.uniform4f(at.uView, view.x, view.y, width / view.scale, height / view.scale);

    for (let l = 0; l < LAYERS.length; l++) {
      const name = LAYERS[l];
      const dx = -shift[0] * SHIFT[name];
      const dy = -shift[1] * SHIFT[name] * 0.5;
      gl.uniform1i(at.uPicture, l);
      gl.uniform1f(at.uAlpha, 1);
      gl.uniform1f(at.uLight, 0);
      gl.uniform4f(at.uAt, PAINTED[0], PAINTED[1], PAINTED[2], PAINTED[3]);
      gl.uniform4f(at.uCut, 0, 0, 1, 1);
      gl.uniform2f(at.uPivot, 0, 0);
      gl.uniform2f(at.uTurn, 1, 0);
      gl.uniform2f(at.uSize, 1, 1);
      gl.uniform2f(at.uMove, dx, dy);
      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);

      gl.uniform1i(at.uPicture, LAYERS.length);
      for (let i = 0; i < room.parts.length; i++) {
        const part = room.parts[i];
        const pose = poses[i];
        if (part.layer !== name || pose.alpha <= 0) continue;
        gl.uniform1f(at.uAlpha, pose.alpha);
        gl.uniform1f(at.uLight, part.light ? 1 : 0);
        gl.uniform4f(at.uAt, part.at[0], part.at[1], part.at[2], part.at[3]);
        gl.uniform4f(at.uCut, part.cut[0], part.cut[1], part.cut[2], part.cut[3]);
        gl.uniform2f(at.uPivot, part.pivot[0], part.pivot[1]);
        gl.uniform2f(at.uTurn, Math.cos(pose.turn), Math.sin(pose.turn));
        gl.uniform2f(at.uSize, pose.wide, pose.tall);
        gl.uniform2f(at.uMove, dx + pose.x, dy + pose.y);
        gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
      }
    }
    return !still;
  }

  dispose({ gl }: Surface) {
    if (this.program) gl.deleteProgram(this.program);
    this.textures.forEach((texture) => gl.deleteTexture(texture));
    this.program = null;
    this.textures = [];
    gl.disable(gl.BLEND);
  }
}
