// The castle at the end of the page: the same painting as at the top, before dawn and at sunrise.
// Both have the same lines in the same places, so the page can fade from one to the other. The sun is on its own, so it can
// climb, and a mask keeps it behind the mountains and the bridge.
// The top is exactly the page's night colour, and the lake fades to one flat colour (LAKE) that the page carries on.

import { paintCastle, paintHills } from "../castle/castle.js";
import { windows } from "../castle/buildings.js";
import { paintLights } from "../castle/lights.js";
import { WATER } from "../castle/tools.js";
import { pass, paintLayer } from "../castle/watercolour.js";

/** x, y, width and height of the picture in the castle's units */
export const VIEW = [0, -150, 1920, 1330];
/** The part of the picture the sun moves in, and how far below its place it starts */
export const SKY_HOLE = [640, 380, 320, 420];
export const SUN = [800, 528];
export const SUN_BOX = 260;

const COMMON = `
uniform sampler2D uHills, uCastle, uLit, uGlow;
uniform float uNight;
const vec3 NIGHT=vec3(.1137,.1529,.2745), SLATE=vec3(.29,.38,.53), ROSE=vec3(.79,.55,.55), GOLD=vec3(.96,.76,.51), PALE=vec3(.98,.90,.74);
const vec3 LAKE=vec3(.2275,.3216,.4510), CANDLE=vec3(1.,.81,.42);
const vec2 SUN=vec2(${SUN[0]}.,${SUN[1]}.);
const float WATER=${WATER}., TOP=${VIEW[1]}., END=${VIEW[1] + VIEW[3]}.;
vec3 sunFace(vec2 p, float g){ return pigment(vec3(.99,.95,.84),1.+(.5-g)*.2); }
float sunEdge(vec2 p){ return length(p-SUN)+(fbm(p*.03)-.5)*7.; }
`;

