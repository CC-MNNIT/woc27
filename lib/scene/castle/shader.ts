// The whole castle in one pass: finished pictures laid over each other, then water, mist, smoke, light and paper grain.
// The opening uses the same pass: ink spreads, thins into the sky, draws the castle, and lets the colour in.

import { WATER } from "./camera";

export const SHADER = `#version 300 es
precision highp float;
uniform sampler2D uBack, uWash, uLine, uFront, uBoatPic, uLights, uNoise;
uniform vec4 uView, uBackAt, uCastleAt, uFrontAt, uBoatAt, uHall, uOpen;
uniform vec3 uLantern;
uniform vec2 uSize, uMoon, uSmoke, uShift, uDrop;
uniform float uTime, uLit, uFlicker, uBoatWater, uFrontOn, uQuiet;
out vec4 o;

const vec3 INK=vec3(.075,.065,.115), CANDLE=vec3(1.,.81,.42);
const float WATER=${WATER}.;

float cloud(vec2 p){ return texture(uNoise, p*.125).r; }
float cloud2(vec2 p){ return texture(uNoise, p*.125).g; }
float bump(vec2 p){ return texture(uNoise, p*.03125).a; }
float hash(vec2 p){ p=fract(p*vec2(123.34,456.21)); p+=dot(p,p+45.32); return fract(p.x*p.y); }
vec3 pigment(vec3 c, float d){ return clamp(c-(c-c*c)*(d-1.), 0., 1.); }
vec2 within(vec2 p, vec4 r){ return (p-r.xy)/r.zw; }

vec3 smoke(vec3 c, vec2 p){
  float up=uSmoke.y-p.y;
  if(up<-6.||up>300.||abs(p.x-uSmoke.x-40.)>150.) return c;
  float lift=max(up,0.)/290., t=uTime;
  float x=uSmoke.x+up*.05+sin(up*.034+.2-t*.35)*26.*sqrt(lift)+pow(lift,1.6)*22.+(cloud(vec2(p.x*.012,p.y*.016+t*.12))-.5)*70.*lift;
  float n=cloud2(p*vec2(.021,.017)+vec2(0.,3.+t*.16));
  float s=abs(p.x-x)/(11.+up*.23)+(n-.5)*1.1;
  float body=smoothstep(.95,.78,s)*smoothstep(1.05,.45,lift)*smoothstep(-6.,8.,up);
  vec3 tint=mix(vec3(.50,.68,.66), vec3(.68,.55,.70), smoothstep(-.1,.8,lift+(n-.5)*.7));
  tint=pigment(tint, .7+.7*smoothstep(.55,.85,s)+smoothstep(.35,.7,n)*.5);
  return mix(c, tint, body*.92);
}

float flick(vec2 p){
  vec2 d=abs(p-uHall.xy)-uHall.zw;
  return 1.-uFlicker*(1.-smoothstep(0.,40.,max(d.x,d.y)));
}

vec3 above(vec2 p, float g){
  vec3 c=texture(uBack, within(p-uShift*.3, uBackAt)).rgb;
  c=smoke(c, p-uShift);
  vec2 q=within(p-uShift, uCastleAt);
  vec4 wash=texture(uWash, q);
  float line=texture(uLine, q).r;
  float order=(WATER-p.y)/760., front=0.;
  if(uOpen.w<1.){
    // lines climb from the rock, then colour creeps into them, darkest at its wet front
    line*=smoothstep(0.,.07,uOpen.z*1.2-order-(cloud(p*.02)-.5)*.2);
    float e=uOpen.w*1.45-order*.5-cloud(p*.0065)*.85;
    wash*=smoothstep(0.,.05,e);
    front=exp(-e*e*260.);
  }
  vec3 body=wash.a>.004 ? wash.rgb/wash.a : wash.rgb;
  c=mix(c, pigment(body, 1.+front*1.6), wash.a);
  // mist at the waterline
  float low=smoothstep(728.,808.,p.y+(cloud(vec2(p.x*.006-uTime*.02,p.y*.02))-.5)*80.)*smoothstep(.42,.68,cloud2(vec2(p.x*.0042+uTime*.013,p.y*.02)));
  c=mix(c, vec3(.58,.60,.68), low*.4*uOpen.w);
  c=pigment(c, 1.+(.5-g)*mix(.75,.25,smoothstep(.05,.6,dot(c,vec3(.33)))));
  vec2 l=texture(uLights, q).rg*uLit*flick(p);
  c=1.-(1.-c)*(1.-clamp(l.g*CANDLE*(1.+uFlicker),0.,1.));
  c=mix(c, mix(vec3(.93,.56,.22), vec3(1.,.86,.52), smoothstep(.25,.7,cloud(p*.09))), l.r);
  return mix(c, INK, line);
}

vec3 lake(vec2 p, float d, float g){
  float deep=max(uView.y+uView.w-WATER, 200.), u=min(d/deep,1.), t=uTime;
  float rip=(bump(vec2(p.x*.006+t*.02, d*.12/(1.+u*1.4)-t*.22))-.5)*(3.+u*46.);
  vec2 q=vec2(p.x+rip, WATER-2.-d*1.55), at=within(q-uShift, uCastleAt);
  vec3 c=texture(uBack, within(q-uShift*.3, uBackAt)).rgb;
  // the castle is one dark shape in the water
  vec4 dark=textureLod(uWash, at, 3.);
  c=mix(c, vec3(.058,.068,.129)+dark.rgb*.32, smoothstep(.3,.7,dark.a)*.94*uOpen.w);
  c=mix(c*vec3(.80,.82,.92), mix(vec3(.17,.21,.35), vec3(.07,.09,.18), u), .22+u*.5);
  c=pigment(c, 1.+(cloud(p*vec2(.004,.016)+vec2(t*.01,0.))-.5)*1.2+(.5-g)*.7);
  // the water lies still and dark where the page's text is
  float still=1.-.9*smoothstep(uQuiet-26.,uQuiet+14.,p.y);
  // its lights are streaks, broken by the ripples
  float lamp=0.;
  vec2 beam=vec2(at.x-rip*.7/uCastleAt.z, at.y);
  for(int i=-2;i<=2;i++) lamp+=textureLod(uLights, beam+vec2(0.,float(i)*.026), 2.5).r;
  float broken=smoothstep(.34,.5,bump(vec2(p.x*.013+9., d*.15/(1.+u*.5)-t*.3))+(g-.5)*.2);
  c=mix(c, vec3(.98,.70,.34), clamp(lamp*.5*uLit*flick(q),0.,1.)*broken*(.85-u*.35)*still);
  // long dry strokes of bare paper: many under the moon, few elsewhere
  float shine=0.;
  for(int k=0;k<2;k++){
    float fk=float(k), v=log(1.+u*5.)*(13.+fk*5.)*sqrt(deep/274.)+fk*3.3, row=floor(v), across=fract(v)-.5, slide=hash(vec2(row,fk+2.))*9.;
    float cell=130.+u*230.+fk*70., cx=(p.x+sin(t*.25+row)*7.)/cell+slide, id=floor(cx);
    float h=hash(vec2(id+row*7.3,fk+row)), len=.26+.22*hash(vec2(id,row+4.));
    float near=exp(-pow(((id+.5-slide)*cell-uMoon.x)/(70.+u*110.),2.));
    float s=abs(fract(cx)-.5+(h-.5)*.2)/len;
    float bow=across+(bump(vec2(p.x*.02,row))-.5)*.35;
    float breath=.82+.18*sin(t*(.5+h*.8)+h*40.);
    float thick=(.10+.24*hash(vec2(row,id)))*(1.-s*s)*(.5+near*.8)*breath;
    float edge=smoothstep(thick,thick*.55,abs(bow)+(1.-g)*.10*smoothstep(.3,1.,s));
    shine=max(shine, edge*step(s,1.)*step(1.-(.10+near*.9),h)*mix(.34,.92,near));
  }
  c=mix(c, vec3(.90,.83,.71), shine*still);
  float y=d/(6.+u*22.), row=floor(y), ln=abs(fract(y+bump(vec2(p.x*.01,row))*.6)-.5);
  c=mix(c, INK, (1.-smoothstep(0.,.03+.04*(1.-u),ln))*smoothstep(.66,.74,bump(vec2(p.x*.008+row*3.7+t*.02,row*1.9)))*.55);
  // the boat's own reflection, and a streak from its lantern
  float down=p.y-uBoatWater-uBoatAt.y;
  if(down>-6.&&down<130.){
    vec2 b=within(vec2(p.x+rip*.35, 2.*(uBoatWater+uBoatAt.y)-p.y), uBoatAt);
    if(b.x>0.&&b.x<1.&&b.y>0.) c=mix(c, vec3(.075,.085,.155), smoothstep(.3,.8,texture(uBoatPic,b).a)*smoothstep(120.,30.,down)*.75*uOpen.w);
    float lx=(p.x+rip*.4-uLantern.x)/(4.+down*.05);
    c=mix(c, vec3(.98,.72,.36), exp(-lx*lx)*smoothstep(130.,20.,down)*smoothstep(4.,16.,down)*broken*.8*uLit);
  }
  return c;
}

void main(){
  vec2 s=vec2(gl_FragCoord.x, uSize.y-gl_FragCoord.y);
  vec2 p=uView.xy+s/uSize*uView.zw;
  float cover=1.;
  if(uOpen.x<1.){
    // a drop of ink lands and runs out across the sheet
    vec2 m=s/uSize.y, from=uDrop/uSize.y;
    // the noise is read at an angle, so its grid never shows as a straight side
    vec2 k=mat2(.80,.60,-.60,.80)*m;
    float r=length(m-from), reach=uOpen.x*uOpen.x*(uSize.x/uSize.y+1.2)+uOpen.x*.12, wild=min(1.,reach*2.);
    float f=reach-r-((cloud(k*3.1+7.)-.5)*.30+(cloud2(k*9.)-.5)*.16)*wild-(cloud(k*31.)-.5)*.03;
    vec2 id=floor(m*13.), at=fract(m*13.)-.5-vec2(hash(id)-.5,hash(id+4.)-.5)*.6;
    float spot=step(.80,hash(id+9.))*(1.-smoothstep(.0,.03,length(at)-.22*hash(id+2.)))*step(r,reach+.16)*step(.02,uOpen.x);
    cover=max(smoothstep(0.,.012,f), spot);
    if(cover<=0.){ o=vec4(0); return; }
  }
  float g=texture(uNoise, p*.0058).b;
  float shore=WATER+(bump(vec2(p.x*.05,1.))-.5)*2.5;
  vec3 c=p.y<shore ? above(p,g) : lake(p, p.y-shore, g);

  vec2 b=within(p, uBoatAt);
  if(b.x>0.&&b.x<1.&&b.y>0.&&b.y<1.){ vec4 t=texture(uBoatPic,b)*uOpen.w; c=t.rgb+c*(1.-t.a); }
  vec2 lamp=(p-uLantern.xy)/uLantern.z; float far=dot(lamp,lamp);
  if(far<60.) c=mix(1.-(1.-c)*(1.-CANDLE*.5*exp(-far*.09)*uLit), vec3(1.,.84,.5), (1.-smoothstep(.7,1.2,lamp.x*lamp.x*1.6+lamp.y*lamp.y*.7))*uLit);
  if(uFrontOn>0.){ vec2 f=within(p-uShift*2., uFrontAt); if(f.y>0.){ vec4 t=texture(uFront,f)*uOpen.w; c=t.rgb+c*(1.-t.a); } }

  // everything lies on warm paper
  c*=mix(vec3(1.), vec3(1.018,.991,.952), .8)*(1.-(.5-g)*.09);
  if(uOpen.y<1.){
    // the ink thins from where it fell
    float n=uOpen.y*2.4-cloud(s/uSize.y*5.)*.8-cloud2(s/uSize.y*17.)*.25-length(s-uDrop)/uSize.y*.3;
    c=mix(INK, pigment(c, 1.+3.*(1.-smoothstep(.0,.8,n))), smoothstep(-.05,.55,n));
  }
  o=vec4(c*cover, cover);
}`;
