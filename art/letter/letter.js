// Paints the wax seal and the sheet of parchment, and saves both to public/art.

import { canvas, rng } from "../castle/tools.js";
import { pass } from "../castle/watercolour.js";

async function save(name, picture, quality) {
  const blob = await new Promise((done) => picture.toBlob(done, "image/webp", quality));
  await fetch(`/${name}.webp`, { method: "PUT", body: blob });
}

// ---- parchment: old, folded twice, darker towards its edges ------------------------------------

const SHEET = `
void main(){
  vec2 p=P; float g=grain(p);
  vec3 c=vec3(.914,.863,.753);
  float d=1.+(fbm(p*.004)-.5)*.55+(fbm(p*.018+20.)-.5)*.28+(.5-g)*.20;
  vec2 e=min(p/vec2(1920.,1080.), 1.-p/vec2(1920.,1080.));
  d+=.5*exp(-min(e.x*1.78,e.y)*13.)*(.6+fbm(p*.007+5.));
  // fibres
  d+=smoothstep(.76,.9,noise(vec2(p.x*.02+noise(p*.05)*3., p.y*.5)))*.10;
  // two folds: a lit side and a shaded side
  for(int i=1;i<=2;i++){ float y=p.y-360.*float(i)+(fbm(vec2(p.x*.01,float(i)*9.))-.5)*7.;
    d+=.26*exp(-y*y/26.)*step(0.,y)-.22*exp(-y*y/60.)*step(y,0.)+.10*exp(-abs(y)/70.)*step(0.,y); }
  // a few brown spots of age
  d+=smoothstep(.70,.80,fbm(p*.012+60.))*.35;
  o=vec4(pigment(c,d),1.);
}`;

// ---- the seal: a height map, lit from the top left ----------------------------------------------

async function seal(size) {
  const logo = new Image();
  logo.src = "/logo.png";
  await logo.decode();
  const R = rng(31);
  const heights = canvas(size, size);
  const h = heights.getContext("2d");
  const mid = size / 2;
  const blob = (r, rough, turn) => {
    h.beginPath();
    for (let i = 0; i <= 180; i++) {
      const a = (i / 180) * Math.PI * 2;
      const k = r * (1 + rough * (Math.sin(a * 3 + turn) * 0.5 + Math.sin(a * 5 + turn * 2) * 0.3 + Math.sin(a * 8 + turn * 3) * 0.2));
      h.lineTo(mid + Math.cos(a) * k, mid + Math.sin(a) * k);
    }
    h.closePath();
    h.fill();
  };
  const grey = (v) => `rgb(${v},${v},${v})`;
  // spilled wax, then the ring left by the stamp, then the pressed face with the logo standing up from it
  h.filter = `blur(${size * 0.016}px)`;
  h.fillStyle = grey(120);
  blob(size * 0.44, 0.06, 1.3);
  h.fillStyle = grey(168);
  blob(size * 0.385, 0.045, 1.3);
  h.filter = `blur(${size * 0.007}px)`;
  h.fillStyle = grey(96);
  blob(size * 0.315, 0.004, 0);
  h.strokeStyle = grey(136);
  h.lineWidth = size * 0.008;
  h.beginPath();
  h.arc(mid, mid, size * 0.286, 0, Math.PI * 2);
  h.stroke();
  const mark = canvas(size, size);
  const m = mark.getContext("2d");
  const w = size * 0.4;
  const tall = (w * logo.height) / logo.width;
  m.drawImage(logo, mid - w / 2, mid - tall / 2, w, tall);
  m.globalCompositeOperation = "source-in";
  m.fillStyle = grey(172);
  m.fillRect(0, 0, size, size);
  h.filter = `blur(${size * 0.0035}px)`;
  h.drawImage(mark, 0, 0);

  const shape = canvas(size, size);
  const s = shape.getContext("2d");
  s.drawImage(heights, 0, 0);
  const src = s.getImageData(0, 0, size, size);
  const out = s.createImageData(size, size);
  const at = (x, y) => (src.data[(y * size + x) * 4] * src.data[(y * size + x) * 4 + 3]) / 255;
  const wax = [122, 50, 48];
  for (let y = 1; y < size - 1; y++) {
    for (let x = 1; x < size - 1; x++) {
      const i = (y * size + x) * 4;
      const alpha = src.data[i + 3];
      if (!alpha) continue;
      const nx = (at(x + 1, y) - at(x - 1, y)) * 0.16 * (size / 512);
      const ny = (at(x, y + 1) - at(x, y - 1)) * 0.16 * (size / 512);
      const len = Math.hypot(nx, ny, 1);
      const light = (nx * 0.55 + ny * 0.6 + 0.62) / len / 0.85;
      const shine = Math.max(0, (nx * 0.36 + ny * 0.4 + 0.84) / len) ** 34;
      const mottle = 0.96 + R() * 0.05;
      for (let k = 0; k < 3; k++) {
        out.data[i + k] = Math.min(255, wax[k] * (0.32 + 0.74 * Math.max(0, light)) * mottle + [230, 170, 150][k] * shine * 0.13 * Math.min(1, Math.hypot(nx, ny) * 2 + 0.25));
      }
      out.data[i + 3] = Math.min(255, Math.max(0, (alpha - 110) * 7));
    }
  }
  s.putImageData(out, 0, 0);
  return shape;
}

const sheet = pass(SHEET, 0.75, {});
const wax = await seal(440);
document.body.append(sheet);
wax.style.cssText = "position:absolute;left:500px;top:180px";
document.body.append(wax);
await save("parchment", sheet, 0.86);
await save("seal", wax, 0.88);
document.title = "Saved";
