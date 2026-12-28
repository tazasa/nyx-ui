// Draws Nyx Island with WebGL and lets a script change it through ordinary Roblox properties.
import { Batch, FLOATS, SIZE, LOOP, LAMPS, LAMP, TOWER_TOP, HOUSE, FIRE, PIER, TOWER, LOOKS, furnish, ground, floor, onPier, solids, paintGround, person, letter, boat, place, rgb, rng, smooth } from './island.js';
import { CFrame, Vector3 } from './types.js';
import { themes } from './themes.js';

const add3 = (a, b) => [a[0] + b[0], a[1] + b[1], a[2] + b[2]], clamp = (v, a, b) => Math.max(a, Math.min(b, v)), mix = (a, b, t) => a + (b - a) * t, mix3 = (a, b, t) => [mix(a[0], b[0], t), mix(a[1], b[1], t), mix(a[2], b[2], t)], mul = (a, k) => a.map((v) => v * k);
const norm = (v) => { const l = Math.hypot(...v) || 1; return v.map((x) => x / l); };
const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]], dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const turn = (a, b, t) => { let d = (b - a) % 6.283185; if (d > Math.PI) d -= 6.283185; if (d < -Math.PI) d += 6.283185; return a + d * t; };
const m4 = (a, b) => { const o = new Float32Array(16); for (let c = 0; c < 4; c++) for (let r = 0; r < 4; r++) { let s = 0; for (let k = 0; k < 4; k++) s += a[k * 4 + r] * b[c * 4 + k]; o[c * 4 + r] = s; } return o; };
const view4 = (e, r, u, f) => new Float32Array([r[0], u[0], -f[0], 0, r[1], u[1], -f[1], 0, r[2], u[2], -f[2], 0, -dot(r, e), -dot(u, e), dot(f, e), 1]);

const LIGHTS = 10;
const HEAD = '#version 300 es\nprecision highp float;precision highp int;precision highp sampler2DShadow;\n';
const NOISE = `
float hash(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float noise(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),mix(hash(i+vec2(0,1)),hash(i+vec2(1,1)),f.x),f.y);}
float fbm(vec2 p){float a=.5,s=0.;for(int i=0;i<4;i++){s+=a*noise(p);p=p*2.03+7.1;a*=.5;}return s;}`;
const SKY = `
uniform vec3 uTop,uMid,uHor,uSunDir,uSunCol,uMoonDir,uMoonCol;uniform float uNight,uSunGlow;
vec3 air(vec3 d){float h=max(d.y,0.);vec3 c=mix(uHor,uMid,smoothstep(0.,.17,h));c=mix(c,uTop,smoothstep(.1,.62,h));
float s=max(dot(d,uSunDir),0.),m=max(dot(d,uMoonDir),0.);c+=uSunCol*(pow(s,5.)*.09+pow(s,48.)*.3)*uSunGlow;c+=uMoonCol*(pow(m,14.)*.05+pow(m,160.)*.16)*uNight;return c;}`;
const VS_PART = `
layout(location=0) in vec3 aAt;layout(location=1) in vec3 aOut;layout(location=2) in vec3 aN;
layout(location=3) in vec4 iA;layout(location=4) in vec4 iB;layout(location=5) in vec4 iC;layout(location=6) in vec4 iS;layout(location=7) in vec4 iCol;layout(location=8) in vec4 iMat;
uniform mat4 uVP;uniform float uTime;uniform int uKind;
vec3 local(out vec3 n){vec3 p;n=aN;
if(uKind==0){float b=min(iS.w,min(iS.x,min(iS.y,iS.z)));p=aAt*(iS.xyz-b)+aOut*b;}
else if(uKind==1){float t=mix(1.,iS.w,aAt.y*.5+.5);p=aAt*iS.xyz*vec3(t,1,t);if(abs(aN.y)<.5)n=normalize(vec3(aN.x,(1.-iS.w)*iS.x/(2.*iS.y),aN.z));}
else{p=aAt*iS.xyz;n=normalize(aN/iS.xyz);}return p;}
vec3 world(vec3 p){vec4 q=vec4(p,1);vec3 w=vec3(dot(iA,q),dot(iB,q),dot(iC,q));float k=iMat.y;if(k>0.){float s=uTime*1.25+iA.w*.21+iC.w*.17;w.x+=(sin(s)+.4*sin(s*2.7))*k*.13;w.z+=cos(s*.83)*k*.09;}return w;}`;
const TINT = `uniform vec3 uTheme[3];uniform vec4 uMark;
vec3 tinted(vec3 c,float code,vec3 w){int k=int(floor(code));if(k<1)return c;float t=min(fract(code)*1.012,1.);if(k==4){float g=clamp(dot(w.xz-uMark.xy,vec2(cos(uMark.z),-sin(uMark.z)))/4.9+.5-(w.y-uMark.w)*.07,0.,1.);vec3 q=g<.5?mix(uTheme[0],uTheme[1],g*2.):mix(uTheme[1],uTheme[2],g*2.-1.);return mix(c,q,t);}return mix(c,uTheme[k-1],t);}`;
const LIGHT = `
uniform vec3 uEye,uKey,uKeyCol,uSkyAmb,uLowAmb,uRim;uniform vec4 uL[${LIGHTS}];uniform vec3 uLC[${LIGHTS}];uniform mat4 uSun;uniform sampler2DShadow uShadow;uniform float uMirror,uFog,uFogEnd,uShadowOn;
float shade(vec3 w,vec3 n){if(uShadowOn<.5)return 1.;vec4 s=uSun*vec4(w+n*.09,1);vec3 q=s.xyz*.5+.5;if(q.x<0.||q.y<0.||q.x>1.||q.y>1.||q.z>1.)return 1.;float r=0.;vec2 e=vec2(1./2048.);r+=texture(uShadow,vec3(q.xy+e*vec2(-.7,-.7),q.z));r+=texture(uShadow,vec3(q.xy+e*vec2(.7,-.7),q.z));r+=texture(uShadow,vec3(q.xy+e*vec2(-.7,.7),q.z));r+=texture(uShadow,vec3(q.xy+e*vec2(.7,.7),q.z));return r*.25;}
vec3 lit(vec3 c,vec3 w,vec3 n,float ao,float gloss){vec3 v=normalize(uEye-w);float nl=max(dot(n,uKey),0.);vec3 r=mix(uLowAmb,uSkyAmb,n.y*.5+.5)*ao+uKeyCol*nl*(nl>0.?shade(w,n):0.);
for(int i=0;i<${LIGHTS};i++){vec3 l=uL[i].xyz-w;float d2=dot(l,l),R=uL[i].w;if(d2<R*R){float a=1.-d2/(R*R);l*=inversesqrt(d2);r+=uLC[i]*a*a/(1.+d2*.045)*max(dot(n,l)*.72+.28,0.);}}
vec3 o=c*r;float f=pow(1.-max(dot(n,v),0.),3.);o+=uRim*f*(n.y*.35+.65)*(c+.12);return o;}
vec3 fogged(vec3 c,vec3 w){vec3 d=w-uEye;float l=length(d);float f=1.-exp(-pow(l*uFog,1.6));f=max(f,smoothstep(uFogEnd*.35,uFogEnd,l));return mix(c,air(normalize(vec3(d.x,abs(d.y)*.3+.004*l,d.z))),clamp(f,0.,1.));}`;