const SUNRISE = COMMON + `
vec3 sky(vec2 p, float g){
  float w=fbm(p*vec2(.0021,.0042))-.5;
  float t=(p.y-TOP)/(WATER-TOP)+w*.3-.03;
  // long clouds, the same before dawn and after
  vec2 k=vec2(p.x*.0014, p.y*.0085)+vec2(fbm(p*.004)*1.1, 0.);
  float cl=fbm(k+12.), body=smoothstep(.5,.70,cl), under=smoothstep(.5,.64,fbm(k+vec2(.03,.17)+12.));
  float high=smoothstep(.06,.3,t);
  float wet=(fbm(p*.0045+2.)-.5)*1.0+bloom(p*.62)*.45+(fbm(vec2(p.x*.003+fbm(p*.01),p.y*.035))-.5)*.3;
  float d=1.+wet*smoothstep(0.,.2,t)+(.5-g)*.3;
  float r=length((p-SUN)*vec2(.8,1.15));
  if(uNight>.5){
    // the last of the night: deep blue, and one cold line of light where the sun will come up
    vec3 c=mix(NIGHT, vec3(.085,.125,.25), smoothstep(.1,.5,t));
    c=mix(c, vec3(.17,.25,.40), smoothstep(.5,.92,t)*.75);
    float east=exp(-pow((p.x-SUN.x)/620.,2.));
    c=mix(c, vec3(.40,.46,.60), smoothstep(.50,.86,t)*(.2+.6*east));
    c=mix(c, vec3(.68,.55,.57), smoothstep(.62,.88,t)*east*.6);
    c=pigment(c, 1.+body*.35*high);
    c=mix(c, vec3(.23,.30,.45), clamp(under-body,0.,1.)*.4*high);
    c=pigment(c, 1.+(d-1.)*.9);
    // stars: a flick of the brush with clean water
    vec2 s=p/34.; vec2 id=floor(s); float h=hash(id+3.1);
    vec2 at=vec2(hash(id+1.7), hash(id+8.3))*.7+.15; float size=mix(.6,2.1,pow(hash(id+5.5),5.));
    float star=(1.-smoothstep(size*.6,size*1.25,length((fract(s)-at)*34.)))*step(.70,h)*smoothstep(.74,.3,t)*(1.-body);
    return mix(c, vec3(.97,.93,.84), star*.9);
  }
  vec3 c=mix(NIGHT, SLATE, smoothstep(.14,.52,t));
  c=mix(c, mix(SLATE,ROSE,.62)*1.06, smoothstep(.30,.52,t)*.9);
  c=mix(c, ROSE*1.06, smoothstep(.46,.70,t));
  c=mix(c, GOLD, smoothstep(.62,.92,t+(fbm(p*vec2(.0016,.009))-.5)*.25));
  c=mix(c, GOLD, exp(-r/300.)*.8);
  c=mix(c, PALE, exp(-r/120.)*.85);
  // lit from below
  c=pigment(c, 1.+body*.28*high);
  c=mix(c, mix(ROSE, PALE, smoothstep(.45,.85,t)), clamp(under-body,0.,1.)*.6*high);
  return pigment(c, d);
}

// The lake mirrors the sun too. Above it, the sun is a picture of its own.
vec3 mirrored(vec2 p, float g){
  vec3 c=sky(p,g);
  if(uNight>.5) return c;
  float s=sunEdge(p);
  c=pigment(c, 1.+.5*exp(-pow((s-50.)/3.,2.)));
  return mix(c, sunFace(p,g), 1.-smoothstep(45.,49.,s));
}

// Everything above the water
vec3 land(vec2 p, float g){
  vec3 c=sky(p,g);
  vec4 h=texture(uHills, AT(p)); vec3 hc=h.a>.003 ? h.rgb/h.a : h.rgb;
  float tone=dot(hc,vec3(.33)), near=exp(-length(p-SUN)/420.);
  vec3 morning=mix(vec3(.45,.45,.60), vec3(.86,.68,.64), smoothstep(.25,.75,tone));
  morning=mix(morning, vec3(.97,.80,.60), near*.6);
  vec3 dark=mix(vec3(.12,.165,.30), vec3(.27,.33,.47), smoothstep(.25,.75,tone));
  c=mix(c, uNight>.5 ? dark : morning, h.a);
  // mist fills the valley and takes the sun's colour
  float m=smoothstep(640.,800.,p.y+(fbm(p*vec2(.004,.012))-.5)*90.)*smoothstep(.22,.6,fbm(p*vec2(.0032,.014)+9.));
  c=mix(c, uNight>.5 ? mix(vec3(.27,.32,.45), vec3(.42,.43,.53), near) : mix(vec3(.84,.74,.72), PALE, near), m*.75);
  // the castle against the light: dark violet, warmer where the sun creeps round it
  vec4 k=texture(uCastle, AT(p)); vec3 kc=k.a>.003 ? k.rgb/k.a : k.rgb;
  float lum=dot(kc,vec3(.33));
  vec3 back;
  if(uNight>.5) back=mix(mix(vec3(.045,.05,.10), vec3(.21,.23,.36), smoothstep(.03,.52,lum)), kc*vec3(.55,.6,.85), .25);
  else {
    back=mix(vec3(.10,.085,.17), vec3(.44,.34,.42), smoothstep(.03,.52,lum));
    back=mix(back, kc*vec3(1.05,.85,.85), .28);
    float gap=1.-texture(uCastle, AT(p+normalize(SUN-p)*7.)).a;
    back=mix(back, vec3(.98,.74,.50), clamp(gap,0.,1.)*exp(-length(p-SUN)/620.)*.75*smoothstep(.05,.2,lum));
  }
  c=mix(c, back, k.a);
  float low=smoothstep(720.,806.,p.y+(fbm(p*vec2(.006,.02)+30.)-.5)*70.)*smoothstep(.38,.66,fbm(p*vec2(.0042,.02)+2.));
  c=mix(c, uNight>.5 ? vec3(.26,.30,.42) : vec3(.90,.76,.70), low*.55);
  if(uNight>.5){
    // every window is still lit
    vec3 glow=texture(uGlow, AT(p)).rgb*smoothstep(.02,.16,dot(c,vec3(.33)));
    c=1.-(1.-c)*(1.-clamp(glow*CANDLE,0.,1.));
    vec4 l=texture(uLit, AT(p));
    c=mix(c, mix(vec3(.93,.56,.22), vec3(1.,.86,.52), smoothstep(.2,.75,fbm(p*.09)+(l.r-.5)*.4)), l.a);
  }
  return c;
}

void main(){
  vec2 p=P; float g=grain(p); vec3 c;
  float shore=WATER+(noise(vec2(p.x*.05,1.))-.5)*2.5;
  if(p.y<shore) c=land(p,g);
  else {
    float d=p.y-shore, u=clamp(d/(END-WATER),0.,1.);
    float rip=(noise(vec2(p.x*.006,d*.12/(1.+u*1.4)))-.5)*(3.+u*46.);
    vec2 q=vec2(p.x+rip, shore-2.-d*1.35);
    c=mirrored(q,g);
    vec4 h=texture(uHills, AT(q)); c=mix(c, uNight>.5 ? vec3(.17,.22,.36) : vec3(.62,.54,.62), h.a*.8);
    float a=0.; for(int i=-2;i<=2;i++) a+=texture(uCastle, AT(q+vec2(float(i)*2.,float(i)*5.))).a;
    c=mix(c, uNight>.5 ? vec3(.065,.08,.16) : vec3(.19,.17,.29), smoothstep(.3,.7,a/5.)*.85);
    c=pigment(c, 1.15+(fbm(p*vec2(.004,.016))-.5)*1.1+(.5-g)*.35);
    if(uNight>.5){
      float lamp=0.; for(int i=-6;i<=6;i++) lamp+=texture(uLit, AT(q+vec2(0.,float(i)*9.))).a; lamp/=13.;
      float broken=smoothstep(.34,.5,noise(vec2(p.x*.013+9.,d*.15/(1.+u*.5)))+(g-.5)*.25);
      c=mix(c, vec3(.98,.70,.34), clamp(lamp*2.1,0.,1.)*broken*(.8-u*.4));
    }
    // the sun's road: dry strokes of bare paper
    float shine=0.;
    for(int k=0;k<2;k++){
      float fk=float(k), v=log(1.+u*6.)*(16.+fk*6.)+fk*3.3, row=floor(v), across=fract(v)-.5;
      float cell=120.+u*250.+fk*70., slide=hash(vec2(row,fk+2.))*9., cx=p.x/cell+slide, id=floor(cx);
      float hh=hash(vec2(id+row*7.3,fk+row)), len=.26+.22*hash(vec2(id,row+4.));
      float close=exp(-pow(((id+.5-slide)*cell-SUN.x)/(80.+u*170.),2.))*(1.-uNight);
      float t=abs(fract(cx)-.5+(hh-.5)*.2)/len;
      float bow=across+(noise(vec2(p.x*.02,row))-.5)*.35, thick=(.10+.24*hash(vec2(row,id)))*(1.-t*t)*(.5+close*.8);
      shine=max(shine, smoothstep(thick,thick*.55,abs(bow)+(1.-g)*.10*smoothstep(.3,1.,t))*step(t,1.)*step(1.-(.12+close*.88),hh)*mix(.4,.95,close));
    }
    c=mix(c, uNight>.5 ? vec3(.52,.58,.70) : vec3(1.,.93,.78), shine);
    float y=d/(6.+u*22.), ln=abs(fract(y+noise(vec2(p.x*.010,floor(y)))*.6)-.5);
    c=mix(c, uNight>.5 ? vec3(.05,.055,.11) : vec3(.13,.11,.2), (1.-smoothstep(.0,.03+.04*(1.-u),ln))*smoothstep(.66,.74,noise(vec2(p.x*.008+floor(y)*3.7,floor(y)*1.9)))*.4);
    c=mix(c, uNight>.5 ? NIGHT : LAKE, smoothstep(.35,.96,u));
  }
  c=mix(NIGHT, c, smoothstep(TOP,TOP+150.,p.y));
  o=vec4(c,1.);
}`;

