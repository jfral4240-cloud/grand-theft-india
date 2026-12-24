// The 3D view, part 34: what grows on the open ground, and HOOPS PARK (js/green.js).
// The ground itself is painted (js/3d/ground.js); here the grass stands up out of it: short blades close to the camera,
// taller tufts and wild flowers a little further, bushes further still. All of it is three meshes, whatever the size of
// the field: the same few thousand plants move along with the camera and always stand in the same places.
// Where grass grows comes from the painters. Round the camera lies a map of 128 by 128 m (a pixel is half a metre), in 16
// squares; a square is painted with GRASS_MASK on when you come near it, a little at a time, and kept until you leave.
(()=>{const V=V3,T=THREE,U=V.U,P2=Math.PI*2,K=V.places;
const NP=256,TP=64,TW=3200,SPAN=TW*4,KP=TP/TW,LAY=n=>`float(${V.L[n]})`;
let data=null,tex=null,cv=null,g=null,job=null,root=null,made=null,meshes=[];const slots=[];
// ---------- the map of the grass ----------
let land=null;const dry=(x,y)=>{if(!land)land=grassPic('land').getContext('2d').getImageData(0,0,256,256).data;const k=(((Math.floor(y/48)%256)+256)%256*256+((Math.floor(x/48)%256)+256)%256)*4;return land[k]};   // how sun-bleached the painted ground is there
function*paint(s){const x=s.i*TW,y=s.j*TW,sx=((s.i%4)+4)%4*TP,sy=((s.j%4)+4)%4*TP;if(g.reset)g.reset();g.setTransform(1,0,0,1,0,0);g.globalAlpha=1;g.globalCompositeOperation='source-over';g.clearRect(0,0,TP,TP);
 g.save();g.scale(KP,KP);g.translate(-x,-y);g._mv=0;const at={x,y},list=V.objectsIn(x,y,TW);let t0=performance.now();
 const on=()=>{G=g;CULL=at;TSZ=TW;TILE_AT.x=x;TILE_AT.y=y;G3=36;V.painting=true;GRASS_MASK=true},offf=()=>{G=null;CULL=null;TSZ=TILE;G3=0;V.painting=false;GRASS_MASK=false};
 for(const o of list){on();try{o.draw()}catch(e){V.paintErr=(V.paintErr||0)+1;V.lastErr=e}offf();if(performance.now()-t0>1){yield;t0=performance.now()}}
 g.restore();yield;const p=g.getImageData(0,0,TP,TP).data,ok=new Uint8Array(TP*TP);
 for(let k=0;k<TP*TP;k++){const a=k*4;if(p[a+1]>170&&p[a]<90&&p[a+2]<90)ok[k]=V.cellAt(x+(k%TP+.5)/KP,y+(Math.floor(k/TP)+.5)/KP)?0:1}
 let n=0;for(let b=0;b<TP;b++)for(let a=0;a<TP;a++){const k=b*TP+a,o=((sy+b)*NP+sx+a)*4;let v=ok[k];if(v){if(a&&!ok[k-1]||a<TP-1&&!ok[k+1]||b&&!ok[k-TP]||b<TP-1&&!ok[k+TP])v=.55;n++}
  data[o]=v*255;data[o+1]=dry(x+(a+.5)/KP,y+(b+.5)/KP);data[o+2]=p[k*4+2]>40?255:0;data[o+3]=255}   // red: grass (less at its edge), green: how dry, blue: mown
 s.n=n;s.state=2;fresh=1}
const wipe=s=>{const sx=((s.i%4)+4)%4*TP,sy=((s.j%4)+4)%4*TP;for(let b=0;b<TP;b++)for(let a=0;a<TP;a++)data[((sy+b)*NP+sx+a)*4]=0;fresh=1};
let fresh=0,sentAt=0;   // the map goes to the graphics chip when a row of squares is done, not after every one
function init(){data=new Uint8Array(NP*NP*4);tex=new T.DataTexture(data,NP,NP,T.RGBAFormat);tex.wrapS=tex.wrapT=T.RepeatWrapping;tex.magFilter=tex.minFilter=T.LinearFilter;tex.needsUpdate=true;
 cv=document.createElement('canvas');cv.width=cv.height=TP;g=cv.getContext('2d',{willReadFrequently:true});cullable(g);for(let i=0;i<16;i++)slots.push({i:1e9,j:1e9,n:0,state:0});root=new T.Group();V.scene.add(root)}
// ---------- the plants ----------
const HOW={lowest:[900,20,110,50],low:[2000,22,190,60],medium:[4600,25,420,110],high:[8500,28,800,170],ultra:[14000,34,1300,240]};   // blades and the width of their field (m), tufts, bushes
const spread=(n,geo)=>{const o=new T.InstancedBufferGeometry();for(const k in geo.attributes)o.setAttribute(k,geo.attributes[k]);o.setIndex(geo.index);const a=new Float32Array(n*4);for(let i=0;i<n;i++){a[i*4]=rnd(i*1.37+.1);a[i*4+1]=rnd(i*2.11+.7);a[i*4+2]=rnd(i*3.3+5)*P2;a[i*4+3]=rnd(i*4.7+9)}o.setAttribute('iO',new T.InstancedBufferAttribute(a,4));o.instanceCount=n;return o};
const cards=n=>{const p=[],q=[],u=[],x=[];for(let i=0;i<n;i++){const a=i/n*Math.PI,c=Math.cos(a)*.5,s=Math.sin(a)*.5;p.push(-c,0,-s,c,0,s,c,1,s,-c,1,-s);for(let k=0;k<4;k++)q.push(0,1,0);u.push(0,0,1,0,1,1,0,1);const o=i*4;x.push(o,o+1,o+2,o,o+2,o+3)}
 const o=new T.BufferGeometry();o.setAttribute('position',new T.BufferAttribute(new Float32Array(p),3));o.setAttribute('normal',new T.BufferAttribute(new Float32Array(q),3));o.setAttribute('uv',new T.BufferAttribute(new Float32Array(u),2));o.setIndex(x);return o};
// where plant number n stands: its field repeats every BL metres and is always laid round the camera
const VS=(BL,body)=>`attribute vec4 iO;uniform sampler2D uMap;uniform vec2 uAt;uniform vec3 uFoot;varying vec3 vW,vN;varying vec2 vUv;varying vec4 vK;
 vec4 mapAt(vec2 q){return texture2D(uMap,q/${(SPAN*U).toFixed(1)});}
 void main(){vec2 o=iO.xy*${BL}.;vec2 q=o+floor((uAt-o)/${BL}.+.5)*${BL}.;vec4 t=mapAt(q);float d=distance(q,uAt),h=0.,w=0.,s=iO.w;vK=vec4(s,t.g,t.b,0.);vUv=uv;vN=normal;float reach=1.-smoothstep(${(BL*.32).toFixed(2)},${(BL*.49).toFixed(2)},d);
 ${body}
  if(h<.02){gl_Position=vec4(2.,2.,2.,1.);vW=vec3(0.);return;}
  float c=cos(iO.z),e=sin(iO.z);vec3 p=vec3(position.x*c-position.z*e,position.y,position.x*e+position.z*c);vN=vec3(normal.x*c-normal.z*e,normal.y,normal.x*e+normal.z*c);p=vec3(q.x+p.x*w,p.y*h-.012,q.y+p.z*w);
  float up=clamp(position.y,0.,1.);p.xz+=vec2(sin(uTime*1.6+q.x*1.3+q.y*.7),cos(uTime*1.2+q.y*1.5))*(.018+.05*h)*up;
  vec2 f=p.xz-uFoot.xy;float n=length(f);if(n<uFoot.z){float k=(1.-n/uFoot.z)*up;p.xz+=f/max(n,.05)*k*.30*min(1.,h*2.5);p.y*=1.-.65*k;}   // it gives way where you walk
  vW=p;gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);}`;
const FS=body=>`precision highp sampler2DArray;uniform sampler2DArray uTex;varying vec3 vW,vN;varying vec2 vUv;varying vec4 vK;void main(){vec3 v=normalize(cameraPosition-vW);vec2 p=vW.xz;float a=texture2D(uNoise,p*.017).r,b=texture2D(uNoise,p*.11).r;vec3 alb,n=vec3(0.,1.,0.);float ao=.74+.26*vUv.y;
 ${body}
  vec3 c=lit(alb,n,vW,v,ao,0.,.04,.35);c+=alb*vec3(.9,1.,.5)*uSunCol*pow(max(dot(-v,uSunDir),0.),3.)*.35*vUv.y*sunShadow(vW,vec3(0.,1.,0.));gl_FragColor=vec4(fogIt(c,vW),1.);}`;
const GREEN=`float dy=clamp((vK.y*255.-74.)/78.,0.,1.);vec3 gc=mix(dy<.5?mix(vec3(.069,.138,.027),vec3(.181,.288,.058),dy*2.):mix(vec3(.181,.288,.058),vec3(.314,.305,.089),dy*2.-1.),vec3(.147,.262,.068),vK.z)*.80;vec3 root0=gc*.90,tip=gc*1.38+vec3(.012,.014,.0);`;   // its colour is the colour of the ground it grows on (the land picture in js/green.js), darker at the root
const plant=(n,BL,geo,vs,fs)=>{const m=new T.Mesh(spread(n,geo),V.mat({side:T.DoubleSide,u:{uTex:V.u.uTex,uMap:{value:tex},uAt:{value:new T.Vector2()},uFoot:{value:new T.Vector3()}},vs:VS(BL,vs),fs:FS(fs)}));m.frustumCulled=false;m.receiveShadow=true;m.matrixAutoUpdate=false;m.renderOrder=29;m.userData.fwd=BL*.24;root.add(m);meshes.push(m)};
const lin=h=>{const c=V.hex(h);return c.map(v=>((v/255)*((v/255)*((v/255)*.305306+.682171)+.012523)).toFixed(3)).join()};
function plants(){for(const m of meshes){root.remove(m);m.geometry.dispose();m.material.dispose()}meshes=[];made=V.q;const [n,BL,tn,bn]=HOW[Object.keys(V.Q).find(k=>V.Q[k]===V.q)]||HOW.low;
 plant(n,BL,cards(1),`float k=smoothstep(.45,.95,t.r)*reach;h=(.085+.10*s)*k*mix(1.,.62,t.b);w=(.20+.15*s);`,
  `vec4 t=texture(uTex,vec3(vUv,${LAY('grass')}));if(t.a<.40)discard;${GREEN}alb=mix(root0,tip,vUv.y*.9+vK.x*.12)*(.82+.38*a)*(.88+.24*b)*(.75+.5*t.g);`);
 plant(tn,58,cards(2),`float g0=texture2D(uNoise,q*.031).r;float k=smoothstep(.6,.98,t.r)*(1.-t.b)*reach*smoothstep(.40,.58,g0+s*.16);h=(.26+.46*s*s)*k;w=.62+.4*s;vK.w=step(.62,fract(iO.x*37.7));`,
  `vec4 t=texture(uTex,vec3(vUv,${LAY('grass')}));${GREEN}alb=mix(root0,tip,vUv.y)*(.86+.34*a)*(.75+.5*t.g);
  if(vK.w>.5&&vUv.y>.42){vec2 q=vec2(vUv.x*6.,vUv.y*5.),i=floor(q),f=fract(q)-.5+vec2(h21(i+vK.x)-.5,h21(i.yx+vK.x*3.)-.5)*.45;f.x*=1.15;if(h21(i+vK.x*9.)<.42&&dot(f,f)<.030){float z=fract(vK.x*13.);alb=z<.3?vec3(${lin('#f4f1dc')}):z<.58?vec3(${lin('#f2c93a')}):z<.8?vec3(${lin('#e07aa4')}):vec3(${lin('#9a7ae0')});if(dot(f,f)<.004)alb=vec3(.5,.28,.03);t.a=1.;}}   // wild flowers
  if(t.a<.42)discard;`);
 {const D=new V.Geo(512);V.shrub(D,0,0,1,3.1);const b=D.geometry();for(const k of ['aC','aM'])b.deleteAttribute(k);
  plant(bn,92,b,`float k=step(.93,t.r)*step(.93,mapAt(q+vec2(.7,0.)).r)*step(.93,mapAt(q-vec2(.7,0.)).r)*step(.93,mapAt(q+vec2(0.,.7)).r)*step(.93,mapAt(q-vec2(0.,.7)).r)*(1.-t.b)*reach;w=(.40+.44*s)*k;h=w*(.90+.30*fract(s*7.));vK.w=step(.80,fract(iO.y*53.3));`,
   `vec4 t=texture(uTex,vec3(vUv,${LAY('leaf')}));if(t.a<.42)discard;n=normalize(vN);ao=clamp(.45+vW.y*.7,.45,1.);alb=t.rgb*mix(vec3(.17,.27,.075),vec3(.30,.33,.12),fract(vK.x*5.))*(.85+.4*b);
   if(vK.w>.5&&vW.y>.18){vec2 q=vUv*7.,i=floor(q),f=fract(q)-.5;f+=vec2(h21(i*1.7+vK.x*41.)-.5,h21(i.yx*2.3+vK.x*29.)-.5)*.5;if(h21(i*3.1+vK.x*57.)<.20&&dot(f,f)<.035){float z=fract(vK.x*11.);alb=z<.35?vec3(${lin('#e0508a')}):z<.7?vec3(${lin('#f0b030')}):vec3(${lin('#f4eee0')});}}`)}}   // some are in flower
// ---------- every frame ----------
const D0=new T.Vector3();
V.meadow=()=>{if(area!=='dharavi'&&typeof screen!=='undefined'&&screen==='game'||!V.groundRoot||!V.groundRoot.visible||!V.L){if(root)root.visible=false;return}
 if(!root)init();if(made!==V.q)plants();const c=V.cam.position,x=c.x/U,y=c.z/U,i0=Math.floor(x/TW-1.5),j0=Math.floor(y/TW-1.5);let next=null,nd=1e9,any=0;
 for(let j=j0;j<j0+4;j++)for(let i=i0;i<i0+4;i++){const s=slots[((j%4)+4)%4*4+((i%4)+4)%4];if(s.i!==i||s.j!==j){if(s.n&&s.state===2){wipe(s)}if(job&&job.s===s)job=null;s.i=i;s.j=j;s.n=0;s.state=0}
  if(s.state===0){const d=Math.hypot((i+.5)*TW-x,(j+.5)*TW-y);if(d<nd){nd=d;next=s}}any+=s.n}
 const t=performance.now(),ms=V.real>.03?.8:1.6;while(performance.now()-t<ms){if(!job){if(!next)break;next.state=1;job={s:next,g:paint(next)};next=null}if(job.g.next().done){job=null;break}}
 if(fresh&&(!job&&!next||t-sentAt>700)){fresh=0;sentAt=t;tex.needsUpdate=true}
 root.visible=any>0;if(!any)return;V.cam.getWorldDirection(D0);const l=Math.hypot(D0.x,D0.z)||1,fx=D0.x/l,fz=D0.z/l,low=c.y<14;meshes[0].visible=low;
 const foot=area==='dharavi'&&!V.view.shot?driving?1.6:.62:0;for(const m of meshes){const u=m.material.uniforms,f=m.userData.fwd;u.uAt.value.set(c.x+fx*f,c.z+fz*f);u.uFoot.value.set(P.x*U,P.y*U,foot)}};   // most of them in front of you, where you look
V.isGrass=(x,y)=>{if(!data)return 0;const i=Math.floor(x/TW),j=Math.floor(y/TW),s=slots[((j%4)+4)%4*4+((i%4)+4)%4];if(s.i!==i||s.j!==j||s.state!==2)return -1;return data[(((Math.floor(y*KP)%NP)+NP)%NP*NP+((Math.floor(x*KP)%NP)+NP)%NP)*4]/255};
V.meadowState=()=>({ready:slots.filter(s=>s.state===2).length,cells:slots.reduce((a,s)=>a+s.n,0),on:!!root&&root.visible,blades:meshes.map(m=>m.geometry.instanceCount)});
{const d0=V.draw;V.draw=function(){V.meadow();return d0.apply(this,arguments)}}
// ================================================================ HOOPS PARK
const put=V.put,WHITE='#f4f4f0';
// a basketball stand: the pole behind the line, an arm out over the court, the board, the ring and its net
const stand=(A,B,D,h)=>{A.push(h.x*U,0,h.y*U,h.s>0?0:Math.PI);A.ao(1).mt('white',6,90).col('#2f3a40');A.rod([0,0,0],[0,3.1,0],.085,8);A.rod([0,3.05,0],[1.5,3.45,0],.06,6);A.rod([0,2.3,0],[1.5,3.05,0],.045,6);
 A.mt('white').col('#b8412e');A.box(-.17,.02,-.17,.17,1.75,.17,'nsewt');A.mt('white',3,120).col(WHITE);A.box(1.5,2.9,-.9,1.55,3.95,.9,'nsewtb');A.pop();
 B.push(h.x*U,0,h.y*U,h.s>0?0:Math.PI);const X=1.556,line=(y0,z0,y1,z1,w=.05)=>{B.quad([X,Math.min(y0,y1)-(y0===y1?w/2:0),Math.max(z0,z1)+(z0===z1?w/2:0)],[X,Math.min(y0,y1)-(y0===y1?w/2:0),Math.min(z0,z1)-(z0===z1?w/2:0)],[X,Math.max(y0,y1)+(y0===y1?w/2:0),Math.min(z0,z1)-(z0===z1?w/2:0)],[X,Math.max(y0,y1)+(y0===y1?w/2:0),Math.max(z0,z1)+(z0===z1?w/2:0)])};
 B.ao(1).mt('white').col('#d8432f');line(2.93,-.88,2.93,.88);line(3.92,-.88,3.92,.88);line(2.93,-.88,3.92,-.88);line(2.93,.88,3.92,.88);line(3.08,-.3,3.08,.3);line(3.54,-.3,3.54,.3);line(3.08,-.3,3.54,-.3);line(3.08,.3,3.54,.3);
 const rx=2.0,ry=3.05,R=.228,N=16,ring=(k,y,r)=>[rx+Math.cos(k/N*P2)*r,y,Math.sin(k/N*P2)*r];B.mt('white',6,120).col('#e8622a');for(let k=0;k<N;k++)B.rod(ring(k,ry,R),ring(k+1,ry,R),.016,5);B.box(1.55,2.98,-.10,1.79,3.07,.10,'nsewtb');
 B.mt('white').col('#f2f0e6');for(let k=0;k<N;k+=2)for(const s of [1,-1]){B.rod(ring(k,ry,R),ring(k+s,ry-.16,R*.86),.005,3);B.rod(ring(k+s,ry-.16,R*.86),ring(k,ry-.32,R*.66),.005,3);B.rod(ring(k,ry-.32,R*.66),ring(k+s,ry-.44,R*.58),.005,3)}B.pop()};
const flood=(A,B,x,z,mx,mz)=>{const a=Math.atan2(mz-z,mx-x);A.ao(1).mt('white',6,60).col('#59636a');A.rod([x,0,z],[x,6.4,z],.075,7);A.push(x,6.4,z,a);A.rod([-.05,0,-.75],[-.05,0,.75],.045,5);for(const k of [-.5,.5]){A.mt('white').col('#2f363b');A.box(.0,-.18,k-.24,.22,.16,k+.24,'nsewtb');A.mt('white',2,255).col('#fff0cc');A.quad([.225,-.15,k+.21],[.225,-.15,k-.21],[.225,.13,k-.21],[.225,.13,k+.21])}A.pop();B.mt('concrete').col('#b0aa9c');B.box(x-.2,0,z-.2,x+.2,.32,z+.2);V.lamp(B,x+Math.cos(a)*3.4,5.6,z+Math.sin(a)*3.4,15,[1.5,1.32,1.0])};
const steps=(A,B,s)=>{const x0=s.x*U,x1=(s.x+s.w)*U,z0=s.y*U;V.solid(s.x,s.y,s.w,s.h,1.1);for(let k=0;k<3;k++){const y=1.17-k*.39,z=z0+k*.8;A.ao(.75,1).mt('concrete').col(['#c8c2b2','#d0cabb','#d8d2c4'][k]);A.box(x0,0,z,x1,y-.05,z+.8,k===0?'nsewt':'sewt');A.ao(1).mt('wood').col('#b98a58');for(let q=0;q<2;q++)A.box(x0+.12,y-.05,z+.12+q*.3,x1-.12,y,z+.36+q*.3,'nsewt')}
 B.mt('white').col('#1f5f58');for(let x=x0;x<=x1+.01;x+=(x1-x0)/5)B.rod([x,1.1,z0+.04],[x,2.0,z0+.04],.028,5);for(const y of [1.55,2.0])B.rod([x0,y,z0+.04],[x1,y,z0+.04],.028,5)};
const bed=(A,B,D,q)=>{const [x,y,rx,ry]=q,cx=x*U,cz=y*U;for(let i=0;i<46;i++){const a=rnd(x+i)*P2,d=Math.sqrt(rnd(y+i*1.7))*.92,px=cx+Math.cos(a)*rx*U*d,pz=cz+Math.sin(a)*ry*U*d,h=.22+rnd(i*3+x)*.22;D.mt('leaf',4,70,i*5).col(['#7fae52','#6f9a48','#8fb85a'][i%3]);D.card(px,0,pz,.36,h,a);D.card(px,0,pz,.36,h,a+1.5);
  B.mt('white').col(['#e0485c','#f4c63a','#f6f2e8','#c86ac0','#f08a3a'][(i+Math.floor(x))%5]);for(let k=0;k<3;k++)B.ball(px+(rnd(i+k)-.5)*.24,h*.92+rnd(i*2+k)*.08,pz+(rnd(i*5+k)-.5)*.24,.045,.03,.045,5,3)}
 B.mt('stone').col('#cfc4ac');for(let k=0;k<26;k++){const a=k/26*P2;B.ball(cx+Math.cos(a)*(rx*U+.08),.04,cz+Math.sin(a)*(ry*U+.08),.15,.10,.12,5,3)}};
const hoops=()=>{const q=HOOPS;if(!q.on)return;const c=q.court,X=q.mid.x*U,Z=q.mid.y*U;V.fence(q,1.25,'#1f5f58',q.gates.map(g=>[g.x,g.y,258]));
 for(const h of q.hoops)put(h.x,h.y,4,(A,B,D)=>stand(A,B,D,h));for(const l of q.lamps)put(l[0],l[1],7,(A,B)=>flood(A,B,l[0]*U,l[1]*U,X,Z));for(const s of q.stands)put(s.x+s.w/2,s.y+s.h/2,2,(A,B)=>steps(A,B,s));
 for(const [x,y] of q.benches)put(x,y,1,(A,B)=>V.bench(B,x*U,y*U,Math.PI));for(const b of q.beds)put(b[0],b[1],1,(A,B,D)=>bed(A,B,D,b));
 put(q.plaza.x,q.plaza.y,3,A=>V.fountain(A,q.plaza.x*U,q.plaza.y*U,q.plaza.pool*U));V.solid(q.plaza.x-q.plaza.pool,q.plaza.y-q.plaza.pool,q.plaza.pool*2,q.plaza.pool*2,.6);
 for(const t of [[6250,-3000,0,2300],[9850,-3000,0,2300]])put(t[0],t[1]+600,1,(A,B,D)=>{for(let k=0;k<t[3];k+=95)V.shrub(D,t[0]*U,(t[1]+k-300)*U,.42+rnd(k)*.14,k+t[0])});   // a hedge down each side
 for(const g of q.gates)put(g.x,g.y,4,(A,B)=>{const x=g.x*U,z=g.y*U;for(const k of [-2.4,2.4]){V.solid(g.x+k*100-26,g.y-26,52,52,3.0);A.ao(.8,1).mt('brick').col('#d8a888');A.box(x+k-.26,0,z-.26,x+k+.26,2.9,z+.26,'nsew');A.ao(1).mt('stone').col('#f0e6d0');A.box(x+k-.34,2.9,z-.34,x+k+.34,3.05,z+.34,'nsewtb');A.mt('white',2,200).col('#ffe2a8');A.ball(x+k,3.2,z,.15,.15,.15,8,6)}
  A.mt('white').col('#1f5f58');A.box(x-2.7,3.05,z-.07,x+2.7,3.9,z+.07,'nsewtb');for(const s of [1,-1])V.board(A,x,3.48,z+s*.07,s*Math.PI/2,5.2,.74,'HOOPS PARK',{bg:'#1f5f58',fg:'#f6efd8',lit:200});V.lamp(B,x,3.1,z,7,[1,.8,.5])})};
{const p0=V.placeAll;V.placeAll=()=>{if(V.placed===2)return p0();p0();try{hoops()}catch(e){V.lastErr=e;(V.placeErrs=V.placeErrs||[]).push('hoops: '+e.stack.split('\n').slice(0,3).join(' | '))}}}
})();