const SHADERS = {
  part: [VS_PART + `uniform vec4 uClip;out vec3 vW,vN,vC;out vec4 vM;out float vUp;void main(){vec3 n;vec3 p=local(n);vec3 w=world(p);vN=vec3(dot(iA.xyz,n),dot(iB.xyz,n),dot(iC.xyz,n));vW=w;vC=iCol.rgb;vM=vec4(iCol.a,iMat.x,iMat.z,iMat.w);vUp=p.y/max(iS.y,.001)*.5+.5;gl_Position=uVP*vec4(w,1);}`,
    SKY + TINT + LIGHT + `in vec3 vW,vN,vC;in vec4 vM;in float vUp;out vec4 o;uniform vec4 uSee;void main(){if(uMirror>.5&&vW.y<.02)discard;
if(uSee.w>.01){vec3 a=uSee.xyz-uEye;float al=length(a);a/=al;vec3 q=vW-uEye;float t=dot(q,a);if(t<al-2.4){float r=length(q-a*t)/mix(1.5,5.,clamp(t/al,0.,1.));float k=mix(1.,smoothstep(.75,1.5,r),uSee.w);if(fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))))>k-.001)discard;}}
vec3 c=tinted(vC,vM.y,vW),n=normalize(vN);float ao=1.-vM.w*(1.-smoothstep(0.,1.,vUp));vec3 r=lit(c,vW,n,ao,vM.z)+c*vM.x;o=vec4(fogged(r,vW),1);}`],
  partShadow: [VS_PART + 'void main(){vec3 n;gl_Position=uVP*vec4(world(local(n)),1);}', 'void main(){}'],
  land: ['layout(location=0) in vec3 aAt;layout(location=1) in vec3 aN;uniform mat4 uVP;out vec3 vW,vN;void main(){vW=aAt;vN=aN;gl_Position=uVP*vec4(aAt,1);}',
    NOISE + SKY + LIGHT + `in vec3 vW,vN;out vec4 o;uniform sampler2D uPaint;uniform vec3 uGrass,uGrass2,uSand,uStone,uRock,uEarth;void main(){if(uMirror>.5&&vW.y<.02)discard;vec3 n=normalize(vN);vec3 p=texture(uPaint,vW.xz/${SIZE.toFixed(1)}+.5).rgb;float s=fbm(vW.xz*.9);vec3 c=mix(uGrass,uGrass2,smoothstep(.3,.75,s))*(.55+p.g*.9);
c=mix(c,uEarth,p.b*.7);c=mix(c,uSand*(.86+.28*noise(vW.xz*6.)),1.-smoothstep(1.0+s*.7,1.75+s*.7,vW.y));c=mix(c,uRock*(.7+.6*s),smoothstep(.62,.4,n.y));c=mix(c,uStone*(.35+p.g*1.25),smoothstep(.35,.8,p.r));c*=mix(.42,1.,smoothstep(-.6,.7,vW.y));o=vec4(fogged(lit(c,vW,n,1.,0.),vW),1);}`],
  landShadow: ['layout(location=0) in vec3 aAt;uniform mat4 uVP;void main(){gl_Position=uVP*vec4(aAt,1);}', 'void main(){}'],
  grass: [`layout(location=0) in vec3 aAt;layout(location=1) in vec4 iP;layout(location=2) in vec2 iK;uniform mat4 uVP;uniform float uTime;uniform vec3 uWho;out vec3 vW;out float vUp,vK;void main(){float c=cos(iP.w),s=sin(iP.w);vec3 p=aAt*vec3(1.,iK.x*(iK.y>.5?1.25:1.),1.);p.xz=mat2(c,s,-s,c)*p.xz;vec3 w=iP.xyz+p;float u=aAt.y;float t=uTime*1.7+w.x*.35+w.z*.27;w.x+=(sin(t)+.35*sin(t*2.3))*.14*u*u;vec2 d=w.xz-uWho.xy;float l=length(d);w.xz+=d/max(l,.1)*smoothstep(1.7,.3,l)*.5*u;vW=w;vUp=u;vK=iK.y;gl_Position=uVP*vec4(w,1);}`,
    SKY + `uniform vec3 uTheme[3];` + LIGHT + `in vec3 vW;in float vUp,vK;out vec4 o;uniform vec3 uGrass,uGrass2;void main(){if(uMirror>.5&&vW.y<.02)discard;vec3 c=mix(uGrass*.75,uGrass2*1.45,vUp);if(vK>.5&&vUp>.62)c=mix(vec3(1.),uTheme[int(vK+.1)-1],.7)*1.2;o=vec4(fogged(lit(c,vW,vec3(0,1,0),.55+.45*vUp,0.)+(vK>.5&&vUp>.62?c*.35:vec3(0)),vW),1);}`],
  sea: [`layout(location=0) in vec2 aAt;uniform mat4 uVP;out vec3 vW;void main(){vW=vec3(aAt.x,0,aAt.y);gl_Position=uVP*vec4(vW,1);}`,
    NOISE + SKY + LIGHT + `in vec3 vW;out vec4 o;uniform sampler2D uRefl,uHeight;uniform vec2 uView;uniform float uTime,uReflOn;uniform vec3 uDeep,uShoal,uFoam;
float wave(vec2 p){return noise(p*.55+vec2(uTime*.35,uTime*.2))*.6+noise(p*1.35-vec2(uTime*.45,-uTime*.3))*.32+noise(p*3.1+vec2(-uTime*.5,uTime*.7))*.14;}
void main(){vec3 d=uEye-vW;float l=length(d);vec3 v=d/l;float a=1.1/(1.+l*.012);vec2 e=vec2(.16+l*.0016,0);float h=wave(vW.xz),hx=wave(vW.xz+e.xy),hz=wave(vW.xz+e.yx);vec3 n=normalize(vec3((h-hx)*a/e.x*.42,1.,(h-hz)*a/e.x*.42));
float low=texture(uHeight,vW.xz/${SIZE.toFixed(1)}+.5).r*16.-8.;vec2 out2=max(abs(vW.xz)-${(SIZE / 2 - 1).toFixed(1)},0.);float deep=-low+dot(out2,vec2(1));
vec3 r=reflect(-v,n);r.y=abs(r.y)+.004;vec3 sky=air(normalize(r));if(uReflOn>.5){vec2 q=gl_FragCoord.xy/uView+vec2(n.x*.035,0);vec4 t=vec4(0);for(int i=0;i<5;i++){float k=float(i);t+=texture(uRefl,q+vec2(0.,-n.z*(.05+k*.035)-k*.0035));}t*=.2;sky=mix(sky,t.rgb/max(t.a,.001),smoothstep(0.,.35,t.a));}
float f=.04+.96*pow(1.-max(dot(n,v),0.),4.2);vec3 c=mix(uShoal,uDeep,smoothstep(0.,4.6,deep));c=c*(uSkyAmb*1.5+uKeyCol*.45);c=mix(c,sky,clamp(f,0.,1.));
float g=max(dot(normalize(r),uMoonDir),0.);c+=uMoonCol*uNight*(pow(g,420.)*.85+pow(g,60.)*.07);float s=max(dot(normalize(r),uSunDir),0.);c+=uSunCol*uSunGlow*(pow(s,700.)*8.+pow(s,60.)*.25);
for(int i=0;i<${LIGHTS};i++){vec3 q=uL[i].xyz-vW;float d2=dot(q,q),R=uL[i].w*1.6;if(d2<R*R){float w=1.-d2/(R*R);c+=uLC[i]*w*w*.05*(.35+.65*h);}}
float ring=smoothstep(.62,.95,sin(deep*4.2-uTime*1.15+h*3.2)*.5+.5)*smoothstep(2.1,.1,deep)+smoothstep(.34,.02,deep+h*.3-.14);c=mix(c,uFoam*(uSkyAmb*2.2+uKeyCol*.8+.02),clamp(ring,0.,1.)*.62*step(-.6,deep));o=vec4(fogged(c,vW),1);}`],
  sky: ['out vec2 vP;void main(){vec2 p=vec2(gl_VertexID==1?3.:-1.,gl_VertexID==2?3.:-1.);vP=p;gl_Position=vec4(p,.99999,1);}',
    NOISE + SKY + `in vec2 vP;out vec4 o;uniform vec3 uF,uR,uU,uG1,uG2,uMR,uMU;uniform vec4 uLens;uniform float uTime,uStars,uAurora,uBig;uniform vec4 uMet[3];
void main(){vec3 d=normalize(uF+uR*(vP.x*uLens.x+uLens.z)+uU*(vP.y*uLens.y+uLens.w));vec3 c=air(d);float up=max(d.y,0.),az=atan(d.x,-d.z);
if(uAurora>.001&&d.y>0.){for(int i=0;i<2;i++){float k=float(i);float w=fbm(vec2(az*1.7+k*3.7,uTime*.035+k*9.));float y=.1+k*.085+w*.16;float b=smoothstep(y-.035,y+.004,d.y)*exp(-max(d.y-y,0.)*(8.+k*3.));float ray=.45+.75*pow(noise(vec2(az*26.+w*9.,uTime*.22+k*5.)),1.5);c+=mix(uG1,uG2,clamp(k*.55+(d.y-y)*4.+w*.4-.2,0.,1.))*b*ray*uAurora*(.35+.65*noise(vec2(az*2.2-uTime*.03,k*4.)));}}
if(uStars>.001&&d.y>-.02){for(int i=0;i<2;i++){float k=i==0?92.:47.;vec2 p=vec2(az*k,d.y*k*1.25);vec2 id=floor(p);float h=hash(id+float(i)*17.);if(h>.9){vec2 q=fract(p)-.5-(vec2(hash(id+3.),hash(id+7.))-.5)*.7;float r=length(q);float s=smoothstep(.09+(i==1?.03:0.),.0,r)*(.4+(h-.9)*9.);s*=.65+.35*sin(uTime*(1.+h*3.)+h*90.);c+=mix(vec3(1,.93,.86),mix(uG1,vec3(1),.75),hash(id+11.))*s*uStars*smoothstep(-.02,.12,d.y);}}float mw=fbm(vec2(az*2.6+d.y*3.,d.y*5.-az*1.4));c+=mix(uG2,uG1,mw)*pow(mw,3.2)*.13*uStars*smoothstep(.02,.4,d.y);}
float md=dot(d,uMoonDir);if(uNight>.01&&md>.9){vec2 q=vec2(dot(d,uMR),dot(d,uMU))/uBig;float r=length(q);float disc=smoothstep(1.02,.985,r);if(disc>0.){float cr=fbm(q*2.3+4.)*.62+fbm(q*5.2+9.)*.38;float sh=smoothstep(.3,.72,cr);vec3 m=mix(uMoonCol*vec3(.56,.56,.62),uMoonCol,sh);m*=.7+.34*sqrt(max(1.-r*r,0.));c=mix(c,m*.86,disc*uNight);}c+=uMoonCol*exp(-max(r-1.,0.)*2.6)*.1*uNight*(1.-disc);}
float sd=dot(d,uSunDir);if(uSunGlow>.01)c+=uSunCol*smoothstep(.99935,.9997,sd)*16.*uSunGlow;
float cl=fbm(vec2(az*2.4+uTime*.006,d.y*17.));c=mix(c,c*1.25+uHor*.35+uMoonCol*.02*uNight,smoothstep(.52,.86,cl)*smoothstep(.0,.05,d.y)*smoothstep(.34,.08,d.y)*.55);
for(int i=0;i<3;i++){float t=uMet[i].w;if(t<=0.||t>=1.)continue;vec2 at=vec2(uMet[i].x+t*uMet[i].z,uMet[i].y-t*abs(uMet[i].z)*.42);vec2 dr=normalize(vec2(uMet[i].z,-abs(uMet[i].z)*.42));vec2 q=vec2(az,d.y)-at;float al=dot(q,-dr),pr=abs(dot(q,vec2(-dr.y,dr.x)));float tail=smoothstep(.3,0.,al)*step(0.,al);c+=(uG1*.6+vec3(1))*tail*tail*smoothstep(.0032,0.,pr)*3.4*sin(t*3.1416);}
o=vec4(c,0);}`],
  glow: ['layout(location=0) in vec4 aAt;layout(location=1) in vec4 aC;uniform mat4 uVP;uniform float uPx;out vec4 vC;void main(){gl_Position=uVP*vec4(aAt.xyz,1);gl_PointSize=clamp(aAt.w*uPx/gl_Position.w,1.5,90.);vC=aC;}', 'in vec4 vC;out vec4 o;uniform float uMirror;void main(){vec2 p=gl_PointCoord*2.-1.;float r=dot(p,p);if(r>1.)discard;float a=(1.-r);o=vec4(vC.rgb*a*a*vC.a,0);}'],
  beam: ['layout(location=0) in vec4 aAt;layout(location=1) in vec4 aC;uniform mat4 uVP;out vec4 vC;out vec2 vS;void main(){gl_Position=uVP*vec4(aAt.xyz,1);vC=aC;vS=vec2(aAt.w,0);}', 'in vec4 vC;in vec2 vS;out vec4 o;void main(){float a=1.-abs(vS.x);o=vec4(vC.rgb*vC.a*a*a,0);}'],
  bright: ['out vec2 vP;void main(){vec2 p=vec2(gl_VertexID==1?3.:-1.,gl_VertexID==2?3.:-1.);vP=p*.5+.5;gl_Position=vec4(p,0,1);}', 'in vec2 vP;out vec4 o;uniform sampler2D uTex;uniform vec2 uStep;void main(){vec3 c=vec3(0);for(int x=0;x<2;x++)for(int y=0;y<2;y++)c+=min(texture(uTex,vP+uStep*(vec2(x,y)*2.-1.)).rgb,vec3(14));c*=.25;float l=max(c.r,max(c.g,c.b));o=vec4(c*smoothstep(1.,2.6,l),1);}'],
  down: ['out vec2 vP;void main(){vec2 p=vec2(gl_VertexID==1?3.:-1.,gl_VertexID==2?3.:-1.);vP=p*.5+.5;gl_Position=vec4(p,0,1);}', 'in vec2 vP;out vec4 o;uniform sampler2D uTex;uniform vec2 uStep;void main(){vec3 c=texture(uTex,vP).rgb*4.;c+=texture(uTex,vP+uStep).rgb;c+=texture(uTex,vP-uStep).rgb;c+=texture(uTex,vP+vec2(uStep.x,-uStep.y)).rgb;c+=texture(uTex,vP+vec2(-uStep.x,uStep.y)).rgb;o=vec4(c/8.,1);}'],
  up: ['out vec2 vP;void main(){vec2 p=vec2(gl_VertexID==1?3.:-1.,gl_VertexID==2?3.:-1.);vP=p*.5+.5;gl_Position=vec4(p,0,1);}', 'in vec2 vP;out vec4 o;uniform sampler2D uTex;uniform vec2 uStep;void main(){vec3 c=texture(uTex,vP+vec2(-uStep.x*2.,0)).rgb+texture(uTex,vP+vec2(uStep.x*2.,0)).rgb+texture(uTex,vP+vec2(0,uStep.y*2.)).rgb+texture(uTex,vP+vec2(0,-uStep.y*2.)).rgb;c+=(texture(uTex,vP+uStep).rgb+texture(uTex,vP-uStep).rgb+texture(uTex,vP+vec2(uStep.x,-uStep.y)).rgb+texture(uTex,vP+vec2(-uStep.x,uStep.y)).rgb)*2.;o=vec4(c/12.,1);}'],
  last: ['out vec2 vP;void main(){vec2 p=vec2(gl_VertexID==1?3.:-1.,gl_VertexID==2?3.:-1.);vP=p*.5+.5;gl_Position=vec4(p,0,1);}',
    NOISE + `in vec2 vP;out vec4 o;uniform sampler2D uTex,uBloom;uniform float uExp,uTime;vec3 film(vec3 x){return clamp((x*(2.51*x+.03))/(x*(2.43*x+.59)+.14),0.,1.);}void main(){vec3 c=texture(uTex,vP).rgb+texture(uBloom,vP).rgb*.3;c*=uExp;c=film(c);c=pow(c,vec3(1./2.2));vec2 q=vP-.5;c*=1.-dot(q,q)*.34;c+=(hash(gl_FragCoord.xy+fract(uTime)*61.)-.5)/160.;o=vec4(c,1);}`],
};

