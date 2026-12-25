// The large surfaces of the PS book: paper that repeats, the browned edge of a page, the leather cover and the fold.
// Each is one shader pass over a 1920 x 1080 sheet, cropped to the part that is used.

import { canvas } from "../castle/tools.js";
import { pass } from "../castle/watercolour.js";

/** Cut a piece out of a full sheet. Sizes are in page units. */
export function crop(sheet, scale, x, y, w, h) {
  const out = canvas(w * scale, h * scale);
  out.getContext("2d").drawImage(sheet, -x * scale, -y * scale);
  return out;
}

// Old paper, in colour #e9dcc0. The four-way blend makes opposite edges meet, so it can repeat.
export const TILE = 640;
const PAPER = `
float sheet(vec2 p){ return (fbm(p*.0062)-.5)*.13 + (fbm(p*.023+30.)-.5)*.045 + (grain(p)-.5)*.07; }
void main(){
  vec2 p=P, t=vec2(${TILE}.), k=smoothstep(.72,1.,p/t);
  float s=mix(mix(sheet(p), sheet(p-vec2(t.x,0.)), k.x), mix(sheet(p-vec2(0.,t.y)), sheet(p-t), k.x), k.y);
  // laid paper: the faint lines of the mould
  s+=sin(p.y*6.28318/8.)*.005 + exp(-pow((mod(p.x,80.)-40.)/1.6,2.))*-.012;
  // a few fibres
  float f=fbm(vec2(p.x*.05,p.y*.4)+60.); s-=smoothstep(.70,.78,f)*.03*(1.-max(k.x,k.y));
  o=vec4(pigment(vec3(.914,.863,.753), 1.-s*2.4), 1.);
}`;
export const paintPaper = (scale) => crop(pass(PAPER, scale, {}), scale, 0, 0, TILE, TILE);

// Both frames are stretched around a page of any height, so everything in them runs along the edge.
export const FRAME = { w: 1100, h: 900 };
const BOX = `
const vec2 SIZE=vec2(${FRAME.w}.,${FRAME.h}.);
float inside(vec2 p, float gap, float r){ vec2 h=SIZE*.5, k=abs(p-h)-(h-gap-r); return r-length(max(k,0.))-min(max(k.x,k.y),0.); }
float stroke(float d, float w, vec2 p){ float b=.55+.75*noise(p*.05); return smoothstep(w*b+.7, w*b-.5, abs(d))*smoothstep(.12,.3,noise(p*.021+7.)); }
`;

// The page itself: brown where a hundred thumbs have been, and a little foxing in the corners.
// The edge and the fold are painted on white and multiplied onto the paper. That keeps them smooth, and a third of the size.
const EDGE = `${BOX}
void main(){
  vec2 p=P; if(p.x>SIZE.x||p.y>SIZE.y){ o=vec4(1); return; }
  float d=inside(p,0.,5.)+(fbm(p*.02)-.5)*5.+(noise(p*.11)-.5)*1.6;
  float g=grain(p), n=fbm(p*.013+4.);
  float a=.50*exp(-max(d,0.)/7.)+.30*exp(-max(d,0.)/34.)*(.4+1.2*n);
  vec2 q=min(p,SIZE-p); float corner=exp(-length(q)/95.);
  a+=corner*(.16+.34*smoothstep(.42,.7,fbm(p*.018+21.)));
  // foxing: small rusty spots, gathered near the corners
  vec2 s=p/26., id=floor(s); float h=hash(id+2.3); vec2 at=vec2(hash(id+4.1),hash(id+9.7))*.6+.2;
  float spot=(1.-smoothstep(.02,.03+.11*hash(id+6.6),length(fract(s)-at)+(n-.5)*.06))*step(.80,h);
  a+=spot*smoothstep(170.,40.,length(q))*.22;
  // a wash that dried with a line
  a+=.10*exp(-pow((d-19.-n*34.)/1.6,2.))*smoothstep(.45,.62,fbm(p*.009+50.));
  a*=1.-(g-.5)*.4;
  a*=smoothstep(118.,70.,min(q.x,q.y)); // nothing left in the middle, where the text is
  float cut=smoothstep(-.4,1.2,d);
  vec3 c=mix(vec3(.46,.29,.16), vec3(.20,.12,.10), smoothstep(.2,.75,a));
  float ink=stroke(d-1.4,.8,p)*.75;
  a=clamp(a,0.,.9); a=max(a,ink); c=mix(c,vec3(.10,.075,.11),ink);
  o=vec4(mix(vec3(.12,.09,.12), 1.-a*(1.-c), cut),1.);
}`;

