// Small WebGL2 helpers for the castle and the rooms.

const VERTEX = `#version 300 es
void main(){ gl_Position=vec4(vec2((gl_VertexID<<1)&2, gl_VertexID&2)*2.-1., 0., 1.); }`;

/** Without a vertex shader of its own, the program fills the whole screen. */
export function buildProgram(gl: WebGL2RenderingContext, fragment: string, vertex = VERTEX) {
  const program = gl.createProgram();
  const shaders = [
    [gl.VERTEX_SHADER, vertex],
    [gl.FRAGMENT_SHADER, fragment],
  ].map(([type, source]) => {
    const shader = gl.createShader(type as number)!;
    gl.shaderSource(shader, source as string);
    gl.compileShader(shader);
    gl.attachShader(program, shader);
    return shader;
  });
  gl.linkProgram(program);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS) && !gl.isContextLost()) {
    throw new Error(`Shader failed: ${shaders.map((s) => gl.getShaderInfoLog(s)).join("\n")} ${gl.getProgramInfoLog(program)}`);
  }
  shaders.forEach((shader) => gl.deleteShader(shader));
  return program;
}

/** Looks up every uniform once, so nothing is looked up while drawing. */
export function uniformsOf(gl: WebGL2RenderingContext, program: WebGLProgram) {
  const found: Record<string, WebGLUniformLocation> = {};
  const count = gl.getProgramParameter(program, gl.ACTIVE_UNIFORMS) as number;
  for (let i = 0; i < count; i++) {
    const { name } = gl.getActiveUniform(program, i)!;
    found[name] = gl.getUniformLocation(program, name)!;
  }
  return found;
}

/** Downloads and decodes a picture off the main thread. */
export async function loadBitmap(url: string, signal: AbortSignal) {
  const response = await fetch(url, { signal });
  if (!response.ok) throw new Error(`${url}: ${response.status}`);
  return createImageBitmap(await response.blob(), { premultiplyAlpha: "premultiply" });
}

/** Waits for the next frame, so sending several large pictures doesn't freeze the page in one long one. */
export async function nextFrame(signal: AbortSignal) {
  await new Promise(requestAnimationFrame);
  signal.throwIfAborted();
}

export function createTexture(gl: WebGL2RenderingContext, image: TexImageSource, { repeat = false, mips = false } = {}) {
  const texture = gl.createTexture();
  gl.bindTexture(gl.TEXTURE_2D, texture);
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, image);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, mips ? gl.LINEAR_MIPMAP_LINEAR : gl.LINEAR);
  const wrap = repeat ? gl.REPEAT : gl.CLAMP_TO_EDGE;
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, wrap);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, wrap);
  if (mips) gl.generateMipmap(gl.TEXTURE_2D);
  return texture;
}

const SIZE = 256;

/**
 * One repeating tile of noise, so the shader reads it instead of working it out for every pixel.
 * Red and green: cloudy, 8 lumps across. Blue: paper grain. Alpha: plain bumps, 32 across.
 */
export function noiseTile() {
  let seed = 7;
  const random = () => {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
    return seed / 4294967296;
  };
  const lattice = (cells: number) => {
    const values = Float32Array.from({ length: cells * cells }, random);
    return (x: number, y: number) => {
      const u = (x / SIZE) * cells;
      const v = (y / SIZE) * cells;
      const i = Math.floor(u);
      const j = Math.floor(v);
      const s = (u - i) * (u - i) * (3 - 2 * (u - i));
      const t = (v - j) * (v - j) * (3 - 2 * (v - j));
      const at = (a: number, b: number) => values[(b % cells) * cells + (a % cells)];
      const top = at(i, j) + (at(i + 1, j) - at(i, j)) * s;
      return top + (at(i, j + 1) + (at(i + 1, j + 1) - at(i, j + 1)) * s - top) * t;
    };
  };
  const clouds = [0, 1].map(() => [8, 16, 32, 64, 128].map(lattice));
  const grains = [64, 97, 128].map(lattice);
  const bumps = lattice(32);
  const data = new Uint8ClampedArray(SIZE * SIZE * 4);
  for (let y = 0; y < SIZE; y++) {
    for (let x = 0; x < SIZE; x++) {
      const i = (y * SIZE + x) * 4;
      clouds.forEach((octaves, c) => {
        data[i + c] = octaves.reduce((sum, octave, o) => sum + octave(x, y) * 0.516 * 0.5 ** o, 0) * 255;
      });
      data[i + 2] = (0.5 + (grains[0](x, y) * 0.3 + grains[1](x, y) * 0.35 + grains[2](x, y) * 0.35 - 0.5) * 1.7) * 255;
      data[i + 3] = bumps(x, y) * 255;
    }
  }
  return data;
}

// Every scene uses the same tile, so it is worked out once.
let tile: Uint8ClampedArray | null = null;

export function noiseTexture(gl: WebGL2RenderingContext) {
  const texture = gl.createTexture();
  gl.bindTexture(gl.TEXTURE_2D, texture);
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, SIZE, SIZE, 0, gl.RGBA, gl.UNSIGNED_BYTE, (tile ??= noiseTile()));
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
  return texture;
}
