// The PS book in 3D: a leather book on a slope in the library at night. Only decoration: the text is the page's own HTML,
// which lies over it. This is the only part of the site that uses Three.js, and it borrows the site's one renderer.

import {
  Camera,
  CustomBlending,
  DataTexture,
  DoubleSide,
  FrontSide,
  GLSL3,
  LinearFilter,
  LinearMipmapLinearFilter,
  Mesh,
  MirroredRepeatWrapping,
  OneFactor,
  OneMinusSrcAlphaFactor,
  RawShaderMaterial,
  RepeatWrapping,
  Scene as World,
  Texture,
  WebGLRenderer,
  WebGLRenderTarget,
  type BufferGeometry,
  type IUniform,
  type ShaderMaterialParameters,
} from "three";
import { nextFrame, noiseTile } from "../gl";
import type { Scene, Surface } from "../stage";
import { buildBook, buildLoose, buildProps, buildSheet, buildSpread, footprint } from "./model";
import { bookPicture, PICTURES, type Picture } from "./ready";
import * as glsl from "./shaders";
import { clamp, createPose, EYE, FAR, lerp, liftPose, smooth, step, TIMES, type Box, type Eye } from "./space";

/** Everything below the page in the air is 8 draws. The page, its shadow and the loose pages are only drawn while they move. */
const LOOSE = 46;
/** The part of the picture of the library that shows, and how much of it is spare for moving */
const ROOM = { width: 1200, height: 768, spare: 0.1 };
const REPEATS: Picture[] = ["leather", "paper", "fold"];
/** These are stretched to fit, or shown at their own size, so smaller copies of them would only cost memory. */
const PLAIN: Picture[] = ["edge", "fold"];

/** Kept from visit to visit, like the canvas it draws on: each new one would leave a few small textures behind. */
let three: WebGLRenderer | null = null;

export type BookOptions = {
  book: Box;
  /** The page in front, if the book opens on one */
  page: Box | null;
  /** Come in from the library, with the book far away at first */
  arrive: boolean;
  /** Let the pages fly out once */
  swirl: boolean;
  /** Nothing covers the text any more: show it. */
  onOpen: () => void;
};

export class BookScene implements Scene {
  private renderer: WebGLRenderer | null = null;
  private target: WebGLRenderTarget | null = null;
  private world = new World();
  private screen = new World();
  private camera = new Camera();
  private textures: Texture[] = [];
  private materials: RawShaderMaterial[] = [];
  private meshes: Record<"room" | "solid" | "spread" | "pen" | "props" | "shadow" | "sheet" | "loose", Mesh> | null = null;

  private uniforms = {
    uNoise: { value: null as Texture | null },
    uFlame: { value: new Float32Array(3) },
    uGlow: { value: 1 },
    uAway: { value: 0 },
    uCanvas: { value: new Float32Array(2) },
    uCut: { value: new Float32Array(4) },
    uFlameAt: { value: new Float32Array(2) },
    uSoft: { value: 0 },
    uFoot: { value: new Float32Array(4) },
    uSpread: { value: new Float32Array(2) },
    uAt: { value: new Float32Array(3) },
    uTurn: { value: new Float32Array(3) },
    uWorld: { value: new Float32Array(2) },
    uSheet: { value: new Float32Array(2) },
    uCurl: { value: 0 },
    uPlain: { value: 0 },
    uShade: { value: new Float32Array(4) },
    uBlur: { value: 40 },
    uDark: { value: 0 },
    uBook: { value: new Float32Array(4) },
    uReach: { value: new Float32Array(2) },
    uFly: { value: 0 },
    uDraught: { value: new Float32Array(3) },
    uPicture: { value: null as Texture | null },
  };

  private book: Box;
  private front: Box;
  private pose = createPose();
  private eye: Eye = { x: 0, y: 0, back: 0 };
  private built = [0, 0, 0, 0, 0];

