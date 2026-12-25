// The paper of the map, and how ink and thin washes sit on it. Uses the castle's noise and pigment, so it is the same paint.

import { canvas, rng } from "../castle/tools.js";
import { pass } from "../castle/watercolour.js";

/** Like the castle's `layer`, but of any size. */
export function layer(w, h, scale, seed) {
  const color = canvas(w * scale, h * scale);
  const ink = canvas(w * scale, h * scale);
  const C = color.getContext("2d");
  const I = ink.getContext("2d", { alpha: false });
  I.fillStyle = "#000";
  I.fillRect(0, 0, ink.width, ink.height);
  C.scale(scale, scale);
  I.scale(scale, scale);
  I.lineCap = I.lineJoin = C.lineJoin = C.lineCap = "round";
  return { color, ink, C, I, R: rng(seed), w, h, at: (x, y) => [x, y, 1] };
}

const size = (w, h) => `
#undef AT
#define AT(p) vec2((p).x/${w}., 1.-(p).y/${h}.)
const vec2 SIZE=vec2(${w}.,${h}.);
`;

const PAINT = `
uniform sampler2D uColor, uInk; uniform float uBig;
const vec3 INK=vec3(.150,.098,.082);
vec4 tap(vec2 p){ vec4 c=texture(uColor, AT(p)); return vec4(c.rgb*c.a, c.a); }

// The castle's paint is for the night. On the map it is thinned with a lot of water, so paper shines through.
vec4 washAt(vec2 p, float g){
  vec2 s=p/uBig;
  vec2 q=p+(vec2(fbm(s*.03)-.5, fbm(s*.03+40.)-.5)*5. + vec2(noise(s*.2)-.5, noise(s*.2+20.)-.5)*2.2)*uBig;
  vec4 c=tap(q), near=vec4(0), wide=vec4(0);
  for(int i=0;i<12;i++){ float a=float(i)*.5236; vec2 d=vec2(cos(a),sin(a))*uBig; near+=tap(q+d*2.2); wide+=tap(q+d*7.); }
  near/=12.; wide/=12.;
  float rim=length((c-near).rgb)*2.+abs(c.a-near.a)*1.3+length((c-wide).rgb)*.5+abs(c.a-wide.a)*.5;
  float d=1.+.9*min(rim,.8)+(fbm(s*.014+3.)-.5)*.9+(fbm(s*.06)-.5)*.45+bloom(s*1.4)*.35+(.5-g)*.25;
  vec3 col=c.a>.003 ? c.rgb/c.a : vec3(1);
  col=pow(clamp(col*1.42+.02,0.,1.), vec3(.58));
  col=mix(vec3(dot(col,vec3(.35,.45,.2)))*vec3(1.05,.98,.88), col, .62); // old paint: faded, and a little brown
  return vec4(pigment(col,d), c.a);
}
float inkAt(vec2 p, float g){
  float line=texture(uInk, AT(p)).r, soft=0.;
  for(int i=0;i<8;i++){ float t=float(i)*.785; soft+=texture(uInk, AT(p+vec2(cos(t),sin(t))*1.5*uBig)).r; } soft/=8.;
  return clamp((line*(1.12-g*.35)+soft*.25*fbm(p*.03))*(.74+.42*fbm(p*.013/uBig+70.)), 0., .97);
}`;

const MAP = `${PAINT}
uniform vec2 uFolds; uniform float uFade;
float fold(float x, float along, float k){ float y=x+(fbm(vec2(along*.01,k*9.))-.5)*5.;
  return .20*exp(-y*y/22.)*step(0.,y)-.20*exp(-y*y/50.)*step(y,0.)+.09*exp(-abs(y)/60.)*step(0.,y); }
// Distance inside the torn edge of the sheet
float inside(vec2 p){
  vec2 h=SIZE*.5, k=abs(p-h)-(h-9.*uBig-14.);
  float e=14.-length(max(k,0.))-min(max(k.x,k.y),0.);
  float t=k.x>k.y ? p.y : p.x+900.;
  float tear=smoothstep(.70,.86,noise(vec2(t*.011/uBig,3.)))*8.*uBig;
  return e-(fbm(p*.012/uBig)-.42)*13.*uBig-(noise(p*.13/uBig)-.5)*3.-tear;
}
void main(){
  vec2 p=P; float g=grain(p);
  float d=1.12+(fbm(p*.0035/uBig)-.5)*.95+(fbm(p*.016/uBig+20.)-.5)*.42+(.5-g)*.10;
  float e=inside(p);
  d+=.62*exp(-max(e,0.)/(16.*uBig))*(.5+fbm(p*.02))+.36*exp(-max(e,0.)/(95.*uBig))*(.4+1.2*fbm(p*.007+5.));
  for(float i=1.;i<uFolds.x;i++) d+=fold(p.x-SIZE.x*i/uFolds.x, p.y, i);
  for(float i=1.;i<uFolds.y;i++) d+=fold(p.y-SIZE.y*i/uFolds.y, p.x, i+5.);
  // where two folds meet the paper is worn
  float spots=smoothstep(.70,.80,fbm(p*.012/uBig+60.));
  d+=spots*.26;
  // a tide line, where the map once got wet
  float wet=fbm(p*.0021/uBig+31.)-.53; d+=.16*exp(-pow(wet/.006,2.))+.07*smoothstep(0.,.05,wet);
  vec3 c=pigment(vec3(.905,.846,.725), d);
  vec4 w=washAt(p,g);
  c*=mix(vec3(1.), w.rgb, w.a);
  // a line that was wet when the map was folded, or rubbed since
  float ink=inkAt(p,g);
  c=mix(c, INK, ink);
  float a=smoothstep(-.8,1.,e);
  float s=inside(p-vec2(0.,5.*uBig));
  float shade=.55*smoothstep(-9.*uBig,4.,s);
  o=vec4(mix(vec3(.03,.025,.05)*shade, c, a), max(a,shade));
}`;

const PIECE = `${PAINT}
void main(){
  vec2 p=P; float g=grain(p);
  vec4 w=washAt(p,g); float a=smoothstep(.25,.6,w.a);
  a=mix(w.a,a,step(.8,w.a));
  float ink=inkAt(p,g);
  vec3 c=vec3(.905,.846,.725)*w.rgb;
  float A=a+ink*(1.-a);
  o=vec4(c*a*(1.-ink)+INK*ink, A);
}`;

const textures = (L) => ({ uColor: [L.color, false], uInk: [L.ink, false] });

/** The whole sheet. `big` is how large the grain and the wet edges are, compared with the laptop map. */
export const paintSheet = (L, scale, { folds, big = 1 }) =>
  pass(size(L.w, L.h) + MAP, scale, textures(L), { uFolds: folds, uBig: big }, { view: [0, 0, L.w, L.h], grain: 0.5 });

/** Only what is painted, on nothing. */
export const paintPieces = (L, scale) => pass(size(L.w, L.h) + PIECE, scale, textures(L), { uBig: 1 }, { view: [0, 0, L.w, L.h], grain: 0.5 });
