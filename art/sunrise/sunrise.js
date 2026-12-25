// The castle at sunrise, for the end of the page: the same painting as at the top, lit from behind.
// Its top is exactly the page's night colour, and the lake fades to one flat colour (LAKE) that the page carries on.

import { paintCastle, paintHills } from "../castle/castle.js";
import { WATER } from "../castle/tools.js";
import { pass, paintLayer } from "../castle/watercolour.js";

export const VIEW = [0, -150, 1920, 1330];

const SUNRISE = `
uniform sampler2D uHills, uCastle;
const vec3 NIGHT=vec3(.1137,.1529,.2745), SLATE=vec3(.29,.38,.53), ROSE=vec3(.79,.55,.55), GOLD=vec3(.96,.76,.51), PALE=vec3(.98,.90,.74);
const vec3 LAKE=vec3(.2275,.3216,.4510);
const vec2 SUN=vec2(800.,528.);
const float WATER=${WATER}., TOP=${VIEW[1]}., END=${VIEW[1] + VIEW[3]}.;

vec3 sky(vec2 p, float g){
  float w=fbm(p*vec2(.0021,.0042))-.5;
  float t=(p.y-TOP)/(WATER-TOP)+w*.3-.03;
  vec3 c=mix(NIGHT, SLATE, smoothstep(.14,.52,t));
  c=mix(c, mix(SLATE,ROSE,.62)*1.06, smoothstep(.30,.52,t)*.9);
  c=mix(c, ROSE*1.06, smoothstep(.46,.70,t));
  c=mix(c, GOLD, smoothstep(.62,.92,t+(fbm(p*vec2(.0016,.009))-.5)*.25));
  float r=length((p-SUN)*vec2(.8,1.15));
  c=mix(c, GOLD, exp(-r/300.)*.8);
  c=mix(c, PALE, exp(-r/120.)*.85);
  // long morning clouds, lit from below
  vec2 k=vec2(p.x*.0014, p.y*.0085)+vec2(fbm(p*.004)*1.1, 0.);
  float cl=fbm(k+12.), body=smoothstep(.5,.70,cl), under=smoothstep(.5,.64,fbm(k+vec2(.03,.17)+12.));
  float high=smoothstep(.06,.3,t);
  c=pigment(c, 1.+body*.28*high);
  c=mix(c, mix(ROSE, PALE, smoothstep(.45,.85,t)), clamp(under-body,0.,1.)*.6*high);
  float d=1.+((fbm(p*.0045+2.)-.5)*1.0+bloom(p*.62)*.45+(fbm(vec2(p.x*.003+fbm(p*.01),p.y*.035))-.5)*.3)*smoothstep(0.,.2,t)+(.5-g)*.3;
  c=pigment(c, d);
  // the sun is bare paper
  float s=length(p-SUN)+(fbm(p*.03)-.5)*7.;
  c=pigment(c, 1.+.5*exp(-pow((s-50.)/3.,2.)));
  return mix(c, pigment(vec3(.99,.95,.84),1.+(.5-g)*.2), 1.-smoothstep(45.,49.,s));
}

// Everything above the water
vec3 land(vec2 p, float g){
  vec3 c=sky(p,g);
  vec4 h=texture(uHills, AT(p)); vec3 hc=h.a>.003 ? h.rgb/h.a : h.rgb;
  float tone=dot(hc,vec3(.33)), near=exp(-length(p-SUN)/420.);
  vec3 morning=mix(vec3(.45,.45,.60), vec3(.86,.68,.64), smoothstep(.25,.75,tone));
  morning=mix(morning, vec3(.97,.80,.60), near*.6);
  c=mix(c, morning, h.a);
  // mist fills the valley and takes the sun's colour
  float m=smoothstep(640.,800.,p.y+(fbm(p*vec2(.004,.012))-.5)*90.)*smoothstep(.22,.6,fbm(p*vec2(.0032,.014)+9.));
  c=mix(c, mix(vec3(.84,.74,.72), PALE, near), m*.75);
  // the castle against the light: dark violet, warmer where the sun creeps round it
  vec4 k=texture(uCastle, AT(p)); vec3 kc=k.a>.003 ? k.rgb/k.a : k.rgb;
  float lum=dot(kc,vec3(.33));
  vec3 back=mix(vec3(.10,.085,.17), vec3(.44,.34,.42), smoothstep(.03,.52,lum));
  back=mix(back, kc*vec3(1.05,.85,.85), .28);
  float gap=1.-texture(uCastle, AT(p+normalize(SUN-p)*7.)).a;
  back=mix(back, vec3(.98,.74,.50), clamp(gap,0.,1.)*exp(-length(p-SUN)/620.)*.75*smoothstep(.05,.2,lum));
  c=mix(c, back, k.a);
  float low=smoothstep(720.,806.,p.y+(fbm(p*vec2(.006,.02)+30.)-.5)*70.)*smoothstep(.38,.66,fbm(p*vec2(.0042,.02)+2.));
  return mix(c, vec3(.90,.76,.70), low*.55);
}

void main(){
  vec2 p=P; float g=grain(p); vec3 c;
  float shore=WATER+(noise(vec2(p.x*.05,1.))-.5)*2.5;
  if(p.y<shore) c=land(p,g);
  else {
    float d=p.y-shore, u=clamp(d/(END-WATER),0.,1.);
    float rip=(noise(vec2(p.x*.006,d*.12/(1.+u*1.4)))-.5)*(3.+u*46.);
    vec2 q=vec2(p.x+rip, shore-2.-d*1.35);
    c=sky(q,g);
    vec4 h=texture(uHills, AT(q)); c=mix(c, vec3(.62,.54,.62), h.a*.8);
    float a=0.; for(int i=-2;i<=2;i++) a+=texture(uCastle, AT(q+vec2(float(i)*2.,float(i)*5.))).a;
    c=mix(c, vec3(.19,.17,.29), smoothstep(.3,.7,a/5.)*.85);
    c=pigment(c, 1.15+(fbm(p*vec2(.004,.016))-.5)*1.1+(.5-g)*.35);
    // the sun's road: dry strokes of bare paper
    float shine=0.;
    for(int k=0;k<2;k++){
      float fk=float(k), v=log(1.+u*6.)*(16.+fk*6.)+fk*3.3, row=floor(v), across=fract(v)-.5;
      float cell=120.+u*250.+fk*70., slide=hash(vec2(row,fk+2.))*9., cx=p.x/cell+slide, id=floor(cx);
      float hh=hash(vec2(id+row*7.3,fk+row)), len=.26+.22*hash(vec2(id,row+4.));
      float close=exp(-pow(((id+.5-slide)*cell-SUN.x)/(80.+u*170.),2.));
      float t=abs(fract(cx)-.5+(hh-.5)*.2)/len;
      float bow=across+(noise(vec2(p.x*.02,row))-.5)*.35, thick=(.10+.24*hash(vec2(row,id)))*(1.-t*t)*(.5+close*.8);
      shine=max(shine, smoothstep(thick,thick*.55,abs(bow)+(1.-g)*.10*smoothstep(.3,1.,t))*step(t,1.)*step(1.-(.12+close*.88),hh)*mix(.4,.95,close));
    }
    c=mix(c, vec3(1.,.93,.78), shine);
    float y=d/(6.+u*22.), ln=abs(fract(y+noise(vec2(p.x*.010,floor(y)))*.6)-.5);
    c=mix(c, vec3(.13,.11,.2), (1.-smoothstep(.0,.03+.04*(1.-u),ln))*smoothstep(.66,.74,noise(vec2(p.x*.008+floor(y)*3.7,floor(y)*1.9)))*.4);
    c=mix(c, LAKE, smoothstep(.35,.96,u));
  }
  c=mix(NIGHT, c, smoothstep(TOP,TOP+150.,p.y));
  o=vec4(c,1.);
}`;

export function paintSunrise(scale) {
  const hills = paintLayer(paintHills(1.5), 1.5, { edge: 0.7, loose: 1.5, ink: 0.5 }, { grain: 0 });
  const castle = paintLayer(paintCastle(1.5), 1.5, { edge: 1.1, loose: 0.55 }, { grain: 0 });
  return pass(SUNRISE, scale, { uHills: [hills, true], uCastle: [castle, true] }, {}, { view: VIEW, grain: 0.6 });
}