// ---------------------------------------------------------------- shapes

function shapes() {
  const out = {};
  const push = (list, at, off, n) => list.push(...at, ...off, ...n);
  const tri = (list, a, b, c, n) => { const u = b.p.map((v, i) => v - a.p[i]), w = c.p.map((v, i) => v - a.p[i]); for (const v of dot(cross(u, w), n) >= 0 ? [a, b, c] : [a, c, b]) push(list, v.at, v.off, n); };
  {
    const l = [], V = (c, face) => ({ at: c, off: face, p: c.map((v, i) => v * 0.8 + face[i] * 0.2) }), S = [-1, 1], ax = (i, s) => [0, 1, 2].map((k) => (k === i ? s : 0));
    const at = (i, si, j, sj, k, sk) => { const v = [0, 0, 0]; v[i] = si; v[j] = sj; v[k] = sk; return v; };
    for (let i = 0; i < 3; i++) { const j = (i + 1) % 3, k = (i + 2) % 3; for (const s of S) { const n = ax(i, s), q = [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([a, b]) => V(at(i, s, j, a, k, b), n)); tri(l, q[0], q[1], q[2], n); tri(l, q[0], q[2], q[3], n); } }
    for (let i = 0; i < 3; i++) for (let j = i + 1; j < 3; j++) { const k = 3 - i - j; for (const s of S) for (const t of S) { const a = ax(i, s), b = ax(j, t), n = norm(a.map((v, q) => v + b[q])), A = V(at(i, s, j, t, k, -1), a), B = V(at(i, s, j, t, k, 1), a), C = V(at(i, s, j, t, k, 1), b), D = V(at(i, s, j, t, k, -1), b); tri(l, A, B, C, n); tri(l, A, C, D, n); } }
    for (const x of S) for (const y of S) for (const z of S) { const c = [x, y, z]; tri(l, V(c, ax(0, x)), V(c, ax(1, y)), V(c, ax(2, z)), norm(c)); }
    out.box = l;
  }
  {
    const l = [], N = 12, P = (a, y, r = 1) => { const at = [Math.cos(a) * r, y, Math.sin(a) * r]; return { at, off: [0, 0, 0], p: at }; };
    for (let i = 0; i < N; i++) { const a = (i / N) * 6.2832, b = ((i + 1) / N) * 6.2832, n = [Math.cos((a + b) / 2), 0, Math.sin((a + b) / 2)]; tri(l, P(a, -1), P(b, -1), P(b, 1), n); tri(l, P(a, -1), P(b, 1), P(a, 1), n); tri(l, P(0, 1, 0), P(a, 1), P(b, 1), [0, 1, 0]); tri(l, P(0, -1, 0), P(a, -1), P(b, -1), [0, -1, 0]); }
    out.tube = l;
  }
  {
    const l = [], g = (1 + Math.sqrt(5)) / 2, v = [[-1, g, 0], [1, g, 0], [-1, -g, 0], [1, -g, 0], [0, -1, g], [0, 1, g], [0, -1, -g], [0, 1, -g], [g, 0, -1], [g, 0, 1], [-g, 0, -1], [-g, 0, 1]].map(norm);
    const f = [[0, 11, 5], [0, 5, 1], [0, 1, 7], [0, 7, 10], [0, 10, 11], [1, 5, 9], [5, 11, 4], [11, 10, 2], [10, 7, 6], [7, 1, 8], [3, 9, 4], [3, 4, 2], [3, 2, 6], [3, 6, 8], [3, 8, 9], [4, 9, 5], [2, 4, 11], [6, 2, 10], [8, 6, 7], [9, 8, 1]];
    const j = (p) => { const h = Math.sin(p[0] * 12.9 + p[1] * 78.2 + p[2] * 37.7) * 43758.5; return p.map((x) => x * (0.9 + 0.17 * (h - Math.floor(h)))); }, W = (p) => { const q = j(p); return { at: q, off: [0, 0, 0], p: q }; };
    for (const [a, b, c] of f) { const A = v[a], B = v[b], C = v[c], ab = norm(A.map((x, i) => x + B[i])), bc = norm(B.map((x, i) => x + C[i])), ca = norm(C.map((x, i) => x + A[i])); for (const t of [[A, ab, ca], [ab, B, bc], [ca, bc, C], [ab, bc, ca]]) { const q = t.map(j), n0 = norm(cross(q[1].map((x, i) => x - q[0][i]), q[2].map((x, i) => x - q[0][i]))), n = dot(n0, q[0]) < 0 ? n0.map((x) => -x) : n0; tri(l, W(t[0]), W(t[1]), W(t[2]), n); } }
    out.blob = l;
  }
  return out;
}

// ---------------------------------------------------------------- the world

// just enough of a game for a scene without a menu
export function scene(host, o = {}) {
  const part = () => ({ p: {} }), p = { p: { Name: 'you' }, parts: { HumanoidRootPart: part(), Head: part(), Torso: part() }, human: { p: { WalkSpeed: 16, JumpPower: 50, UseJumpPower: true }, emit() {} } };
  const s = { host, me: p, ox: 0, oy: 0, held: new Set(), focused: null, workspace: { p: { Gravity: 196.2 } }, lighting: { p: { ClockTime: 23.4, Brightness: 1.2, ExposureCompensation: 0, FogEnd: 1e5, ...o } }, camera: { p: { FieldOfView: 70 } } };
  s.resize = () => { s.W = s.VW = host.clientWidth; s.H = s.VH = host.clientHeight; };
  s.resize();
  return s;
}

// only whether the browser knows it: opening a drawing just to ask costs as much as the island's own
export const available = () => typeof WebGL2RenderingContext !== 'undefined';

export class World {
  constructor() {
    this.canvas = document.createElement('canvas');
    this.canvas.className = 'world';
    const gl = (this.gl = this.canvas.getContext('webgl2', { alpha: false, antialias: false, depth: false, stencil: false, powerPreference: 'high-performance', preserveDrawingBuffer: false }));
    if (!gl) throw new Error('no WebGL 2');
    this.hdr = !!gl.getExtension('EXT_color_buffer_float');
    gl.getExtension('OES_texture_float_linear');
    this.lost = false;
    this.canvas.addEventListener('webglcontextlost', (e) => { e.preventDefault(); this.lost = true; if (this.onLost) this.onLost(); });
    this.samples = Math.min(4, gl.getParameter(gl.MAX_SAMPLES));
    this.quality = 2;
    this.scale = 1;
    this.laps = []; this.span = 0; this.tried = null; this.fixed = false;
    this.time = 0;
    // the drawing programs get ready next to each other while the page goes on, nobody waits for them
    this.prog = {}; this.begun = {}; this.side = gl.getExtension('KHR_parallel_shader_compile');
    for (const name in SHADERS) this.begin(name);
    // so does the island, or a phone would stand still for a third of a second. A quick computer does many pieces in one go
    this.work = this.make(); this.built = false;
    const go = () => { const t = performance.now(); while (performance.now() - t < 25) if (this.lost || !this.step()) return; setTimeout(go); };
    setTimeout(go);
    this.theme = null;
    this.setTheme('Ember', true);
    this.stage = null;
    this.frame = { x: 0.5, y: 0.5, w: 0.5 };
    this.mode = 'isle';
    this.cam = null;
    this.drag = { yaw: 0, pitch: 0 };
    this.sway = 1;
    
    this.clock = 23.4;
    this.meteors = [[0, 0, 0, 0], [0, 0, 0, 0], [0, 0, 0, 0]];
    this.sparks = [];
    this.trail = [];
    this.you = { x: LOOP.x, y: 3, z: 0, vy: 0, yaw: 0, a: 1.2, speed: 0, air: 0, phase: 0, crouch: 0, idle: 99, goal: null, ground: true, wave: 0, jump: false };
    this.w = this.h = 0;
  }

  // ---- building

