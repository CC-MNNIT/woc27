// Line and wash for the 3D PS book. The colours are the paintings' own (sRGB), so nothing is converted on the way out.

const HEAD = `
precision highp float;
precision highp sampler2D;
`;

const EYE = `
uniform mat4 projectionMatrix, viewMatrix;
vec4 seen(vec3 p){ return projectionMatrix*viewMatrix*vec4(p,1.); }
`;

/** Pigment, paper grain and candlelight. The noise tile is the castle's: red and green cloudy, blue paper grain. */
const PAINT = `
uniform sampler2D uNoise;
uniform vec3 uFlame;
uniform float uGlow, uAway;
const vec3 INK=vec3(.075,.065,.115);
vec3 pigment(vec3 c, float d){ return clamp(c-(c-c*c)*(d-1.), 0., 1.); }
vec3 candle(vec3 p, vec3 n){
  vec3 l=uFlame-p; float d=length(l);
  float face=max(dot(n,l)/d,0.)*.72+.28;
  float k=min(face*1.55*uGlow/(pow(d/560.,1.5)+.55), 1.35);
  vec3 c=vec3(.40,.42,.55)+vec3(1.22,.86,.50)*k;
  return c/(1.+c*.16);
}
// On a page the light is gentle, because the page has to be read.
vec3 onPage(vec3 p, vec3 n){
  float k=smoothstep(.45,1.7,dot(candle(p,n),vec3(.34)));
  return mix(vec3(.885,.845,.80), vec3(1.05,1.02,.945), k);
}
// With a page in front of it, everything behind goes dark.
vec3 dim(vec3 c){ return c*mix(vec3(1.), vec3(.54,.49,.50), uAway); }
`;

// ---- the room behind: one picture, out of focus ----

export const ROOM_V = `${HEAD}
uniform vec4 uCut;
uniform vec2 uCanvas;
in vec2 uv;
out vec2 vUv, vAt;
void main(){
  vUv=uCut.xy+uv*uCut.zw;
  vAt=uv*uCanvas;
  gl_Position=vec4(uv.x*2.-1., 1.-uv.y*2., .999, 1.);
}`;

export const ROOM_F = `${HEAD}${PAINT}
uniform sampler2D uRoom;
uniform vec2 uFlameAt;
uniform float uSoft;
in vec2 vUv, vAt;
out vec4 o;
void main(){
  vec3 c=texture(uRoom, vUv, uSoft).rgb;
  float d=length((vAt-uFlameAt)*vec2(1.,.8));
  float cloud=texture(uNoise, vAt*.0011).r-.5;
  float k=1./(1.+pow(d/230.,1.6))+cloud*.12;
  c=c*(vec3(.86,.90,1.12)+vec3(1.5,.98,.52)*max(k,0.)*uGlow);
  o=vec4(dim(c),1.);
}`;

// ---- desk, slope, boards and the block of pages: one mesh ----

export const SOLID_V = `${HEAD}${EYE}
in vec3 position, normal;
in vec2 uv;
in vec2 stuff;
out vec3 vPos, vNormal;
out vec2 vUv, vStuff;
void main(){ vPos=position; vNormal=normal; vUv=uv; vStuff=stuff; gl_Position=seen(position); }`;

/** `stuff.x` says what it is: 0 desk, 1 wood of the slope, 2 leather, 3 page edges, 4 brass, 5 ribbon. `stuff.y` is shade. */
export const SOLID_F = `${HEAD}${PAINT}
uniform sampler2D uWood, uLeather;
uniform vec4 uFoot;
in vec3 vPos, vNormal;
in vec2 vUv, vStuff;
out vec4 o;
void main(){
  vec3 wood=texture(uWood, vUv/vec2(1920.,1080.)).rgb;
  vec3 hide=texture(uLeather, vUv/320.).rgb;
  vec3 n4=texture(uNoise, vUv*.0021).rgb;
  float grain=texture(uNoise, vUv*.0058).b;
  float shade=vStuff.y, kind=vStuff.x;
  vec3 c;
  if(kind<.5){
    c=wood*vec3(2.7,2.25,1.85)+vec3(.05,.022,.0);
    // the slope stands on the desk, and its shadow falls away from the candle
    vec2 d=abs(vUv-uFoot.xy-vec2(-34.,0.))-uFoot.zw; float far=length(max(d,0.));
    shade*=1.-.74*exp(-far/62.);
  }
  else if(kind<1.5) c=wood*vec3(3.,2.35,1.75)+vec3(.10,.05,.015);
  else if(kind<2.5) c=hide;
  else if(kind<3.5){
    float line=fract(vUv.y/3.3+(texture(uNoise, vec2(vUv.x*.0016,.3)).r-.5)*2.4+vUv.y*.02);
    c=pigment(vec3(.90,.81,.66), 1.+smoothstep(.55,.95,line)*.9+(n4.r-.5)*.7)*1.12;
  }
  else if(kind<4.5) c=pigment(vec3(.60,.47,.28), 1.+(n4.g-.5)*1.6);
  else c=pigment(vec3(.50,.17,.17), 1.+(n4.g-.5)*1.4);
  c*=candle(vPos, normalize(vNormal));
  c/=max(1., max(c.r,max(c.g,c.b))); // right beside the flame: as bright as it goes, but still its own colour
  c=pigment(clamp(c,0.,1.), 1.+(n4.r-.5)*.8+(.5-grain)*.28);
  o=vec4(dim(c*shade),1.);
}`;