  private time = 0;
  /** How far the page is on its way to the front, and which way it is going */
  private lifted: number;
  private inFront: boolean;
  private near: number;
  private fly: number;
  private away: number;
  private open: boolean;
  /** Frames left before the page in the air gives way to the HTML page in the same place */
  private linger = 0;
  private aim = [0, 0];
  private look_ = [0, 0];
  private slip = 0;

  constructor(private options: BookOptions) {
    this.book = options.book;
    this.front = options.page ?? options.book;
    this.inFront = options.page !== null;
    this.lifted = this.away = this.inFront ? 1 : 0;
    this.near = options.arrive ? 0 : 1;
    this.fly = options.swirl ? 0 : 1;
    this.open = this.near === 1 && this.fly === 1;
  }

  // ---- what the page around it says --------------------------------------------------------

  /** Nothing is moving over the text. */
  get isOpen() {
    return this.open;
  }

  /** The open pages, or the page in front, are somewhere else now. */
  place(book: Box, front: Box | null) {
    this.book = book;
    if (front) this.front = front;
  }

  /** A problem was chosen: its page comes to `front`. */
  lift(front: Box) {
    this.front = front;
    this.inFront = true;
    this.fly = 1;
    this.near = 1;
    this.lifted = Math.min(this.lifted, 0.999);
    this.open = false;
  }

  /** The page goes back into the book, from where it is on the screen. */
  drop(from: Box) {
    this.front = from;
    this.inFront = false;
    this.lifted = Math.max(this.lifted, 0.001);
    this.open = false;
  }

  /** Jump to the end of whatever is moving. */
  finish() {
    if (this.open) return;
    this.lifted = this.inFront ? 1 : 0;
    this.near = this.fly = 1;
  }

  /** Where the mouse is, from -1 to 1 each way */
  look(x: number, y: number) {
    this.aim[0] = x;
    this.aim[1] = y;
  }

  /** The canvas itself jumped by this many pixels, because the page scrolled. Glide there instead. */
  nudge(pixels: number) {
    this.slip += pixels;
  }

  // ---- the scene ----------------------------------------------------------------------------

