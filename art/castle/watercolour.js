// Turns flat paint into watercolour: wobbling edges, pigment that gathers where a wash dries, blooms and paper grain.
// Then puts the layers together on paper, with sky, moon, mist, window light and the reflection in the lake.

import { canvas, H, W, WATER } from "./tools.js";

const NOISE = `
float hash(vec2 p){ p = fract(p*vec2(123.34, 456.21)); p += dot(p, p+45.32); return fract(p.x*p.y); }
float noise(vec2 p){ vec2 i=floor(p), f=fract(p); f=f*f*(3.-2.*f);
  return mix(mix(hash(i),hash(i+vec2(1,0)),f.x), mix(hash(i+vec2(0,1)),hash(i+vec2(1,1)),f.x), f.y); }
float fbm(vec2 p){ float a=.5, s=0.; for(int i=0;i<6;i++){ s+=a*noise(p); p=mat2(1.6,1.2,-1.2,1.6)*p+7.3; a*=.5; } return s; }
// Cold-pressed paper: 0 in the pits, 1 on the bumps.
float grain(vec2 p){ // each octave turned, so no weave shows
  mat2 a=mat2(.80,.60,-.60,.80), b=mat2(.34,.94,-.94,.34), c=mat2(.96,-.28,.28,.96);
  return mix(.5, clamp(.5+(noise(a*p*.57)*.42+noise(b*p*.93+9.)*.36+noise(c*p*.23+3.)*.34-.56)*1.55, 0., 1.), uGrain); }
// More or less pigment of the same colour: above 1 is darker and richer, below 1 thinner.
vec3 pigment(vec3 c, float d){ return clamp(c-(c-c*c)*(d-1.), 0., 1.); }
// Backruns: where a wash crept into a drying one it leaves a crinkled dark line with a pale side.
float bloom(vec2 p){ float f=fbm(p*.0052+fbm(p*.013)*.9)*5.; float k=fract(f); float some=smoothstep(.45,.65,noise(p*.004+17.)); return (smoothstep(.0,.3,k)*(1.-smoothstep(.3,.42,k))*.55-smoothstep(.36,.6,k)*(1.-smoothstep(.6,1.,k))*.4)*some; }
`;

const head = ([w, h]) => `#version 300 es
precision highp float; precision highp sampler2D;
in vec2 uv; out vec4 o;
uniform vec4 uView; uniform float uGrain;
#define P (uView.xy+vec2(uv.x, 1.-uv.y)*uView.zw)
#define AT(p) vec2((p).x/${w}., 1.-(p).y/${h}.)
`;

// One layer: washes in uColor, white-on-black pen lines in uInk. Out comes a transparent watercolour.
const LAYER = `
uniform sampler2D uColor, uInk; uniform float uEdge, uLoose, uInkAmount, uPart;
vec4 tap(vec2 p){ vec4 c=texture(uColor, AT(p)); return vec4(c.rgb*c.a, c.a); }
void main(){
  vec2 p=P;
  vec2 drift=vec2(fbm(p*.02)-.5, fbm(p*.02+40.)-.5)*9.*uLoose + vec2(noise(p*.16)-.5, noise(p*.16+20.)-.5)*3.4*uLoose;
  vec2 q=p+drift;
  vec4 c=tap(q);
  vec4 near=vec4(0), wide=vec4(0);
  for(int i=0;i<12;i++){ float a=float(i)*.5236; vec2 d=vec2(cos(a),sin(a)); near+=tap(q+d*2.6); wide+=tap(q+d*8.); }
  near/=12.; wide/=12.;
  // Pigment is carried to the rim of every wash: compare a spot with what is around it.
  float rim=length((c-near).rgb)*3.2+abs(c.a-near.a)*1.4+length((c-wide).rgb)*.9+abs(c.a-wide.a)*.55;
  float g=grain(p);
  float d=1.+uEdge*min(rim,.8) + (fbm(p*.011+3.)-.5)*1.15 + (fbm(p*.05)-.5)*.5 + bloom(p)*.5 + (.5-g)*mix(.62,.2,smoothstep(.1,.6,dot(c.rgb,vec3(.33))));
  vec3 col=c.a>.003 ? c.rgb/c.a : vec3(1);
  col=pigment(col, d);
  // Dry spots where the brush skipped over the paper
  float dry=smoothstep(.6,1.,g)*smoothstep(.55,.72,fbm(p*.012+11.));
  col=mix(col, vec3(.86,.78,.72), dry*.16);
  float a=c.a*smoothstep(.02,.35,c.a+(.5-g)*.25);

  float line=texture(uInk, AT(p)).r;
  float soft=0.; for(int i=0;i<8;i++){ float t=float(i)*.785; soft+=texture(uInk, AT(p+vec2(cos(t),sin(t))*1.7)).r; } soft/=8.;
  float ink=clamp(line*(1.12-g*.5)+soft*.28*fbm(p*.03), 0., 1.)*uInkAmount*(.68+.5*fbm(p*.013+70.));
  ink=clamp(ink,0.,.96);
  if(uPart>1.5){ o=vec4(vec3(ink),1.); return; } // the lines alone, white on black
  if(uPart>.5) ink=0.; // the washes alone
  vec3 INK=vec3(.075,.065,.115);
  float A=a+ink*(1.-a);
  o=vec4(mix(col*a, INK*A, ink), A);
}`;