// ---- pages: the open spread, and the one page that comes to the front ----

const PAPER = `
uniform sampler2D uPaper, uEdge;
// The browned edge, stretched around the page exactly as border-image does it in styles/ps.css
float cut(float p, float size, float part){
  const float B=120.;
  return p<B ? p/B*part : p>size-B ? 1.-(size-p)/B*part : part+(p-B)/(size-2.*B)*(1.-2.*part);
}
vec3 paper(vec2 p, vec2 size){
  vec2 q=p+1., s=size+2.;
  return texture(uPaper, p/640.).rgb*texture(uEdge, vec2(cut(q.x,s.x,150./1375.), cut(q.y,s.y,150./1125.))).rgb;
}`;

export const SPREAD_V = `${HEAD}${EYE}
in vec3 position, normal;
in vec2 uv;
out vec3 vPos, vNormal;
out vec2 vUv;
void main(){ vPos=position; vNormal=normal; vUv=uv; gl_Position=seen(position); }`;

export const SPREAD_F = `${HEAD}${PAINT}${PAPER}
uniform sampler2D uFold;
uniform vec2 uSpread;
in vec3 vPos, vNormal;
in vec2 vUv;
out vec4 o;
void main(){
  vec3 c=paper(vUv, uSpread);
  float x=(vUv.x-uSpread.x*.5)/260.+.5;
  vec3 fold=texture(uFold, vec2(clamp(x,.002,.998), vUv.y/600.)).rgb;
  c*=mix(vec3(1.), fold, step(abs(x-.5),.5));
  c*=onPage(vPos, normalize(vNormal));
  float cloud=texture(uNoise, vUv*.0017).g-.5;
  o=vec4(dim(pigment(clamp(c,0.,1.), 1.+cloud*.22)),1.);
}`;

const TURN = `
mat3 turned(vec3 a){
  vec3 s=sin(a), c=cos(a);
  return mat3(1.,0.,0., 0.,c.x,s.x, 0.,-s.x,c.x)*mat3(c.y,0.,-s.y, 0.,1.,0., s.y,0.,c.y)*mat3(c.z,s.z,0., -s.z,c.z,0., 0.,0.,1.);
}
// A sheet of width w rolled a little around an upright line. It never stretches.
void roll(float x, float w, float curl, out vec3 p, out vec3 n){
  float a=curl*x/w;
  if(abs(curl)<.002){ p=vec3(x,0.,0.); n=vec3(0.,0.,1.); return; }
  float r=w/curl;
  p=vec3(sin(a)*r, 0., (1.-cos(a))*r);
  n=vec3(-sin(a), 0., cos(a));
}`;

export const SHEET_V = `${HEAD}${EYE}${TURN}
uniform vec3 uAt, uTurn;
uniform vec2 uWorld, uSheet;
uniform float uCurl;
in vec2 uv;
out vec3 vPos, vNormal;
out vec2 vUv;
void main(){
  vec2 q=(uv-.5)*vec2(uWorld.x,-uWorld.y);
  vec3 p, n;
  roll(q.x, uWorld.x, uCurl*(1.+(uv.y-.5)*.7), p, n);
  p.y=q.y;
  mat3 m=turned(uTurn);
  vPos=m*p+uAt; vNormal=m*n; vUv=uv*uSheet;
  gl_Position=seen(vPos);
}`;

export const SHEET_F = `${HEAD}${PAINT}${PAPER}
uniform vec2 uSheet;
uniform float uPlain;
in vec3 vPos, vNormal;
in vec2 vUv;
out vec4 o;
void main(){
  vec3 c=paper(vUv, uSheet);
  vec3 n=normalize(vNormal)*(gl_FrontFacing?1.:-1.);
  vec3 l=onPage(vPos, n)*(gl_FrontFacing?1.:.8)*(.62+.38*abs(n.z));
  // At the front it is exactly the page in the HTML, which then takes its place.
  c*=mix(l, vec3(1.), uPlain);
  o=vec4(clamp(c,0.,1.),1.);
}`;

