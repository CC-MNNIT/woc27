// Puts the painted hall together with its light. The sheet is torn along the bottom, and transparent below the tear.

import { paintLayer, pass } from "../castle/watercolour.js";
import { paintHall, paintHallLights, views } from "./hall.js";

const PICTURE = (h) => `
uniform sampler2D uRoom, uLit, uGlow, uMoon;
void main(){
  vec2 p=P; float g=grain(p);
  vec3 c=vec3(.09,.10,.17);
  vec4 l=texture(uRoom, AT(p)); c=l.rgb+c*(1.-l.a);
  float ground=dot(c,vec3(.33));
  // the far corners sink into the dark, a wash at a time
  float high=smoothstep(${(h * 0.3).toFixed(1)},0.,p.y+(fbm(p*.004)-.5)*160.);
  c=pigment(c, 1.+high*.9+(fbm(p*.0035+5.)-.5)*.7+bloom(p*.8)*.3);
  c=mix(c, vec3(.075,.085,.165), high*.45);
  // moonlight, lifted out of the wash with a damp brush
  float m=texture(uMoon, AT(p)).r*(.72+.6*(fbm(p*vec2(.012,.02)+4.)-.5)+.3*(g-.5));
  c=mix(c, vec3(.60,.70,.86), clamp(m,0.,1.)*.66*smoothstep(-.02,.12,ground));
  vec3 warm=vec3(1.,.66,.34);
  float k=texture(uGlow, AT(p)).r*smoothstep(.03,.24,ground)*(.86+.5*(fbm(p*.02)-.5));
  c=1.-(1.-c)*(1.-clamp(k*warm,0.,1.));
  vec4 lit=texture(uLit, AT(p));
  c=mix(c, mix(vec3(.93,.50,.19), vec3(1.,.86,.52), smoothstep(.15,.8,fbm(p*.07)*.5+lit.r*.55)), lit.a);
  // the torn, pooled edge at the foot of the sheet
  float e=${(h - 26).toFixed(1)}-p.y+(fbm(vec2(p.x*.0045,3.))-.5)*46.+(noise(vec2(p.x*.05,p.y*.011))-.5)*10.+(noise(p*.1)-.5)*3.5+(g-.5)*4.;
  c=pigment(c, 1.+.4*exp(-max(e,0.)/5.));
  c=mix(c, c*vec3(1.03,.985,.92), .6);
  float a=smoothstep(-1.4,1.6,e);
  o=vec4(c*a, a);
}`;

export function hallPicture(scale, name) {
  const { size } = views[name];
  const { L, ...spots } = paintHall(scale, name);
  const room = paintLayer(L, scale, { edge: 1.1, loose: 0.55 });
  const { lit, glow, moon } = paintHallLights(scale, name, spots);
  return pass(PICTURE(size[1]), scale, { uRoom: [room, true], uLit: [lit, false], uGlow: [glow, false], uMoon: [moon, false] }, {}, { size });
}