  begin(name) {
    const gl = this.gl, [v, f] = SHADERS[name], p = gl.createProgram(), parts = [[gl.VERTEX_SHADER, v], [gl.FRAGMENT_SHADER, f]].map(([t, s]) => { const o = gl.createShader(t); gl.shaderSource(o, HEAD + s); gl.compileShader(o); gl.attachShader(p, o); return o; });
    gl.linkProgram(p);
    return (this.begun[name] = { p, parts });
  }
  // the next piece of the island; false when it's all there
  step() { if (!this.built && this.work.next().done) this.built = true; return !this.built; }
  get ready() { return this.built && (this.whole ||= !this.side || Object.values(this.begun).every((x) => this.gl.getProgramParameter(x.p, this.side.COMPLETION_STATUS_KHR))); }
  program(name) {
    if (this.prog[name]) return this.prog[name];
    const gl = this.gl, { p, parts } = this.begun[name];
    for (const o of parts) if (!gl.getShaderParameter(o, gl.COMPILE_STATUS) && !gl.isContextLost()) throw new Error(`${name}: ${gl.getShaderInfoLog(o)}`);
    if (!gl.getProgramParameter(p, gl.LINK_STATUS) && !gl.isContextLost()) throw new Error(`${name}: ${gl.getProgramInfoLog(p)}`);
    const at = {};
    for (let i = 0; i < gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS); i++) { const u = gl.getActiveUniform(p, i), n = u.name.replace('[0]', ''); at[n] = { l: gl.getUniformLocation(p, u.name), t: u.type, many: u.size > 1 }; }
    return (this.prog[name] = { p, at });
  }
  use(name, extra) {
    const gl = this.gl, P = this.program(name);
    gl.useProgram(P.p);
    let unit = 0;
    for (const n in P.at) {
      const v = extra && extra[n] !== undefined ? extra[n] : this.u[n], { l, t } = P.at[n];
      if (v === undefined) continue;
      switch (t) {
        case gl.FLOAT: gl.uniform1f(l, v); break;
        case gl.INT: gl.uniform1i(l, v); break;
        case gl.FLOAT_VEC2: gl.uniform2fv(l, v); break;
        case gl.FLOAT_VEC3: gl.uniform3fv(l, v); break;
        case gl.FLOAT_VEC4: gl.uniform4fv(l, v); break;
        case gl.FLOAT_MAT4: gl.uniformMatrix4fv(l, false, v); break;
        default: gl.activeTexture(gl.TEXTURE0 + unit); gl.bindTexture(gl.TEXTURE_2D, v); gl.uniform1i(l, unit++);
      }
    }
    return P;
  }
  buffer(data, how) { const gl = this.gl, b = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.bufferData(gl.ARRAY_BUFFER, data, how || gl.STATIC_DRAW); return b; }
  mesh(shape, data, dynamic) {
    const gl = this.gl, vao = gl.createVertexArray();
    gl.bindVertexArray(vao);
    gl.bindBuffer(gl.ARRAY_BUFFER, this.shape[shape].b);
    for (let i = 0; i < 3; i++) { gl.enableVertexAttribArray(i); gl.vertexAttribPointer(i, 3, gl.FLOAT, false, 36, i * 12); }
    const b = this.buffer(dynamic ? data * FLOATS * 4 : new Float32Array(data), dynamic ? gl.DYNAMIC_DRAW : gl.STATIC_DRAW);
    for (let i = 0; i < 6; i++) { gl.enableVertexAttribArray(3 + i); gl.vertexAttribPointer(3 + i, 4, gl.FLOAT, false, FLOATS * 4, i * 16); gl.vertexAttribDivisor(3 + i, 1); }
    gl.bindVertexArray(null);
    return { vao, b, verts: this.shape[shape].n, n: dynamic ? 0 : data.length / FLOATS, kind: { box: 0, tube: 1, blob: 2 }[shape] };
  }
  *make() {
    const gl = this.gl, s = shapes();
    this.shape = {};
    for (const k in s) this.shape[k] = { b: this.buffer(new Float32Array(s[k])), n: s[k].length / 9 };
    yield;
    const f = furnish();
    yield;
    this.still = ['box', 'tube', 'blob'].map((k) => this.mesh(k, f[k].d));
    this.moving = { box: this.mesh('box', 420, true), tube: this.mesh('tube', 8, true) };
    this.live = { box: new Batch(), tube: new Batch() };
    // land
    {
      const N = 150, pos = [], idx = [], at = (i) => (i / N - 0.5) * SIZE;
      yield;
      for (let j = 0; j <= N; j++) { if (j % 25 === 24) yield; for (let i = 0; i <= N; i++) { const x = at(i), z = at(j), e = 0.35, n = norm([ground(x - e, z) - ground(x + e, z), 2 * e, ground(x, z - e) - ground(x, z + e)]); pos.push(x, ground(x, z), z, ...n); } }
      yield;
      for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) { const a = j * (N + 1) + i, b = a + 1, c = a + N + 1, d = c + 1; if (Math.max(pos[a * 6 + 1], pos[b * 6 + 1], pos[c * 6 + 1], pos[d * 6 + 1]) > -3.4) idx.push(a, c, b, b, c, d); }
      const vao = gl.createVertexArray();
      gl.bindVertexArray(vao);
      this.buffer(new Float32Array(pos));
      gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 3, gl.FLOAT, false, 24, 0); gl.enableVertexAttribArray(1); gl.vertexAttribPointer(1, 3, gl.FLOAT, false, 24, 12);
      gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, new Uint32Array(idx), gl.STATIC_DRAW);
      gl.bindVertexArray(null);
      this.land = { vao, n: idx.length };
      const H = 256, h = new Uint8Array(H * H);
      for (let j = 0; j < H; j++) { if (j % 64 === 0) yield; for (let i = 0; i < H; i++) h[j * H + i] = clamp(((ground(((i + 0.5) / H - 0.5) * SIZE, ((j + 0.5) / H - 0.5) * SIZE) + 8) / 16) * 255, 0, 255); }
      yield;
      this.height = this.texture(gl.R8, H, H, gl.RED, gl.UNSIGNED_BYTE, h, gl.LINEAR);
      this.paint = gl.createTexture();
      gl.bindTexture(gl.TEXTURE_2D, this.paint);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, paintGround(Math.min(2048, gl.getParameter(gl.MAX_TEXTURE_SIZE))));
      gl.generateMipmap(gl.TEXTURE_2D);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
      const an = gl.getExtension('EXT_texture_filter_anisotropic');
      if (an) gl.texParameterf(gl.TEXTURE_2D, an.TEXTURE_MAX_ANISOTROPY_EXT, 8);
    }
    yield;
    // grass: three thin leaves
    {
      const l = [];
      for (let i = 0; i < 3; i++) { const a = i * 2.1, c = Math.cos(a), z = Math.sin(a); l.push(-0.07 * z, 0, 0.07 * c, 0.07 * z, 0, -0.07 * c, c * 0.24, 1 - i * 0.16, z * 0.24); }
      const vao = gl.createVertexArray();
      gl.bindVertexArray(vao);
      this.buffer(new Float32Array(l)); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 3, gl.FLOAT, false, 0, 0);
      this.buffer(new Float32Array(f.grass)); gl.enableVertexAttribArray(1); gl.vertexAttribPointer(1, 4, gl.FLOAT, false, 24, 0); gl.vertexAttribDivisor(1, 1); gl.enableVertexAttribArray(2); gl.vertexAttribPointer(2, 2, gl.FLOAT, false, 24, 16); gl.vertexAttribDivisor(2, 1);
      gl.bindVertexArray(null);
      this.grass = { vao, n: f.grass.length / 6 };
    }
    // sea: rings that get wider
    {
      const l = [], r = [0, 30, 60, 110, 200, 420, 900], N = 40;
      for (let k = 1; k < r.length; k++) for (let i = 0; i < N; i++) { const a = (i / N) * 6.28319, b = ((i + 1) / N) * 6.28319, P = (q, t) => [Math.cos(t) * q, Math.sin(t) * q]; l.push(...P(r[k - 1], a), ...P(r[k], a), ...P(r[k], b), ...P(r[k - 1], a), ...P(r[k], b), ...P(r[k - 1], b)); }
      const vao = gl.createVertexArray();
      gl.bindVertexArray(vao);
      this.buffer(new Float32Array(l)); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
      gl.bindVertexArray(null);
      this.sea = { vao, n: l.length / 2 };
    }
    // loose points and see-through sheets
    const loose = (size) => { const vao = gl.createVertexArray(); gl.bindVertexArray(vao); const b = this.buffer(size * 32, gl.DYNAMIC_DRAW); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 4, gl.FLOAT, false, 32, 0); gl.enableVertexAttribArray(1); gl.vertexAttribPointer(1, 4, gl.FLOAT, false, 32, 16); gl.bindVertexArray(null); return { vao, b, d: [], max: size }; };
    this.points = loose(700);
    this.sheets = loose(1200);
    this.empty = gl.createVertexArray();
    // shadow map
    this.shadow = gl.createTexture();
    gl.bindTexture(gl.TEXTURE_2D, this.shadow);
    gl.texStorage2D(gl.TEXTURE_2D, 1, gl.DEPTH_COMPONENT24, 2048, 2048);
    for (const [k, v] of [[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE], [gl.TEXTURE_COMPARE_MODE, gl.COMPARE_REF_TO_TEXTURE], [gl.TEXTURE_COMPARE_FUNC, gl.LEQUAL]]) gl.texParameteri(gl.TEXTURE_2D, k, v);
    this.shadowF = gl.createFramebuffer();
    gl.bindFramebuffer(gl.FRAMEBUFFER, this.shadowF);
    gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.TEXTURE_2D, this.shadow, 0);
    gl.drawBuffers([gl.NONE]);
    gl.bindFramebuffer(gl.FRAMEBUFFER, null);
    const rnd = rng(23);
    this.flies = Array.from({ length: 46 }, () => { const a = rnd() * 6.28, d = 8 + rnd() * 24; return { x: Math.cos(a) * d, z: Math.sin(a) * d, y: 1 + rnd() * 3.4, p: rnd() * 6.28, s: 0.5 + rnd(), t: Math.floor(rnd() * 3) }; });
    this.targets = new Map();
  }
  texture(inner, w, h, fmt, type, data, filter) {
    const gl = this.gl, t = gl.createTexture();
    gl.bindTexture(gl.TEXTURE_2D, t);
    gl.pixelStorei(gl.UNPACK_ALIGNMENT, 1);
    gl.texImage2D(gl.TEXTURE_2D, 0, inner, w, h, 0, fmt, type, data);
    gl.pixelStorei(gl.UNPACK_ALIGNMENT, 4);
    for (const [k, v] of [[gl.TEXTURE_MIN_FILTER, filter], [gl.TEXTURE_MAG_FILTER, filter], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_2D, k, v);
    return t;
  }
  // the pictures a frame of one size goes through
  target(w, h, slot) {
    const old = this.targets.get(slot), q = this.quality, gl = this.gl;
    if (old && old.w === w && old.h === h && old.q === q) return old;
    if (old) { for (const t of old.tex) gl.deleteTexture(t); for (const f of old.fbo) gl.deleteFramebuffer(f); for (const r of old.rbo) gl.deleteRenderbuffer(r); }
    const T = { w, h, q, tex: [], fbo: [], rbo: [] }, F = this.hdr ? [gl.R11F_G11F_B10F, gl.RGB, gl.HALF_FLOAT] : [gl.RGBA8, gl.RGBA, gl.UNSIGNED_BYTE], A = this.hdr ? [gl.RGBA16F, gl.RGBA, gl.HALF_FLOAT] : F;
    const pic = (a, b, [i, f, t]) => { const x = this.texture(i, a, b, f, t, null, gl.LINEAR); T.tex.push(x); const o = gl.createFramebuffer(); gl.bindFramebuffer(gl.FRAMEBUFFER, o); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, x, 0); T.fbo.push(o); return { t: x, f: o, w: a, h: b }; };
    const rb = (fmt, a, b, s) => { const r = gl.createRenderbuffer(); gl.bindRenderbuffer(gl.RENDERBUFFER, r); if (s > 1) gl.renderbufferStorageMultisample(gl.RENDERBUFFER, s, fmt, a, b); else gl.renderbufferStorage(gl.RENDERBUFFER, fmt, a, b); T.rbo.push(r); return r; };
    T.flat = pic(w, h, F);
    const s = q > 0 ? this.samples : 1;
    T.main = gl.createFramebuffer(); T.fbo.push(T.main);
    const col = rb(F[0], w, h, s), dep = rb(gl.DEPTH_COMPONENT24, w, h, s);
    gl.bindFramebuffer(gl.FRAMEBUFFER, T.main);
    gl.framebufferRenderbuffer(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.RENDERBUFFER, col); gl.framebufferRenderbuffer(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.RENDERBUFFER, dep);
    if (q > 1) { const a = Math.max(2, w >> 1), b = Math.max(2, h >> 1); T.mirror = pic(a, b, A); const d = rb(gl.DEPTH_COMPONENT24, a, b, 1); gl.bindFramebuffer(gl.FRAMEBUFFER, T.mirror.f); gl.framebufferRenderbuffer(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.RENDERBUFFER, d); }
    T.bloom = [];
    for (let i = 0, a = w >> 1, b = h >> 1; i < 6 && a > 5 && b > 5; i++, a >>= 1, b >>= 1) T.bloom.push(pic(a, b, F));
    gl.bindFramebuffer(gl.FRAMEBUFFER, null);
    this.targets.set(slot, T);
    return T;
  }

  // ---- colours

  look(name) {
    const t = typeof name === 'string' ? themes[name] : name, c = (h) => rgb(h), a = c(t.a), m = c(t.m), b = c(t.b), back = t.back ? t.back.map(c) : null, glow = (t.glow || [t.a, t.b, t.m]).map(c), deep = back ? back[back.length - 1] : mix3(c(t.bg), mul(b, 0.16), 0.55), high = back ? back[0] : mix3(c(t.surface), mul(b, 0.2), 0.7), grey = Math.max(...a) - Math.min(...a) < 0.12;
    const soft = mix3(glow[0], glow[1], 0.4);
    return {
      theme: [a, m, b], glow: [glow[0], glow[1]],
      top: back ? mix3(mul(deep, 0.8), [0.004, 0.006, 0.02], 0.35) : mix3([0.005, 0.007, 0.022], mul(b, 0.022), grey ? 0.2 : 0.5), mid: back ? mix3(mul(high, 0.9), mul(glow[1], 0.06), 0.4) : mix3([0.013, 0.014, 0.042], mul(mix3(a, b, 0.7), 0.055), grey ? 0.25 : 0.6), hor: back ? add3(mul(high, 1.1), mul(soft, 0.085)) : add3([0.02, 0.014, 0.034], mul(soft, grey ? 0.06 : 0.15)),
      moon: mix3([1, 0.9, 0.78], mix3(a, [1, 1, 1], 0.6), 0.45), amb: add3([0.022, 0.03, 0.07], mul(back ? add3(high, mul(soft, 0.05)) : mix3(a, b, 0.7), back ? 1 : 0.05)), low: add3([0.008, 0.008, 0.018], mul(a, 0.018)), key: mix3([0.3, 0.4, 0.82], mul(b, 0.8), 0.22), deep: mix3(mul(deep, 0.5), [0.002, 0.006, 0.018], 0.6), shoal: mix3(mul(high, 1.6), [0.01, 0.09, 0.12], 0.55), aurora: (back ? 0.26 : 0.13) * Math.min(1.5, t.power || 1),
    };
  }
  setTheme(name, now) {
    this.to = this.look(name);
    if (now || !this.look1) this.look1 = structuredClone(this.to);
  }
  blendLook(k) {
    const go = (a, b) => { for (const i in b) if (typeof b[i] === 'number') a[i] = mix(a[i], b[i], k); else go(a[i], b[i]); };
    go(this.look1, this.to);
  }
  // sun, moon and air for a time of day
  daylight(t, L, bright = 1) {
    const e = Math.sin(((t - 6) / 24) * 2 * Math.PI), day = smooth(-0.06, 0.34, e), dusk = Math.exp(-((e / 0.2) ** 2)), a = ((t - 6) / 12) * Math.PI, night = 1 - smooth(-0.14, 0.12, e);
    const sun = norm([Math.cos(a) * 0.42, Math.max(e, -0.25) * 0.98 + 0.03, mix(-0.92, 0.5, smooth(0.1, 0.75, e))]), p = ((((t - 18) % 24) + 24) % 24) / 12, mz = mix(0.62, -0.62, p) - 0.2, mh = 0.012 + Math.sin(Math.min(p, 1) * Math.PI) * 0.046, moon = norm([Math.sin(mz), mh, -Math.cos(mz)]);
    const warm = mix3([1, 0.42, 0.16], L.theme[0], 0.25), pink = mix3([0.62, 0.2, 0.3], L.theme[2], 0.25);
    const D = { top: [0.05, 0.22, 0.7], mid: [0.15, 0.46, 1.02], hor: [0.4, 0.74, 1.08] }, S = { top: mix3([0.05, 0.06, 0.2], L.top, 0.4), mid: mul(pink, 0.62), hor: mul(warm, 1.05) };
    const z = {};
    for (const k of ['top', 'mid', 'hor']) z[k] = mix3(mix3(L[k], D[k], day), S[k], dusk * 0.85);
    const u = {
      uTop: z.top, uMid: z.mid, uHor: z.hor, uSunDir: sun, uSunCol: mix3([1, 0.5, 0.22], [1, 0.95, 0.84], day), uMoonDir: moon, uMoonCol: L.moon, uNight: night, uSunGlow: smooth(-0.12, 0.05, e), uStars: night * (1 - dusk * 0.7), uAurora: L.aurora * night, uG1: L.glow[0], uG2: L.glow[1],
      uKey: norm(mix3([-0.52, 0.72, 0.5], mix3([sun[0], Math.max(sun[1], 0.18), sun[2]], [sun[0] + 0.25, sun[1] + 0.35, 0.55], 0.45), smooth(0.02, 0.2, e))),
      uKeyCol: mul(mix3(mix3(mul(L.key, 0.5), mul(warm, 1.5), smooth(-0.08, 0.12, e)), [2.5, 2.35, 2.05], day), bright), uSkyAmb: mul(mix3(mix3(L.amb, mul(pink, 0.5), dusk * 0.6), [0.42, 0.58, 0.8], day), bright), uLowAmb: mul(mix3(L.low, [0.26, 0.24, 0.16], day), bright), uRim: mul(mix3(mul(L.theme[1], 0.34), [0.18, 0.22, 0.26], day), bright),
      uDeep: mix3(L.deep, [0.008, 0.12, 0.2], day), uShoal: mix3(L.shoal, [0.06, 0.5, 0.5], day), uFoam: [0.9, 0.96, 1], uExp: mix(1.12, 0.64, day),
      uGrass: [0.075, 0.2, 0.07], uGrass2: [0.16, 0.34, 0.1], uSand: [0.66, 0.5, 0.32], uStone: [0.42, 0.39, 0.46], uRock: [0.2, 0.19, 0.24], uEarth: [0.15, 0.14, 0.075],
    };
    this.lampPower = mix(1, 0.06, day);
    return u;
  }

  // ---- living here

  // tall: the picture's own height, where it's shorter than its host and stays in view while the page moves
  attach(stage, host) { this.stage = stage; if (host && this.canvas.parentNode !== host) host.prepend(this.canvas); this.w = this.tall = 0; }
  resize(w, h) {
    const dpr = Math.min(window.devicePixelRatio || 1, 2) * this.scale, W = Math.max(8, Math.round(w * dpr)), H = Math.max(8, Math.round(h * dpr)), cap = Math.sqrt(Math.min(1, 3.4e6 / (W * H)));
    this.w = w; this.h = h;
    const a = Math.round(W * cap), b = Math.round(H * cap);
    if (this.canvas.width !== a || this.canvas.height !== b) { this.canvas.width = a; this.canvas.height = b; }
  }
  keys() {
    const s = this.stage, on = (k) => s && !s.focused && s.held.has('k' + k), own = this.you.idle < 90, arrow = (k) => own && on(k);
    return { x: (on('D') || arrow('Right') ? 1 : 0) - (on('A') || arrow('Left') ? 1 : 0), z: (on('S') || arrow('Down') ? 1 : 0) - (on('W') || arrow('Up') ? 1 : 0), jump: (own || s.active) && on('Space') };
  }
  blocked(x, z) {
    if (!onPier(x, z) && ground(x, z) < 0.55) return true;
    for (const [a, b, r] of solids) if ((x - a) ** 2 + (z - b) ** 2 < (r + 0.75) ** 2) return true;
    return false;
  }
  meteor() { const i = this.meteors.findIndex((m) => m[3] <= 0 || m[3] >= 1); if (i >= 0) this.meteors[i] = [-0.55 + Math.random() * 0.5, 0.2 + Math.random() * 0.12, 0.45 + Math.random() * 0.3, 0.001]; }
  update(dt, stage) {
    if (stage !== this.stage) return;
    const you = this.you, W = stage.workspace, H = stage.me.human, speed = clamp(H.p.WalkSpeed, 0, 400), g = clamp(W.p.Gravity, 8, 600);
    this.time += dt;
    this.blendLook(1 - Math.exp(-dt * 5));
    const k = this.keys(), moving = k.x || k.z;
    if (moving || k.jump) { if (you.idle > 90 && this.onPlay) this.onPlay(true); you.idle = 0; you.goal = null; if (this.mode === 'isle' && this.playable !== false) this.mode = 'follow'; } else if (you.idle < 90) { you.idle += dt; if (you.idle > 9 && !you.goal) { you.idle = 99; if (this.mode === 'follow') { this.mode = 'isle'; this.drag.yaw = this.drag.pitch = 0; } if (this.onPlay) this.onPlay(false); } }
    const own = you.idle < 90;
    let want = null, top = speed;
    if (moving) { const c = this.cam ? this.cam.yaw : 0, a = Math.atan2(k.x, k.z); want = c + a; } else if (you.goal) { const dx = you.goal[0] - you.x, dz = you.goal[1] - you.z, d = Math.hypot(dx, dz); if (d < 0.7 || you.stuck > 0.6) { you.goal = null; you.stuck = 0; } else want = Math.atan2(dx, dz); you.idle = Math.min(you.idle, 1); } else if (!own && this.auto !== false && speed > 0.5) {
      // laps on the round path
      const a = Math.atan2(you.z / LOOP.z, you.x / LOOP.x), off = Math.hypot(you.x / LOOP.x, you.z / LOOP.z) - 1, ahead = a - clamp(0.2 + speed * 0.0035, 0.2, 0.7), tx = Math.cos(ahead) * LOOP.x, tz = Math.sin(ahead) * LOOP.z;
      want = Math.atan2(tx - you.x, tz - you.z); top = Math.abs(off) > 0.5 ? Math.min(speed, 30) : speed;
    }
    const goal = want === null ? 0 : top, grip = 1 - Math.exp(-dt * (you.ground ? 11 : 4));
    you.speed = mix(you.speed, goal, grip);
    if (you.speed < 0.05) you.speed = 0;
    if (want !== null) you.yaw = turn(you.yaw, want, 1 - Math.exp(-dt * clamp(9 + speed * 0.12, 9, 26)));
    let left = you.speed * dt, hit = false;
    const ox = you.x, oz = you.z;
    while (left > 0) { const d = Math.min(left, 0.6), nx = you.x + Math.sin(you.yaw) * d, nz = you.z + Math.cos(you.yaw) * d; left -= 0.6; if (!this.blocked(nx, nz)) { you.x = nx; you.z = nz; } else if (!this.blocked(nx, you.z)) { you.x = nx; hit = true; } else if (!this.blocked(you.x, nz)) { you.z = nz; hit = true; } else { hit = true; break; } }
    if (hit && you.goal && Math.hypot(you.x - ox, you.z - oz) < you.speed * dt * 0.3) you.stuck = (you.stuck || 0) + dt; else you.stuck = 0;
    if ((k.jump || H.p.Jump) && you.ground) { H.p.Jump = false; you.vy = H.p.UseJumpPower === false ? Math.sqrt(2 * g * Math.max(0, H.p.JumpHeight)) : clamp(H.p.JumpPower, 0, 700); you.ground = you.vy < 1; if (you.vy > 1) { you.crouch = -0.5; H.emit('Jumping', true); this.puff(you, 7); } }
    const fl = floor(you.x, you.z);
    if (!you.ground) { you.vy -= g * dt; you.y += you.vy * dt; if (you.y <= fl) { const v = -you.vy; you.y = fl; you.vy = 0; you.ground = true; you.crouch = clamp(v / 90, 0.25, 1); this.puff(you, Math.round(clamp(v / 9, 4, 16))); } } else { you.y = mix(you.y, fl, 1 - Math.exp(-dt * 24)); }
    you.crouch = mix(you.crouch, 0, 1 - Math.exp(-dt * 9));
    you.phase += you.speed * dt * mix(0.62, 0.3, smooth(16, 120, you.speed));
    this.pose(stage, stage.me, you, you.speed);
    for (const p of stage.cast || []) this.live1(p, dt, stage);
    this.camera(dt, stage);
    this.ribbon(dt, stage);
  }
  // back to the view from the sea
  rest() { this.you.idle = 99; this.you.goal = null; if (this.mode === 'follow') { this.mode = 'isle'; this.drag.yaw = this.drag.pitch = 0; } if (this.onPlay) this.onPlay(false); }
  puff(p, n) { for (let i = 0; i < n; i++) { const a = Math.random() * 6.28; this.sparks.push({ x: p.x, y: p.y + 0.15, z: p.z, vx: Math.cos(a) * (1.5 + Math.random() * 3), vy: 0.6 + Math.random() * 1.6, vz: Math.sin(a) * (1.5 + Math.random() * 3), t: 0, l: 0.35 + Math.random() * 0.35, s: 0.5, c: this.look1.moon, a: 0.24 }); } }
  pose(stage, player, p, speed) {
    const parts = player.parts, m = place(p.x, p.y + 3 + (p.sit ? -1.1 : 0), p.z, p.yaw + Math.PI), cf = new CFrame(m[3], m[7], m[11], [m[0], m[1], m[2], m[4], m[5], m[6], m[8], m[9], m[10]]);
    const put = (q, dy) => { const c = dy ? new CFrame(m[3], m[7] + dy, m[11], cf.r) : cf; q.p.CFrame = c; q.p.Position = new Vector3(c.x, c.y, c.z); };
    put(parts.HumanoidRootPart, 0); put(parts.Torso, 0); put(parts.Head, 1.7);
    const v = new Vector3(Math.sin(p.yaw) * speed, p.vy || 0, Math.cos(p.yaw) * speed);
    parts.HumanoidRootPart.p.AssemblyLinearVelocity = v; parts.HumanoidRootPart.p.Velocity = v;
  }
  // somebody else on the island
  add(stage, player, spot) { const p = { player, look: LOOKS[player.p.Name] || LOOKS.Selene, x: spot.x, z: spot.z, y: 0, yaw: spot.yaw || 0, sit: spot.sit || 0, asleep: !!spot.asleep, walk: spot.walk || null, i: 0, wait: 1 + Math.random() * 3, speed: 0, phase: 0, t: Math.random() * 20, vy: 0, wave: 0 }; p.y = floor(p.x, p.z); (stage.cast || (stage.cast = [])).push(p); this.pose(stage, player, p, 0); return p; }
  live1(p, dt, stage) {
    p.t += dt;
    let goal = 0;
    if (p.walk) { const [x, z] = p.walk[p.i], dx = x - p.x, dz = z - p.z, d = Math.hypot(dx, dz); if (d < 0.6) { if (p.wait > 0) p.wait -= dt; else { p.i = (p.i + 1) % p.walk.length; p.wait = Math.random() < 0.5 ? 0 : 1.5 + Math.random() * 3; } } else { goal = p.pace || 9; p.yaw = turn(p.yaw, Math.atan2(dx, dz), 1 - Math.exp(-dt * 7)); } }
    p.speed = mix(p.speed, goal, 1 - Math.exp(-dt * 7));
    p.x += Math.sin(p.yaw) * p.speed * dt; p.z += Math.cos(p.yaw) * p.speed * dt;
    p.y = floor(p.x, p.z);
    p.phase += p.speed * dt * 0.62;
    p.wave = mix(p.wave, p.greet && Math.sin(p.t * 0.35) > 0.72 ? 1 : 0, 1 - Math.exp(-dt * 6));
    this.pose(stage, p.player, p, p.speed);
  }
  ribbon(dt, stage) {
    const you = this.you, on = !(stage.trail && !stage.trail.p.Enabled) && you.speed > 6;
    this.trail.unshift({ x: you.x - Math.sin(you.yaw) * 0.5, y: you.y, z: you.z - Math.cos(you.yaw) * 0.5, a: on ? clamp((you.speed - 6) / 34, 0.12, 1) : 0, t: 0 });
    for (const q of this.trail) q.t += dt;
    const life = clamp(0.42 + you.speed * 0.004, 0.42, 0.9);
    while (this.trail.length && (this.trail[this.trail.length - 1].t > life || this.trail.length > 90)) this.trail.pop();
    this.life = life;
    for (const s of this.sparks) { s.t += dt; s.x += s.vx * dt; s.y += s.vy * dt; s.z += s.vz * dt; s.vy -= (s.g || 0) * dt; }
    this.sparks = this.sparks.filter((s) => s.t < s.l);
    for (const m of this.meteors) if (m[3] > 0 && m[3] < 1) m[3] = Math.min(1, m[3] + dt * 0.85);
    if (Math.random() < dt * 0.05) this.meteor();
  }

  // ---- the camera

  camera(dt, stage) {
    const W = stage.VW || stage.W, H = stage.VH || stage.H, f = this.frame, you = this.you, zoom = Math.tan((35 * Math.PI) / 180) / Math.tan((clamp(stage.camera.p.FieldOfView, 20, 120) * Math.PI) / 360), sw = this.sway;
    if (!W || !H) return;
    const t = this.time;
    const isle = () => { const k = 1.56 * Math.max(60, f.w * W) * zoom, d = 125; return { x: 0, y: 5.2, z: 0, yaw: 0.02 + Math.sin(t * 0.09) * 0.17 * sw + this.drag.yaw, pitch: clamp(0.152 + Math.sin(t * 0.07) * 0.012 * sw + this.drag.pitch, 0.05, 1.1), d, k, cx: f.x * W, cy: f.y * H }; };
    const follow = () => ({ x: you.x, y: you.y + 4 + (you.ground ? 0 : 0), z: you.z, yaw: this.drag.yaw, pitch: clamp(0.27 + this.drag.pitch, 0.04, 1.2), d: 27, k: Math.min(H, 900) * 1.12 * zoom, cx: (this.play ? this.play.x : f.x) * W, cy: (this.play ? this.play.y : 0.55) * H });
    const g = typeof this.mode === 'function' ? this.mode(t, W, H, zoom) : this.mode === 'follow' ? follow() : isle();
    if (this.mouse && sw) { g.yaw += this.mouse[0] * 0.05; g.pitch = clamp(g.pitch + this.mouse[1] * 0.02, 0.03, 1.3); }
    if (!this.cam || this.snap) { this.cam = { ...g }; this.snap = false; this.ease = 1; }
    const c = this.cam;
    if (this.last !== this.mode) { this.last = this.mode; this.ease = 0; }
    this.ease = Math.min(1, this.ease + dt / 1.1);
    const q = 1 - Math.exp(-dt * mix(2.4, 9, smooth(0.2, 1, this.ease)));
    for (const i in g) c[i] = i === 'yaw' ? turn(c[i], g[i], q) : i === 'd' || i === 'k' ? Math.exp(mix(Math.log(c[i]), Math.log(g[i]), q)) : mix(c[i], g[i], q);
    const cp = Math.cos(c.pitch), F = [-Math.sin(c.yaw) * cp, -Math.sin(c.pitch), -Math.cos(c.yaw) * cp], R = [Math.cos(c.yaw), 0, -Math.sin(c.yaw)], U = cross(R, F), E = [c.x - F[0] * c.d, c.y - F[1] * c.d, c.z - F[2] * c.d];
    E[1] = Math.max(E[1], 1.2, floor(E[0], E[2]) + 1.4);
    this.eye = { E, F, R, U };
    this.seeing = mix(this.seeing || 0, this.mode === 'follow' ? 1 : 0, 1 - Math.exp(-dt * 5));
    stage.view = { cx: c.cx - (stage.ox || 0), cy: c.cy - (stage.oy || 0), k: c.k };
    stage.camera.p.CFrame = new CFrame(E[0], E[1], E[2], [R[0], U[0], -F[0], R[1], U[1], -F[1], R[2], U[2], -F[2]]);
  }

  // keeps it smooth: fewer pixels and no reflections on slow machines. If that changes nothing, the better picture comes back:
  // a phone that saves its battery draws 30 times a second whatever you do
  tune() {
    const now = performance.now(), dt = now - (this.lap || now);
    this.lap = now;
    if (this.fixed || dt <= 0) return;
    // the browser lets a page nobody sees rest, that isn't a slow machine
    if (dt > 900) { this.laps.length = this.span = 0; return; }
    this.span += dt;
    if (this.laps.push(dt) < 70 && (this.span < 2500 || this.laps.length < 14)) return;
    const mid = this.laps.sort((a, b) => a - b)[this.laps.length >> 1], t = this.tried;
    this.laps.length = this.span = 0;
    if (t && mid < t.mid * 0.92) this.tried = null;
    else if (t && ++t.n > 1) { this.quality = t.quality; this.scale = t.scale; this.fixed = true; return; }
    if (mid < 24) return;
    if (!this.tried) this.tried = { mid, n: 0, quality: this.quality, scale: this.scale };
    if (this.quality > 1) this.quality = 1; else if (this.scale > 0.55) this.scale *= 0.78; else if (this.quality > 0) this.quality = 0; else this.tried = null;
  }

  // ---- drawing

  gather() {
    const b = this.live.box, tu = this.live.tube, t = this.time, you = this.you, P = this.points.d, S = this.sheets.d, L = this.look1, lamp = this.lampPower;
    b.clear(); tu.clear(); P.length = 0; S.length = 0;
    const m = letter(b, t, mix(0.75, 1, lamp));
    this.u.uMark = [m.x, m.z, m.yaw, m.y];
    boat(b, tu, t);
    const stride = clamp(you.speed / 16, 0, 1.25), run = smooth(18, 60, you.speed);
    person(b, LOOKS.you, { x: you.x, y: you.y + (you.ground ? Math.abs(Math.sin(you.phase)) * 0.14 * stride : 0), z: you.z, yaw: you.yaw, swing: Math.sin(you.phase), stride: you.ground ? stride : 0.5, lean: you.ground ? run * 0.32 + stride * 0.06 : 0.08, crouch: Math.max(0, you.crouch), arms: you.ground ? 0 : 0.62, breath: Math.sin(t * 2) * (1 - Math.min(1, stride)), look: you.speed < 1 ? Math.sin(t * 0.6) * 0.45 : 0, blink: t % 3.7 < 0.12, t, flow: clamp(you.speed / 40, 0, 1) });
    for (const p of (this.stage && this.stage.cast) || []) { const s = clamp(p.speed / 12, 0, 1); person(b, p.look, { x: p.x, y: p.y + (p.sit ? -0.35 : Math.abs(Math.sin(p.phase)) * 0.12 * s), z: p.z, yaw: p.yaw, swing: Math.sin(p.phase), stride: s, sit: p.sit, breath: Math.sin(p.t * 1.8) * (1 - s), look: s < 0.2 && !p.asleep ? Math.sin(p.t * 0.5) * 0.5 : 0, nod: p.asleep ? 0.42 + Math.sin(p.t * 1.1) * 0.05 : 0, blink: (p.t + 1) % 4.1 < 0.12, asleep: p.asleep, wave: p.wave, t: p.t }); }
    // light: the letter, lanterns, the fire, the windows
    const l = [], c = [], add = (x, y, z, r, col, k) => { if (l.length < LIGHTS * 4) { l.push(x, y, z, r); c.push(col[0] * k, col[1] * k, col[2] * k); } };
    const warm = (a) => mix3([1, 0.62, 0.3], a, 0.6), fl = 0.86 + 0.14 * Math.sin(t * 11) * Math.sin(t * 7.3) + 0.08 * Math.sin(t * 23);
    add(0, 8.4, 0, 25, L.theme[1], 3.9 * mix(0.2, 1, lamp)); add(FIRE[0], ground(...FIRE) + 1.7, FIRE[1], 15, mix3([1, 0.4, 0.12], L.theme[0], 0.35), 6.4 * fl * lamp); add(HOUSE[0] - 1.2, ground(...HOUSE) + 4.2, HOUSE[1] + 6.2, 12, warm(L.theme[0]), 3.6 * lamp);
    LAMPS.forEach(([x, z], i) => add(x * 0.96, ground(x, z) + LAMP - 0.2, z * 0.96, 16, i % 3 === 1 ? L.theme[2] : warm(L.theme[0]), 5 * lamp));
    this.u.uL = new Float32Array([...l, ...new Array(LIGHTS * 4 - l.length).fill(0)]); this.u.uLC = new Float32Array([...c, ...new Array(LIGHTS * 3 - c.length).fill(0)]);
    const dot4 = (x, y, z, s, col, a) => { if (P.length < 700 * 8) P.push(x, y, z, s, col[0], col[1], col[2], a); };
    if (lamp > 0.1) {
      for (const f of this.flies) { const x = f.x + Math.sin(t * 0.31 * f.s + f.p) * 3 + Math.sin(t * 0.9 * f.s + f.p * 3) * 0.7, z = f.z + Math.cos(t * 0.27 * f.s + f.p * 2) * 3, y = ground(x, z); if (y > 0) dot4(x, y + f.y + Math.sin(t * 0.8 + f.p) * 0.6, z, 0.34, L.theme[f.t], (0.35 + 0.65 * Math.max(0, Math.sin(t * 1.4 * f.s + f.p * 5))) * 3.4 * lamp); }
      LAMPS.forEach(([x, z]) => dot4(x * 0.96, ground(x, z) + LAMP, z * 0.96, 4.4, warm(L.theme[0]), 0.1 * lamp));
      dot4(0, 9, 0, 15, L.theme[1], 0.09 * lamp);
    }
    const fy = ground(...FIRE) + 0.6, hot = mix3([1, 0.36, 0.08], L.theme[0], 0.3);
    for (let i = 0; i < 26; i++) { const p = (t * (0.8 + (i % 5) * 0.12) + i * 0.37) % 1, a = i * 2.4, r = (1 - p) * 0.55; dot4(FIRE[0] + Math.cos(a) * r + Math.sin(t * 3 + i) * 0.12, fy + p * 2.3, FIRE[1] + Math.sin(a) * r, (1 - p) * 1.15 + 0.2, mix3([1, 0.72, 0.3], hot, p), (1 - p) * 1.1 * mix(0.4, 1, lamp)); }
    for (let i = 0; i < 12; i++) { const p = (t * 0.24 + i * 0.083) % 1; dot4(FIRE[0] + Math.sin(t * 0.7 + i * 2) * p * 1.8, fy + 1.4 + p * 7, FIRE[1] + Math.cos(t * 0.6 + i * 3) * p * 1.4, 0.16, hot, (1 - p) * 4 * lamp); }
    for (const s of this.sparks) { const k = 1 - s.t / s.l; dot4(s.x, s.y, s.z, s.s * (1.6 - k * 0.6), s.c, s.a * k); }
    // the lighthouse's two beams
    const quad = (a, b2, w0, w1, up, col, k0, k1) => { const v = (p, w, s, k) => S.push(p[0] + up[0] * w * s, p[1] + up[1] * w * s, p[2] + up[2] * w * s, s, col[0], col[1], col[2], k); v(a, w0, -1, k0); v(a, w0, 1, k0); v(b2, w1, 1, k1); v(a, w0, -1, k0); v(b2, w1, 1, k1); v(b2, w1, -1, k1); };
    if (lamp > 0.15) { const y = TOWER_TOP[0], a = t * 0.42, E = this.eye.E; for (const s of [0, Math.PI]) { const d = [Math.cos(a + s), -0.035, Math.sin(a + s)], from = [TOWER[0], y, TOWER[1]], to = from.map((v, i) => v + d[i] * 120), side = norm(cross(d, norm(from.map((v, i) => E[i] - v)))), near = dot(d, norm(E.map((v, i) => v - from[i]))), face = Math.pow(Math.max(0, near), 8), dim = 0.34 * (1 - 0.75 * Math.max(0, near)), mid = from.map((v, i) => v + d[i] * 46), warmth = mix3([1, 0.9, 0.78], L.theme[0], 0.45); quad(from, mid, 0.9, 5.6, side, warmth, dim * lamp, dim * 0.36 * lamp); quad(mid, to, 5.6, 14, side, warmth, dim * 0.36 * lamp, 0); if (face > 0.02) dot4(from[0], from[1], from[2], 12 + face * 26, mix3([1, 0.9, 0.78], L.theme[0], 0.4), face * 0.8 * lamp); } }
    // the ribbon behind you
    const T = this.trail;
    for (let i = 1; i < T.length; i++) { const p = T[i - 1], q = T[i], k = (z) => z.a * Math.max(0, 1 - z.t / this.life); if (k(p) + k(q) < 0.01 || Math.hypot(p.x - q.x, p.z - q.z) > 9) continue; const col = (z) => { const u = z.t / this.life; return u < 0.5 ? mix3(L.theme[0], L.theme[1], u * 2) : mix3(L.theme[1], L.theme[2], u * 2 - 1); }; for (const [h, w] of [[1.1, 0.5], [3.1, 0.95]]) { const v = (z, s) => { const o = col(z); S.push(z.x, z.y + h + s * w * (1 - (z.t / this.life) * 0.5), z.z, s, o[0], o[1], o[2], k(z) * 1.5); }; v(p, -1); v(p, 1); v(q, 1); v(p, -1); v(q, 1); v(q, -1); } }
    const gl = this.gl;
    for (const k of ['box', 'tube']) { const M = this.moving[k], d = this.live[k]; M.n = Math.min(d.n, k === 'box' ? 420 : 8); gl.bindBuffer(gl.ARRAY_BUFFER, M.b); gl.bufferSubData(gl.ARRAY_BUFFER, 0, new Float32Array(d.d.slice(0, M.n * FLOATS))); }
    for (const q of [this.points, this.sheets]) { q.n = Math.min(q.d.length / 8, q.max); gl.bindBuffer(gl.ARRAY_BUFFER, q.b); if (q.n) gl.bufferSubData(gl.ARRAY_BUFFER, 0, new Float32Array(q.d.slice(0, q.n * 8))); }
  }
  parts(program, extra) { const gl = this.gl; for (const m of [...this.still, this.moving.box, this.moving.tube]) { if (!m.n) continue; this.use(program, { ...extra, uKind: m.kind }); gl.bindVertexArray(m.vao); gl.drawArraysInstanced(gl.TRIANGLES, 0, m.verts, m.n); } }
  solid(extra) {
    const gl = this.gl;
    this.parts('part', extra);
    this.use('land', extra); gl.bindVertexArray(this.land.vao); gl.drawElements(gl.TRIANGLES, this.land.n, gl.UNSIGNED_INT, 0);
  }
  shine(extra) {
    const gl = this.gl;
    gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE); gl.depthMask(false);
    if (this.sheets.n) { this.use('beam', extra); gl.bindVertexArray(this.sheets.vao); gl.drawArrays(gl.TRIANGLES, 0, this.sheets.n); }
    if (this.points.n) { this.use('glow', extra); gl.bindVertexArray(this.points.vao); gl.drawArrays(gl.POINTS, 0, this.points.n); }
    gl.disable(gl.BLEND); gl.depthMask(true);
  }
  draw() {
    const s = this.stage;
    if (this.lost || !s || !s.W || !this.eye || this.canvas.parentNode === null || !this.ready) return;
    const W = s.VW || s.W, H = this.tall || s.VH || s.H;
    if (this.w !== W || this.h !== H || this.scaled !== this.scale) { this.resize(W, H); this.scaled = this.scale; }
    const l = s.lighting.p;
    this.clock = turn((this.clock / 24) * 6.283185, (l.ClockTime / 24) * 6.283185, 0.12) / 6.283185 * 24;
    const bright = clamp(l.Brightness / 1.2, 0.05, 4) ** 0.55 * (1 + clamp(l.ExposureCompensation, -3, 3) * 0.3);
    this.render({ w: this.canvas.width, h: this.canvas.height, k: this.canvas.width / W, view: { cx: s.view.cx + (s.ox || 0), cy: s.view.cy + (s.oy || 0), k: s.view.k }, eye: this.eye, look: this.look1, clock: ((this.clock % 24) + 24) % 24, bright, fogEnd: clamp(l.FogEnd, 20, 100000), shadows: l.GlobalShadows !== false, slot: 'main' });
    if (this.onFirst) { this.onFirst(); this.onFirst = null; }
  }
  render({ w, h, k, view, eye, look, clock, bright = 1, fogEnd = 5000, shadows = true, slot }) {
    const gl = this.gl, T = this.target(w, h, slot), { E, F, R, U } = eye, K = view.k * k, cx = view.cx * k, cy = view.cy * k;
    const near = 0.6, far = 1100, proj = new Float32Array([(2 * K) / w, 0, 0, 0, 0, (2 * K) / h, 0, 0, 1 - (2 * cx) / w, (2 * cy) / h - 1, (far + near) / (near - far), -1, 0, 0, (2 * far * near) / (near - far), 0]);
    const u = (this.u = this.daylight(clock, look, bright)), VP = m4(proj, view4(E, R, U, F));
    Object.assign(u, { uSee: [this.you.x, this.you.y + 3.2, this.you.z, this.seeing || 0], uTheme: new Float32Array(look.theme.flat()), uTime: this.time, uEye: E, uMirror: 0, uFog: 0.0021, uFogEnd: Math.max(fogEnd, 30), uShadowOn: shadows ? 1 : 0, uPaint: this.paint, uHeight: this.height, uShadow: this.shadow, uWho: [this.you.x, this.you.z, 0], uView: [w, h], uReflOn: T.mirror ? 1 : 0, uRefl: T.mirror ? T.mirror.t : this.height, uMet: new Float32Array(this.meteors.flat()) });
    this.gather();
    // from the light
    const key = u.uKey, up = Math.abs(key[1]) > 0.95 ? [1, 0, 0] : [0, 1, 0], r = norm(cross(up, key)), v = cross(key, r), q = 47, sv = view4(key.map((x) => x * 70), r, v, key.map((x) => -x)), ortho = new Float32Array([1 / q, 0, 0, 0, 0, 1 / q, 0, 0, 0, 0, -2 / 150, 0, 0, 0, -1, 1]);
    u.uSun = m4(ortho, sv);
    gl.enable(gl.DEPTH_TEST); gl.depthFunc(gl.LEQUAL); gl.disable(gl.CULL_FACE); gl.disable(gl.BLEND); gl.depthMask(true);
    if (shadows) {
      gl.bindFramebuffer(gl.FRAMEBUFFER, this.shadowF); gl.viewport(0, 0, 2048, 2048); gl.clear(gl.DEPTH_BUFFER_BIT);
      gl.enable(gl.POLYGON_OFFSET_FILL); gl.polygonOffset(1.6, 3);
      for (const m of [...this.still, this.moving.box, this.moving.tube]) { if (!m.n) continue; this.use('partShadow', { uVP: u.uSun, uKind: m.kind }); gl.bindVertexArray(m.vao); gl.drawArraysInstanced(gl.TRIANGLES, 0, m.verts, m.n); }
      this.use('landShadow', { uVP: u.uSun }); gl.bindVertexArray(this.land.vao); gl.drawElements(gl.TRIANGLES, this.land.n, gl.UNSIGNED_INT, 0);
      gl.disable(gl.POLYGON_OFFSET_FILL);
    }
    // upside down, for the water
    if (T.mirror) {
      const flip = new Float32Array([1, 0, 0, 0, 0, -1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1]), MVP = m4(VP, flip), me = { uVP: MVP, uMirror: 1, uSee: [0, 0, 0, 0], uEye: [E[0], -E[1], E[2]], uShadowOn: 0, uPx: (K * T.mirror.h) / h };
      gl.bindFramebuffer(gl.FRAMEBUFFER, T.mirror.f); gl.viewport(0, 0, T.mirror.w, T.mirror.h); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
      this.solid(me);
      this.shine(me);
    }
    gl.bindFramebuffer(gl.FRAMEBUFFER, T.main); gl.viewport(0, 0, w, h); gl.clearColor(0, 0, 0, 1); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
    const me = { uVP: VP, uPx: K };
    this.solid(me);
    this.use('grass', me); gl.bindVertexArray(this.grass.vao); gl.drawArraysInstanced(gl.TRIANGLES, 0, 9, this.grass.n);
    this.use('sea', me); gl.bindVertexArray(this.sea.vao); gl.drawArrays(gl.TRIANGLES, 0, this.sea.n);
    const mr = norm(cross([0, 1, 0], u.uMoonDir.map((x) => -x))), mu = cross(u.uMoonDir.map((x) => -x), mr);
    this.use('sky', { uF: F, uR: R, uU: U, uLens: [w / 2 / K, h / 2 / K, (w / 2 - cx) / K, (cy - h / 2) / K], uMR: mr, uMU: mu, uBig: 0.074 }); gl.bindVertexArray(this.empty); gl.drawArrays(gl.TRIANGLES, 0, 3);
    this.shine(me);
    gl.bindFramebuffer(gl.READ_FRAMEBUFFER, T.main); gl.bindFramebuffer(gl.DRAW_FRAMEBUFFER, T.flat.f); gl.blitFramebuffer(0, 0, w, h, 0, 0, w, h, gl.COLOR_BUFFER_BIT, gl.NEAREST);
    gl.disable(gl.DEPTH_TEST); gl.bindVertexArray(this.empty);
    const pass = (name, to, x) => { gl.bindFramebuffer(gl.FRAMEBUFFER, to ? to.f : null); gl.viewport(0, 0, to ? to.w : w, to ? to.h : h); this.use(name, x); gl.drawArrays(gl.TRIANGLES, 0, 3); };
    const B = T.bloom;
    if (B.length) {
      pass('bright', B[0], { uTex: T.flat.t, uStep: [0.5 / w, 0.5 / h] });
      for (let i = 1; i < B.length; i++) pass('down', B[i], { uTex: B[i - 1].t, uStep: [0.5 / B[i - 1].w, 0.5 / B[i - 1].h] });
      gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE);
      for (let i = B.length - 1; i > 0; i--) pass('up', B[i - 1], { uTex: B[i].t, uStep: [0.5 / B[i].w, 0.5 / B[i].h] });
      gl.disable(gl.BLEND);
    }
    pass('last', null, { uTex: T.flat.t, uBloom: B.length ? B[0].t : T.flat.t });
    gl.bindVertexArray(null);
  }
  // a still picture into a 2D canvas, for the theme cards
  postcard(canvas, theme, o = {}) {
    if (this.lost) return;
    while (this.step());
    const w = canvas.width, h = canvas.height, cv = this.canvas, was = [cv.width, cv.height], yaw = o.yaw === undefined ? 0.1 : o.yaw, pitch = o.pitch === undefined ? 0.15 : o.pitch, k = h * (o.k || 1.4), d = (k * 80) / (w * (o.fill || 0.95));
    if (cv.width < w || cv.height < h) { cv.width = Math.max(cv.width, w); cv.height = Math.max(cv.height, h); this.w = 0; }
    const cp = Math.cos(pitch), F = [-Math.sin(yaw) * cp, -Math.sin(pitch), -Math.cos(yaw) * cp], R = [Math.cos(yaw), 0, -Math.sin(yaw)], U = cross(R, F), E = [-F[0] * d, 5 - F[1] * d, -F[2] * d], old = this.eye, st = this.stage;
    this.eye = { E, F, R, U };
    this.render({ w, h, k: 1, view: { cx: w * (o.x === undefined ? 0.5 : o.x), cy: h * (o.y === undefined ? 0.66 : o.y), k }, eye: this.eye, look: this.look(theme), clock: o.clock === undefined ? 23.6 : o.clock, slot: 'card' });
    canvas.getContext('2d').drawImage(cv, 0, cv.height - h, w, h, 0, 0, w, h);
    this.eye = old || this.eye;
    this.stage = st;
    // it was painted into a corner of the big picture, so that one has to be painted again while somebody can see it
    const at = old && cv.parentNode && cv.getBoundingClientRect();
    if (at && at.width > 0 && at.bottom > 0 && at.top < innerHeight) this.draw();
    return was;
  }
  // where a point of the page meets the ground
  pick(px, py) {
    const v = this.stage.view, { E, F, R, U } = this.eye, d = norm(F.map((f, i) => f + (R[i] * (px - v.cx)) / v.k + (U[i] * (v.cy - py)) / v.k));
    let t = 2;
    for (let i = 0; i < 400; i++) { const x = E[0] + d[0] * t, y = E[1] + d[1] * t, z = E[2] + d[2] * t, h = floor(x, z); if (y < h) return h > 0.5 ? [x, z] : null; if (t > 420) return null; t += Math.max(0.15, (y - h) * 0.45); }
    return null;
  }
}