// The sun is bare paper with a thin pooled rim, and a breath of warm light around it.
const DISC = COMMON + `
void main(){
  vec2 p=P; float g=grain(p), s=sunEdge(p), a=1.-smoothstep(45.,50.,s);
  vec3 c=pigment(mix(PALE, sunFace(p,g), a), 1.+.35*exp(-pow((s-49.)/3.,2.)));
  float halo=.75*exp(-max(s-48.,0.)/26.)*smoothstep(${SUN_BOX / 2}.,80.,length(p-SUN));
  a=max(a, halo); o=vec4(c*a, a);
}`;

// Where the sky can be seen: 1 in front of nothing, 0 behind the mountains, the bridge and the lake.
const HOLE = COMMON + `
void main(){
  vec2 p=P; float a=(1.-texture(uHills, AT(p)).a)*(1.-texture(uCastle, AT(p)).a)*step(p.y,WATER-4.);
  o=vec4(a);
}`;

let layers;
function paint(source, scale, night, view) {
  if (!layers) {
    const castle = paintLayer(paintCastle(1.5), 1.5, { edge: 1.1, loose: 0.55 }, { grain: 0 });
    const hills = paintLayer(paintHills(1.5), 1.5, { edge: 0.7, loose: 1.5, ink: 0.5 }, { grain: 0 });
    const { lit, glow } = paintLights(1);
    layers = { uHills: [hills, true], uCastle: [castle, true], uLit: [lit, false], uGlow: [glow, false] };
  }
  return pass(source, scale, layers, { uNight: night }, { view, grain: 0.6 });
}

