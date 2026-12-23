// The 3D view, part 23: Moti Tapu. The syndicate's own island with the open sea round it: a beach that slopes into clear
// water, a lawn of real grass, the walled compound with the Crime Academy, a villa for everyone in the gang, the pool deck,
// the helipad, the fire, the jetty and the boats. Everything stands where the game's own plan of the island (ISL, in
// js/island.js) puts it, so walking, fighting, the raid and the crew's meetings work exactly as before.
(()=>{const V=V3,T=THREE,U=V.U,C=V.view,P2=Math.PI*2,H2=Math.PI/2,K=V.kit,L=V.live,I=ISL,{reach,bone,inFist,propAt,spine}=V.POSE,cl=V.cl,mix=V.mix,pick=V.pick;
const SEA=-.80,GOLD='#d8b050',CREAM='#f8efdb',GREEN='#1f6a3a',sm=(a,b,v)=>{v=cl((v-a)/(b-a));return v*v*(3-2*v)};
// ---------- the lie of the land ----------
// metres to the edge of the sand: more than 0 on land, less than 0 out in the water
const EDGE=I.sand.map((p,i)=>{const q=I.sand[(i+1)%I.sand.length],dx=q[0]-p[0],dy=q[1]-p[1];return[p[0],p[1],dx,dy,dx*dx+dy*dy]});
const shore=(x,y)=>{let d=1e18;for(const [a,b,dx,dy,l] of EDGE){const t=cl(((x-a)*dx+(y-b)*dy)/l),u=x-a-dx*t,v=y-b-dy*t,q=u*u+v*v;if(q<d)d=q}return Math.sqrt(d)*U*(inPoly(I.sand,x,y)?1:-1)};
const CAUSE=I.shore-20,inR=(r,x,y,m=0)=>x>r.x-m&&x<r.x+r.w+m&&y>r.y-m&&y<r.y+r.h+m;
const beach=(x,y)=>{const s=shore(x,y);let h;if(s>=0)h=-.95*(1-sm(0,4.6,s))+.055*Math.sin(x*.0105+1)*Math.sin(y*.0125)*sm(.2,1.2,s)*(1-sm(3.2,4.6,s));else h=Math.max(-8,-.95+s*.20-s*s*.022);
 if(y>4700&&Math.abs(x-I.mid)<420){const a=Math.max(0,Math.abs(x-I.mid)-104),b=Math.max(0,y-CAUSE);h=Math.max(h,-Math.hypot(a,b)*.0125)}return h};   // sand heaped against the stone path down to the jetty
// the height of the ground, looked up from a table so that anyone can ask as often as they like
const Q=20,QW=Math.ceil(I.w/Q)+1,QH=Math.ceil(I.h/Q)+1;let HT=null;const heights=()=>{HT=new Float32Array(QW*QH);for(let j=0;j<QH;j++)for(let i=0;i<QW;i++)HT[j*QW+i]=beach(i*Q,j*Q)};
const onJetty=(x,y)=>y>CAUSE-10&&y<=I.end+40&&Math.abs(x-I.mid)<=112;
const floorI=(x,y)=>{if(onJetty(x,y)||inR(I.deck,x,y))return 0;if(!HT)heights();const a=cl(x/Q,0,QW-1.001),b=cl(y/Q,0,QH-1.001),i=a|0,j=b|0,u=a-i,v=b-j,k=j*QW+i;return(HT[k]*(1-u)+HT[k+1]*u)*(1-v)+(HT[k+QW]*(1-u)+HT[k+QW+1]*u)*v};
// how high things stand, for bullets and the camera: [x, y, w, h, top]
const Wl=I.wall,TOPS=[...I.solids.slice(0,5).map(s=>[s.x,s.y,s.w,s.h,2.35]),[I.house.x,I.house.y,I.house.w,I.house.h,4.5],[I.house.x+260,I.house.y+230,I.house.w-520,I.house.h-460,6.4],...I.homes.map(h=>[h.x,h.y,h.w,h.h,h.big||h.who==='you'?5.9:3.1]),[I.table.x,I.table.y,I.table.w,I.table.h,.78],[I.jeep.x,I.jeep.y,I.jeep.w,I.jeep.h,1.85],[I.tower.x,I.tower.y,I.tower.w,I.tower.h,5.0],
 ...I.crates.map((c,i)=>[c.x,c.y,c.w,c.h,i===1?.62:1.16]),[I.gen.x,I.gen.y,I.gen.w,I.gen.h,1.15],[I.tank.x-85,I.tank.y-85,170,170,.9],[I.fire.x-80,I.fire.y-80,160,160,.35]];
{const c=Math.cos(I.heli.a),s=Math.sin(I.heli.a);for(const [d,q,h] of [[-150,95,1.9],[-20,100,2.2],[110,70,2.0],[230,40,1.9],[330,40,1.9],[430,45,2.6]])TOPS.push([I.heli.x+c*d-q,I.heli.y+s*d-q,q*2,q*2,h])}
const topAt=(x,y)=>{let h=0;for(const t of TOPS)if(t[4]>h&&x>t[0]&&x<t[0]+t[2]&&y>t[1]&&y<t[1]+t[3])h=t[4];return h};
const blk=(x,y,h)=>{const t=topAt(x,y);return t>0&&h<t+.1};
// ---------- the ground: a map of where the grass grows and where the shade gathers, and the shader that uses it ----------
const MW=1080,MH=920;let maskT=null;
const mask=()=>{const cv=document.createElement('canvas');cv.width=MW;cv.height=MH;const g=cv.getContext('2d',{willReadFrequently:true}),k=MW/I.w,get=()=>g.getImageData(0,0,MW,MH).data,S0=()=>g.setTransform(k,0,0,k,0,0),poly=p=>{g.beginPath();p.forEach((q,i)=>g[i?'lineTo':'moveTo'](q[0],q[1]));g.closePath()},R=(x,y,w,h)=>g.fillRect(x,y,w,h),D=(x,y,r)=>{g.beginPath();g.arc(x,y,r,0,7);g.fill()};
 // the lawn: everywhere inside its edge that nothing else covers
 g.setTransform(1,0,0,1,0,0);g.fillStyle='#000';R(0,0,MW,MH);S0();g.fillStyle='#fff';poly(I.grass);g.fill();g.fillStyle='#000';R(Wl.x-14,Wl.y-14,Wl.w+28,Wl.h+28);R(I.deck.x-12,I.deck.y-12,I.deck.w+24,I.deck.h+24);R(I.mid-112,Wl.y+Wl.h-60,224,3000);D(I.heli.x,I.heli.y,I.heli.r+14);D(I.fire.x,I.fire.y,272);
 for(const h of I.homes){R(h.x-10,h.y-10,h.w+20,h.h+20);const e=h.door==='e',a=e?h.x+h.w:h.x,b=h.pathX??(e?Wl.x:Wl.x+Wl.w);R(Math.min(a,b),h.y+h.h/2-42,Math.abs(a-b),84)}for(const [x,y,r] of STEPS)D(x,y,r+7);for(const p of I.palms){const q=g.createRadialGradient(p.x,p.y,16,p.x,p.y,64);q.addColorStop(0,'rgba(0,0,0,1)');q.addColorStop(1,'rgba(0,0,0,0)');g.fillStyle=q;R(p.x-64,p.y-64,128,128)}g.fillStyle='#000';for(const r of I.rocks)D(r.x,r.y,r.r*.8);
 const A=Uint8ClampedArray.from(get());
 // soft shade where walls meet the ground
 g.setTransform(1,0,0,1,0,0);g.fillStyle='#fff';R(0,0,MW,MH);const shade=(bl,a,fn)=>{g.save();g.setTransform(k,0,0,k,-4000,0);g.shadowColor=`rgba(0,0,0,${a})`;g.shadowBlur=bl;g.shadowOffsetX=4000;g.fillStyle='#000';fn();g.restore()};
 shade(9,.62,()=>{for(const s of I.solids.slice(0,5))R(s.x,s.y,s.w,s.h);R(I.house.x,I.house.y,I.house.w,I.house.h);for(const h of I.homes)R(h.x,h.y,h.w,h.h);R(I.deck.x,I.deck.y,I.deck.w,I.deck.h)});shade(5,.5,()=>{for(const r of I.rocks)D(r.x,r.y,r.r);for(const p of I.palms)D(p.x,p.y,26);for(const h of I.homes){R(h.x-60,h.y-68,h.w+120,30);R(h.x-60,h.y+h.h+38,h.w+120,30)}});
 const B=get(),d=new Uint8Array(MW*MH*4);for(let j=0;j<MH;j++)for(let i=0;i<MW;i++){const q=(j*MW+i)*4;d[q]=A[q];d[q+1]=B[q];d[q+2]=cl((floorI(i/k,j/k)+1.2)/1.3)*255;d[q+3]=255}
 const t=new T.DataTexture(d,MW,MH,T.RGBAFormat);t.magFilter=T.LinearFilter;t.minFilter=T.LinearMipmapLinearFilter;t.generateMipmaps=true;t.wrapS=t.wrapT=T.ClampToEdgeWrapping;t.needsUpdate=true;return t};
// stepping stones from the front path round the outside of the wall to everyone's door: [x, y, r, seed]
const STEPS=(()=>{const o=[],run=(pts,s)=>{for(let k=1;k<pts.length;k++){const [a,b]=pts[k-1],[c,d]=pts[k],l=Math.hypot(c-a,d-b),n=Math.round(l/74);for(let i=k>1?1:0;i<=n;i++){const t=i/n,q=s+k*40+i;o.push([a+(c-a)*t+(rnd(q)-.5)*16,b+(d-b)*t+(rnd(q+.5)-.5)*16,25+rnd(q+.2)*8,q])}}};
 const Y=Wl.y+Wl.h+150,xl=Wl.x-150,xr=Wl.x+Wl.w+150;run([[I.mid-170,Y],[xl,Y],[xl,I.homes[0].y+40]],1);run([[I.mid+170,Y],[xr,Y],[xr,I.homes[3].y+40]],500);run([[xl,I.homes[2].y+560],[I.fire.x+230,I.fire.y-170]],900);run([[I.mid-170,4360],[I.heli.x+430,4360]],1300);
 return o.filter(q=>!I.homes.some(h=>{const e=h.door==='e',a=e?h.x+h.w:h.x,b=h.pathX??(e?Wl.x:Wl.x+Wl.w);return q[0]>Math.min(a,b)&&q[0]<Math.max(a,b)&&Math.abs(q[1]-h.y-h.h/2)<72}))})();
const LAY=n=>`float(${V.L[n]})`;
const GROUND=()=>`precision highp sampler2DArray;uniform sampler2DArray uTex;uniform sampler2D uMap;uniform vec4 uPool;varying vec3 vW;varying float vS;
 vec3 T(float l,vec2 p){return texture(uTex,vec3(p,l)).rgb;}
 void main(){vec2 p=vW.xz;if(p.x>uPool.x&&p.x<uPool.z&&p.y>uPool.y&&p.y<uPool.w)discard;
  vec3 v=cameraPosition-vW;float d=length(v);v/=d;vec4 m=texture2D(uMap,p/vec2(${(I.w*U).toFixed(3)},${(I.h*U).toFixed(3)}));if(p.x<0.||p.y<0.||p.x>${(I.w*U).toFixed(2)}||p.y>${(I.h*U).toFixed(2)})m=vec4(0.,1.,0.,1.);
  float a=texture2D(uNoise,p*.017).r,b=texture2D(uNoise,p*.11).r,c1=texture2D(uNoise,p*.83).g,e=texture2D(uNoise,p*3.1).b,near=1.-smoothstep(4.,26.,d);
  float g=smoothstep(.40,.62,m.r+(b-.5)*.45+(c1-.5)*.35-.05);
  // sand
  vec3 s1=T(${LAY('beach')},p*.5),s2=T(${LAY('beach')},p.yx*.137+.3);vec3 sand=mix(s1,s2,.42)*vec3(1.05,1.0,.93)*(.86+.26*a)*(.93+.14*b);
  float wl=${SEA.toFixed(2)}+.10+.05*sin(uTime*.55+p.x*.35)+.04*sin(uTime*.41+p.y*.5);float wet=1.-smoothstep(wl,wl+.20,vW.y);sand*=mix(vec3(1.),vec3(.52,.47,.42),wet*.85);
  // grass: two sizes of the same blades, mown in stripes
  vec3 g1=T(${LAY('lawn')},p*1.55),g2=T(${LAY('lawn')},p.yx*.53+.4);vec3 gr=mix(g1,g2,.30+.35*smoothstep(3.,16.,d));gr=mix(gr,vec3(.105,.170,.040),.35);vec2 q=vec2(p.x*.878+p.y*.479,p.y*.878-p.x*.479);float st=smoothstep(-.12,.12,sin(q.x*2.244));gr*=mix(.90,1.08,st)*(.80+.42*a)*(.88+.24*b);gr=mix(gr,gr*vec3(1.28,1.08,.62),smoothstep(.52,.75,texture2D(uNoise,p*.043+.4).r)*.55);
  vec3 alb=mix(sand,gr,g);float gl=wet*(1.-g)*.55;
  float h=.03;vec2 k=vec2(texture2D(uNoise,(p+vec2(h,0.))*1.9).g-texture2D(uNoise,p*1.9).g,texture2D(uNoise,(p+vec2(0.,h))*1.9).g-texture2D(uNoise,p*1.9).g);
  vec3 dx=dFdx(vW),dy=dFdy(vW);vec3 gn=normalize(cross(dy,dx));if(gn.y<0.)gn=-gn;vec3 n=normalize(gn+vec3(-k.x,0.,-k.y)*mix(.75,.45,g)*near*(1.-wet));
  float dep=${SEA.toFixed(2)}-vW.y;vec3 c;
  c=lit(alb,n,vW,v,m.g,gl,.03,g*.25);
  if(dep>0.){vec2 u=p*.42;float t=uTime*.16;float ca=texture2D(uNoise,u+vec2(t,t*.6)).g+texture2D(uNoise,u*1.31-vec2(t*.8,t)).b;ca=pow(1.-abs(ca-1.),9.);c+=alb*uSunCol*ca*.75*smoothstep(0.,.35,dep)*exp(-dep*.5)*sunShadow(vW,n);}   // light dancing on the sea bed
  gl_FragColor=vec4(fogIt(c,vW),1.);}`;
const grid=(x0,y0,x1,y1,st,fn)=>{const nx=Math.round((x1-x0)/st),ny=Math.round((y1-y0)/st),p=new Float32Array((nx+1)*(ny+1)*3),s=new Float32Array((nx+1)*(ny+1)*2),ix=[];let k=0;for(let j=0;j<=ny;j++)for(let i=0;i<=nx;i++,k++){const x=x0+(x1-x0)*i/nx,y=y0+(y1-y0)*j/ny,q=fn(x,y,i===0||j===0||i===nx||j===ny);p[k*3]=x*U;p[k*3+1]=q[0];p[k*3+2]=y*U;s[k*2]=q[1];s[k*2+1]=q[2]||0}
 for(let j=0;j<ny;j++)for(let i=0;i<nx;i++){const a=j*(nx+1)+i,b=a+1,c=a+nx+1,d=c+1;if(fn.skip&&fn.skip(s,a,b,c,d))continue;ix.push(a,c,b,b,c,d)}return{p,s,ix}};
const geo=o=>{const g=new T.BufferGeometry(),n=new Float32Array(o.p.length);for(let i=1;i<n.length;i+=3)n[i]=1;g.setAttribute('position',new T.BufferAttribute(o.p,3));g.setAttribute('normal',new T.BufferAttribute(n,3));g.setAttribute('aS',new T.BufferAttribute(o.s,2));g.setIndex(o.ix);return g};
const X0=-700,Y0=-1300,X1=9300,Y1=7900;   // the part of the sea bed you could see
const land=()=>{const flat=[{x:Wl.x+30,y:Wl.y+30,w:Wl.w-60,h:Wl.h-60},I.deck,...I.homes];const o=grid(X0,Y0,X1,Y1,46,(x,y)=>{let h=beach(x,y);if(flat.some(r=>inR(r,x,y,-12)))h-=.10;if(Math.hypot(x-I.heli.x,y-I.heli.y)<I.heli.r-20||Math.hypot(x-I.fire.x,y-I.fire.y)<240||Math.abs(x-I.mid)<80&&y>Wl.y+Wl.h-40&&y<CAUSE-40)h-=.07;return[h,h]});
 const p=I.pool,m=new T.Mesh(geo(o),V.mat({u:{uTex:V.u.uTex,uMap:{value:maskT},uPool:{value:new T.Vector4(p.x*U,p.y*U,(p.x+p.w)*U,(p.y+p.h)*U)}},vs:'attribute vec2 aS;varying vec3 vW;varying float vS;void main(){vW=position;vS=aS.x;gl_Position=projectionMatrix*viewMatrix*vec4(position,1.);}',fs:GROUND()}));m.receiveShadow=true;m.matrixAutoUpdate=false;m.frustumCulled=false;m.renderOrder=30;return m};
// ---------- grass you can see standing up, round the camera ----------
const BL=26,blades=()=>{const n=V.q.sh>=2048?15000:V.q.sh>=1024?7000:0;if(!n)return null;const g=new T.InstancedBufferGeometry(),w=.5;g.setAttribute('position',new T.BufferAttribute(new Float32Array([-w,0,0,w,0,0,w,1,0,-w,1,0]),3));g.setAttribute('normal',new T.BufferAttribute(new Float32Array(12).map((v,i)=>i%3===1?1:0),3));g.setAttribute('uv',new T.BufferAttribute(new Float32Array([0,0,1,0,1,1,0,1]),2));g.setIndex([0,1,2,0,2,3]);
 const a=new Float32Array(n*4);for(let i=0;i<n;i++){a[i*4]=rnd(i*1.37+.1);a[i*4+1]=rnd(i*2.11+.7);a[i*4+2]=rnd(i*3.3+5)*6.283;a[i*4+3]=rnd(i*4.7+9)}g.setAttribute('iO',new T.InstancedBufferAttribute(a,4));g.instanceCount=n;
 const m=new T.Mesh(g,V.mat({side:T.DoubleSide,u:{uTex:V.u.uTex,uMap:{value:maskT},uAt:{value:new T.Vector2()}},vs:`attribute vec4 iO;uniform sampler2D uMap;uniform vec2 uAt;varying vec3 vW;varying vec2 vUv;varying float vK;
  void main(){vec2 o=iO.xy*${BL}.;vec2 q=o+floor((uAt-o)/${BL}.+.5)*${BL}.;vec4 t=texture2D(uMap,q/vec2(${(I.w*U).toFixed(3)},${(I.h*U).toFixed(3)}));float d=distance(q,uAt);float k=smoothstep(.62,.92,t.r)*(1.-smoothstep(${BL*.33},${BL*.49},d));if(q.x<0.||q.y<0.||q.x>${(I.w*U).toFixed(2)}||q.y>${(I.h*U).toFixed(2)})k=0.;
   if(k<.06){gl_Position=vec4(2.,2.,2.,1.);vW=vec3(0.);vUv=vec2(0.);vK=0.;return;}float h=(.07+.085*iO.w)*k,w=.26+.16*iO.w;vec3 p=vec3(q.x+cos(iO.z)*position.x*w,t.b*1.3-1.2-.012+position.y*h,q.y+sin(iO.z)*position.x*w);
   p.xz+=vec2(sin(uTime*1.6+q.x*1.3+q.y*.7),cos(uTime*1.2+q.y*1.5))*.022*position.y;vW=p;vUv=uv;vK=iO.w;gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);}`,
  fs:`precision highp sampler2DArray;uniform sampler2DArray uTex;varying vec3 vW;varying vec2 vUv;varying float vK;void main(){vec4 t=texture(uTex,vec3(vUv,${LAY('grass')}));if(t.a<.40)discard;vec3 v=normalize(cameraPosition-vW);vec2 p=vW.xz;float a=texture2D(uNoise,p*.017).r,b=texture2D(uNoise,p*.11).r;
   vec3 alb=mix(vec3(.075,.125,.030),vec3(.150,.235,.055),vUv.y*.9+vK*.15)*(.80+.42*a)*(.88+.24*b)*(.75+.5*t.g);vec3 c=lit(alb,vec3(0.,1.,0.),vW,v,.55+.45*vUv.y,0.,.04,.35);c+=alb*vec3(.9,1.,.5)*uSunCol*pow(max(dot(-v,uSunDir),0.),3.)*.35*vUv.y*sunShadow(vW,vec3(0.,1.,0.));gl_FragColor=vec4(fogIt(c,vW),1.);}`}));
 m.frustumCulled=false;m.receiveShadow=true;m.matrixAutoUpdate=false;m.renderOrder=29;return m};
// ---------- the sea ----------
const WATER=`varying vec3 vW;varying vec2 vS;
 void main(){vec3 v=cameraPosition-vW;float d=length(v);v/=d;vec2 p=vW.xz;float t=uTime;
  vec2 w1=texture2D(uNoise,p*.055+t*vec2(.012,.007)).gb-.5,w2=texture2D(uNoise,p*.021-t*vec2(.006,.009)).gb-.5,w3=texture2D(uNoise,p*.23+t*vec2(-.03,.021)).gb-.5,w4=texture2D(uNoise,p*.83+t*vec2(.05,-.043)).gb-.5;
  float fl=1./(1.+d*.02),calm=mix(.45,1.,smoothstep(.15,3.,vS.x));vec2 sl=(w1*.55+w2*.6+w3*.45*fl+w4*.26*fl*fl)*.42*calm;vec3 m=normalize(vec3(sl.x,1.,sl.y));
  float fr=.022+.978*pow(1.-max(dot(m,v),0.),5.);fr=min(fr,.80);vec3 r=reflect(-v,m);r.y=abs(r.y)+.01;vec3 sk=skyCol(normalize(r));float sh=sunShadow(vW,vec3(0.,1.,0.));vec3 lp=lampAt(vW);
  float dep=max(vS.x+(w1.x+w3.x)*.10,0.),tr=exp(-dep/(.34+.66*v.y)*.62);
#ifdef POOL
  tr=exp(-dep*.28);vec3 sc=vec3(.05,.42,.48);
#else
  vec3 sc=mix(vec3(.022,.300,.290),mix(vec3(.010,.150,.185),vec3(.006,.052,.088),smoothstep(3.5,9.,dep)),smoothstep(.5,4.,dep));
#endif
  vec3 li=uAmbSky*.80+uSunCol*.26*sh+lp*.55;vec3 c=sc*li*(1.-tr);float a=1.-tr*(1.-fr);
#ifndef POOL
  float n1=texture2D(uNoise,p*.16+vec2(t*.018,-t*.011)).r,n2=texture2D(uNoise,p*1.15-vec2(t*.02,t*.013)).g,n3=texture2D(uNoise,p*3.7+t*.03).b;
  float ed=1.-smoothstep(.02,.17+.07*sin(t*.55+n1*5.),dep+(n1-.5)*.24);float ph=fract(vS.y*.21+t*.095+(n1-.5)*1.1);float ln=smoothstep(.60,.96,ph)*(1.-smoothstep(.965,1.,ph))*(1.-smoothstep(4.5,11.,vS.y))*smoothstep(.0,.5,vS.y+.6);
  float fo=clamp(ed*1.1+ln*.85,0.,1.)*smoothstep(.36,.62,n2*.62+n3*.30+n1*.16);fo=max(fo,ed*ed*.35);vec3 fc=vec3(.80,.86,.87)*(uAmbSky*.95+uSunCol*.52*sh+lp*.7);
#endif
  float sp=pow(max(dot(m,normalize(uSunDir+v)),0.),420.)*26.*step(.02,uSunDir.y);c=c*(1.-fr)+sk*fr*.92+uSunCol*sp*fr*sh+lp*.12*fr;
#ifndef POOL
  c=mix(c,fc,fo);a=max(a,fo);
#endif
  gl_FragColor=vec4(mix(c,fogIt(c/max(a,.05),vW)*a,smoothstep(8.,30.,d)),a);}`;
const seaMat=pool=>V.mat({transparent:true,depthWrite:true,blending:T.CustomBlending,blendSrc:T.OneFactor,blendDst:T.OneMinusSrcAlphaFactor,def:pool?{POOL:1}:{},vs:`attribute vec2 aS;varying vec3 vW;varying vec2 vS;void main(){vec3 p=position;vS=aS;${pool?'':'float k=smoothstep(0.,2.5,aS.x)*(1.-smoothstep(60.,200.,distance(cameraPosition.xz,p.xz)));p.y+=(.030*sin(p.x*.35+uTime*.9)+.026*sin(p.z*.42-uTime*.7))*k+.018*sin(uTime*.55);'}vW=p;gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);}`,fs:WATER});
const water=()=>{const fn=(x,y,rim)=>{const s=shore(x,y),h=beach(x,y);return[SEA,rim?8:SEA-h,rim?16:Math.max(-1,-s)]};fn.skip=(s,a,b,c,d)=>Math.max(s[a*2],s[b*2],s[c*2],s[d*2])<-.32;const o=grid(X0,Y0,X1,Y1,58,fn),n0=o.p.length/3,p=Array.from(o.p),s=Array.from(o.s),ix=o.ix;
 // out to the horizon: rings that start as the rectangle above and end as a circle
 const cx=(X0+X1)/2*U,cz=(Y0+Y1)/2*U,hw=(X1-X0)/2*U,hh=(Y1-Y0)/2*U,n=96,R=[0,60,160,340,700,1385];let k=n0;R.forEach((r,j)=>{for(let i=0;i<n;i++){const a=i/n*P2,c=Math.cos(a),e=Math.sin(a),q=Math.min(hw/Math.max(1e-6,Math.abs(c)),hh/Math.max(1e-6,Math.abs(e))),l=j===0?q-.4:Math.max(q+4,q*Math.max(0,1-r/500)+r);p.push(cx+c*l,SEA,cz+e*l);s.push(8+r*.1,16+r)}});
 for(let j=0;j<R.length-1;j++)for(let i=0;i<n;i++){const a=n0+j*n+i,b=n0+j*n+(i+1)%n,c=a+n,d=b+n;ix.push(a,b,c,b,d,c)}
 const m=new T.Mesh(geo({p:new Float32Array(p),s:new Float32Array(s),ix}),seaMat());m.receiveShadow=true;m.frustumCulled=false;m.matrixAutoUpdate=false;m.renderOrder=-10;return m};
const poolWater=(x0,y0,x1,y1,h,dep)=>{const m=new T.Mesh(geo(grid(x0,y0,x1,y1,60,()=>[h,dep,3])),V.isleW||(V.isleW=seaMat(1)));m.receiveShadow=true;m.matrixAutoUpdate=false;m.renderOrder=-9;return m};
V.isle3={sea:SEA,shore,beach,floorI,topAt,TOPS,STEPS,grid,geo,seaMat,sm};
Object.assign(V.isle3,{_make:()=>{if(!maskT){heights();maskT=mask()}return{land:land(),sea:water(),blades:blades(),pool:poolWater(I.pool.x,I.pool.y,I.pool.x+I.pool.w,I.pool.y+I.pool.h,-.10,1.35)}}});
})();
