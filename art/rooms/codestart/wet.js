// The castle's layer shader, with fewer blooms: in a dark room their crinkled edges look like smoke.
// Also puts paper grain on the finished picture, which the site otherwise does itself.

import { H, W } from "../../castle/tools.js";
import { pass } from "../../castle/watercolour.js";
import { FIT, VIEW } from "./space.js";

const LAYER = `
uniform sampler2D uColor, uInk; uniform float uLoose, uEdge;
vec4 tap(vec2 p){ vec4 c=texture(uColor, AT(p)); return vec4(c.rgb*c.a, c.a); }
void main(){
  vec2 p=P;
  vec2 q=p+vec2(fbm(p*.02)-.5, fbm(p*.02+40.)-.5)*9.*uLoose+vec2(noise(p*.16)-.5, noise(p*.16+20.)-.5)*3.4*uLoose;
  vec4 c=tap(q), near=vec4(0), wide=vec4(0);
  for(int i=0;i<12;i++){ float a=float(i)*.5236; vec2 d=vec2(cos(a),sin(a)); near+=tap(q+d*2.6); wide+=tap(q+d*8.); }
  near/=12.; wide/=12.;
  float rim=length((c-near).rgb)*3.2+abs(c.a-near.a)*1.4+length((c-wide).rgb)*.9+abs(c.a-wide.a)*.55;
  vec3 col=c.a>.003 ? c.rgb/c.a : vec3(1);
  float bright=smoothstep(.12,.5,dot(col,vec3(.33)));
  float d=1.+uEdge*min(rim,.8)+(fbm(p*.011+3.)-.5)*1.15+(fbm(p*.05)-.5)*.6+bloom(p)*mix(.06,.4,bright);
  col=pigment(col, d);
  float a=c.a*smoothstep(.02,.35,c.a);
  float line=texture(uInk, AT(p)).r, soft=0.;
  for(int i=0;i<8;i++){ float t=float(i)*.785; soft+=texture(uInk, AT(p+vec2(cos(t),sin(t))*1.7)).r; } soft/=8.;
  float ink=clamp((line*.87+soft*.28*fbm(p*.03))*(.68+.5*fbm(p*.013+70.)), 0., .96);
  float A=a+ink*(1.-a);
  o=vec4(mix(col*a, vec3(.075,.065,.115)*A, ink), A);
}`;

/** `scale` is pixels per page unit. `view` is in page units. */
export const wet = (L, scale, { view = VIEW, loose = 0.5, edge = 1.1 } = {}) =>
  pass(LAYER, scale / FIT, { uColor: [L.color, false], uInk: [L.ink, false] }, { uLoose: loose, uEdge: edge }, {
    view: [(view[0] - VIEW[0]) * FIT, (view[1] - VIEW[1]) * FIT, view[2] * FIT, view[3] * FIT],
    grain: 0,
  });

const PAPER = `
uniform sampler2D uPicture;
void main(){
  float g=grain(P);
  vec3 c=texture(uPicture, vec2(P.x/${W}., 1.-P.y/${H}.)).rgb;
  c=pigment(c, 1.+(.5-g)*mix(.75,.25,smoothstep(.05,.6,dot(c,vec3(.33)))));
  c*=mix(vec3(1.), vec3(1.018,.991,.952), .8)*(1.-(.5-g)*.09);
  o=vec4(c, 1.);
}`;

export const onPaper = (picture, scale = 1) => pass(PAPER, scale, { uPicture: [picture, false] });