// ---- the shadow of the page in the air, the same blur as the CSS shadow that follows it ----

export const SHADOW_V = `${HEAD}${EYE}
uniform vec4 uShade;
uniform float uBlur;
in vec2 uv;
out vec2 vAt;
void main(){
  vec2 q=(uv-.5)*2.*(uShade.zw+uBlur*2.5);
  vAt=q;
  gl_Position=seen(vec3(uShade.xy+q, 4.));
}`;

export const SHADOW_F = `${HEAD}
uniform vec4 uShade;
uniform float uBlur, uDark;
in vec2 vAt;
out vec4 o;
float edge(float x){ x*=1.7/uBlur; return .5+.5*tanh(clamp(x,-8.,8.)); }
void main(){
  vec2 a=uShade.zw+vAt, b=uShade.zw-vAt;
  o=vec4(vec3(.027,.024,.05),1.)*edge(a.x)*edge(b.x)*edge(a.y)*edge(b.y)*uDark;
}`;

// ---- pages in the air: out of the fold, once around the book, and back ----

export const LOOSE_V = `${HEAD}${EYE}${TURN}
uniform vec4 uBook;
uniform vec2 uReach;
uniform float uFly;
in vec2 uv;
in vec4 seed;
in float side;
out vec3 vPos, vNormal;
out vec2 vUv;
flat out vec2 vKind;
out float vHome;
const float TAU=6.28318;
float ease(float a, float b, float x){ x=clamp((x-a)/(b-a),0.,1.); return x*x*(3.-2.*x); }
void main(){
  // one after the other they leave, and each is back before the end
  float t=clamp((uFly-seed.x*.40)/.60, 0., 1.);
  float away=ease(0.,.30,t)*(1.-ease(.68,1.,t));
  float round_=t<.5 ? 2.*t*t : 1.-2.*(1.-t)*(1.-t);
  float a=(side>0.?.25:.0)*TAU-TAU*round_-seed.y*.9;
  float wide=.86+.3*seed.z;
  vec3 ring=vec3(cos(a)*uReach.x*wide, sin(a)*uReach.y*wide, -sin(a)*520.+120.+(seed.w-.5)*260.);
  vec3 home=vec3(uBook.z*.5*side, 0., 6.+seed.y*5.);
  vec3 at=mix(home, ring, away);
  at.z+=sin(3.14159*away)*(120.+260.*seed.z);
  float size=mix(1.,.30+.16*seed.w,smoothstep(0.,.55,away));
  vec2 s=vec2(uBook.z,uBook.w*2.)*size;
  vec2 q=(uv-.5)*vec2(s.x,-s.y);
  vec3 p,n;
  roll(q.x, s.x, away*(1.3*sin(t*9.+seed.y*6.)+.5)*(1.+(uv.y-.5)*.8), p, n);
  p.y=q.y;
  mat3 m=turned(vec3((seed.y-.5)*1.7+sin(t*7.+seed.z*6.)*.5, side*(.9*sin(t*6.+seed.w*6.))+(seed.z-.5)*1.2, (a+1.57)*.35+(seed.w-.5)*1.4)*away*away);
  vPos=m*p+at+vec3(uBook.xy,0.);
  vNormal=m*n;
  vUv=uv;
  vHome=1.-smoothstep(0.,.30,away);
  vKind=vec2(floor(seed.y*3.99), seed.z);
  // Asleep in the book: nothing to draw
  gl_Position=away<=0. ? vec4(2.,2.,2.,1.) : seen(vPos);
  // Each page is as deep as its middle all over, so pages pass in front of each other and never cut through.
  vec4 middle=seen(at+vec3(uBook.xy,0.));
  gl_Position.z=away<=0. ? 2. : middle.z/middle.w*gl_Position.w;
}`;