export const paintSunrise = (scale) => paint(SUNRISE, scale, 0, VIEW);
export const paintNight = (scale) => paint(SUNRISE, scale, 1, VIEW);
export const paintSun = (scale) => paint(DISC, scale, 0, [SUN[0] - SUN_BOX / 2, SUN[1] - SUN_BOX / 2, SUN_BOX, SUN_BOX]);
export const paintSkyHole = (scale) => paint(HOLE, scale, 0, SKY_HOLE);

// One lit window with its glow, to lay over the morning picture. The same colours as at night.
const LIT = COMMON + `
void main(){
  vec2 p=P; vec4 l=texture(uLit, AT(p)); float glow=texture(uGlow, AT(p)).r;
  vec3 c=mix(vec3(.95,.58,.22), vec3(1.,.89,.56), smoothstep(.2,.75,fbm(p*.09)+(l.r-.5)*.4));
  float a=max(l.a, min(glow*1.25,.8));
  o=vec4(mix(CANDLE, c, l.a)*a, a);
}`;

/** The three great windows of the hall, the biggest first */
const great = () => windows.filter((one) => one.room === "hall").sort((a, b) => b.w * b.h - a.w * a.h);
const HALO = 2.4;
const around = (one) => {
  const far = Math.ceil(Math.sqrt(one.w * one.h) * HALO + 12);
  return [Math.round(one.x) - far, Math.round(one.y - one.h / 2) - far, far * 2, far * 2];
};

export function paintTeamWindow(scale, n) {
  paint(HOLE, 0.1, 0, SKY_HOLE); // makes sure that the castle, and so its windows, exist
  const { lit, glow } = paintLights(2, [great()[n]]);
  return pass(LIT, scale, { uLit: [lit, false], uGlow: [glow, false] }, {}, { view: around(great()[n]), grain: 0 });
}

/** Where those pictures go: left, top and width, as parts of the whole picture. They are square. */
export function teamWindows() {
  const [x, y, w, h] = VIEW;
  return great().map((one) => {
    const [left, top, width] = around(one);
    return [(left - x) / w, (top - y) / h, width / w].map((v) => Number(v.toFixed(5)));
  });
}