  async load(surface: Surface, signal: AbortSignal) {
    const { canvas, gl } = surface;
    const bitmaps = await Promise.all(PICTURES.map(bookPicture));
    signal.throwIfAborted();
    // Coming from the library the screen is dark, so nobody sees a long frame, and the book is there sooner.
    const rest = this.options.arrive ? async () => signal.throwIfAborted() : () => nextFrame(signal);

    const renderer = (this.renderer = three ??= new WebGLRenderer({ canvas, context: gl }));
    renderer.debug.checkShaderErrors = process.env.NODE_ENV !== "production";
    renderer.autoClear = false;
    renderer.resetState();

    const u = this.uniforms;
    const pictures = {} as Record<Picture, IUniform<Texture>>;
    for (const [i, name] of PICTURES.entries()) {
      await rest();
      const texture = new Texture(bitmaps[i]);
      const mips = !PLAIN.includes(name);
      texture.flipY = false;
      texture.magFilter = LinearFilter;
      texture.minFilter = mips ? LinearMipmapLinearFilter : LinearFilter;
      texture.generateMipmaps = mips;
      if (REPEATS.includes(name)) texture.wrapS = texture.wrapT = RepeatWrapping;
      if (name === "desk") {
        // Its edges don't meet, so every second copy is turned over.
        texture.wrapS = texture.wrapT = MirroredRepeatWrapping;
        texture.anisotropy = Math.min(4, renderer.capabilities.getMaxAnisotropy());
      }
      texture.needsUpdate = true;
      this.textures.push(texture);
      renderer.initTexture(texture);
      bitmaps[i].close();
      pictures[name] = { value: texture };
    }
    await rest();
    const tile = noiseTile();
    const noise = new DataTexture(tile, 256, 256);
    noise.wrapS = noise.wrapT = RepeatWrapping;
    noise.magFilter = noise.minFilter = LinearFilter;
    noise.needsUpdate = true;
    this.textures.push(noise);
    renderer.initTexture(noise);
    u.uNoise.value = noise;

    const material = (vertexShader: string, fragmentShader: string, uniforms: Record<string, IUniform>, more: ShaderMaterialParameters = {}) => {
      const made = new RawShaderMaterial({ glslVersion: GLSL3, vertexShader, fragmentShader, uniforms: { ...uniforms, uNoise: u.uNoise }, ...more });
      this.materials.push(made);
      return made;
    };
    const add = (m: RawShaderMaterial, order: number, geometry?: BufferGeometry, world = this.world) => {
      const mesh = new Mesh(geometry, m);
      mesh.frustumCulled = false;
      mesh.matrixAutoUpdate = false;
      mesh.renderOrder = order;
      world.add(mesh);
      return mesh;
    };
    const light = { uFlame: u.uFlame, uGlow: u.uGlow, uAway: u.uAway };
    const page = { uPaper: pictures.paper, uEdge: pictures.edge };
    // The pictures are sent with their colours already multiplied by their opacity.
    const ink = { transparent: true, blending: CustomBlending, blendSrc: OneFactor, blendDst: OneMinusSrcAlphaFactor } as const;
    const flat = { depthTest: false, depthWrite: false };

    this.meshes = {
      room: add(material(glsl.ROOM_V, glsl.ROOM_F, { ...light, uRoom: pictures.room, uCut: u.uCut, uCanvas: u.uCanvas, uFlameAt: u.uFlameAt, uSoft: u.uSoft }, { ...flat, side: DoubleSide }), 0, buildSheet()),
      solid: add(material(glsl.SOLID_V, glsl.SOLID_F, { ...light, uWood: pictures.desk, uLeather: pictures.leather, uFoot: u.uFoot }, { side: DoubleSide }), 1),
      spread: add(material(glsl.SPREAD_V, glsl.SPREAD_F, { ...light, ...page, uFold: pictures.fold, uSpread: u.uSpread }, { side: FrontSide }), 2),
      pen: add(material(glsl.PEN_V, glsl.PEN_F, { uCanvas: u.uCanvas, uAway: u.uAway }, { ...ink, depthWrite: false, side: DoubleSide }), 3),
      props: add(material(glsl.PROP_V, glsl.PROP_F, { ...light, uProps: pictures.props, uDraught: u.uDraught }, { ...ink, side: DoubleSide }), 4),
      shadow: add(material(glsl.SHADOW_V, glsl.SHADOW_F, { uShade: u.uShade, uBlur: u.uBlur, uDark: u.uDark }, { ...ink, ...flat, side: DoubleSide }), 5, buildSheet()),
      sheet: add(material(glsl.SHEET_V, glsl.SHEET_F, { ...light, ...page, uAt: u.uAt, uTurn: u.uTurn, uWorld: u.uWorld, uSheet: u.uSheet, uCurl: u.uCurl, uPlain: u.uPlain }, { transparent: true, blending: 0, side: DoubleSide }), 6, buildSheet(28, 4)),
      loose: add(material(glsl.LOOSE_V, glsl.LOOSE_F, { ...light, ...page, uScript: pictures.script, uBook: u.uBook, uReach: u.uReach, uFly: u.uFly }, { transparent: true, blending: 0, side: DoubleSide }), 7, buildLoose(LOOSE)),
    };
    add(material(glsl.SCREEN_V, glsl.SCREEN_F, { uPicture: u.uPicture, uCanvas: u.uCanvas }, { ...flat, side: DoubleSide }), 0, buildSheet(), this.screen);

    // 4 edge samples for the book. The canvas itself has none.
    const target = (this.target = new WebGLRenderTarget(canvas.width, canvas.height, { samples: 4, generateMipmaps: false }));
    u.uPicture.value = target.texture;
    this.measure(surface);

    // Build the shaders beside the page's own work, then draw everything once, a piece at a time.
    const all = Object.values(this.meshes);
    renderer.setRenderTarget(target);
    await renderer.compileAsync(this.world, this.camera);
    signal.throwIfAborted();
    renderer.setRenderTarget(null);
    await renderer.compileAsync(this.screen, this.camera);
    for (const one of all) {
      await rest();
      for (const mesh of all) mesh.visible = mesh === one;
      this.draw();
    }
    for (const mesh of all) mesh.visible = true;
    await rest();
  }