// Sky and mountains
const BEHIND = `
uniform sampler2D uHills; uniform vec2 uMoon;
const vec3 NIGHT=vec3(.105,.145,.285), SLATE=vec3(.225,.33,.475), ROSE=vec3(.60,.42,.47), DUSK=vec3(.90,.665,.44), CANDLE=vec3(1.,.81,.42);

vec3 sky(vec2 p){
  float w=fbm(p*vec2(.0021,.0042))-.5;
  float t=p.y/${WATER}.+w*.4+.07-.05*smoothstep(500.,1900.,p.x);
  vec3 c=mix(NIGHT*.86, NIGHT*1.12, smoothstep(0.,.3,t));
  c=mix(c, SLATE, smoothstep(.12,.48,t));
  c=mix(c, ROSE, smoothstep(.36,.72,t)*.85);
  c=mix(c, DUSK, smoothstep(.56,.94,t+(fbm(p*vec2(.0016,.009))-.5)*.25));
  // the sun went down on the left
  c=mix(c, DUSK*1.04, smoothstep(1300.,100.,p.x)*smoothstep(.42,.86,t)*.6);
  // wet clouds, dropped in while the sky was damp
  vec2 k=vec2(p.x*.0019, p.y*.0062)+vec2(fbm(p*.004)*1.1, 0.);
  float cl=fbm(k+5.), body=smoothstep(.5,.72,cl);
  float under=smoothstep(.5,.66,fbm(k+vec2(-.05,-.16)+5.));
  c=pigment(c, 1.+body*.3);
  c=mix(c, mix(SLATE*1.35, ROSE*1.25, smoothstep(.25,.75,t)), clamp(under-body,0.,1.)*.55);
  float d=1.+(fbm(p*.0045+2.)-.5)*1.1+bloom(p*.62)*.5+(.5-grain(p))*.34;
  // broad strokes of the flat brush
  d+=(fbm(vec2(p.x*.003+fbm(p*.01), p.y*.035))-.5)*.3;
  c=pigment(c, d);
  // the moon is bare paper, left dry
  vec2 m=p-uMoon; float r=length(m)+(fbm(p*.02)-.5)*9.+8.;
  float halo=exp(-max(r-60.,0.)/95.);
  c=mix(c, mix(SLATE*1.7, vec3(.93,.86,.74), .35), halo*.36);
  float rim=noise(vec2(atan(m.y,m.x)*1.6+4., 2.));
  c=pigment(c, 1.+1.1*exp(-pow((r-64.6)/(1.+rim*2.2),2.))*smoothstep(.3,.55,rim));
  vec3 face=pigment(vec3(.93,.89,.81), 1.+(.5-grain(p))*.4);
  face=mix(face, vec3(.70,.70,.76), smoothstep(.44,.66,fbm(p*.02+4.))*.5);
  c=mix(c, face, 1.-smoothstep(61.,64.,r));
  // stars: a flick of the brush with clean water
  vec2 s=p/34.; vec2 id=floor(s); float h=hash(id+3.1);
  vec2 at=vec2(hash(id+1.7), hash(id+8.3))*.7+.15; float size=mix(.6,2.1,pow(hash(id+5.5),5.));
  float star=(1.-smoothstep(size*.6,size*1.25,length((fract(s)-at)*34.)))*step(.72,h)*smoothstep(.52,.1,p.y/${WATER}.)*(1.-body)*step(120.,r)*step(64.,min(p.x,p.y));
  return mix(c, vec3(.97,.93,.84), star*.9);
}

vec4 over(vec3 below, vec4 l){ return vec4(l.rgb+below*(1.-l.a), 1.); }

vec3 behind(vec2 p){
  vec3 c=sky(p);
  c=over(c, texture(uHills, AT(p))).rgb;
  // mist lying on the far shore, lifted out with a damp brush
  float m=smoothstep(690.,800.,p.y+(fbm(p*vec2(.004,.012))-.5)*90.)*smoothstep(.3,.62,fbm(p*vec2(.0032,.014)+9.));
  return mix(c, vec3(.64,.66,.73), m*.5);
}`;