export const LOOSE_F = `${HEAD}${PAINT}${PAPER}
uniform sampler2D uScript;
uniform vec4 uBook;
in vec3 vPos, vNormal;
in vec2 vUv;
flat in vec2 vKind;
in float vHome;
out vec4 o;
void main(){
  vec2 uv=gl_FrontFacing ? vUv : vec2(1.-vUv.x, vUv.y);
  vec2 size=vec2(uBook.z,uBook.w*2.), px=vUv*size;
  vec3 c=paper(px, size);
  float kind=gl_FrontFacing ? vKind.x : 3.-vKind.x;
  vec4 ink=texture(uScript, (vec2(mod(kind,2.),floor(kind*.5))+uv)*.5)*(1.-vHome)*.85;
  vec2 e=min(px,size-px);
  float d=min(e.x,e.y), wob=texture(uNoise, px*.004+vKind.y).r;
  c=pigment(c, 1.+(wob-.5)*.5*(1.-vHome));
  c=c*(1.-ink.a)+ink.rgb;
  vec3 n=normalize(vNormal)*(gl_FrontFacing?1.:-1.);
  // Back in the book it can no longer be told from the page under it.
  c*=onPage(vPos,n)*(.55+.45*abs(n.z));
  float aa=fwidth(d), w=(1.1+1.6*wob)*max(aa,.7);
  c=mix(c, INK, (1.-smoothstep(w,w+aa,d))*.92*(1.-vHome*.7));
  o=vec4(clamp(c,0.,1.),1.);
}`;

// ---- candle, flame and quill: paintings standing on the desk ----

export const PROP_V = `${HEAD}${EYE}
uniform vec3 uDraught;
in vec3 position;
in vec2 uv;
in vec2 sway;
out vec2 vUv;
out float vLit;
void main(){
  // sway.y is 1 for the flame, and sway.x is its height above the wick
  vec3 p=position+sway.y*vec3(uDraught.x*sway.x*sway.x*.012, uDraught.y*sway.x*.866, uDraught.y*sway.x*.5);
  vUv=uv; vLit=sway.y;
  gl_Position=seen(p);
}`;

export const PROP_F = `${HEAD}${PAINT}
uniform sampler2D uProps;
in vec2 vUv;
in float vLit;
out vec4 o;
void main(){
  vec4 t=texture(uProps, vUv);
  if(t.a<.02) discard;
  o=vec4(mix(dim(t.rgb), t.rgb*mix(1.,.86,uAway), vLit), t.a);
}`;

// ---- the pen: ribbons that always face the eye, as wide as a nib, and never quite even ----

export const PEN_V = `${HEAD}${EYE}
uniform vec2 uCanvas;
in vec3 position, along;
in vec4 nib;
out vec3 vNib;
void main(){
  vec4 a=seen(position), b=seen(position+along);
  vec2 d=normalize((b.xy/b.w-a.xy/a.w)*uCanvas+vec2(1e-5,0.));
  // room on both sides for the line to wander
  float w=nib.z*2.2+1.;
  a.xy+=vec2(-d.y,d.x)*nib.x*w*2./uCanvas*a.w;
  a.z-=.0009*a.w;
  vNib=vec3(nib.x*w, nib.y, nib.z);
  gl_Position=a;
}`;

export const PEN_F = `${HEAD}
uniform sampler2D uNoise;
uniform float uAway;
in vec3 vNib;
out vec4 o;
void main(){
  float s=vNib.y;
  vec4 n=texture(uNoise, vec2(s*.0031,.13)), m=texture(uNoise, vec2(s*.0007,.61));
  float w=vNib.z*(.32+.75*n.r)*smoothstep(.22,.40,m.g+n.g*.28);
  float at=vNib.x+(n.g-.5)*vNib.z*1.6;
  float line=1.-smoothstep(w*.5-.35, w*.5+.55, abs(at));
  // a second, thinner stroke beside the first
  float two=1.-smoothstep(.0,.8,abs(vNib.x+(n.a-.5)*2.*vNib.z+vNib.z*.7)-.12);
  float a=max(line, two*.38*step(.5,m.r))*.92;
  o=vec4(vec3(.075,.065,.115)*mix(1.,.6,uAway)*a, a);
}`;

// ---- onto the screen ----

export const SCREEN_V = `${HEAD}
in vec2 uv;
out vec2 vUv;
void main(){ vUv=uv; gl_Position=vec4(uv*2.-1.,0.,1.); }`;

/** The dark corners and the grain of the paper that the whole picture is painted on */
export const SCREEN_F = `${HEAD}
uniform sampler2D uPicture, uNoise;
uniform vec2 uCanvas;
in vec2 vUv;
out vec4 o;
void main(){
  vec3 c=texture(uPicture, vUv).rgb;
  vec2 p=vUv*uCanvas;
  float g=texture(uNoise, p*.0058).b;
  float dark=1.-smoothstep(.3,.62,dot(c,vec3(.33)));
  c=clamp(c-(c-c*c)*(.5-g)*.5*dark,0.,1.)*(1.-(.5-g)*.09*dark);
  vec2 v=(vUv-.5)*vec2(1.,1.05);
  c*=mix(1., 1.-.38*smoothstep(.36,.8,length(v)), dark);
  o=vec4(c,1.);
}`;