  frame(surface: Surface, dt: number) {
    const { meshes, uniforms: u, book, eye, pose, look_, aim } = this;
    if (!meshes || !this.target) return false;
    this.measure(surface);

    // ---- clocks
    this.near = Math.min(1, this.near + dt / TIMES.near);
    if (this.near > 0.45) this.fly = Math.min(1, this.fly + dt / TIMES.swirl);
    this.lifted = clamp(this.lifted + (this.inFront ? dt / TIMES.lift : -dt / TIMES.drop));
    const dark = this.inFront ? 1 : 0;
    this.away = dark ? Math.min(1, this.away + dt / TIMES.away) : Math.max(0, this.away - dt / TIMES.away);
    const arrived = this.lifted === (this.inFront ? 1 : 0) && this.near === 1 && this.fly === 1;
    if (arrived && !this.open) {
      this.open = true;
      this.linger = 3;
      this.options.onOpen();
    }

    // ---- the eye. The pages stay where they are, and everything nearer or further away shifts.
    const follow = 1 - Math.exp(-4 * dt);
    look_[0] += (aim[0] - look_[0]) * follow;
    look_[1] += (aim[1] - look_[1]) * follow;
    this.slip *= Math.exp(-9 * dt);
    if (Math.abs(this.slip) < 0.3) this.slip = 0;
    const come = this.near * this.near * (3 - 2 * this.near); // from rest, as the library is when it gives way
    eye.x = book.left + book.width / 2 + look_[0] * 70;
    eye.y = -(book.top + book.height * 0.62) - look_[1] * 34;
    eye.back = FAR * (1 - come) + 90 * smooth(this.away);
    this.aimCamera(surface, eye);

    // ---- the flame. It holds still while someone reads, so the picture can rest.
    const alive = 1 - this.away;
    this.time += dt * alive;
    const t = this.time;
    const draught = Math.sin(t * 0.7) * 0.6 + Math.sin(t * 1.9 + 1) * 0.4;
    u.uDraught.value[0] = draught * 0.35;
    u.uDraught.value[1] = Math.sin(t * 1.3 + 2) * 0.06 + Math.sin(t * 3.1) * 0.03;
    u.uGlow.value = 1 + Math.sin(t * 0.9) * 0.035 + Math.sin(t * 2.3 + 1) * 0.02;
    u.uAway.value = smooth(this.away);

    // ---- the page in the air
    if (this.linger > 0 && this.open) this.linger--;
    const airborne = this.lifted > 0 && (!this.open || this.linger > 0);
    meshes.sheet.visible = airborne;
    meshes.shadow.visible = airborne;
    if (airborne) {
      liftPose(this.lifted, book, this.front, eye, pose);
      u.uAt.value.set(pose.at);
      u.uTurn.value.set(pose.turn);
      u.uWorld.value.set(pose.size);
      u.uCurl.value = pose.curl;
      u.uPlain.value = step(0.55, 1, this.lifted);
      const large = this.front.width / pose.size[0];
      u.uSheet.value[0] = pose.size[0] * large;
      u.uSheet.value[1] = pose.size[1] * large;
      // The shadow lies where the page is seen, a little to the left and below, and ends up as the CSS shadow in styles/ps.css.
      const seen = EYE / (EYE - pose.at[2]);
      const up = clamp((seen - 1) / (large - 1 || 1));
      u.uShade.value[0] = eye.x + (pose.at[0] - eye.x) * seen - 26 * up;
      u.uShade.value[1] = eye.y + (pose.at[1] - eye.y) * seen - 34 * up;
      u.uShade.value[2] = (pose.size[0] / 2) * Math.cos(pose.turn[1]) * seen;
      u.uShade.value[3] = (pose.size[1] / 2) * seen;
      u.uBlur.value = lerp(30, 70, up) + 60 * Math.sin(Math.PI * up);
      u.uDark.value = 0.62 * step(0, 0.12, this.lifted);
    }
    meshes.loose.visible = this.fly > 0 && this.fly < 1;
    u.uFly.value = this.fly;

    this.draw();
    return !arrived || this.linger > 0 || this.slip !== 0 || alive > 0 || this.away < dark || Math.abs(aim[0] - look_[0]) + Math.abs(aim[1] - look_[1]) > 0.004;
  }