// What lies under the page: more pages, then the leather boards, then their shadow on the desk.
const COVER = `${BOX}
void main(){
  vec2 p=P; if(p.x>SIZE.x||p.y>SIZE.y){ o=vec4(0); return; }
  float w=(fbm(p*.012)-.5)*4.+(noise(p*.07)-.5)*1.2, g=grain(p), n=fbm(p*.02+8.);
  float d=inside(p,40.,14.)+w;
  float s=inside(p-vec2(0.,9.),40.,20.);
  o=vec4(vec3(.02,.018,.04), .72*smoothstep(-38.,6.,s)*smoothstep(-38.,6.,s));
  if(d>-1.){
    float r=max(exp(-max(d,0.)/3.),exp(-pow((d-13.)/2.5,2.)));
    vec3 c=pigment(vec3(.42,.20,.20), .85+n*.9+r*.7+(.5-g)*.5);
    c=mix(c, vec3(.66,.44,.34), smoothstep(.62,.8,fbm(p*.03+14.))*smoothstep(9.,3.,abs(d-4.))*.55); // rubbed bare
    float in_=d-14.;
    if(in_>0.){ // the block of pages, seen edge on
      float line=fract(in_/3.1+(noise(p*.03)-.5)*.5);
      c=pigment(vec3(.86,.78,.65), 1.05+smoothstep(.5,.95,line)*.9+(.5-g)*.5+n*.35+exp(-in_/3.)*1.2);
    }
    c=mix(c, vec3(.075,.065,.115), max(stroke(d-.6,1.1,p), stroke(d-14.,.9,p+90.)*.9));
    o=mix(o, vec4(c,1.), smoothstep(-1.,.4,d));
  }
  o*=step(d,52.); // the page covers the rest
  o.rgb*=o.a;
}`;
const frame = (source) => (scale) => crop(pass(source, scale, {}), scale, 0, 0, FRAME.w, FRAME.h);
export const paintEdge = frame(EDGE);
export const paintCover = frame(COVER);

// The fold: the page turns down into the binding. Dark in the middle, so either half works on its own.
export const FOLD = { w: 260, h: 600 };
const VALLEY = `
void main(){
  vec2 p=P; float x=abs(p.x-${FOLD.w / 2}.+(fbm(vec2(3.,p.y*.004))-.5)*3.), g=grain(p), n=fbm(p*vec2(.02,.006));
  float a=.78*exp(-x/6.)+.40*exp(-x/26.)+.14*exp(-x/70.)*(.5+n);
  a*=(1.-(g-.5)*.35)*smoothstep(${FOLD.w / 2}.,70.,x);
  // short pen strokes, as the engraver shades a curve
  float row=p.y/7.5+(noise(vec2(floor(p.y/60.),2.))-.5)*.4, id=floor(row), len=16.+34.*hash(vec2(id,1.));
  float bow=fract(row+x*.012)-.5, st=smoothstep(.12,.05,abs(bow))*smoothstep(len,len*.5,x)*step(.25,hash(vec2(id,5.)));
  float ink=max(st*.34, smoothstep(2.2,.8,x));
  a=clamp(max(a,ink),0.,.95);
  vec3 c=mix(vec3(.40,.26,.17), vec3(.09,.07,.11), smoothstep(.15,.8,a));
  o=vec4(1.-a*(1.-c),1.);
}`;
export const paintFold = (scale) => crop(pass(VALLEY, scale, {}), scale, 0, 0, FOLD.w, FOLD.h);