const EDGE = `
uniform float uMargin;
// Distance inside the ragged edge of the painted area
float inside(vec2 p, float g){
  vec2 h=vec2(${W}.,${H}.)*.5, k=abs(p-h)-(h-uMargin-46.);
  float e=46.-length(max(k,0.))-min(max(k.x,k.y),0.);
  vec2 side=k.x>k.y ? vec2(.05,.011) : vec2(.011,.05);
  return e+(fbm(p*.0045)-.5)*uMargin*1.5+(noise(p*side)-.5)*10.+(noise(p*.1)-.5)*3.5+(g-.5)*4.;
}
vec3 sheet(vec2 p, float g){ return vec3(.914,.863,.753)*(1.-(.5-g)*.1)*(1.-.09*fbm(p*.006)); }`;

const PICTURE = BEHIND + EDGE + `
uniform sampler2D uCastle, uFront, uLit, uGlow;
uniform vec2 uSmoke, uBoat, uLantern;

vec3 smokeAt(vec3 c, vec2 p){
  // coloured smoke, drifting up and to the right as it cools
  float up=uSmoke.y-p.y; if(up<-6.) return c;
  float lift=up/290.;
  float x=uSmoke.x+up*.05+sin(up*.034+.2)*26.*sqrt(max(lift,0.))+pow(max(lift,0.),1.6)*22.+(fbm(vec2(p.x*.012,p.y*.016))-.5)*70.*lift;
  float wide=11.+up*.23;
  float n=fbm(p*vec2(.021,.017)+vec2(0.,3.));
  float s=abs(p.x-x)/wide+(n-.5)*1.1; float gone=smoothstep(1.05,.45,lift);
  float body=smoothstep(.95,.78,s)*gone*smoothstep(-6.,8.,up);
  vec3 tint=mix(vec3(.50,.68,.66), vec3(.68,.55,.70), smoothstep(-.1,.8,lift+(n-.5)*.7));
  tint=pigment(tint, .7+.7*smoothstep(.55,.85,s)+smoothstep(.35,.7,n)*.5+(.5-grain(p))*.4);
  return mix(c, tint, body*.92);
}

// Everything above the water, at one point
vec3 land(vec2 p){
  vec3 c=smokeAt(behind(p), p);
  c=over(c, texture(uCastle, AT(p))).rgb;
  float low=smoothstep(735.,808.,p.y+(fbm(p*vec2(.006,.02)+30.)-.5)*70.)*smoothstep(.42,.7,fbm(p*vec2(.0042,.02)+2.));
  c=mix(c, vec3(.58,.60,.68), low*.36);
  return c;
}

vec3 light(vec3 c, vec2 p, float k){
  vec3 g=texture(uGlow, AT(p)).rgb; vec4 l=texture(uLit, AT(p));
  // light warms the paint around a window, and leaves the ink lines dark
  g*=smoothstep(.06,.26,dot(c,vec3(.33)));
  c=1.-(1.-c)*(1.-clamp(g*k*CANDLE,0.,1.));
  float n=fbm(p*.09);
  vec3 lit=mix(vec3(.93,.56,.22), vec3(1.,.86,.52), smoothstep(.2,.75,n+(l.r-.5)*.4));
  return mix(c, lit, l.a*min(k,1.));
}

void main(){
  vec2 p=P; float g=grain(p); vec3 c;
  float shore=${WATER}.+(noise(vec2(p.x*.05,1.))-.5)*2.5;
  if(p.y<shore) c=light(land(p), p, 1.);
  else {
    // The lake holds the sky, one dark shape for the castle, and streaks for its lights
    float d=p.y-shore, u=d/${H - WATER}.;
    float rip=(noise(vec2(p.x*.006,d*.12/(1.+u*1.4)))-.5)*(3.+u*46.);
    vec2 q=vec2(p.x+rip, shore-2.-d*1.55);
    c=over(sky(q), texture(uHills, AT(q))).rgb;
    float a=0.; vec3 tone=vec3(0);
    for(int i=-2;i<=2;i++){ vec4 t=texture(uCastle, AT(q+vec2(float(i)*2.,float(i)*5.))); a+=t.a; tone+=t.rgb; }
    a=smoothstep(.3,.7,a/5.); tone/=5.;
    c=mix(c, mix(vec3(.085,.10,.19), tone, .32), a*.94);
    vec3 deep=mix(vec3(.17,.21,.35), vec3(.07,.09,.18), smoothstep(0.,1.,u));
    c=mix(c*vec3(.80,.82,.92), deep, .22+u*.5);
    c=pigment(c, 1.+(fbm(p*vec2(.004,.016))-.5)*1.2+(.5-g)*.5+bloom(p*vec2(.6,1.2))*.25);
    float lamp=0.; for(int i=-6;i<=6;i++) lamp+=texture(uLit, AT(q+vec2(0.,float(i)*9.))).a; lamp/=13.;
    float broken=smoothstep(.34,.5,noise(vec2(p.x*.013+9.,d*.15/(1.+u*.5)))+(g-.5)*.25);
    c=mix(c, vec3(.98,.70,.34), clamp(lamp*2.1,0.,1.)*broken*(.85-u*.35));
    // long dry strokes of bare paper: many under the moon, few elsewhere
    float shine=0.;
    for(int k=0;k<2;k++){
      float fk=float(k), v=log(1.+u*5.)*(13.+fk*5.)+fk*3.3, row=floor(v), across=fract(v)-.5;
      float cell=130.+u*230.+fk*70., cx=p.x/cell+hash(vec2(row,fk+2.))*9., id=floor(cx);
      float h=hash(vec2(id+row*7.3,fk+row)), len=.26+.22*hash(vec2(id,row+4.));
      float mid=(id+.5-hash(vec2(row,fk+2.))*9.)*cell;
      float near=exp(-pow((mid-uMoon.x)/(70.+u*110.),2.));
      float t=abs(fract(cx)-.5+(h-.5)*.2)/len;
      float bow=across+(noise(vec2(p.x*.02,row))-.5)*.35;
      float thick=(.10+.24*hash(vec2(row,id)))*(1.-t*t)*(.5+near*.8);
      float edge=smoothstep(thick,thick*.55,abs(bow)+(1.-g)*.10*smoothstep(.3,1.,t));
      shine=max(shine, edge*step(t,1.)*step(1.-(.10+near*.9),h)*mix(.34,.92,near));
    }
    c=mix(c, vec3(.90,.83,.71), shine);
    // pen strokes for ripples
    float y=d/(6.+u*22.); float ln=abs(fract(y+noise(vec2(p.x*.010,floor(y)))*.6)-.5);
    float keep=smoothstep(.66,.74,noise(vec2(p.x*.008+floor(y)*3.7,floor(y)*1.9)));
    c=mix(c, vec3(.075,.065,.115), (1.-smoothstep(.0,.03+.04*(1.-u),ln))*keep*.55);
    // the boat sits in the water: its own dark reflection, and a streak from the lantern
    vec2 b=vec2(p.x+rip*.35, 2.*uBoat.y-p.y);
    if(p.y>uBoat.y-6.){
      float down=p.y-uBoat.y;
      float hull=smoothstep(.3,.8,texture(uFront, AT(b)).a)*step(abs(p.x-uBoat.x),130.)*smoothstep(120.,30.,down);
      c=mix(c, vec3(.075,.085,.155), hull*.75);
      float lx=(p.x+rip*.4-uLantern.x)/(4.+down*.05);
      c=mix(c, vec3(.98,.72,.36), exp(-lx*lx)*smoothstep(130.,20.,down)*smoothstep(4.,16.,down)*broken*.8);
    }
  }
  c=over(c, texture(uFront, AT(p))).rgb;
  vec3 fg=texture(uGlow, AT(p)).rgb;
  if(p.y>shore) c=light(c, p, 1.);

  // The sheet. The painting stops at a ragged, pooled edge, with parchment around it.
  vec3 paper=sheet(p,g);
  float e=inside(p,g);
  float in_=smoothstep(-1.4,1.6,e);
  c=pigment(c, 1.+.35*exp(-max(e,0.)/4.)*step(.5,uMargin));
  c*=mix(vec3(1), paper/vec3(.914,.863,.753), .9);
  c=mix(c, c*vec3(1.03,.985,.92), .6);
  o=vec4(uMargin>.5 ? mix(paper, c, in_) : c, 1.);
}`;