  dispose({ gl, canvas }: Surface) {
    const { renderer } = this;
    if (!renderer) return;
    this.world.traverse((thing) => thing instanceof Mesh && thing.geometry.dispose());
    this.screen.traverse((thing) => thing instanceof Mesh && thing.geometry.dispose());
    this.world.clear();
    this.screen.clear();
    for (const material of this.materials) {
      // If the visitor left before it was ever drawn, Three.js forgets its two halves.
      const program = (renderer.properties.get(material) as { currentProgram?: { vertexShader: WebGLShader; fragmentShader: WebGLShader } }).currentProgram;
      if (program) {
        gl.deleteShader(program.vertexShader);
        gl.deleteShader(program.fragmentShader);
      }
      material.dispose();
    }
    this.textures.forEach((texture) => texture.dispose());
    this.target?.dispose();
    renderer.setRenderTarget(null);
    renderer.resetState();
    leaveClean(gl, canvas);
    this.renderer = this.target = this.meshes = null;
    this.materials = [];
    this.textures = [];
    this.built.fill(0);
  }

  private draw() {
    const { renderer, target } = this;
    if (!renderer || !target) return;
    renderer.setRenderTarget(target);
    renderer.clear(true, true, false);
    renderer.render(this.world, this.camera);
    renderer.setRenderTarget(null);
    renderer.render(this.screen, this.camera);
  }

  /** Fits the picture to the canvas, and builds the book again when its size has changed. */
  private measure({ canvas, width, height }: Surface) {
    const { renderer, target, meshes, book, built, uniforms: u } = this;
    if (!renderer || !target || !meshes) return;
    if (target.width !== canvas.width || target.height !== canvas.height) target.setSize(canvas.width, canvas.height);
    renderer.setViewport(0, 0, canvas.width, canvas.height);
    u.uCanvas.value[0] = width;
    u.uCanvas.value[1] = height;
    if (built[0] === book.left && built[1] === book.top && built[2] === book.width && built[3] === book.height && built[4] === width) return;
    built[0] = book.left;
    built[1] = book.top;
    built[2] = book.width;
    built[3] = book.height;
    built[4] = width;

    for (const name of ["solid", "spread", "pen", "props"] as const) meshes[name].geometry.dispose();
    const { solid, pen } = buildBook(book);
    // The candle and the quill stand in what the book leaves free, and never quite leave the screen.
    const half = book.width / 2;
    const free = width - (book.left + book.width);
    const { props, flame } = buildProps(book, half + clamp(free * 0.5, 88, 170), -half - clamp(free * 0.5, 84, 170));
    meshes.solid.geometry = solid;
    meshes.pen.geometry = pen;
    meshes.spread.geometry = buildSpread(book);
    meshes.props.geometry = props;
    u.uFlame.value.set(flame);
    u.uFoot.value.set(footprint(book));
    u.uSpread.value.set([book.width, book.height]);
    u.uBook.value.set([book.left + half, -(book.top + book.height / 2), half, book.height / 2]);
    u.uReach.value.set([half * 1.02, book.height * 0.62]);
  }

