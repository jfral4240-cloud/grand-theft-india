// The 3D view, part 1: the renderer. Everything in js/3d/ hangs off one global, V3.
// The game itself still thinks in its own flat map (x east, y south, 100 pixels to a metre). The 3D view reads the
// same data and draws it as a world: three(x, y, z) = (game x / 100, height, game y / 100).
// This file: the WebGL canvas, the light of the day (sun, moon, sky, haze), shadows, the light map that lamps,
// headlights and fires are thrown into, the shared "city" shader, and the final picture (ambient occlusion, bloom,
// tone mapping). It is built on three.js (js/3d/three.min.js, MIT licence).
if(typeof THREE!=='undefined')V3=(()=>{
const T=THREE,U=.01;
const V={T,U,on:false,ok:false,recording:false,painting:false,pre(){},begin(){return false},warm(){},scene:null,cam:null,frame:0,time:0,dt:0,area:null};
// ---------- quality: what is drawn, never how sharp it is ----------
const Q={
 lowest:{name:'LOWEST',half:1,px:2.1e6,msaa:0,ao:0,refl:0,sh:1024,shFar:1024,far:130,near:17,people:32,ground:256,gk:.8,gmin:1,bloom:3},   // only AUTO goes this far down
 low:{name:'LOW',px:2.1e6,msaa:0,ao:0,refl:0,sh:1024,shFar:1024,far:170,near:22,people:45,ground:256,gk:.9,gmin:1,bloom:4},
 medium:{name:'MEDIUM',px:2.6e6,msaa:2,ao:0,refl:.4,sh:2048,shFar:1024,far:250,near:32,people:70,ground:384,gk:1,gmin:1,bloom:5},
 high:{name:'HIGH',px:3.7e6,msaa:4,ao:1,refl:.5,sh:2048,shFar:2048,far:360,near:44,people:95,ground:512,gk:1,gmin:0,bloom:5},
 ultra:{name:'ULTRA',px:8.4e6,msaa:4,ao:1,refl:.7,sh:4096,shFar:2048,far:520,near:70,people:130,ground:512,gk:1.2,gmin:0,bloom:6}};
V.Q=Q;V.q=Q.high;
// how much the city may take up (bytes), beyond what is in view: less on a computer with little memory. navigator.deviceMemory counts in GB and never says more than 8
V.small=(navigator.deviceMemory||(typeof matchMedia==='function'&&matchMedia('(pointer:coarse)').matches?4:8))<=4;   // (iPhones and iPads do not say)
V.room={ground:V.small?56e6:110e6,blocks:V.small?40e6:90e6};
// ---------- uniforms every material shares ----------
const u=V.u={uTime:{value:0},uNight:{value:0},uSunDir:{value:new T.Vector3(.4,.8,.3)},uSunCol:{value:new T.Color(3,2.6,2.2)},
 uAmbSky:{value:new T.Color(.5,.6,.8)},uAmbGnd:{value:new T.Color(.3,.25,.2)},uZen:{value:new T.Color(.2,.4,.8)},uHor:{value:new T.Color(.9,.9,.9)},uGlow:{value:new T.Color(1,.8,.5)},
 uFog:{value:new T.Vector4(.0035,.02,0,1)},uLamp:{value:null},uLampBox:{value:new T.Vector4(0,0,1/128,1)},uCut:{value:new T.Vector4(0,0,0,0)},uGone:{value:[0,1,2,3,4,5].map(()=>new T.Vector4(0,0,1,0))},uSoft:{value:0},uGoneN:{value:0},uPix:{value:.0006},uNoise:{value:null},uTex:{value:null},uIndoor:{value:0},
 uPL:{value:Array.from({length:14},()=>new T.Vector4())},uPC:{value:Array.from({length:14},()=>new T.Vector4())},uPN:{value:0},uKey:{value:0},uRefl:{value:null},uReflM:{value:new T.Matrix4()},uReflK:{value:0},uReflP:{value:new T.Vector4(0,1,0,0)}};
// ---------- shader pieces ----------
const COMMON=`
uniform float uTime,uNight,uIndoor;uniform vec3 uSunDir,uSunCol,uAmbSky,uAmbGnd,uZen,uHor,uGlow;uniform vec4 uFog,uLampBox,uCut,uGone[6];uniform int uGoneN;uniform sampler2D uLamp,uNoise;
float ign(vec2 p){return fract(52.9829189*fract(dot(p,vec2(.06711056,.00583715))));}
float h11(float p){return fract(sin(p*127.1)*43758.5453);}
float h21(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
vec3 skyCol(vec3 d){float h=max(d.y,0.),s=max(dot(d,uSunDir),0.);vec3 c=mix(uHor,uZen,pow(h,.35));
 float lo=1.-smoothstep(0.,.5,h);c+=uGlow*(pow(s,5.)*.30*(.35+.65*lo)+pow(s,48.)*.35);return c;}
vec3 fogIt(vec3 c,vec3 w){vec3 r=w-cameraPosition;float d=length(r);vec3 v=r/max(d,.001);
 float hf=exp(-max(w.y+cameraPosition.y,0.)*.5*uFog.y);float f=1.-exp(-pow(d*uFog.x,1.35)*hf);f=min(f,uFog.w);
 vec3 dd=normalize(vec3(v.x,max(v.y,.0)*.6+.015,v.z));return mix(c,skyCol(dd)*.92+vec3(.16,.085,.035)*uNight*smoothstep(.55,1.,f)*exp(-max(v.y,0.)*9.),f);}   // far away the night haze has the city's own glow in it, like the sky behind it
vec3 lampAt(vec3 w){vec2 q=(w.xz-uLampBox.xy)*uLampBox.z+.5;if(q.x<=0.||q.y<=0.||q.x>=1.||q.y>=1.)return vec3(0.);
 vec2 e=min(q,1.-q);float k=smoothstep(0.,.06,min(e.x,e.y));vec3 c=texture2D(uLamp,q).rgb*k*uLampBox.w;float m=max(c.r,max(c.g,c.b));if(m>.9)c*=(.9+(m-.9)/(1.+(m-.9)*.85))/m;return c;}   // where many lamps overlap, nothing burns out
`;
const SHADOW=`
#ifdef USE_SHADOWMAP
uniform sampler2DShadow directionalShadowMap[NUM_DIR_LIGHT_SHADOWS];uniform mat4 directionalShadowMatrix[NUM_DIR_LIGHT_SHADOWS];
struct DirectionalLightShadow{float shadowIntensity;float shadowBias;float shadowNormalBias;float shadowRadius;vec2 shadowMapSize;};
uniform DirectionalLightShadow directionalLightShadows[NUM_DIR_LIGHT_SHADOWS];
vec2 vog(int i,float n,float phi){float r=sqrt((float(i)+.5)/n),t=float(i)*2.39996323+phi;return vec2(cos(t),sin(t))*r;}
float pcf(sampler2DShadow m,vec3 c,vec2 tx,float phi){float s=0.;for(int i=0;i<6;i++)s+=texture(m,vec3(c.xy+vog(i,6.,phi)*tx,c.z));return s/6.;}
#endif
float sunShadow(vec3 w,vec3 n){
#ifdef USE_SHADOWMAP
 float phi=ign(gl_FragCoord.xy)*6.2831853;float nl=clamp(1.-dot(n,uSunDir),.15,1.);
 vec4 a=directionalShadowMatrix[0]*vec4(w+n*.035*nl,1.);vec3 p=a.xyz/a.w;vec2 e=abs(p.xy-.5)*2.;float m=max(e.x,e.y);
 float near=1.,far=1.;float k=smoothstep(.86,.98,m);
 if(m<1.&&p.z<1.)near=pcf(directionalShadowMap[0],vec3(p.xy,p.z-.0004),directionalLightShadows[0].shadowRadius/directionalLightShadows[0].shadowMapSize,phi);else k=1.;
 if(uIndoor>.5)return m<1.&&p.z<1.?near:0.;
 #if NUM_DIR_LIGHT_SHADOWS > 1
 if(k>0.){vec4 b=directionalShadowMatrix[1]*vec4(w+n*.22*nl,1.);vec3 q=b.xyz/b.w;vec2 g=abs(q.xy-.5)*2.;float z=max(g.x,g.y);
  if(z<1.&&q.z<1.){far=pcf(directionalShadowMap[1],vec3(q.xy,q.z-.0006),directionalLightShadows[1].shadowRadius/directionalLightShadows[1].shadowMapSize,phi);far=mix(far,1.,smoothstep(.85,1.,z));}}
 #endif
 return mix(near,far,k);
#else
 return 1.;
#endif
}
// in a room the second shadow map belongs to the main lamp
float keyShadow(vec3 w,vec3 n,vec3 l){
#if defined(USE_SHADOWMAP) && NUM_DIR_LIGHT_SHADOWS > 1
 vec4 b=directionalShadowMatrix[1]*vec4(w+n*.018+l*.03,1.);if(b.w<=0.)return 1.;vec3 q=b.xyz/b.w;vec2 g=abs(q.xy-.5)*2.;float z=max(g.x,g.y);if(z>=1.||q.z>=1.)return 1.;
 return mix(pcf(directionalShadowMap[1],q,directionalLightShadows[1].shadowRadius/directionalLightShadows[1].shadowMapSize,ign(gl_FragCoord.xy)*6.2831853),1.,smoothstep(.88,1.,z));
#else
 return 1.;
#endif
}
`;
// one lighting model for everything: sun with shadows, sky and ground bounce, lamps from the light map, a glossy layer
const LIGHT=`
uniform vec4 uPL[14],uPC[14];uniform int uPN;uniform float uKey,uReflK;uniform sampler2D uRefl;uniform mat4 uReflM;uniform vec4 uReflP;
// what a polished floor shows: the room drawn from under it (V.draw), a little out of focus the duller the polish
vec3 floorMirror(vec3 w,float gloss){vec4 q=uReflM*vec4(w,1.);vec2 p=q.xy/q.w;vec2 z=texture2D(uNoise,w.xz*.9).gb-.5;p+=z*.006*uReflP.y;float a=ign(gl_FragCoord.xy)*6.2831853,r=mix(.020,.0012,smoothstep(.15,.95,gloss))*mix(.35,1.,uReflP.y);vec3 c=vec3(0.);for(int i=0;i<6;i++){float t=float(i)*2.39996+a;c+=min(texture2D(uRefl,p+vec2(cos(t),sin(t)*1.7)*r*sqrt((float(i)+.5)/6.)).rgb,vec3(6.));}return c/6.;}
// inside: up to 14 lamps (place + reach, colour + kind; kind 1 is a whole ceiling of light from one way), the first with real shadows; daylight from windows
vec3 inRoom(vec3 alb,vec3 n,vec3 w,vec3 v,float ao,float gloss,float f0,float wrap,vec3 sun,vec3 amb,float sh){
 if(gloss>.97&&uReflK>0.&&uReflP.y<.5&&abs(dot(uReflP.xyz,w)+uReflP.w)<.02&&dot(n,uReflP.xyz)>.95)return floorMirror(w,1.)*vec3(.88,.92,.91)+amb*.012;   // a looking glass
 vec3 D=sun+amb*ao,S=vec3(0.);float fr=f0+(1.-f0)*pow(1.-max(dot(n,v),0.),5.);
 for(int i=0;i<14;i++){if(i>=uPN)break;vec3 l=uPL[i].xyz-w;float e=length(l),a;if(uPC[i].a>.5){l=normalize(uPL[i].xyz);a=1.;}else{if(e>uPL[i].w)continue;l/=max(e,.001);float q=e/uPL[i].w;a=1.-q*q;a=a*a/(1.+.42*e*e);}
  float c=dot(n,l),k=max((c+.18+wrap)/(1.18+wrap),0.);if(i==0&&uKey>.5&&k>0.)k*=mix(.10,1.,keyShadow(w,n,l));
  D+=uPC[i].rgb*(a*k*(.5+.5*ao));
  if(gloss>0.&&c>0.){vec3 h=normalize(l+v);S+=uPC[i].rgb*(a*pow(max(dot(n,h),0.),mix(14.,240.,gloss))*mix(.5,7.,gloss)*ao);}}
 vec3 c=alb*D;
 if(gloss>0.){vec3 r=reflect(-v,n);vec3 env=mix(uAmbGnd*.8,uAmbSky*1.3,smoothstep(-.5,.7,r.y));if(uReflK>0.&&abs(dot(uReflP.xyz,w)+uReflP.w)<.04&&dot(n,uReflP.xyz)>.9){env=mix(env,floorMirror(w,gloss)/max(ao,.3),uReflK);S*=1.-.75*uReflK;}c=mix(c,env*ao,fr*gloss)+S*fr+uSunCol*pow(max(dot(n,normalize(uSunDir+v)),0.),mix(24.,420.,gloss))*mix(.6,9.,gloss)*sh*fr;}
 return c;}
float gSh=1.;   // how much sun got through at the last place lit
vec3 lit(vec3 alb,vec3 n,vec3 w,vec3 v,float ao,float gloss,float f0,float wrap){
 float nl=dot(n,uSunDir);float d=max((nl+wrap)/(1.+wrap),0.);float sh=d>0.?sunShadow(w,n):uIndoor>.5?0.:1.;gSh=sh*step(0.,nl);
 vec3 amb=mix(uAmbGnd,uAmbSky,n.y*.5+.5);
 if(uIndoor>.5)return inRoom(alb,n,w,v,ao,gloss,f0,wrap,uSunCol*d*sh,amb,sh);
 vec3 L=lampAt(w);float hf=smoothstep(9.,0.,w.y)*(.62+.38*abs(n.y));
 vec3 c=alb*(uSunCol*d*sh+amb*ao+L*hf*(.55+.45*ao));
 if(gloss>0.){vec3 r=reflect(-v,n);float fr=f0+(1.-f0)*pow(1.-max(dot(n,v),0.),5.);
  vec3 env=skyCol(normalize(vec3(r.x,abs(r.y)+.02,r.z)));float up=smoothstep(-.12,.10,r.y);env=mix(uAmbGnd*.55+uHor*.10,env,up);
  vec3 hv=normalize(uSunDir+v);float sp=pow(max(dot(n,hv),0.),mix(24.,420.,gloss))*mix(.6,9.,gloss)*sh;
  c=mix(c,env*mix(.7,1.,ao),fr*gloss)+uSunCol*sp*fr*step(0.,nl)+L*pow(max(n.y,0.),2.)*gloss*.06;}
 return c;}
`;
V.glsl={COMMON,SHADOW,LIGHT};
// ---------- making materials ----------
const lightU=()=>T.UniformsUtils.clone(T.UniformsLib.lights);
V.mat=o=>{const m=new T.ShaderMaterial({uniforms:{...lightU(),...u,...(o.u||{})},lights:true,vertexShader:COMMON.replace(/uniform sampler2D[^;]*;/,'uniform sampler2D uNoise;').replace(/vec3 lampAt[\s\S]*$/,'')+(o.vs||''),
 fragmentShader:COMMON+SHADOW+LIGHT+(o.fs||''),defines:o.def||{},side:o.side??T.FrontSide,transparent:!!o.transparent,depthWrite:o.depthWrite??true,depthTest:o.depthTest??true,blending:o.blending??T.NormalBlending});
 if(o.polygonOffset){m.polygonOffset=true;m.polygonOffsetFactor=o.polygonOffset;m.polygonOffsetUnits=o.polygonOffset*2}
 m.toneMapped=false;m.alphaToCoverage=!!o.a2c;return m};
// ---------- the city material: geometry with a texture layer, a tint and a flag per vertex ----------
// aC: tint rgb + occlusion. aM: texture layer, flag, seed, extra. Flags: 0 plain, 1 facade with windows (texture alpha: 0 = glass),
// 2 lit sign or lamp, 3 glass or gloss paint, 4 leaves, 5 cloth, 6 metal, 7 always bright, 9 polished metal (vehicles only)
const CITY_VS=`
uniform float uPix;varying float vT;
attribute vec4 aC,aM;varying vec3 vW,vN;varying vec2 vUv;varying vec4 vC;flat varying vec4 vM;
#ifdef CAR
attribute vec4 iP,iQ;flat varying float vE;
vec3 lin(vec3 c){return c*(c*(c*.305306+.682171)+.012523);}
#endif
void main(){vec4 p=vec4(position,1.);vec3 n=normal;vC=vec4(aC.rgb*(aC.rgb*(aC.rgb*.305306+.682171)+.012523),aC.a);vM=aM;vUv=uv;vT=1.;
#ifdef USE_INSTANCING
 p=instanceMatrix*p;n=mat3(instanceMatrix)*n;
#endif
#ifndef CAR
 if(aM.y>15.5){vM.y-=16.;float r=aM.z/1000.,k=max(0.,-(viewMatrix*modelMatrix*p).z*uPix-r);p.xyz+=n*k;vT=r/(r+k);}   // wires, rails and posts far off: a pixel wide and fainter, in place of a row of dots
#endif
#ifdef CAR
 // aM.z says what a corner belongs to: 1 paint, 2 second colour, 3 brake lamp, 4 headlamp, 5 and 6 indicators, 7 and 8 the police light bar, 9 darker paint, 10 always lit
 {int m=int(aM.z+.5),st=int(iQ.a+.5);vE=0.;if(m==1)vC.rgb*=lin(iP.rgb);else if(m==2)vC.rgb*=lin(iQ.rgb);else if(m==9)vC.rgb*=lin(iP.rgb)*.42;
  else if(m==3)vE=(st&1)!=0?1.6:uNight*.55;else if(m==4)vE=(st&32)!=0?2.6:uNight*2.6;else if(m==5)vE=(st&2)!=0?2.2:0.;else if(m==6)vE=(st&4)!=0?2.2:0.;else if(m==7)vE=(st&8)!=0?5.:.08;else if(m==8)vE=(st&16)!=0?5.:.08;else if(m==10)vE=1.6;
  if((st&64)!=0){vC.rgb=vec3(.022,.018,.015)*(.6+vC.g);vE=0.;vM.w*=.15;}}
#endif
 float f=vM.y;
 if(f>3.5&&f<5.5){vec4 q=modelMatrix*p;float a=f<4.5?.035:.09;float k=aM.w/255.;float t=uTime*(f<4.5?1.3:2.1);
  vec3 s=vec3(sin(t+q.x*1.7+q.z*.9)+sin(t*2.3+q.z*2.1)*.5,sin(t*1.7+q.x*2.)*.3,cos(t*.9+q.z*1.6+q.x*.7));p.xyz+=s*a*k;}
 vec4 w=modelMatrix*p;vW=w.xyz;vN=normalize(mat3(modelMatrix)*n);gl_Position=projectionMatrix*viewMatrix*w;}
`;
const CITY_FS=`
precision highp sampler2DArray;uniform sampler2DArray uTex;varying float vT;uniform float uSoft;
varying vec3 vW,vN;varying vec2 vUv;varying vec4 vC;flat varying vec4 vM;
#ifdef CAR
flat varying float vE;
#endif
void main(){
 float f=vM.y;vec4 t=texture(uTex,vec3(vUv,vM.x));vec3 n=normalize(vN+vec3(0.,1e-5,0.));if(!gl_FrontFacing&&(f<3.5||f>4.5))n=-n;
 if(f<.5&&vM.w>200.){float k=smoothstep(.44,.56,texture2D(uNoise,vW.xz*.09+vW.y*vec2(.11,.07)).r);if(k>0.)t=mix(t,texture(uTex,vec3(vUv.yx*vec2(.83,-.83)+vec2(.37,.71),vM.x)),k);}
 float cov=1.;
#ifdef HOLES
 // leaves, fences and grilles: smooth edges close by, and far away, where the holes run together, a matching share of the pixel
 if((f>3.5&&f<4.5)||f>7.5){vec2 a=dFdx(vUv)*512.,b=dFdy(vUv)*512.;float lod=.5*log2(max(dot(a,a),dot(b,b))+1e-6),run=smoothstep(f>7.5?2.2:3.2,f>7.5?4.2:5.2,lod);
  cov=mix(clamp((t.a-.42)/max(fwidth(t.a),.02)+.5,0.,1.),clamp(t.a*1.3,0.,1.),run);if(uSoft>.5){if(cov<.15)discard;cov=max(cov,.27);}else if(cov<mix(.5,.15+.7*ign(gl_FragCoord.xy),run))discard;}
#else
 if((f>3.5&&f<4.5)||f>7.5){if(t.a<.42)discard;}
#endif
 if(uCut.w>.0){vec3 a=cameraPosition,b=uCut.xyz-a;float L=length(b);vec3 d=b/L;vec3 r=vW-a;float s=dot(r,d);if(s>0.&&s<L-.55){float q=length(r-d*s);float R=uCut.w*mix(.35,1.,s/L);if(q<R&&ign(gl_FragCoord.xy)>smoothstep(R*.45,R,q))discard;}}
 for(int i=0;i<6;i++){if(i>=uGoneN)break;vec4 g=uGone[i];vec2 d=vW.xz-g.xy;float l=length(g.zw);vec2 u=g.zw/l;if(vW.y>.03&&vW.y<2.9&&abs(dot(d,u))<l&&abs(d.y*u.x-d.x*u.y)<.62)discard;}   // a stall that has just been smashed, until its block is built again
 vec3 v=normalize(cameraPosition-vW);float ao=vC.a;vec3 alb=t.rgb*vC.rgb;
 float big=texture2D(uNoise,vW.xz*.021+vW.y*.017).r;if(f<1.5)alb*=.86+.28*big;
 vec3 em=vec3(0.);float gloss=0.,f0=.04,wrap=0.;
 if(f>.5&&f<1.5){float g=min((1.-t.a)*1.45,1.);           // a wall with windows in it
  if(g>.02){vec2 cell=floor(vUv);float h=h21(cell+vM.z*7.31),h2=h21(cell.yx+vM.z*3.17+11.);
   vec3 gl=mix(vec3(.05,.06,.07),alb,.25);gl=mix(gl,vec3(.42,.36,.28)*(.5+h2),step(.62,h)*.5);
   alb=mix(alb,gl,g);gloss=g*.85;f0=.10;
   float on=step(1.-.62*uNight,h)*uNight;vec3 lc=mix(vec3(1.,.66,.30),h2<.25?vec3(.65,.85,1.):vec3(1.,.82,.52),h2);
   em=lc*on*g*(.55+.9*h2)*(vM.w/255.*1.6+.35);}}
 else if(f>1.5&&f<2.5){em=alb*(vM.w/255.*2.4)*mix(.12,1.,uNight);}
 else if(f>2.5&&f<3.5){gloss=vM.w/255.;f0=.09;}
 else if(f>3.5&&f<4.5){wrap=.55;ao*=.9;}
 else if(f>4.5&&f<5.5){wrap=.4;}
 else if(f>5.5&&f<6.5){gloss=vM.w>254.5?1.:vM.w/255.*.7;f0=.35;}
 else if(f>6.5&&f<7.5){em=alb*(vM.w/255.*4.);}
#ifdef CAR
 em+=alb*vE;
#endif
 vec3 c=lit(alb,n,vW,v,ao,gloss,f0,wrap)+em;
#ifdef CAR
 if(f>8.5){   // polished metal: it shows what is round it in its own colour, with the dark line along the horizon that chrome has
  vec3 r=reflect(-v,n);float fr=pow(1.-max(dot(n,v),0.),5.),k=vM.w/255.,sp=pow(max(dot(n,normalize(uSunDir+v)),0.),220.);vec3 tint=mix(alb,vec3(1.),fr*.65),env;
  if(uIndoor>.5)env=mix(uAmbGnd*.8,uAmbSky*2.2,smoothstep(-.30,.45,r.y))*(1.+1.6*smoothstep(.60,.92,r.y));
  else{env=mix(uAmbGnd*mix(.30,.75,smoothstep(-.9,-.1,r.y)),skyCol(normalize(vec3(r.x,abs(r.y)+.02,r.z)))*mix(1.05,.55,smoothstep(.15,.85,r.y)),smoothstep(-.04,.06,r.y))+lampAt(vW)*.22;env+=uSunCol*sp*3.5*gSh;}
  c=c*mix(1.,.34,k)+env*(1.-.60*exp(-pow((r.y+.06)*8.,2.)))*tint*k*mix(.5,1.,ao);}
#endif
 if(f>3.5&&f<4.5&&uIndoor<.5)c+=alb*vec3(.95,1.,.55)*uSunCol*(.16+.55*pow(max(dot(-v,uSunDir),0.),3.))*ao*sunShadow(vW,n)*.55;   // sun coming through the leaves
 c=fogIt(c,vW);if(vT<.98&&uIndoor<.5)c=mix(skyCol(-v),c,mix(.42,1.,vT));gl_FragColor=vec4(c,cov);}
`;
V.cityMat=(o={})=>V.mat({vs:CITY_VS,fs:CITY_FS,u:{uTex:u.uTex},...o});
// the same movement in the shadow pass, and holes in leaves
V.cityDepth=()=>{const m=new T.ShaderMaterial({uniforms:{uTime:u.uTime,uTex:u.uTex},side:T.DoubleSide,vertexShader:`uniform float uTime;attribute vec4 aM;varying vec2 vUv;flat varying vec4 vM;
 void main(){vec4 p=vec4(position,1.);vUv=uv;vM=aM;if(vM.y>15.5)vM.y-=16.;
 #ifdef USE_INSTANCING
  p=instanceMatrix*p;
 #endif
  float f=vM.y;if(f>3.5&&f<5.5){vec4 q=modelMatrix*p;float a=f<4.5?.035:.09;float k=aM.w/255.;float t=uTime*(f<4.5?1.3:2.1);p.xyz+=vec3(sin(t+q.x*1.7+q.z*.9)+sin(t*2.3+q.z*2.1)*.5,sin(t*1.7+q.x*2.)*.3,cos(t*.9+q.z*1.6+q.x*.7))*a*k;}
  gl_Position=projectionMatrix*viewMatrix*modelMatrix*p;}`,
 fragmentShader:`precision highp sampler2DArray;uniform sampler2DArray uTex;varying vec2 vUv;flat varying vec4 vM;void main(){float f=vM.y;if((f>3.5&&f<4.5)||f>7.5){if(texture(uTex,vec3(vUv,vM.x)).a<.42)discard;}gl_FragColor=vec4(1.);}`});return m};
// ---------- starting up ----------
let R=null,rt=null,aoRT=null,aoRT2=null,bloomRT=[],lampRT=null,sunN=null,sunF=null,sky=null,W0=0,H0=0;
V.boot=()=>{if(V.ok)return true;const el=document.getElementById('gl');if(!el)return false;
 try{R=new T.WebGLRenderer({canvas:el,antialias:false,alpha:false,depth:false,stencil:false,powerPreference:'high-performance'})}catch(e){return false}
 V.R=R;R.autoClear=false;R.outputColorSpace=T.LinearSRGBColorSpace;R.toneMapping=T.NoToneMapping;R.shadowMap.enabled=true;R.shadowMap.type=T.PCFShadowMap;R.setPixelRatio(1);R.info.autoReset=false;
 el.addEventListener('webglcontextlost',e=>{e.preventDefault();V.lost=true;if(V.onLost)V.onLost()});el.addEventListener('webglcontextrestored',()=>{if(!V.onBack||V.onBack())location.reload()});
 V.scene=new T.Scene();V.scene.matrixWorldAutoUpdate=true;V.cam=new T.PerspectiveCamera(60,16/9,.12,1400);V.cam.matrixAutoUpdate=true;
 sunN=V.sunN=new T.DirectionalLight(0xffffff,1);sunF=V.sunF=new T.DirectionalLight(0xffffff,1);
 for(const [L,r] of [[sunN,1.8],[sunF,1.5]]){L.castShadow=true;L.shadow.radius=r;L.shadow.camera.near=1;L.shadow.camera.far=400;V.scene.add(L,L.target)}
 u.uNoise.value=noiseTex();lampsInit();skyInit();postInit();V.setQuality('low');V.ok=true;return true};
V.setQuality=k=>{const q=V.q=Q[k]||Q.high;V.qk=Q[k]?k:'high';u.uSoft.value=q.msaa>1?1:0;if(!R)return;
 for(const [L,s] of [[sunN,q.sh],[sunF,q.shFar]]){L.shadow.mapSize.set(s,s);if(L.shadow.map){L.shadow.map.dispose();L.shadow.map=null}}
 W0=0;if(V.onQuality)V.onQuality(q)};
function noiseTex(){const n=256,d=new Uint8Array(n*n*4),rn=(a,b,s)=>{const v=Math.sin((a*127.1+b*311.7+s*74.7))*43758.5453;return v-Math.floor(v)};   // smooth noise that tiles: four octaves in r, single octaves in g, b and a
 const oct=(x,y,f,s)=>{const X=x/n*f,Y=y/n*f,i=Math.floor(X),j=Math.floor(Y),a=X-i,b=Y-j,p=a*a*(3-2*a),q=b*b*(3-2*b),w=v=>((v%f)+f)%f;
  return(rn(w(i),w(j),s)*(1-p)+rn(w(i+1),w(j),s)*p)*(1-q)+(rn(w(i),w(j+1),s)*(1-p)+rn(w(i+1),w(j+1),s)*p)*q};
 for(let y=0;y<n;y++)for(let x=0;x<n;x++){const k=(y*n+x)*4;d[k]=255*(oct(x,y,4,1)*.45+oct(x,y,8,2)*.27+oct(x,y,16,3)*.16+oct(x,y,32,4)*.12);d[k+1]=255*oct(x,y,16,5);d[k+2]=255*oct(x,y,32,6);d[k+3]=255*rn(x,y,7)}
 const t=new T.DataTexture(d,n,n,T.RGBAFormat);t.wrapS=t.wrapT=T.RepeatWrapping;t.magFilter=T.LinearFilter;t.minFilter=T.LinearMipmapLinearFilter;t.generateMipmaps=true;t.needsUpdate=true;return t}
// ---------- the time of day ----------
// [minute, zenith rgb, horizon rgb, sun (or moon) rgb, haze]
const DAY=[[0,[.006,.010,.030],[.030,.030,.052],[.10,.13,.22],.0042],[285,[.006,.010,.030],[.030,.030,.052],[.10,.13,.22],.0042],[322,[.035,.050,.13],[.26,.15,.19],[.02,.02,.04],.0046],
 [350,[.08,.12,.28],[.62,.34,.30],[.55,.24,.14],.0050],[385,[.16,.25,.47],[.98,.60,.40],[2.1,1.05,.55],.0050],[430,[.16,.32,.66],[1.0,.80,.60],[3.4,2.3,1.4],.0040],[520,[.13,.34,.80],[.80,.84,.86],[3.9,3.2,2.35],.0032],
 [720,[.105,.31,.80],[.70,.83,.93],[4.2,3.75,3.05],.0028],[930,[.13,.32,.76],[.84,.85,.82],[4.0,3.25,2.35],.0032],[1030,[.20,.31,.58],[1.08,.76,.48],[3.6,2.1,1.1],.0042],[1085,[.17,.20,.42],[1.22,.55,.27],[2.2,.85,.32],.0050],
 [1115,[.10,.11,.27],[.80,.32,.24],[.5,.17,.10],.0050],[1145,[.04,.05,.14],[.24,.14,.20],[.02,.02,.04],.0046],[1200,[.006,.010,.030],[.032,.030,.055],[.10,.13,.22],.0042],[1440,[.006,.010,.030],[.030,.030,.052],[.10,.13,.22],.0042]];
const mix3=(a,b,t)=>a.map((v,i)=>v+(b[i]-v)*t);
V.exposure=1;
function daylight(m,dt){let a=DAY[0],b=DAY[1];for(let i=1;i<DAY.length;i++)if(m<=DAY[i][0]){a=DAY[i-1];b=DAY[i];break}
 const t=(m-a[0])/(b[0]-a[0]||1),z=mix3(a[1],b[1],t),h=mix3(a[2],b[2],t),s=mix3(a[3],b[3],t),fog=a[4]+(b[4]-a[4])*t,moon=m<336||m>1130;
 const nite=u.uNight.value=Math.max(0,Math.min(1,typeof darkness==='function'?darkness(m):0));
 u.uZen.value.setRGB(...z);u.uHor.value.setRGB(...h);u.uSunCol.value.setRGB(...s);
 if(moon)u.uSunDir.value.set(-.42,.80,-.38).normalize();else{const f=(m-336)/(1130-336),g=Math.PI*f,el=Math.max(.075,Math.sin(g)*.92);u.uSunDir.value.set(Math.cos(g),el,.42+.15*Math.sin(g)).normalize()}   // the sun goes round by the south, as it does over Mumbai
 const lum=(z[0]+z[1]+z[2])/3;u.uAmbSky.value.setRGB(z[0]*.75+h[0]*.60+s[0]*.090,z[1]*.66+h[1]*.58+s[1]*.088,z[2]*.52+h[2]*.52+s[2]*.080);u.uAmbGnd.value.setRGB(h[0]*.34+s[0]*.105,h[1]*.30+s[1]*.095,h[2]*.26+s[2]*.080);   // the shade is lit by the sky and by light bouncing off sunny walls and dust
 if(nite>0){u.uAmbSky.value.r+=.020*nite;u.uAmbSky.value.g+=.026*nite;u.uAmbSky.value.b+=.050*nite;u.uAmbGnd.value.r+=.020*nite;u.uAmbGnd.value.g+=.018*nite;u.uAmbGnd.value.b+=.026*nite}
 u.uGlow.value.setRGB(...(moon?[.05,.06,.09]:[s[0]*.30+h[0]*.2,s[1]*.26+h[1]*.1,s[2]*.22]));
 const far=V.q.far;u.uFog.value.set(Math.max(fog,1.25/far),.012,0,1);u.uLampBox.value.w=.25+nite*1.0;
 V.exposure=1.08+.85*nite;V.moon=moon}
V.daylight=daylight;
// ---------- the sky ----------
function skyInit(){const g=new T.BufferGeometry();g.setAttribute('position',new T.BufferAttribute(new Float32Array([-1,-1,1, 3,-1,1, -1,3,1]),3));
 const m=new T.ShaderMaterial({uniforms:{...u,uInv:{value:new T.Matrix4()},uMoon:{value:0},uMtn:{value:0}},depthWrite:false,depthTest:true,vertexShader:`varying vec3 vD;uniform mat4 uInv;void main(){gl_Position=vec4(position.xy,1.,1.);vec4 p=uInv*vec4(position.xy,1.,1.);vD=p.xyz/p.w;}`,
  fragmentShader:COMMON+`varying vec3 vD;uniform float uMoon,uMtn;
  // the great range on the horizon, seen from the hills in the north-east: three rows of summits, every one with a sunny and a shady face
  float mL;
  float tx(vec2 p,float f){return textureLod(uNoise,p*f,max(0.,mL+log2(f))).r;}
  vec3 range(vec3 c,vec3 d,float k){
   float az=atan(d.z,d.x)*.159155,e=d.y/max(length(d.xz),.001),px=max(fwidth(d.y)*1.2,.0005),n=floor(23.+k*9.),s=az*n+k*5.37,cw=6.2831853/n,up=uMtn*smoothstep(-.58,-.40,az)*(1.-smoothstep(.02,.16,az));mL=log2(px*256.);
   float ro=(tx(vec2(az*6.2832,.13+k*.21),1.3)-.5)*.10+(tx(vec2(az*6.2832,.47+k*.21),6.)-.5)*.034;
   vec3 hz=skyCol(vec3(d.x,.03,d.z)),R=normalize(vec3(-d.z,0.,d.x)),F=normalize(vec3(-d.x,0.,-d.z));float b=floor(s*.5)*2.;
   for(int j=0;j<6;j++){float i=j<3?b+float(j)*2.-2.:b+float(j-3)*2.-1.,r1=h11(i*1.7+k*31.3+.3),r2=h11(i*3.1+k*17.7+5.),r3=h11(i*5.3+k*11.9+9.);
    float H=mix(.215,.070,k*.5)+mix(.17,.06,k*.5)*r2*r2,w=.95+r3*.55,u=(s-i-.5-(r1-.5)*.8)/w,y=(H*(1.-pow(abs(u),.90))+ro*mix(1.,.40,k*.5)*smoothstep(0.,.3,abs(u)))*up,cov=smoothstep(-px,px,y-e);
    if(cov>.0){float v=clamp(1.-e/max(H*up,.0001),0.,1.),zg=(tx(vec2(v*H*1.7+r1*9.,r2*7.),2.7)-.5)*1.25*v+(r1-.5)*.55*v,sd=u-zg,a=abs(sd)*w*cw,q=v*H,ac=a*.50-q*.86,al=a*.86+q*.50,m=smoothstep(-.035,.035,sd)*2.-1.;
     float g1=tx(vec2(ac+r1*3.,al*.26+r2),6.),g2=tx(vec2(ac+r2*5.,al*.30+r1),19.);vec3 N=normalize(R*(m*.80+(g1-.5)*1.9+(g2-.5)*1.1)+F*.50+vec3(0.,.42,0.));
     float li=max(dot(N,uSunDir),0.),sn=smoothstep(.30,.42,1.-v+(g1-.5)*.95+(g2-.5)*.70-k*.05);vec3 t=mix(vec3(.20,.195,.21)*(.55+.9*g2),vec3(.84,.88,.95),sn);
     t=t*(uSunCol*.36*li+uAmbSky*(.50+.25*g1));t=mix(t,hz,mix(.44,.12,k*.5)+.5*(1.-smoothstep(0.,.06,e)));c=mix(c,t,cov);}}
   return c;}
  float cl(vec2 p){return texture2D(uNoise,p).r*.62+texture2D(uNoise,p*2.7+.31).r*.26+texture2D(uNoise,p*6.1+.7).r*.12;}
  void main(){vec3 d=normalize(vD);vec3 c=skyCol(vec3(d.x,max(d.y,0.),d.z));
   float s=dot(d,uSunDir);if(uMoon<.5)c+=uSunCol*(smoothstep(.99975,.99990,s)*9.+pow(max(s,0.),900.)*.8);else{float mm=smoothstep(.9990,.9994,s);c=mix(c,vec3(1.5,1.5,1.35)*(.75+.5*texture2D(uNoise,d.xz*9.).r),mm);c+=vec3(.10,.12,.17)*pow(max(s,0.),160.);}
   if(d.y>.0){vec2 p=d.xz/(d.y+.12);float n=cl(p*.055+vec2(uTime*.0011,uTime*.0004));float m=smoothstep(.50,.64,n)*smoothstep(.01,.22,d.y);
    float e=cl(p*.055+vec2(uTime*.0011,uTime*.0004)+uSunDir.xz*.02);float li=clamp((n-e)*3.5+.62,0.,1.);
    vec3 cc=mix(uHor*.60+uZen*.32,uHor*.80+uSunCol*.24,li)+uGlow*pow(max(s,0.),6.)*.5;c=mix(c,cc,m*.90);
    if(uNight>.05){vec3 q=d*170.;vec3 i=floor(q);float r=h11(dot(i,vec3(1.,57.,113.))),tw=.6+.4*sin(uTime*3.+r*90.);float st=smoothstep(.42,.0,length(fract(q)-.5))*step(.9955,r);c+=vec3(.9,.95,1.)*st*uNight*(1.-m)*tw*.9*smoothstep(.02,.3,d.y);}}
   if(uMtn>.01&&d.y>-.01&&d.y<.42)for(float k=0.;k<2.5;k+=1.)c=range(c,d,k);
   c+=vec3(.16,.085,.035)*uNight*exp(-max(d.y,0.)*9.);
   gl_FragColor=vec4(c,1.);}`});
 sky=new T.Mesh(g,m);sky.frustumCulled=false;sky.renderOrder=900;V.sky=sky;V.scene.add(sky)}
// ---------- the light map: lamps, headlights, sirens and fires seen from above ----------
const LM=128,MAXL=1400;let lmScene,lmCam,lmMesh,lmA,lmB,lmC,lmN=0;
function lampsInit(){lampRT=new T.WebGLRenderTarget(640,640,{type:T.HalfFloatType,depthBuffer:false,magFilter:T.LinearFilter,minFilter:T.LinearFilter});u.uLamp.value=lampRT.texture;
 const g=new T.InstancedBufferGeometry();g.setAttribute('position',new T.BufferAttribute(new Float32Array([-1,-1,0,1,-1,0,1,1,0,-1,1,0]),3));g.setIndex([0,1,2,0,2,3]);
 lmA=new T.InstancedBufferAttribute(new Float32Array(MAXL*4),4);lmB=new T.InstancedBufferAttribute(new Float32Array(MAXL*4),4);for(const a of [lmA,lmB])a.setUsage(T.DynamicDrawUsage);g.setAttribute('aA',lmA);g.setAttribute('aB',lmB);
 lmMesh=new T.Mesh(g,new T.ShaderMaterial({uniforms:{uB:u.uLampBox},depthTest:false,depthWrite:false,transparent:true,blending:T.CustomBlending,blendSrc:T.OneFactor,blendDst:T.OneFactor,blendEquation:T.AddEquation,
  vertexShader:`attribute vec4 aA,aB;uniform vec4 uB;varying vec2 q;varying vec3 k;varying float cone;
   void main(){q=position.xy;k=aB.rgb;cone=aB.a>50.?1.:0.;float r=aA.z;vec2 p=position.xy*r;if(cone>.5){p=vec2((position.x*.5+.5)*r,position.y*r*.42);float a=aB.a-100.;p=mat2(cos(a),sin(a),-sin(a),cos(a))*p;}
    vec2 w=aA.xy+p;gl_Position=vec4(((w-uB.xy)*uB.z)*2.,0.,1.);}`,
  fragmentShader:`varying vec2 q;varying vec3 k;varying float cone;void main(){float a;if(cone>.5){float t=q.x*.5+.5;float w=mix(.10,1.,sqrt(t));float s=abs(q.y)/w;a=(1.-smoothstep(.25,1.,s))*smoothstep(0.,.08,t)*pow(1.-t,1.3)*1.7;}else{float r=length(q);a=max(1.-r,0.);a=a*a*(1.+a);}gl_FragColor=vec4(k*a,1.);}`}));
 lmMesh.frustumCulled=false;lmScene=new T.Scene();lmScene.add(lmMesh);lmCam=new T.Camera()}
// a light on the ground at game position (x, y): r in metres, colour in linear rgb; ang given: a headlight's cone that way
// inside a room: a lamp at (x, y) and h metres up, reaching r metres. kind 1: light from a whole ceiling, (x, y, h) is then the way it comes from
V.lampPt=(x,y,h,r,cr,cg,cb,kind=0)=>{const n=u.uPN.value;if(n>=14)return;u.uPL.value[n].set(kind?x:x*U,h,kind?y:y*U,r);u.uPC.value[n].set(cr,cg,cb,kind);u.uPN.value=n+1};
V.light=(x,y,r,cr,cg,cb,ang)=>{if(V.indoor){V.lampPt(x,y,1.5,r*1.4,cr*1.2,cg*1.2,cb*1.2);return}if(lmN>=MAXL)return;const b=u.uLampBox.value,X=x*U,Z=y*U,h=.5/b.z+r;if(Math.abs(X-b.x)>h||Math.abs(Z-b.y)>h)return;const i=lmN++*4;
 lmA.array[i]=X;lmA.array[i+1]=Z;lmA.array[i+2]=r;lmB.array[i]=cr;lmB.array[i+1]=cg;lmB.array[i+2]=cb;lmB.array[i+3]=ang==null?0:100+ang};
V.lightsAt=(x,y)=>{const t=LM/640;u.uLampBox.value.x=Math.round(x*U/t)*t;u.uLampBox.value.y=Math.round(y*U/t)*t;u.uLampBox.value.z=1/LM;lmN=0};
function lampPass(){lmA.needsUpdate=lmB.needsUpdate=true;lmMesh.geometry.instanceCount=lmN;R.setRenderTarget(lampRT);R.setClearColor(0,0);R.clear();if(lmN)R.render(lmScene,lmCam)}
// ---------- the final picture ----------
let pScene,pCam,pMesh,mComp,mDown,mUp,mAO,mBlur;
const fsVS='varying vec2 v;void main(){v=position.xy*.5+.5;gl_Position=vec4(position.xy,0.,1.);}';
function postInit(){pScene=new T.Scene();pCam=new T.Camera();const g=new T.BufferGeometry();g.setAttribute('position',new T.BufferAttribute(new Float32Array([-1,-1,0,3,-1,0,-1,3,0]),3));pMesh=new T.Mesh(g);pMesh.frustumCulled=false;pScene.add(pMesh);
 const M=(uni,fs)=>new T.ShaderMaterial({uniforms:uni,vertexShader:fsVS,fragmentShader:fs,depthTest:false,depthWrite:false});
 mDown=M({t:{value:null},px:{value:new T.Vector2()},th:{value:0}},`varying vec2 v;uniform sampler2D t;uniform vec2 px;uniform float th;
  vec3 s(vec2 o){return min(texture2D(t,v+o*px).rgb,vec3(24.));}
  void main(){vec3 c=s(vec2(0.))*.25+(s(vec2(-1.,-1.))+s(vec2(1.,-1.))+s(vec2(-1.,1.))+s(vec2(1.,1.)))*.125+(s(vec2(-2.,0.))+s(vec2(2.,0.))+s(vec2(0.,-2.))+s(vec2(0.,2.)))*.0625;
   if(th>0.){float l=max(c.r,max(c.g,c.b));c*=max(l-th,0.)/max(l,.0001);}gl_FragColor=vec4(c,1.);}`);
 mUp=M({t:{value:null},b:{value:null},px:{value:new T.Vector2()},k:{value:1}},`varying vec2 v;uniform sampler2D t,b;uniform vec2 px;uniform float k;
  void main(){vec3 c=texture2D(t,v).rgb*.25;for(int i=0;i<4;i++){float a=float(i)*1.5708;vec2 d=vec2(cos(a),sin(a));c+=texture2D(t,v+d*px).rgb*.125;vec2 e=vec2(cos(a+.785),sin(a+.785))*1.414;c+=texture2D(t,v+e*px).rgb*.0625;}gl_FragColor=vec4(texture2D(b,v).rgb+c*k,1.);}`);
 mAO=M({d:{value:null},px:{value:new T.Vector2()},P:{value:new T.Vector4()},nf:{value:new T.Vector2()}},`varying vec2 v;uniform sampler2D d;uniform vec2 px,nf;uniform vec4 P;
  float z(vec2 q){float s=texture2D(d,q).r;return nf.x*nf.y/(nf.y-s*(nf.y-nf.x));}
  vec3 pos(vec2 q){float e=z(q);return vec3((q*2.-1.)*P.xy*e,-e);}
  float ign(vec2 p){return fract(52.9829189*fract(dot(p,vec2(.06711056,.00583715))));}
  void main(){vec3 p=pos(v);float dz=-p.z;if(dz>90.){gl_FragColor=vec4(1.,dz,0.,1.);return;}
   vec3 r=pos(v+vec2(px.x,0.)),l=pos(v-vec2(px.x,0.)),a=pos(v+vec2(0.,px.y)),b=pos(v-vec2(0.,px.y));
   vec3 dx=abs(r.z-p.z)<abs(l.z-p.z)?r-p:p-l,dy=abs(a.z-p.z)<abs(b.z-p.z)?a-p:p-b;vec3 n=normalize(cross(dx,dy));
   float R=.85,o=0.,ph=ign(gl_FragCoord.xy)*6.2832;float sr=clamp(R/(dz*P.y)*.5,.004,.16);
   for(int i=0;i<10;i++){float t=(float(i)+.6)/10.;float g=float(i)*2.39996+ph;vec2 q=v+vec2(cos(g)*P.y/P.x,sin(g))*sr*t;vec3 s=pos(q)-p;float e=length(s);o+=max(dot(s,n)/max(e,.001)-.06-.004*dz,0.)*smoothstep(R*1.6,R*.15,e);}
   float k=clamp(1.-o/10.*2.5,0.,1.);k=mix(k,1.,smoothstep(45.,88.,dz));gl_FragColor=vec4(k,dz,0.,1.);}`);
 mBlur=M({t:{value:null},px:{value:new T.Vector2()}},`varying vec2 v;uniform sampler2D t;uniform vec2 px;void main(){vec2 c=texture2D(t,v).rg;float a=c.r*.03,w=.03;for(int x=-2;x<2;x++)for(int y=-2;y<2;y++){vec2 s=texture2D(t,v+(vec2(float(x),float(y))+.5)*px).rg;float k=exp(-abs(s.g-c.g)*(6./(1.+c.g*.15)));a+=s.r*k;w+=k;}gl_FragColor=vec4(a/max(w,.0001),c.g,0.,1.);}`);
 mComp=M({t:{value:null},b:{value:null},ao:{value:null},uE:{value:1},uAO:{value:0},uB:{value:.1},uT:{value:0},uNight:u.uNight,uFx:{value:new T.Vector4(0,0,0,0)},uSh:{value:0},uAA:{value:0},px:{value:new T.Vector2()},uTint:{value:new T.Vector4(0,0,0,0)}},`varying vec2 v;uniform sampler2D t,b,ao;uniform float uE,uAO,uB,uT,uNight,uSh,uAA;uniform vec2 px;uniform vec4 uFx,uTint;
  vec3 aces(vec3 c){c=mat3(.59719,.07600,.02840,.35458,.90834,.13383,.04823,.01566,.83777)*c;c=(c*(c+.0245786)-.000090537)/(c*(.983729*c+.4329510)+.238081);return clamp(mat3(1.60475,-.10208,-.00327,-.53108,1.10813,-.07276,-.07367,-.00605,1.07602)*c,0.,1.);}
  // smooth edges where the picture is drawn without extra samples (LOW): find which way an edge runs, and mix along it. Everything else stays as sharp as it was
  vec3 tk(vec2 o){vec3 c=texture2D(t,v+o).rgb*uE;return c/(1.+max(c.r,max(c.g,c.b)));}
  float lu(vec3 c){return sqrt(dot(c,vec3(.299,.587,.114)));}
  bool edge(inout vec3 c){vec3 M=c*uE;M/=1.+max(M.r,max(M.g,M.b));float m=lu(M),nw=lu(tk(-px)),se=lu(tk(px)),ne=lu(tk(vec2(px.x,-px.y))),sw=lu(tk(vec2(-px.x,px.y))),lo=min(m,min(min(nw,ne),min(sw,se))),hi=max(m,max(max(nw,ne),max(sw,se)));if(hi-lo<max(.035,hi*.11))return false;
   vec2 d=vec2((sw+se)-(nw+ne),(nw+sw)-(ne+se));float k=1./(min(abs(d.x),abs(d.y))+max((nw+ne+sw+se)*.03125,.0078));d=clamp(d*k,-8.,8.)*px;
   vec3 A=.5*(tk(d*-.16667)+tk(d*.16667)),B=A*.5+.25*(tk(d*-.5)+tk(d*.5));float b=lu(B);if(b<lo||b>hi)B=A;c=B/max(1.-max(B.r,max(B.g,B.b)),.02)/uE;return true;}
  void main(){vec3 c=texture2D(t,v).rgb;
   bool aa=uAA>0.&&edge(c);if(uSh>0.&&!aa){vec3 n=(texture2D(t,v+vec2(px.x,0.)).rgb+texture2D(t,v-vec2(px.x,0.)).rgb+texture2D(t,v+vec2(0.,px.y)).rgb+texture2D(t,v-vec2(0.,px.y)).rgb)*.25;vec3 lo=min(c,n)*.75,hi=max(c,n)*1.35;c=clamp(c+(c-n)*uSh,lo,hi);}
   if(uAO>0.){float a=texture2D(ao,v).r;c*=mix(vec3(1.),mix(vec3(a),vec3(a*a*.35+a*.65,a*a*.2+a*.8,a),.4),uAO);}
   c+=texture2D(b,v).rgb*uB;c*=uE;
   vec2 q=v-.5;float vg=1.-dot(q,q)*.62;c*=vg*mix(1.,.98,uNight);
   c=aces(c*.92);float l=dot(c,vec3(.2126,.7152,.0722));c=mix(vec3(l),c,1.12);c=mix(c,c*vec3(1.03,1.0,.95)+vec3(.0,.003,.010)*(1.-l),1.-uNight*.7);
   if(uTint.a>0.)c=mix(c,uTint.rgb*(.35+l),uTint.a);
   c=pow(clamp(c,0.,1.),vec3(1./2.2));c+=(fract(sin(dot(gl_FragCoord.xy+uT,vec2(12.9898,78.233)))*43758.5453)-.5)*.012;gl_FragColor=vec4(c,1.);}`)}
V.fx={tint:[0,0,0,0]};
function pass(m,target){pMesh.material=m;R.setRenderTarget(target);R.render(pScene,pCam)}
function targets(){const w=innerWidth*(devicePixelRatio||1),h=innerHeight*(devicePixelRatio||1),k=Math.min(1,Math.sqrt(V.q.px/(w*h))),a=Math.max(320,Math.round(w*k)),b=Math.max(180,Math.round(h*k));
 if(a===W0&&b===H0)return;W0=a;H0=b;R.setSize(a,b,false);V.w=a;V.h=b;for(const r of [rt,aoRT,aoRT2,...bloomRT])if(r)r.dispose();
 const o={type:T.HalfFloatType,magFilter:T.LinearFilter,minFilter:T.LinearFilter,depthBuffer:false};
 rt=new T.WebGLRenderTarget(a,b,{...o,depthBuffer:true,samples:V.q.msaa});rt.depthTexture=new T.DepthTexture(a,b,T.UnsignedIntType);rt.depthTexture.minFilter=rt.depthTexture.magFilter=T.NearestFilter;
 aoRT=new T.WebGLRenderTarget(a>>1,b>>1,o);aoRT2=new T.WebGLRenderTarget(a>>1,b>>1,o);bloomRT=[];for(let i=1;i<=V.q.bloom;i++)bloomRT.push(new T.WebGLRenderTarget(Math.max(2,a>>i),Math.max(2,b>>i),o));
 if(rfRT){rfRT.dispose();rfRT=null}V.cam.aspect=a/b;V.cam.updateProjectionMatrix()}
V.targets=targets;
const tmp=new T.Vector3(),tmp2=new T.Vector3(),bx=new T.Vector3(),by=new T.Vector3();
// aim the two shadow cameras at a point, moving in whole shadow texels so the edges stay still
function aimSun(L,cx,cy,cz,size,depth){const s=L.shadow.camera,d=u.uSunDir.value,t=size/L.shadow.mapSize.x;s.left=s.bottom=-size/2;s.right=s.top=size/2;s.near=1;s.far=depth*2;
 bx.set(0,1,0).cross(d).normalize();by.copy(d).cross(bx).normalize();tmp.set(cx,cy,cz);const a=tmp.dot(bx),b=tmp.dot(by);tmp.addScaledVector(bx,Math.round(a/t)*t-a).addScaledVector(by,Math.round(b/t)*t-b);
 L.target.position.copy(tmp);L.position.copy(tmp).addScaledVector(d,depth);L.updateMatrixWorld();L.target.updateMatrixWorld();s.updateProjectionMatrix()}
V.focus=new T.Vector3();
// a room's own shadows: the sun through its windows, and the main lamp looking down
let keyCam=null,farCam=null;
function roomSun(I,moon){const s=sunN.shadow,day=!moon&&u.uSunCol.value.r>.3;s.autoUpdate=!s.map||day&&I.sun!==false;aimSun(sunN,I.x,1.2,I.z,I.size,Math.max(60,I.size));
 if(!farCam)farCam=sunF.shadow.camera;if(!keyCam)keyCam=new T.PerspectiveCamera(150,1,.06,40);const k=I.key;sunF.shadow.autoUpdate=true;u.uKey.value=k&&V.q.sh>1100?1:0;if(!k){sunF.shadow.autoUpdate=!sunF.shadow.map;return}
 if(k.dir){sunF.shadow.camera=farCam;const s2=farCam,z=k.size||I.size;s2.left=s2.bottom=-z/2;s2.right=s2.top=z/2;s2.near=.1;s2.far=60;sunF.target.position.set(k.x*U,0,k.y*U);sunF.position.set(k.x*U+k.dir[0]*30,k.dir[1]*30,k.y*U+k.dir[2]*30);s2.updateProjectionMatrix()}
 else{sunF.shadow.camera=keyCam;keyCam.fov=k.fov||146;keyCam.updateProjectionMatrix();sunF.position.set(k.x*U,k.h,k.y*U);sunF.target.position.set(k.x*U+.002,0,k.y*U)}
 sunF.shadow.radius=k.soft||3;sunF.updateMatrixWorld();sunF.target.updateMatrixWorld()}
// the room seen from under the floor, for polished floors (V.indoor.mirror): a camera as far below as the real one is above
let rfRT=null,rfCam=null;const rA=new T.Vector3(),rB=new T.Vector3(),rM=new T.Matrix4(),rN=new T.Vector3(),rP=new T.Plane(),rV=new T.Vector4(),rQ=new T.Vector4();
// V.indoor.mirror: true for the floor, or [nx, ny, nz, d] for any other plane (a mirror on a wall)
function mirrorPass(cam){const k=V.q.refl,I=V.indoor;u.uReflK.value=0;if(!k||!I||!I.mirror)return;const m=I.mirror===true?[0,1,0,0]:I.mirror,c=cam.position;rN.set(m[0],m[1],m[2]);const h=rN.dot(c)+m[3];if(h<.05)return;
 if(!rfRT)rfRT=new T.WebGLRenderTarget(Math.max(160,Math.round(W0*k)),Math.max(90,Math.round(H0*k)),{type:T.HalfFloatType,magFilter:T.LinearFilter,minFilter:T.LinearFilter,depthBuffer:true});if(!rfCam)rfCam=new T.PerspectiveCamera();
 const flip=v=>v.addScaledVector(rN,-2*v.dot(rN));rM.extractRotation(cam.matrixWorld);rA.set(0,0,-1).applyMatrix4(rM);rB.set(0,1,0).applyMatrix4(rM);flip(rA);flip(rB);rfCam.position.copy(c).addScaledVector(rN,-2*h);rfCam.up.copy(rB);rfCam.lookAt(rA.add(rfCam.position));
 rfCam.near=cam.near;rfCam.far=cam.far;rfCam.updateMatrixWorld();rfCam.projectionMatrix.copy(cam.projectionMatrix);
 u.uReflM.value.set(.5,0,0,.5,0,.5,0,.5,0,0,.5,.5,0,0,0,1).multiply(rfCam.projectionMatrix).multiply(rfCam.matrixWorldInverse);u.uReflP.value.set(m[0],m[1],m[2],m[3]);
 if(!m[1]){rP.set(rN,m[3]-.02).applyMatrix4(rfCam.matrixWorldInverse);rV.set(rP.normal.x,rP.normal.y,rP.normal.z,rP.constant);const e=rfCam.projectionMatrix.elements;rQ.set((Math.sign(rV.x)+e[8])/e[0],(Math.sign(rV.y)+e[9])/e[5],-1,(1+e[10])/e[14]);rV.multiplyScalar(2/rV.dot(rQ));e[2]=rV.x;e[6]=rV.y;e[10]=rV.z+1;e[14]=rV.w}   // nothing behind a wall mirror shows in it
 rfCam.projectionMatrixInverse.copy(rfCam.projectionMatrix).invert();
 const cw=u.uCut.value.w,sv=sky.visible,q=u.uHor.value;u.uCut.value.w=0;sky.visible=false;u.uRefl.value=null;R.setRenderTarget(rfRT);R.setClearColor(new T.Color(q.r*.9,q.g*.9,q.b*.9),1);R.clear(true,true,false);R.render(V.scene,rfCam);
 u.uCut.value.w=cw;sky.visible=sv;u.uRefl.value=rfRT.texture;u.uReflK.value=1;R.shadowMap.autoUpdate=false;R.shadowMap.needsUpdate=false}
let farAt=0;const farC=new T.Vector3(1e9,0,0),farD=new T.Vector3();
// ---------- what each of the three drawings can see: the picture, the sharp shadows round you, the wide shadows ----------
// Vehicles, people and pieces of the city are only handed to the ones they show up in. Those behind you or round no corner
// you can look into used to be drawn as well, three times over. V.sees gives 1 (picture) + 2 (near shadows) + 4 (wide shadows)
const NEAR=34,WIDE=230,fru=new T.Frustum(),fm=new T.Matrix4(),sx=new T.Vector3(),sy=new T.Vector3(),nc=new T.Vector3(),wc=new T.Vector3(),box=new T.Box3(),bc=new T.Vector3();let all=true,wide=true,sg=[0,0,0,0,0,0];
const wideDue=()=>V.frame-farAt>=6||farD.distanceTo(u.uSunDir.value)>.01||Math.hypot(farC.x-wc.x,farC.z-wc.z)>14;
V.aim=()=>{const cam=V.cam,f=V.focus,d=u.uSunDir.value;cam.updateMatrixWorld();cam.getWorldDirection(tmp2);all=!!V.indoor||V.showAll===true;fru.setFromProjectionMatrix(fm.multiplyMatrices(cam.projectionMatrix,cam.matrixWorldInverse));
 sx.set(0,1,0).cross(d).normalize();sy.copy(d).cross(sx).normalize();nc.set(f.x+tmp2.x*9,f.y,f.z+tmp2.z*9);wc.set(f.x+tmp2.x*70,0,f.z+tmp2.z*70);wide=all||wideDue();
 sg[0]=nc.dot(sx);sg[1]=nc.dot(sy);sg[2]=wc.dot(sx);sg[3]=wc.dot(sy)};
V.sees=(x,y,z,r)=>{if(all)return 7;let k=1;for(const p of fru.planes){const n=p.normal;if(n.x*x+n.y*y+n.z*z+p.constant<-r){k=0;break}}const a=sx.x*x+sx.y*y+sx.z*z,b=sy.x*x+sy.y*y+sy.z*z;
 if(Math.abs(a-sg[0])<NEAR/2+r+.5&&Math.abs(b-sg[1])<NEAR/2+r+.5)k|=2;if(wide&&Math.abs(a-sg[2])<WIDE/2+r+1&&Math.abs(b-sg[3])<WIDE/2+r+1)k|=4;return k};
// the same for the blocks of the city, by the box round each piece. (three.js layers: 0 everywhere, 1 near shadows, 2 wide shadows, 3 the picture alone)
const blocksSee=()=>{if(!V.root||!V.root.visible)return;for(const g of V.root.children){if(!g.visible)continue;for(const m of g.children){if(!m.visible)continue;if(all){m.layers.mask=1;continue}const b=m.geometry.boundingBox;let k=fru.intersectsBox(b)?8:0;if(m.castShadow){b.getCenter(bc);const hx=b.max.x-bc.x,hy=b.max.y-bc.y,hz=b.max.z-bc.z,a=sx.dot(bc),e=sy.dot(bc),p=Math.abs(sx.x)*hx+Math.abs(sx.y)*hy+Math.abs(sx.z)*hz,q=Math.abs(sy.x)*hx+Math.abs(sy.y)*hy+Math.abs(sy.z)*hz;
  if(Math.abs(a-sg[0])<NEAR/2+p+.5&&Math.abs(e-sg[1])<NEAR/2+q+.5)k|=2;if(wide&&Math.abs(a-sg[2])<WIDE/2+p+1&&Math.abs(e-sg[3])<WIDE/2+q+1)k|=4}m.layers.mask=k}}};
// the shadow maps only need their depth: the colours that come with them are kept as small as can be
const slimMap=L=>{const s=L.shadow,z=s.mapSize.x;if(!V.frame||s.map&&s.map.texture.format===T.RedFormat&&s.map.width===z)return;if(s.map){if(s.map.depthTexture)s.map.depthTexture.dispose();s.map.dispose()}
 const m=s.map=new T.WebGLRenderTarget(z,z,{format:T.RedFormat,type:T.UnsignedByteType,generateMipmaps:false}),d=m.depthTexture=new T.DepthTexture(z,z,T.UnsignedIntType);d.format=T.DepthFormat;d.compareFunction=T.LessEqualCompare;d.minFilter=d.magFilter=T.LinearFilter;s.camera.updateProjectionMatrix();s.needsUpdate=true;farAt=-99};
let drawnOnce=false;V.draw=()=>{targets();const cam=V.cam,q=V.q;R.info.reset();cam.updateMatrixWorld();u.uPix.value=1.1*Math.tan(cam.fov*Math.PI/360)/H0;
 u.uTime.value=V.time;if(sky.visible){sky.material.uniforms.uInv.value.multiplyMatrices(new T.Matrix4().extractRotation(cam.matrixWorld),cam.projectionMatrixInverse);sky.material.uniforms.uMoon.value=V.moon?1:0;{const f=V.focus,sm=t=>{t=Math.max(0,Math.min(1,t));return t*t*(3-2*t)};sky.material.uniforms.uMtn.value=typeof area!=='undefined'&&area==='dharavi'?sm((-f.z-255)/100)*sm((f.x-110)/70):0}}
 lampPass();
 if(drawnOnce){slimMap(sunN);slimMap(sunF)}drawnOnce=true;const f=V.focus;V.aim();blocksSee();cam.layers.mask=9;sunN.shadow.camera.layers.mask=3;sunF.shadow.camera.layers.mask=5;R.shadowMap.enabled=true;
 if(V.indoor)roomSun(V.indoor,V.moon);else{u.uKey.value=0;if(farCam&&sunF.shadow.camera!==farCam){sunF.shadow.camera=farCam;farAt=-99}sunF.shadow.radius=1.5;
 sunN.shadow.autoUpdate=!(q.half&&V.frame%2&&!V.indoor);if(sunN.shadow.autoUpdate||sunN.shadow.needsUpdate)aimSun(sunN,f.x+tmp2.x*9,f.y,f.z+tmp2.z*9,NEAR,60);
 const fx=f.x+tmp2.x*70,fz=f.z+tmp2.z*70;if(wide){farAt=V.frame;farC.set(fx,0,fz);farD.copy(u.uSunDir.value);aimSun(sunF,fx,0,fz,WIDE,170);sunF.shadow.needsUpdate=true}
 sunF.shadow.autoUpdate=false;sunN.shadow.autoUpdate=true}
 mirrorPass(cam);R.setRenderTarget(rt);R.setClearColor(0x000000,1);R.clear(true,true,false);R.render(V.scene,cam);R.shadowMap.autoUpdate=true;
 if(q.ao&&!V.noAO){mAO.uniforms.d.value=rt.depthTexture;mAO.uniforms.px.value.set(2/W0,2/H0);const e=Math.tan(cam.fov*Math.PI/360);mAO.uniforms.P.value.set(e*cam.aspect,e,0,0);mAO.uniforms.nf.value.set(cam.near,cam.far);pass(mAO,aoRT);
  mBlur.uniforms.t.value=aoRT.texture;mBlur.uniforms.px.value.set(2/W0,2/H0);pass(mBlur,aoRT2)}
 let src=rt.texture;bloomRT.forEach((b,i)=>{mDown.uniforms.t.value=src;mDown.uniforms.px.value.set(1/(W0>>i),1/(H0>>i));mDown.uniforms.th.value=i?0:.9;pass(mDown,b);src=b.texture});
 for(let i=bloomRT.length-1;i>0;i--){const a=bloomRT[i],b=bloomRT[i-1];if(!b.up){b.up=new T.WebGLRenderTarget(b.width,b.height,{type:T.HalfFloatType,magFilter:T.LinearFilter,minFilter:T.LinearFilter,depthBuffer:false});const d=b.dispose.bind(b);b.dispose=()=>{b.up.dispose();d()}}
  mUp.uniforms.t.value=(a.up&&i<bloomRT.length-1?a.up:a).texture;mUp.uniforms.b.value=b.texture;mUp.uniforms.px.value.set(1/a.width,1/a.height);mUp.uniforms.k.value=.85;pass(mUp,b.up)}
 const c=mComp.uniforms;c.t.value=rt.texture;c.b.value=(bloomRT[0].up||bloomRT[0]).texture;c.ao.value=aoRT2.texture;c.uAO.value=q.ao&&!V.noAO?.85:0;c.uE.value=V.exposure*(V.fx.exposure||1);c.uB.value=.16+.10*u.uNight.value;c.uT.value=V.frame%64;c.px.value.set(1/W0,1/H0);c.uSh.value=.22;c.uAA.value=q.msaa>1?0:1;c.uTint.value.set(...V.fx.tint);
 pass(mComp,null);V.frame++};
// ---------- from the world to the screen (in the game's 1280 by 720 units) ----------
const pv=new T.Vector3();
V.project=(x,y,h=0)=>{pv.set(x*U,h,y*U).applyMatrix4(V.cam.matrixWorldInverse);const behind=pv.z>-.1;pv.applyMatrix4(V.cam.projectionMatrix);
 return{x:((pv.x*.5+.5)*c.width-ox)/S,y:((.5-pv.y*.5)*c.height-oy)/S,z:pv.z,behind}};
return V})();