/** Runs one shader pass over `view` (x, y, width, height in units) of a picture of `size` units, and returns the result as a canvas. */
export function pass(source, scale, textures, numbers = {}, { size = [W, H], view = [0, 0, ...size], grain = 1 } = {}) {
  const out = canvas(view[2] * scale, view[3] * scale);
  const gl = out.getContext("webgl2", { premultipliedAlpha: true, preserveDrawingBuffer: true, antialias: false });
  const program = gl.createProgram();
  const vertex = "#version 300 es\nout vec2 uv; void main(){ uv=vec2((gl_VertexID<<1)&2, gl_VertexID&2); gl_Position=vec4(uv*2.-1.,0,1); }";
  for (const [type, text] of [[gl.VERTEX_SHADER, vertex], [gl.FRAGMENT_SHADER, head(size) + NOISE + source]]) {
    const shader = gl.createShader(type);
    gl.shaderSource(shader, text);
    gl.compileShader(shader);
    if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(shader));
    gl.attachShader(program, shader);
  }
  gl.linkProgram(program);
  gl.useProgram(program);
  Object.entries(textures).forEach(([name, [image, premultiplied]], i) => {
    gl.activeTexture(gl.TEXTURE0 + i);
    gl.bindTexture(gl.TEXTURE_2D, gl.createTexture());
    gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true);
    gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, premultiplied);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, image);
    for (const f of [gl.TEXTURE_MIN_FILTER, gl.TEXTURE_MAG_FILTER]) gl.texParameteri(gl.TEXTURE_2D, f, gl.LINEAR);
    for (const f of [gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T]) gl.texParameteri(gl.TEXTURE_2D, f, gl.CLAMP_TO_EDGE);
    gl.uniform1i(gl.getUniformLocation(program, name), i);
  });
  gl.uniform4f(gl.getUniformLocation(program, "uView"), ...view);
  gl.uniform1f(gl.getUniformLocation(program, "uGrain"), grain);
  for (const [name, v] of Object.entries(numbers)) {
    const at = gl.getUniformLocation(program, name);
    if (Array.isArray(v)) gl.uniform2f(at, ...v);
    else gl.uniform1f(at, v);
  }
  gl.viewport(0, 0, out.width, out.height);
  gl.drawArrays(gl.TRIANGLES, 0, 3);
  return out;
}