  /** A lens shifted so that the open pages are square to the eye, wherever the eye is. */
  private aimCamera({ width, height }: Surface, eye: Eye) {
    const { camera, uniforms: u } = this;
    const near = 120;
    const far = 9000;
    const k = near / EYE;
    const slip = this.slip;
    const e = camera.projectionMatrix.elements;
    const [left, right, top, bottom] = [-eye.x * k, (width - eye.x) * k, (slip - eye.y) * k, (slip - height - eye.y) * k];
    e.fill(0);
    e[0] = (2 * near) / (right - left);
    e[5] = (2 * near) / (top - bottom);
    e[8] = (right + left) / (right - left);
    e[9] = (top + bottom) / (top - bottom);
    e[10] = -(far + near) / (far - near);
    e[11] = -1;
    e[14] = (-2 * far * near) / (far - near);
    camera.position.set(eye.x, eye.y, EYE + eye.back);

    // The library fills the screen behind it all, and moves the least.
    const flame = u.uFlame.value;
    const deep = EYE / (EYE + eye.back - flame[2]);
    u.uFlameAt.value[0] = eye.x + (flame[0] - eye.x) * deep;
    u.uFlameAt.value[1] = -eye.y - (flame[1] - eye.y) * deep + slip;
    const closer = 1 + 0.16 * (1 - eye.back / FAR);
    const scale = Math.max(width / ROOM.width, height / ROOM.height) * (1 + ROOM.spare) * closer;
    const cut = u.uCut.value;
    cut[2] = width / scale / ROOM.width;
    cut[3] = height / scale / ROOM.height;
    cut[0] = (1 - cut[2]) * 0.5 + this.look_[0] * 0.012;
    cut[1] = clamp((1 - cut[3]) * 0.3 + this.look_[1] * 0.006 - slip / height, 0, 1 - cut[3]);
    u.uSoft.value = lerp(0.6, 1.9, clamp(1 - eye.back / FAR));
  }
}

/** Three.js changes settings behind the back of the castle and the rooms. Put back what a new canvas starts with. */
function leaveClean(gl: WebGL2RenderingContext, canvas: HTMLCanvasElement) {
  const units = gl.getParameter(gl.MAX_COMBINED_TEXTURE_IMAGE_UNITS) as number;
  for (let i = 0; i < Math.min(units, 16); i++) {
    gl.activeTexture(gl.TEXTURE0 + i);
    gl.bindTexture(gl.TEXTURE_2D, null);
  }
  gl.activeTexture(gl.TEXTURE0);
  gl.useProgram(null);
  gl.bindVertexArray(null);
  gl.bindBuffer(gl.ARRAY_BUFFER, null);
  gl.bindFramebuffer(gl.FRAMEBUFFER, null);
  gl.bindRenderbuffer(gl.RENDERBUFFER, null);
  for (const what of [gl.BLEND, gl.CULL_FACE, gl.DEPTH_TEST, gl.POLYGON_OFFSET_FILL, gl.SCISSOR_TEST, gl.STENCIL_TEST, gl.SAMPLE_ALPHA_TO_COVERAGE]) gl.disable(what);
  gl.blendEquation(gl.FUNC_ADD);
  gl.blendFunc(gl.ONE, gl.ZERO);
  gl.colorMask(true, true, true, true);
  gl.clearColor(0, 0, 0, 0);
  gl.frontFace(gl.CCW);
  gl.cullFace(gl.BACK);
  gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, false);
  gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false);
  gl.pixelStorei(gl.UNPACK_COLORSPACE_CONVERSION_WEBGL, gl.BROWSER_DEFAULT_WEBGL);
  gl.pixelStorei(gl.UNPACK_ALIGNMENT, 4);
  gl.pixelStorei(gl.UNPACK_ROW_LENGTH, 0);
  gl.pixelStorei(gl.UNPACK_SKIP_ROWS, 0);
  gl.pixelStorei(gl.UNPACK_SKIP_PIXELS, 0);
  gl.viewport(0, 0, canvas.width, canvas.height);
}
