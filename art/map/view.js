// The castle of the first screen as a map maker's ink drawing. It lies exactly on castle-wide.webp, line by line, so the site
// can let the painting's colours fade until only this is left on the paper.

import { paintBoat, paintCastle, paintFront, paintHills } from "../castle/castle.js";
import { pass } from "../castle/watercolour.js";

const VIEW = `
uniform sampler2D uTone, uCastle, uHills, uFront;
const vec3 INK=vec3(.200,.120,.085);
float line(sampler2D t, vec2 p){ float l=texture(t, AT(p)).r; float s=0.;
  for(int i=0;i<8;i++){ float a=float(i)*.785; s+=texture(t, AT(p+vec2(cos(a),sin(a))*1.6)).r; } return min(1., l*1.05+s/8.*.75); }
void main(){
  vec2 p=P;
  vec2 q=p+(vec2(fbm(p*.03)-.5, fbm(p*.03+40.)-.5)*3.);
  // brown ink with water: dark where the painting is dark, bare paper where there is light
  float t=0.; for(int i=0;i<12;i++){ float a=float(i)*.5236; t+=dot(texture(uTone, AT(q+vec2(cos(a),sin(a))*3.)).rgb, vec3(.35,.45,.2)); } t/=12.;
  float dark=1.-smoothstep(.03,.62,t);
  // three glazes, the way a wash drawing is built up
  float glaze=.12*smoothstep(.30,.42,dark)+.15*smoothstep(.58,.68,dark)+.19*smoothstep(.80,.90,dark)+.12*dark;
  glaze*=.72+.55*fbm(p*.012+9.)+.18*(fbm(p*.07)-.5);
  // the sky and the water are lighter than the stone
  float stone=texture(uCastle, AT(p)).g;
  glaze*=mix(.62, 1.12, stone);
  float ink=max(line(uCastle,p), max(line(uFront,p)*.95, line(uHills,p)*.5*(1.-stone)));
  ink*=.86+.3*fbm(p*.02+70.);
  // it has no frame: the wash dries out towards the edge
  vec2 k=min(p, SIZE-p);
  float e=min(k.x*.8, k.y*1.15)+(fbm(p*.009+3.)-.5)*150.+(fbm(p*.05)-.5)*34.;
  float wash=glaze*smoothstep(26.,96.,e)*(1.+.35*exp(-pow((e-62.)/26.,2.)));
  float a=max(wash, min(.94,ink)*smoothstep(-8.,70.,e));
  a=wash+(1.-wash)*min(.94,ink)*smoothstep(-8.,70.,e);
  o=vec4(INK*a, a);
}`;

const picture = (src) =>
  new Promise((done, failed) => {
    const image = new Image();
    image.onload = () => done(image);
    image.onerror = failed;
    image.src = src;
  });

/** Red: ink. Green: where there is any stone. */
function lines(L) {
  const { ink, color } = L;
  const c = ink.getContext("2d");
  const [a, b] = [c.getImageData(0, 0, ink.width, ink.height), color.getContext("2d").getImageData(0, 0, ink.width, ink.height)];
  for (let i = 0; i < a.data.length; i += 4) a.data[i + 1] = b.data[i + 3];
  c.putImageData(a, 0, 0);
  return ink;
}

export async function paintView(scale) {
  const tone = await picture("/castle-wide.webp");
  const hills = paintHills(1.5);
  const castle = paintCastle(1.5);
  const front = paintFront(1.5);
  paintBoat(front, 640, 908, 0.92);
  return pass(`#undef AT\n#define AT(p) vec2((p).x/1920., 1.-(p).y/1080.)\nconst vec2 SIZE=vec2(1920.,1080.);\n${VIEW}`, scale, { uTone: [tone, false], uCastle: [lines(castle), false], uHills: [lines(hills), false], uFront: [lines(front), false] });
}