const BACKDROP = BEHIND + `
void main(){ o=vec4(behind(P), 1.); }`;

// Only the parchment around the painting, with a hole where the painting goes
const FRAME = EDGE + `
void main(){ vec2 p=P; float g=grain(p), e=inside(p,g), a=1.-smoothstep(-1.4,1.6,e);
  float pool=.4*exp(-max(e,0.)/5.)*(1.-a);
  o=vec4(sheet(p,g)*a+vec3(.05,.045,.09)*pool, a+pool); }`;

const PARTS = { both: 0, wash: 1, ink: 2 };

export const paintLayer = (L, scale, { edge = 1.5, loose = 1, ink = 1, part = "both" } = {}, options) =>
  pass(LAYER, scale, { uColor: [L.color, false], uInk: [L.ink, false] }, { uEdge: edge, uLoose: loose, uInkAmount: ink, uPart: PARTS[part] }, { size: L.size, ...options });

export const paintBackdrop = (scale, hills, moon, options) => pass(BACKDROP, scale, { uHills: [hills, true] }, { uMoon: moon }, options);

export const paintFrame = (scale, margin) => pass(FRAME, scale, {}, { uMargin: margin });

export const paintPicture = (scale, layers, spots, margin, options) =>
  pass(
    PICTURE,
    scale,
    {
      uHills: [layers.hills, true],
      uCastle: [layers.castle, true],
      uFront: [layers.front, true],
      uLit: [layers.lit, false],
      uGlow: [layers.glow, false],
    },
    { uMoon: spots.moon, uSmoke: spots.smoke, uBoat: spots.boat, uLantern: spots.lantern, uMargin: margin },
    options,
  );
