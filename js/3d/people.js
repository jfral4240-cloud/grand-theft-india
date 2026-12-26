// The 3D view, part 12: people. One body, built here from rounded sections, with every haircut, saree, cap and pair of
// trousers attached; each person shows only what they are wearing. The bones are posed in plain code every frame (walking,
// aiming, riding, falling over...) and handed to the graphics card in one small texture, so a crowd costs two draws.
// Facing +x, up +y, their right hand is at +z. Metres.
(()=>{const V=V3,T=THREE,U=V.U,P2=Math.PI*2,cl=(v,a=0,b=1)=>v<a?a:v>b?b:v,sm=(a,b,v)=>{v=cl((v-a)/(b-a));return v*v*(3-2*v)};
// ---------- bones: 0 hips, 1 chest, 2 head, 3-5 left arm (upper, fore, hand), 6-8 right arm, 9-11 left leg, 12-14 right leg, 15 whatever is held ----------
const J=[[0,.93,0],[0,1.10,0],[0,1.455,0],[-.005,1.385,-.178],[-.012,1.105,-.198],[0,.855,-.205],[-.005,1.385,.178],[-.012,1.105,.198],[0,.855,.205],[0,.90,-.088],[.01,.49,-.092],[-.022,.085,-.096],[0,.90,.088],[.01,.49,.092],[-.022,.085,.096],[0,0,0]];
const PART={hair:1,longhair:2,tache:3,beard:4,trousers:5,shorts:6,lungi:7,shirt:8,longsleeve:9,kurta:10,saree:11,cap:12,helmet:13,topi:14,sandals:15,shoes:16,belt:17,vest:18,sleeveS:19,fistL:20,openL:21,fistR:22,openR:23,legs:24,blouse:25,headset:26,shades:27,dupatta:28,tie:29,bag:30,bunny:31};V.PART=PART;
// what colour a surface takes: 0 its own, 1 skin, 2 hair, 3 shirt, 4 trousers, 5 second colour, 6 shoes
class Skin{constructor(){this.p=[];this.n=[];this.c=[];this.b=[];this.d=[];this.ix=[];this.of(0,1)}
 of(part,slot,col='#fff',gloss=0){this.part=part;this.slot=slot;const q=V.hex(col);this.q=q;this.gl=gloss;this.a0=1;return this}
 v(x,y,z,nx,ny,nz,b,ao=1){this.p.push(x,y,z);this.n.push(nx*127,ny*127,nz*127,0);this.c.push(this.q[0],this.q[1],this.q[2],cl(ao*this.a0)*255);this.b.push(b[0],b[1],b[2]*255,this.slot);this.d.push(this.part,this.gl*255,0,0);return this.p.length/3-1}
 // rings going up: [y, middle x, middle z, radius front to back, radius side to side]. bone(y,x,z) says which bones move a point. skip(cos, j) leaves holes
 tube(R,n,bone,o={}){const m=R.length,P=[],F=[];for(let j=0;j<m;j++)for(let i=0;i<n;i++){const a=i/n*P2+(o.tw||0),c=Math.cos(a),s=Math.sin(a),r=R[j],e=o.sq?Math.pow(Math.abs(c)**o.sq+Math.abs(s)**o.sq,-1/o.sq):1;let x=r[1]+c*e*r[3],y=r[0],z=r[2]+s*e*r[4];if(o.warp){const w=o.warp(x,y,z,c,s,j);x=w[0];y=w[1];z=w[2]}P.push([x,y,z])}
  const at=(j,i)=>P[j*n+(i%n+n)%n],N=P.map(()=>[0,0,0]);
  for(let j=0;j<m-1;j++)for(let i=0;i<n;i++){if(o.skip&&o.skip(Math.cos((i+.5)/n*P2+(o.tw||0)),j,Math.sin((i+.5)/n*P2+(o.tw||0)))){F.push(0);continue}F.push(1);const a=at(j,i+1),b=at(j,i),c=at(j+1,i),d=at(j+1,i+1),px=c[0]-a[0],py=c[1]-a[1],pz=c[2]-a[2],qx=d[0]-b[0],qy=d[1]-b[1],qz=d[2]-b[2],x=py*qz-pz*qy,y=pz*qx-px*qz,z=px*qy-py*qx;for(const k of [[j,i],[j,i+1],[j+1,i],[j+1,i+1]]){const q=N[k[0]*n+k[1]%n];q[0]+=x;q[1]+=y;q[2]+=z}}
  const base=P.map((p,k)=>{const q=N[k],l=Math.hypot(...q)||1;const u=o.under&&k<n?.35:1;return this.v(p[0],p[1],p[2],q[0]/l,q[1]/l,q[2]/l,bone(p[1],p[0],p[2],(k/n)|0),(o.ao?o.ao(p[1],p[0],p[2]):1)*u)});
  for(let j=0;j<m-1;j++)for(let i=0;i<n;i++){if(!F[j*n+i])continue;const a=base[j*n+(i+1)%n],b=base[j*n+i],c=base[(j+1)*n+i],d=base[(j+1)*n+(i+1)%n];this.ix.push(a,b,c,a,c,d)}return this}
 ball(x,y,z,rx,ry,rz,n,m,b,o={}){const R=[];for(let j=0;j<=m;j++){const f=(o.from||0)*Math.PI+((o.to??1)-(o.from||0))*Math.PI*j/m,q=Math.max(Math.sin(f),.001);R.push([y-Math.cos(f)*ry,x,z,rx*q,rz*q])}return this.tube(R,n,typeof b==='function'?b:()=>b,o)}
 // a bar between two points, moved by one bone
 rod(a,b,r,n,bn,r2=r){const d=[b[0]-a[0],b[1]-a[1],b[2]-a[2]],l=Math.hypot(...d);d[0]/=l;d[1]/=l;d[2]/=l;const q=Math.abs(d[1])>.9?[1,0,0]:[0,1,0];let e=[d[1]*q[2]-d[2]*q[1],d[2]*q[0]-d[0]*q[2],d[0]*q[1]-d[1]*q[0]];const m=Math.hypot(...e);e=e.map(v=>v/m);const f=[d[1]*e[2]-d[2]*e[1],d[2]*e[0]-d[0]*e[2],d[0]*e[1]-d[1]*e[0]],o=[];for(let i=0;i<n;i++){const t=i/n*P2,c=Math.cos(t),s=Math.sin(t),N=[0,1,2].map(k=>e[k]*c+f[k]*s);o.push(this.v(a[0]+N[0]*r,a[1]+N[1]*r,a[2]+N[2]*r,...N,bn),this.v(b[0]+N[0]*r2,b[1]+N[1]*r2,b[2]+N[2]*r2,...N,bn))}for(let i=0;i<n;i++){const k=i*2,j=((i+1)%n)*2;this.ix.push(o[k],o[j+1],o[k+1],o[k],o[j],o[j+1])}return this}
 quad(P,bn){const [a,b,c,d]=P,px=c[0]-a[0],py=c[1]-a[1],pz=c[2]-a[2],qx=d[0]-b[0],qy=d[1]-b[1],qz=d[2]-b[2];let x=py*qz-pz*qy,y=pz*qx-px*qz,z=px*qy-py*qx;const l=Math.hypot(x,y,z)||1;const k=P.map((p,i)=>this.v(p[0],p[1],p[2],x/l,y/l,z/l,typeof bn==='function'?bn(p[1],p[0],p[2]):bn));this.ix.push(k[0],k[1],k[2],k[0],k[2],k[3]);return this}
 geometry(){const g=new T.BufferGeometry();g.setAttribute('position',new T.BufferAttribute(new Float32Array(this.p),3));g.setAttribute('normal',new T.BufferAttribute(new Int8Array(this.n),4,true));g.setAttribute('aC',new T.BufferAttribute(new Uint8Array(this.c),4,true));g.setAttribute('aB',new T.BufferAttribute(new Uint8Array(this.b),4,false));g.setAttribute('aD',new T.BufferAttribute(new Uint8Array(this.d),4,false));g.setIndex(this.p.length/3<65536?new T.BufferAttribute(new Uint16Array(this.ix),1):new T.BufferAttribute(new Uint32Array(this.ix),1));return g}}
// ---------- the body ----------
function body(hi){const S=new Skin(),n=hi?14:7,na=hi?9:5,P=PART;
 const spine=y=>y>1.17?[1,1,0]:y<.97?[0,0,0]:[0,1,sm(.97,1.17,y)],arm=k=>y=>y>1.40?[1,k,.55]:y>1.33?[1,k,.55+.45*sm(1.40,1.33,y)]:y>1.15?[k,k,0]:y>1.06?[k,k+1,sm(1.15,1.06,y)]:y>.885?[k+1,k+1,0]:[k+1,k+2,sm(.885,.845,y)],
  leg=k=>y=>y>.93?[0,k,.35]:y>.85?[0,k,.35+.65*sm(.93,.85,y)]:y>.55?[k,k,0]:y>.43?[k,k+1,sm(.55,.43,y)]:y>.12?[k+1,k+1,0]:[k+1,k+2,sm(.12,.07,y)],
  skirt=(y,x,z)=>{const w=sm(-.10,.10,z);return y>.86?[0,z>0?12:9,.55*sm(.98,.86,y)]:y>.49?[9,12,w]:[10,13,w]};
 // the head: face, ears, nose, eyes
 S.of(0,1);S.tube([[1.40,-.012,0,.056,.060],[1.45,-.008,0,.050,.052],[1.52,-.006,0,.050,.050]],hi?10:6,y=>y<1.435?[1,2,.35]:[2,2,0]);
 S.tube([[1.474,.046,0,.012,.012],[1.480,.046,0,.036,.032],[1.494,.034,0,.060,.049],[1.515,.021,0,.078,.061],[1.545,.012,0,.090,.069],[1.58,.007,0,.096,.075],[1.62,.003,0,.099,.078],[1.655,0,0,.096,.075],[1.688,-.004,0,.080,.063],[1.708,-.006,0,.050,.040],[1.714,-.006,0,.001,.001]],n,()=>[2,2,0],{warp:(x,y,z,c,s)=>c>.6&&y>1.585&&y<1.625?[x-.006*sm(.6,1,c),y,z]:[x,y,z]});
 if(hi){for(const s of [-1,1]){S.ball(-.004,1.582,s*.079,.020,.031,.011,7,5,[2,2,0]);
   S.of(0,0,'#f4f1ea',.4);S.ball(.083,1.604,s*.031,.0155,.0115,.0165,8,5,[2,2,0]);S.of(0,0,'#22130b',.8);S.ball(.0935,1.603,s*.0305,.0065,.0088,.0088,7,5,[2,2,0]);S.of(0,1);S.a0=.78;S.tube([[1.611,.083,s*.031,.0175,.019],[1.618,.084,s*.031,.0165,.0185],[1.623,.080,s*.031,.012,.016]],8,()=>[2,2,0]);S.a0=1;S.of(0,2);S.rod([.0955,1.6275,s*.013],[.0855,1.631,s*.050],.0045,4,[2,2,0],.0028);S.of(0,1)}
  S.tube([[1.553,.096,0,.013,.018],[1.562,.103,0,.0165,.0185],[1.574,.105,0,.0145,.0135],[1.594,.097,0,.012,.0095],[1.612,.090,0,.009,.008]],8,()=>[2,2,0]);S.of(0,0,'#8c4a3c');S.ball(.0885,1.5305,0,.0085,.0072,.0215,8,4,[2,2,0]);S.of(0,0,'#6c342c');S.ball(.0935,1.5315,0,.0055,.0016,.0195,6,3,[2,2,0])}
 else{S.of(0,1);S.ball(.100,1.575,0,.016,.022,.014,5,3,[2,2,0])}
 // hair: short, tied back, moustache, beard
 const crown=(gr,lo)=>{const R=[[lo,-.016,0,.080,.066],[1.555,-.012,0,.098,.081],[1.60,-.008,0,.108,.0875],[1.645,-.006,0,.110,.0875],[1.685,-.008,0,.094,.076],[1.712,-.010,0,.064,.053],[1.727,-.012,0,.030,.026],[1.730,-.012,0,.001,.001]];S.tube(R,hi?16:8,()=>[2,2,0],{warp:(x,y,z,c,s)=>{const f=sm(.05,.45,c)*(y<1.668?1:sm(1.70,1.668,y)*.6);const side=sm(-.45,.05,c)*(y<1.60?1:0)*.9,k=Math.max(f*(y<1.668?1:.35),side);const bump=1+gr*Math.sin(s*9+y*60)*.02;return[(x+.006)*(1-.20*k)*bump-.006,y,z*(1-.20*k)*bump]},ao:y=>.72+.28*sm(1.55,1.70,y)})};
 S.of(P.hair,2);crown(1,1.525);S.of(P.longhair,2);crown(0,1.50);S.ball(-.115,1.60,0,.045,.048,.050,hi?9:5,hi?6:3,[2,2,0]);S.tube([[1.10,-.128,0,.010,.012],[1.18,-.135,0,.020,.022],[1.30,-.128,0,.024,.026],[1.42,-.110,0,.026,.028],[1.54,-.100,0,.034,.034]],hi?7:4,y=>y<1.45?[1,2,.25]:[2,2,0]);
 S.of(P.tache,2);for(const s of [-1,1])S.ball(.0965,1.5475,s*.0145,.0095,.0085,.0215,hi?7:4,hi?4:3,[2,2,0]);
 S.of(P.beard,2);S.tube([[1.462,.050,0,.012,.012],[1.468,.048,0,.044,.040],[1.485,.036,0,.069,.058],[1.508,.022,0,.085,.069],[1.532,.012,0,.093,.075],[1.556,.004,0,.092,.078]],hi?12:6,()=>[2,2,0],{skip:(c,j)=>c>.93&&j>3});
 // arms and hands
 for(const s of [-1,1]){const k=s<0?3:6,z=s*.198;S.of(0,1);S.tube([[.845,0,s*.205,.024,.020],[.89,-.004,s*.204,.027,.024],[.97,-.010,s*.201,.036,.033],[1.05,-.013,s*.199,.041,.038],[1.105,-.012,s*.198,.039,.038],[1.17,-.010,s*.193,.043,.041],[1.26,-.008,s*.187,.047,.045],[1.33,-.006,s*.181,.046,.046]],na,arm(k));
  // an open hand, and a fist
  S.of(s<0?P.openL:P.openR,1);S.tube([[.672,.012,s*.202,.002,.002],[.680,.012,s*.202,.020,.0105],[.715,.008,s*.202,.031,.0125],[.755,.004,s*.203,.038,.0155],[.795,.001,s*.204,.038,.018],[.83,0,s*.205,.029,.018],[.858,0,s*.205,.024,.020]],hi?8:5,y=>y>.84?[k+1,k+2,.7]:[k+2,k+2,0]);if(hi)S.rod([.028,.812,s*.200],[.050,.752,s*.188],.0115,6,[k+2,k+2,0],.008);
  S.of(s<0?P.fistL:P.fistR,1);S.ball(.010,.792,s*.203,.040,.044,.030,hi?9:5,hi?6:4,[k+2,k+2,0]);S.tube([[.80,.004,s*.204,.034,.024],[.83,0,s*.205,.028,.020],[.858,0,s*.205,.024,.020]],hi?8:5,y=>y>.84?[k+1,k+2,.7]:[k+2,k+2,0]);if(hi){for(let i=0;i<4;i++)S.ball(.036,.812-i*.0155,s*.196,.013,.0085,.021,6,4,[k+2,k+2,0]);S.rod([.030,.818,s*.186],[.050,.795,s*.182],.010,5,[k+2,k+2,0])}
  // sleeves
  S.of(P.sleeveS,3);S.tube([[1.158,-.010,s*.194,.050,.048],[1.170,-.010,s*.193,.056,.054],[1.24,-.009,s*.188,.057,.055],[1.32,-.006,s*.180,.060,.057],[1.37,-.004,s*.166,.060,.058],[1.412,-.004,s*.140,.044,.046],[1.43,-.004,s*.11,.022,.03]],na+2,arm(k),{under:1});
  S.of(P.longsleeve,3);S.tube([[.866,-.002,s*.205,.030,.027],[.874,-.002,s*.205,.034,.031],[.90,-.005,s*.204,.034,.031],[.98,-.010,s*.201,.042,.039],[1.06,-.013,s*.199,.047,.044],[1.11,-.012,s*.198,.046,.045],[1.18,-.010,s*.193,.050,.048],[1.26,-.008,s*.187,.055,.053],[1.33,-.006,s*.180,.060,.057],[1.37,-.004,s*.166,.060,.058],[1.412,-.004,s*.140,.044,.046],[1.43,-.004,s*.11,.022,.03]],na+1,arm(k),{under:1})}
 // legs
 for(const s of [-1,1]){const k=s<0?9:12,L=leg(k),z=y=>s*(.096-.004*sm(.09,.49,y)-.004*sm(.49,.9,y));
  S.of(P.legs,1);S.tube([[.07,-.018,s*.096,.030,.026],[.12,-.018,s*.096,.030,.027],[.20,-.014,s*.095,.037,.034],[.32,-.012,s*.094,.049,.045],[.42,0,s*.093,.045,.043],[.49,.010,s*.092,.047,.044],[.56,.008,s*.091,.050,.048],[.70,.003,s*.090,.064,.060],[.84,0,s*.088,.077,.072],[.92,0,s*.086,.070,.066]],na,L);
  S.of(P.trousers,4);S.tube([[.060,-.012,s*.096,.044,.040],[.070,-.012,s*.096,.056,.050],[.10,-.014,s*.096,.055,.049],[.22,-.010,s*.095,.056,.052],[.36,-.004,s*.094,.061,.057],[.46,.006,s*.092,.063,.059],[.52,.009,s*.092,.065,.061],[.64,.005,s*.091,.074,.070],[.78,0,s*.090,.087,.081],[.88,-.004,s*.086,.095,.084],[.95,-.004,s*.074,.092,.080]],na+1,L,{under:1,ao:y=>.75+.25*sm(.05,.5,y)});
  S.of(P.shorts,4);S.tube([[.455,.006,s*.092,.056,.054],[.465,.006,s*.092,.072,.068],[.52,.008,s*.092,.073,.069],[.64,.005,s*.091,.078,.074],[.78,0,s*.090,.087,.081],[.88,-.004,s*.086,.095,.084],[.95,-.004,s*.074,.092,.080]],na,L,{under:1});
  // feet: sandals show toes; shoes do not
  const foot=(rx,ry,rz,cx,o)=>S.ball(cx,.040,s*.098,rx,ry,rz,hi?10:6,hi?6:4,(y,x)=>[k+2,k+2,0],{warp:(x,y,z2,c)=>{const t=sm(.02,.16,x);y=Math.max(y,o);if(y>.045)y=.045+(y-.045)*(1-.55*t);return[x,y,z2+s*.006*t]}});
  S.of(P.sandals,1);foot(.118,.052,.040,.036,.022);S.of(P.sandals,6);S.ball(.040,.012,s*.099,.136,.013,.050,hi?10:6,3,[k+2,k+2,0]);if(hi){S.of(P.sandals,0,'#1c1a18');S.rod([.075,.068,s*.098],[.045,.050,s*.140],.0065,4,[k+2,k+2,0]);S.rod([.075,.068,s*.098],[.045,.050,s*.058],.0065,4,[k+2,k+2,0])}
  S.of(P.shoes,6,'#fff',.35);foot(.136,.066,.050,.040,.018);S.of(P.shoes,0,'#17161a');S.ball(.042,.010,s*.099,.140,.012,.053,hi?10:6,3,[k+2,k+2,0])}
 for(const [part] of [[P.trousers],[P.shorts]]){S.of(part,4);S.tube([[.795,-.002,0,.035,.05],[.82,-.004,0,.075,.115],[.87,-.006,0,.106,.158],[.93,-.004,0,.112,.166],[.985,0,0,.106,.156],[1.0,0,0,.100,.150]],n,()=>[0,0,0])}
 // shirts
 const men=[[.835,-.002,0,.110,.166],[.845,-.002,0,.124,.178],[.90,-.003,0,.124,.177],[.97,0,0,.117,.168],[1.06,.003,0,.112,.163],[1.15,.006,0,.116,.170],[1.24,.008,0,.124,.182],[1.31,.006,0,.122,.184],[1.36,.002,0,.110,.170],[1.40,-.002,0,.090,.130],[1.428,-.006,0,.070,.086],[1.452,-.007,0,.061,.063],[1.462,-.007,0,.054,.056]];
 S.of(P.shirt,3);S.tube(men,n+2,spine,{under:1,ao:y=>.82+.18*sm(.84,1.1,y)});if(hi){S.of(P.shirt,5,'#fff');for(let i=0;i<5;i++){const y=.92+i*.105;S.ball(.1185+(y>1.1?.010*sm(1.1,1.24,y):.004)-.004*sm(.93,1.0,y),y,0,.004,.006,.006,5,3,spine(y))}S.of(P.shirt,3);S.a0=.86;S.tube([[1.440,-.004,0,.072,.074],[1.466,-.002,0,.064,.066],[1.470,-.004,0,.058,.060]],n,()=>[1,2,.15],{skip:c=>c>.93});S.a0=1}
 S.of(P.kurta,3);S.tube([[.50,.004,0,.120,.172],[.51,.004,0,.142,.196],[.62,.003,0,.138,.192],[.76,0,0,.132,.186],[.86,-.002,0,.127,.180]],n+2,(y,x,z)=>skirt(y,x,z),{under:1});
 const wom=[[.88,0,0,.120,.170],[.94,0,0,.118,.166],[1.02,0,0,.102,.144],[1.09,.002,0,.099,.139],[1.17,.008,0,.110,.150],[1.24,.017,0,.127,.160],[1.29,.014,0,.121,.160],[1.35,.003,0,.104,.152],[1.40,-.003,0,.084,.118],[1.425,-.007,0,.066,.078],[1.44,-.008,0,.056,.060]];S.of(P.blouse,3);S.tube(wom,n+2,spine);
 // a saree: the pleated skirt with its border, and the loose end over the left shoulder
 S.of(P.saree,3);S.tube([[.050,.004,0,.150,.178],[.062,.004,0,.166,.196],[.17,.004,0,.160,.190],[.34,.004,0,.150,.186],[.52,.004,0,.143,.184],[.70,.002,0,.137,.184],[.84,0,0,.130,.180],[.94,0,0,.121,.168],[.99,0,0,.108,.153]],hi?22:9,skirt,{under:1,warp:(x,y,z,c,s)=>{const f=sm(.95,.4,y)*.012*Math.sin(Math.atan2(s,c)*(c>0?14:9));return[x*(1+f*4*Math.max(c,.2)),y,z*(1+f*2)]}});S.of(P.saree,5);S.tube([[.048,.004,0,.169,.199],[.115,.004,0,.166,.196]],hi?22:9,skirt,{warp:(x,y,z,c,s)=>{const f=.012*Math.sin(Math.atan2(s,c)*(c>0?14:9));return[x*(1+f*4*Math.max(c,.2)),y,z*(1+f*2)]}});
 const pallu=(part,slot,w0,dy)=>{S.of(part,slot);const C=[[.128,.96,.10],[.140,1.08,.055],[.148,1.20,.0],[.140,1.30,-.055],[.092,1.40,-.105],[.0,1.448,-.125],[-.085,1.40,-.120],[-.122,1.28,-.105],[-.126,1.12,-.095],[-.134,.94,-.092],[-.150,.76,-.090],[-.160,.60,-.088]];const W=C.map((c,i)=>w0*(i<4?1:i<7?.62:.95));for(let i=0;i<C.length-1;i++){const a=C[i],b=C[i+1],wa=W[i],wb=W[i+1];S.quad([[a[0],a[1],a[2]-wa],[a[0]-(i<4?.010:0),a[1]+dy*(i<4?1:0),a[2]+wa],[b[0]-(i<3?.010:0),b[1]+dy*(i<3?1:0),b[2]+wb],[b[0],b[1],b[2]-wb]],(y,x)=>y>1.17?[1,1,0]:y>.97?[0,1,sm(.97,1.17,y)]:x<0?[1,0,.5]:[0,0,0])}};pallu(P.saree,3,.085,.05);pallu(P.saree,5,.022,.01);pallu(P.dupatta,5,.075,.04);
 S.of(P.lungi,4);S.tube([[.20,.004,0,.124,.150],[.21,.004,0,.142,.170],[.36,.004,0,.140,.172],[.56,.003,0,.137,.176],[.76,0,0,.131,.178],[.90,0,0,.122,.170],[.99,0,0,.112,.158]],hi?16:8,skirt,{under:1});
 // caps, helmets, belts, vests and the rest
 S.of(P.cap,5);S.tube([[1.640,-.004,0,.110,.090],[1.678,-.004,0,.111,.091],[1.690,-.006,0,.132,.116],[1.712,-.010,0,.134,.118],[1.728,-.014,0,.100,.088],[1.732,-.014,0,.001,.001]],n+2,()=>[2,2,0],{warp:(x,y,z,c)=>[x,y+Math.max(0,c)*.022*sm(1.66,1.70,y),z]});S.of(P.cap,0,'#16161a',.7);S.tube([[1.636,-.004,0,.113,.093],[1.658,-.004,0,.113,.093]],n+2,()=>[2,2,0]);S.tube([[1.634,.060,0,.092,.074],[1.640,.052,0,.074,.076],[1.646,.040,0,.060,.070]],n+2,()=>[2,2,0],{skip:c=>c<-.1});S.of(P.cap,0,'#e8c040',.8);S.ball(.124,1.700,0,.006,.014,.014,6,4,[2,2,0]);
 S.of(P.helmet,5,'#fff',.85);S.tube([[1.49,-.010,0,.112,.098],[1.50,-.010,0,.124,.110],[1.55,-.008,0,.134,.118],[1.61,-.006,0,.139,.122],[1.67,-.008,0,.128,.114],[1.715,-.010,0,.095,.086],[1.742,-.012,0,.045,.040],[1.747,-.012,0,.001,.001]],n+2,()=>[2,2,0],{skip:(c,j)=>c>.62&&(j===2||j===3)});S.of(P.helmet,0,'#0b0f14',.95);S.tube([[1.545,-.006,0,.130,.114],[1.61,-.005,0,.134,.117],[1.675,-.008,0,.124,.110]],n+2,()=>[2,2,0],{skip:c=>c<.4});S.of(P.helmet,3,'#fff',.8);S.tube([[1.735,-.03,0,.06,.016],[1.752,-.03,0,.05,.012]],8,()=>[2,2,0]);
 S.of(P.topi,5);S.tube([[1.648,-.006,0,.107,.087],[1.70,-.008,0,.104,.084],[1.722,-.010,0,.086,.070],[1.728,-.010,0,.001,.001]],n,()=>[2,2,0]);
 S.of(P.belt,0,'#2a1a10',.4);S.tube([[.955,0,0,.121,.172],[.995,0,0,.119,.170]],n+2,()=>[0,0,0]);S.of(P.belt,0,'#d8b040',.9);S.ball(.121,.975,0,.007,.020,.026,6,4,[0,0,0]);S.of(P.belt,0,'#17171a',.3);S.ball(.0,.905,.195,.045,.075,.026,7,5,[0,0,0]);
 S.of(P.vest,5);S.tube([[.94,0,0,.120,.165],[.945,0,0,.142,.190],[1.10,.004,0,.142,.188],[1.24,.008,0,.146,.192],[1.33,.004,0,.134,.176],[1.385,0,0,.108,.140],[1.40,0,0,.09,.12]],n+2,spine,{under:1});if(hi){S.of(P.vest,0,'#1a1b1e',.1);for(const z of [-.09,0,.09])S.ball(.150,1.03,z,.024,.052,.036,6,4,spine(1.03))}
 S.of(P.headset,0,'#17181a',.4);S.tube([[1.700,-.004,0,.022,.093],[1.730,-.004,0,.020,.060],[1.742,-.004,0,.016,.001]],8,()=>[2,2,0]);for(const s of [-1,1]){S.ball(-.002,1.60,s*.092,.030,.036,.016,8,5,[2,2,0]);S.rod([-.004,1.63,s*.095],[-.004,1.705,s*.088],.008,5,[2,2,0])}S.rod([.01,1.58,-.098],[.088,1.535,-.045],.0045,4,[2,2,0]);S.ball(.092,1.533,-.040,.011,.008,.010,6,4,[2,2,0]);
 S.of(P.shades,0,'#0a0b0d',.95);for(const s of [-1,1]){S.ball(.096,1.602,s*.033,.008,.0175,.026,8,5,[2,2,0]);S.rod([.090,1.608,s*.058],[.0,1.602,s*.082],.0032,4,[2,2,0])}S.rod([.102,1.606,-.012],[.102,1.606,.012],.003,4,[2,2,0]);
 S.of(P.tie,5);S.tube([[1.04,.120,0,.002,.002],[1.075,.121,0,.006,.026],[1.22,.134,0,.006,.022],[1.40,.092,0,.006,.013],[1.432,.070,0,.012,.018]],5,spine);
 S.of(P.bag,5);S.ball(-.185,1.20,0,.075,.175,.125,n,6,spine(1.25),{sq:3.2});for(const s of [-1,1])S.tube([[1.02,.0,s*.115,.140,.014],[1.30,.0,s*.115,.142,.014],[1.42,-.01,s*.10,.085,.014]],8,spine,{skip:c=>c<-.6});
 return S.geometry()}
// ---------- drawing them ----------
const MAXP=160,TW=56;let data=null,tex=null,meshes=null;const uPose={value:null};
const VS=`precision highp sampler2D;uniform sampler2D uPose;attribute vec4 aC,aB,aD;attribute float aRow;varying vec3 vW,vN,vP;varying vec4 vC;flat varying vec4 vF;
vec4 px(int i){return texelFetch(uPose,ivec2(i,int(aRow+.5)),0);}
void main(){int row=int(aRow+.5),pt=int(aD.x+.5);vec4 k0=px(48),k1=px(49);int lo=int(k0.a+.5),hi=int(k1.a+.5);bool on=pt==0||(pt<16?(lo>>pt&1)==1:(hi>>(pt-16)&1)==1);
 if(!on){gl_Position=vec4(2.,2.,2.,1.);return;}
 int a=int(aB.x+.5)*3,b=int(aB.y+.5)*3;float w=aB.z/255.;vec4 m0=mix(px(a),px(b),w),m1=mix(px(a+1),px(b+1),w),m2=mix(px(a+2),px(b+2),w);vec4 p=vec4(position,1.);vec3 q=vec3(dot(m0,p),dot(m1,p),dot(m2,p));vN=normalize(vec3(dot(m0.xyz,normal),dot(m1.xyz,normal),dot(m2.xyz,normal)));
 int s=int(aB.w+.5);vec4 sh=px(50),tr=px(51),se=px(52),bo=px(53),ex=px(54);vec3 c=pow(aC.rgb,vec3(2.2));if(s==1)c*=k0.rgb;else if(s==2)c*=k1.rgb;else if(s==3)c*=sh.rgb;else if(s==4)c*=tr.rgb;else if(s==5)c*=se.rgb;else if(s==6)c*=bo.rgb;
 vC=vec4(c,aC.a);vF=vec4(float(s),aD.y/255.,s==3?sh.a:s==4?tr.a:0.,ex.a);vP=position;vW=q;gl_Position=projectionMatrix*viewMatrix*vec4(q,1.);}`;
const FS=`varying vec3 vW,vN,vP;varying vec4 vC;flat varying vec4 vF;
void main(){if(vF.w<.99&&ign(gl_FragCoord.xy)>vF.w)discard;vec3 n=normalize(vN+vec3(0.,1e-5,0.));if(!gl_FrontFacing)n=-n;vec3 v=normalize(cameraPosition-vW),a=vC.rgb;float s=vF.x,pt=vF.z;
 if(s>2.5&&s<4.5){vec2 f=texture2D(uNoise,vP.xy*vec2(1.1,.7)+vP.z*.9).gb-.5;n=normalize(n+vec3(f.x,0.,f.y)*.42);a*=.90+.22*texture2D(uNoise,vP.zy*2.3+vP.x).b;   // folds in the cloth
  if(pt>.5){float an=atan(vP.z,vP.x);if(pt<1.5)a*=mix(1.,.55,step(.62,fract(an*7.)));else if(pt<2.5)a*=(1.-.35*step(.72,fract(an*4.6)))*(1.-.35*step(.72,fract(vP.y*15.)));else if(pt<3.5)a=mix(a,vec3(.75),step(.60,fract(vP.y*11.))*.8);else if(pt<4.5){vec2 q=fract(vec2(an*5.,vP.y*17.))-.5;a=mix(a,min(a*2.4+.12,vec3(1.)),1.-smoothstep(.16,.24,length(q)));}else a=mix(a*.8,a*1.15,step(.5,fract(vP.y*30.+an)));}}
 float wr=s>.5&&s<1.5?.30:.12;vec3 c=lit(a,n,vW,v,vC.a,vF.y,.05,wr);if(s>.5&&s<1.5){float r=pow(1.-max(dot(n,v),0.),3.);c+=a*uAmbSky*r*.35;}gl_FragColor=vec4(fogIt(c,vW),1.);}`;
function init(){data=new Float32Array(TW*4*MAXP);tex=new T.DataTexture(data,TW,MAXP,T.RGBAFormat,T.FloatType);tex.minFilter=tex.magFilter=T.NearestFilter;tex.generateMipmaps=false;tex.needsUpdate=true;uPose.value=tex;
 const m=V.mat({vs:VS,fs:FS,u:{uPose},side:T.DoubleSide}),dm=new T.ShaderMaterial({uniforms:{uPose},side:T.DoubleSide,vertexShader:`precision highp sampler2D;uniform sampler2D uPose;attribute vec4 aC,aB,aD;attribute float aRow;vec4 px(int i){return texelFetch(uPose,ivec2(i,int(aRow+.5)),0);}
 void main(){int pt=int(aD.x+.5);int lo=int(px(48).a+.5),hi=int(px(49).a+.5);bool on=pt==0||(pt<16?(lo>>pt&1)==1:(hi>>(pt-16)&1)==1);if(!on){gl_Position=vec4(2.,2.,2.,1.);return;}int a=int(aB.x+.5)*3,b=int(aB.y+.5)*3;float w=aB.z/255.;vec4 m0=mix(px(a),px(b),w),m1=mix(px(a+1),px(b+1),w),m2=mix(px(a+2),px(b+2),w);vec4 p=vec4(position,1.);gl_Position=projectionMatrix*viewMatrix*vec4(dot(m0,p),dot(m1,p),dot(m2,p),1.);}`,fragmentShader:'void main(){gl_FragColor=vec4(1.);}'});
 meshes=[1,0].map(hi=>{const g0=body(hi),g=new T.InstancedBufferGeometry();g.index=g0.index;for(const k in g0.attributes)g.setAttribute(k,g0.attributes[k]);const r=new T.InstancedBufferAttribute(new Float32Array(MAXP),1);r.setUsage(T.DynamicDrawUsage);g.setAttribute('aRow',r);const o=new T.Mesh(g,m);o.frustumCulled=false;o.receiveShadow=true;o.matrixAutoUpdate=false;o.userData={r,n:0};V.scene.add(o);return o});
 // their shadows: the sharp ones near you (as finely shaped as they are themselves), the wide ones (always the plainer body)
 for(const [i,l] of [[0,1],[1,1],[1,2]]){const a=meshes[i].geometry,g=new T.InstancedBufferGeometry();g.index=a.index;for(const k in a.attributes)if(k!=='aRow')g.setAttribute(k,a.attributes[k]);const r=new T.InstancedBufferAttribute(new Float32Array(MAXP),1);r.setUsage(T.DynamicDrawUsage);g.setAttribute('aRow',r);const o=new T.Mesh(g,m);o.frustumCulled=false;o.castShadow=true;o.customDepthMaterial=dm;o.matrixAutoUpdate=false;o.layers.set(l);o.userData={r,n:0};V.scene.add(o);meshes.push(o)}}
// ---------- posing ----------
const M=new Float32Array(16*12),root=new Float32Array(12),R9=new Float32Array(9);
function rot(rz,rx,ry){const a=Math.cos(rz),b=Math.sin(rz),c=Math.cos(rx),d=Math.sin(rx),e=Math.cos(ry),f=Math.sin(ry);R9[0]=e*a+f*d*b;R9[1]=-e*b+f*d*a;R9[2]=f*c;R9[3]=c*b;R9[4]=c*a;R9[5]=-d;R9[6]=-f*a+e*d*b;R9[7]=f*b+e*d*a;R9[8]=e*c}
const PAR=[-1,0,1,1,3,4,1,6,7,0,9,10,0,12,13,8];
// turn a bone about its joint: rz swings a hanging limb forward, rx sideways, ry twists
function bone(i,rz=0,rx=0,ry=0,dx=0,dy=0,dz=0){rot(rz,rx,ry);const o=i*12;if(i===0){for(let r=0;r<3;r++)for(let c=0;c<3;c++)M[r*4+c]=R9[r*3+c];M[3]=J[0][0]+dx;M[7]=J[0][1]+dy;M[11]=J[0][2]+dz;return}
 const p=PAR[i]*12,A=J[i],B=J[PAR[i]],tx=A[0]-B[0]+dx,ty=A[1]-B[1]+dy,tz=A[2]-B[2]+dz;for(let r=0;r<3;r++){const q=p+r*4,a=M[q],b=M[q+1],c=M[q+2];for(let k=0;k<3;k++)M[o+r*4+k]=a*R9[k]+b*R9[3+k]+c*R9[6+k];M[o+r*4+3]=a*tx+b*ty+c*tz+M[q+3]}}
// bend an arm (k 3 or 6) or a leg (9 or 12) so its end reaches a point (in body space); pole: which way the elbow or knee points
function reach(k,tx,ty,tz,px,py,pz,o={}){const p=PAR[k]*12,A=J[k],B=J[PAR[k]],ox=A[0]-B[0]+(o.sx||0),oy=A[1]-B[1]+(o.sy||0),oz=A[2]-B[2],Sx=M[p]*ox+M[p+1]*oy+M[p+2]*oz+M[p+3],Sy=M[p+4]*ox+M[p+5]*oy+M[p+6]*oz+M[p+7],Sz=M[p+8]*ox+M[p+9]*oy+M[p+10]*oz+M[p+11];
 const la=Math.hypot(J[k+1][0]-A[0],J[k+1][1]-A[1],J[k+1][2]-A[2]),lb=Math.hypot(J[k+2][0]-J[k+1][0],J[k+2][1]-J[k+1][1],J[k+2][2]-J[k+1][2]);let dx=tx-Sx,dy=ty-Sy,dz=tz-Sz,d=Math.hypot(dx,dy,dz)||.001;dx/=d;dy/=d;dz/=d;d=cl(d,Math.abs(la-lb)+.02,la+lb-.003);
 const e=px*dx+py*dy+pz*dz;px-=dx*e;py-=dy*e;pz-=dz*e;const l=Math.hypot(px,py,pz)||1;px/=l;py/=l;pz/=l;const ca=(la*la+d*d-lb*lb)/(2*la*d),sa=Math.sqrt(Math.max(0,1-ca*ca)),Ex=Sx+dx*la*ca+px*la*sa,Ey=Sy+dy*la*ca+py*la*sa,Ez=Sz+dz*la*ca+pz*la*sa,Hx=Sx+dx*d,Hy=Sy+dy*d,Hz=Sz+dz*d,sg=k>8?-1:1;
 let zx=(py*dz-pz*dy)*sg,zy=(pz*dx-px*dz)*sg,zz=(px*dy-py*dx)*sg;const put=(i,ax,ay,az,bx,by,bz)=>{let yx=ax-bx,yy=ay-by,yz=az-bz;const q=Math.hypot(yx,yy,yz)||1;yx/=q;yy/=q;yz/=q;const xx=yy*zz-yz*zy,xy=yz*zx-yx*zz,xz=yx*zy-yy*zx,o=i*12;M[o]=xx;M[o+1]=yx;M[o+2]=zx;M[o+3]=ax;M[o+4]=xy;M[o+5]=yy;M[o+6]=zy;M[o+7]=ay;M[o+8]=xz;M[o+9]=yz;M[o+10]=zz;M[o+11]=az};
 put(k,Sx,Sy,Sz,Ex,Ey,Ez);put(k+1,Ex,Ey,Ez,Hx,Hy,Hz);const o1=(k+1)*12,o2=(k+2)*12;for(let i=0;i<12;i++)M[o2+i]=M[o1+i];M[o2+3]=Hx;M[o2+7]=Hy;M[o2+11]=Hz;if(k>8&&!o.toe){M[o2]=1;M[o2+1]=0;M[o2+2]=0;M[o2+4]=0;M[o2+5]=1;M[o2+6]=0;M[o2+8]=0;M[o2+9]=0;M[o2+10]=1}}
const legs=(a,b)=>{bone(9,a[0],a[2]||0,a[3]||0);bone(10,a[1]);bone(11,-(a[0]+a[1])*.9+(a[4]||0));bone(12,b[0],b[2]||0,b[3]||0);bone(13,b[1]);bone(14,-(b[0]+b[1])*.9+(b[4]||0))};
const arms=(a,b)=>{bone(3,a[0],a[2]??.06,a[3]||0);bone(4,a[1]);bone(5,a[4]||0,0,a[5]||0);bone(6,b[0],b[2]??-.06,b[3]||0);bone(7,b[1]);bone(8,b[4]||0,0,b[5]||0)};
// walking and running: ph runs 0 to 2 pi over two steps; k how far into it (0 standing, 1 walking), r running
function gait(ph,k,r,o={}){const s=Math.sin(ph),c=Math.cos(ph),A=(.46+.30*r)*k,kn=q=>-(.10+(.72+.75*r)*k*Math.max(0,Math.sin(q+.55))**1.6*(1)+.10*k),bob=(-Math.abs(c)*.012+Math.abs(s)*-.022*(1+r))*k-.004,lean=-(.04*k+.13*r)+(o.lean||0),tw=s*.10*k;
 const hip=o.hip||0;bone(0,lean*.5,c*.03*k,-tw-hip,0,bob-r*.02,0);bone(1,lean*.6+(o.bend||0),-c*.03*k,tw*1.9+(o.twist||0)+hip);bone(2,-lean*.9-(o.bend||0)*.7+(o.nod||0),0,-tw*.9+(o.look||0)-(o.twist||0)*.8);
 const th=q=>Math.sin(q)*A+.05*k+.16*r;legs([th(ph),kn(ph-Math.PI/2)],[th(ph+Math.PI),kn(ph+Math.PI/2)]);
 const sw=(.42+.45*r)*k,el=.22+.10*k+1.15*r;arms([-s*sw+.02,el+Math.max(0,-s)*.25*k,.07+.04*r],[s*sw+.02,el+Math.max(0,s)*.25*k,-.07-.04*r])}
const br=(t,s)=>Math.sin(t*1.7+s)*.012;
// over a low fence (js/3d/fences.js): q 0 to 1. Facing it, a hand goes down on the rail and both legs swing over to the
// side; sideways or backwards it is a jump with the knees up. Gives back how high the body has to be to clear it
function vault(S,q,a,x,y,sc){const f=S.vt.o,side=S.vt.fw>.6,ph=S.ph,k=S.k,r=S.r,s=Math.sin(ph),A=(.46+.30*r)*k,mx=(u,v)=>u+(v-u)*q,th=u=>Math.sin(u)*A+.05*k+.16*r,kn=u=>-(.10+(.72+.75*r)*k*Math.max(0,Math.sin(u+.55))**1.6+.10*k),lean=-(.04*k+.13*r),sw=(.42+.45*r)*k,el=.22+.10*k+1.15*r,hp=(S.hip||0)*(1-q);
 bone(0,mx(lean*.5,side?-.10:-.18),side?-1.0*q:0,mx(-s*.10*k,0)-hp);bone(1,mx(lean*.6,side?-.10:-.30),side?.34*q:0,mx(s*.19*k,0)+hp);bone(2,mx(-lean*.9,.10),side?.46*q:0,0);
 if(side)legs([mx(th(ph),.42),mx(kn(ph-Math.PI/2),-.50),-.58*q],[mx(th(ph+Math.PI),.20),mx(kn(ph+Math.PI/2),-.34),-.40*q]);else legs([mx(th(ph),1.55),mx(kn(ph-Math.PI/2),-2.05),.10*q],[mx(th(ph+Math.PI),1.30),mx(kn(ph+Math.PI/2),-1.95),-.10*q]);
 arms([mx(-s*sw+.02,side?.3:.7),mx(el,.35),.07+.5*q],[mx(s*sw+.02,side?.35:.6),mx(el,.55),-.07-(side?1.15:.6)*q]);
 const lift=q*Math.max(0,f.h+.09-(Math.min(M[139],M[175])-.07)*sc);   // the lower ankle goes over the rail
 if(side){const nx=-f.uy,ny=f.ux,d=(x-f.x0)*nx+(y-f.y0)*ny,c=Math.cos(a),n=Math.sin(a),wx=-nx*d*U,wz=-ny*d*U,e=-f.ux*n+f.uy*c;let bx=wx*c+wz*n,bz=-wx*n+wz*c;if(Math.abs(e)>.25){const t=(-.46-bz)/e;bx+=t*(f.ux*c+f.uy*n);bz=-.46}
  const w=sm(.15,.55,q),hx=M[63],hy=M[67],hz=M[71];reach(3,hx+(bx/sc-hx)*w,hy+((f.h-lift)/sc+.03-hy)*w,hz+(bz/sc-hz)*w,-.4,.2,-1)}
 return lift}
const IDLE=[(t,s)=>{},(t,s)=>{reach(3,.10,1.02,-.24,-.3,-.2,-1);reach(6,.10,1.02,.24,-.3,-.2,1)},   // easy; hands on hips
 (t,s)=>{reach(3,.20,1.16,.09,0,-1,-.7);reach(6,.215,1.13,-.09,0,-1,.7)},   // arms folded
 (t,s)=>{reach(3,-.15,.92,.03,-.4,0,-1);reach(6,-.15,.94,-.03,-.4,0,1)},   // hands behind the back
 (t,s)=>{reach(6,.27,1.22+Math.sin(t*.7+s)*.01,.05,0,-1,.6);bone(3,.05,.07);bone(4,.25);bone(5);bone(2,-.42,0,-.1)},   // looking at a phone
 (t,s)=>{const w=Math.sin(t*3.1+s)*.5+.5,q=sm(.2,.8,Math.sin(t*.23+s)*.5+.5);reach(6,.24+.05*w*q,1.0+.22*q+.03*w*q,.20-.06*w*q,0,-1,.8);bone(3,.05,.07);bone(4,.3);bone(5)}];   // talking with one hand
const state=new WeakMap();V.manState=k=>state.get(k);
// how someone holds a weapon: g one of the held models below; up: aiming (0 to 1), pitch: how far up or down
const LONG=new Set(['ak47','sawnoff','smg','npcshot','npcsmg']);
const prop={on:false,m:new Float32Array(12),k:null},prop2={on:false,m:new Float32Array(12),k:null};
function hold(id,up,pitch,kick,o={}){const lg=LONG.has(id),cp=Math.cos(pitch),sp=Math.sin(pitch);
 if(BLADE.has(id)){return}
 // where the hands go when aiming, and when it is carried low
 const ax=(lg?.30:.50)*cp-kick*.05,ay=1.385+(lg?-.035:.035)+(lg?.30:.50)*sp+kick*.02,az=lg?.10:.055,lx=lg?.20:.10,ly=lg?1.02:.86,lz=lg?.14:.24;const x=lx+(ax-lx)*up,y=ly+(ay-ly)*up,z=lz+(az-lz)*up,q=pitch*up-(lg?.72:1.35)*(1-up),yaw=lg?.62*(1-up):0,cq=Math.cos(q),sq=Math.sin(q),cy=Math.cos(yaw),sy=Math.sin(yaw);   // the muzzle drops, and swings across the body
 const fx=cq*cy,fy=sq,fz=-cq*sy,ux=-sq*cy,uy=cq,uz=sq*sy,rx=fy*uz-fz*uy,ry=fz*ux-fx*uz,rz=fx*uy-fy*ux;const P=prop.m;P[0]=fx;P[1]=ux;P[2]=rx;P[3]=x;P[4]=fy;P[5]=uy;P[6]=ry;P[7]=y;P[8]=fz;P[9]=uz;P[10]=rz;P[11]=z;prop.on=true;prop.k=id;
 const wr=(a,b)=>[x+fx*a+ux*b,y+fy*a+uy*b,z+fz*a+uz*b],h1=wr(-.055,-.025);reach(6,h1[0],h1[1],h1[2],0,-1,.75);if(lg||up>.45){const f=id==='ak47'?.34:id==='smg'||id==='npcsmg'?.17:id==='sawnoff'||id==='npcshot'?.26:-.03,h2=wr(f-.04,lg?-.055:-.045);reach(3,h2[0],h2[1],h2[2]-(lg?.02:.03),0,-1,-.8)}
 hand(8,h1,wr(.02,-.03),[ux,uy,uz])}
// point a hand from its wrist towards a place
function hand(i,w,to){let yx=w[0]-to[0],yy=w[1]-to[1],yz=w[2]-to[2];const l=Math.hypot(yx,yy,yz)||1;yx/=l;yy/=l;yz/=l;const o=i*12;let zx=M[o+2],zy=M[o+6],zz=M[o+10];const e=zx*yx+zy*yy+zz*yz;zx-=yx*e;zy-=yy*e;zz-=yz*e;const q=Math.hypot(zx,zy,zz)||1;zx/=q;zy/=q;zz/=q;M[o]=yy*zz-yz*zy;M[o+4]=yz*zx-yx*zz;M[o+8]=yx*zy-yy*zx;M[o+1]=yx;M[o+5]=yy;M[o+9]=yz;M[o+2]=zx;M[o+6]=zy;M[o+10]=zz}
const BLADE=new Set(['lathi','knife','rod','rodBent','club','bat','torch']);
// something in the right fist: along the hand's own axes. a tilts it from pointing forward out of the fist (0) to straight on from the arm (pi/2)
function inFist(id,a=.5,left){const R=left?prop2:prop,o=(left?5:8)*12,P=R.m,c=Math.cos(a),s=Math.sin(a);for(let r=0;r<3;r++){const x=M[o+r*4],y=M[o+r*4+1],z=M[o+r*4+2];P[r*4]=x*c-y*s;P[r*4+1]=x*s+y*c;P[r*4+2]=z;P[r*4+3]=M[o+r*4+3]-y*.063+x*.012}R.on=true;R.k=id}
V.POSE={J,prop2,gait,bone,reach,legs,arms,hold,inFist,hand,IDLE,br,sm,cl,prop,M,BLADE,LONG};
// named poses: (t seconds, s seed, o options)
const POSES=V.POSES={
 sit:(t,s,o)=>{bone(0,0,0,0,0,(o.seat??.46)-.86);bone(1,-.04+br(t,s),0,o.twist||0);bone(2,(o.nod||0)+Math.sin(t*.4+s)*.06,0,(o.look||0)+Math.sin(t*.31+s*2)*.25);legs([1.50,-1.50,.10],[1.50,-1.50,-.10]);reach(3,.26,(o.seat??.46)+.17,-.13,-.3,-.4,-1);reach(6,.26,(o.seat??.46)+.17,.13,-.3,-.4,1)},
 floor:(t,s)=>{bone(0,0,0,0,0,-.80);bone(1,-.10+br(t,s));bone(2,0,0,Math.sin(t*.35+s)*.3);legs([1.35,-2.2,.85,0],[1.35,-2.2,-.85,0]);reach(3,.26,.30,-.22,-.2,-.4,-1);reach(6,.26,.30,.22,-.2,-.4,1)},
 squat:(t,s)=>{bone(0,-.25,0,0,-.10,-.52);bone(1,-.25+br(t,s));bone(2,.35,0,Math.sin(t*.4+s)*.2);reach(9,.06,.085,-.14,1,.2,-.35);reach(12,.06,.085,.14,1,.2,.35);reach(3,.36,.52,-.12,0,-.2,-1);reach(6,.36,.52,.12,0,-.2,1)},
 desk:(t,s,o)=>{const k=Math.sin(t*9+s*7)*.008,q=Math.cos(t*11+s*3)*.008,seat=o.seat??.46;bone(0,-.06,0,0,.04,seat-.86);bone(1,-.10+br(t,s));bone(2,.06+Math.sin(t*.6+s)*.05,0,Math.sin(t*.3+s*2)*.18);legs([1.45,-1.35,.08],[1.45,-1.45,-.08]);reach(3,.42,.80+k,-.10,-.2,-.6,-1);reach(6,.42,.80+q,.10,-.2,-.6,1)},
 ride:(t,s,o)=>{const L=o.lean??(o.sport?-.62:-.20);bone(0,L*.4,0,0,(o.hx||0),(o.hy??.86)-.93+.0);bone(1,L*.6+br(t,s)*.5);bone(2,-L*.95,0,(o.look||0));const g=o.grip||[.35,1.085,.33],f=o.peg||[-.03,.355,.20],st=o.steer||0;reach(9,f[0],f[1],-f[2],1,.35,-.45);reach(12,f[0],f[1],f[2],1,.35,.45);reach(3,g[0]-.03+st*g[2]*.6,g[1]+.03,-g[2]+.01,-.2,-.5,-1);reach(6,g[0]-.03-st*g[2]*.6,g[1]+.03,g[2]-.01,-.2,-.5,1)},
 phone:(t,s,o)=>{gait(0,0,0);bone(1,.02+br(t,s));bone(2,.06,-.10,.05+Math.sin(t*.5)*.12);reach(6,.025,1.575,.155,.2,-1,.9)},
 lie:(t,s,o)=>{gait(0,0,0);bone(1,br(t,s));bone(2,.15,0,.1);legs([.02,-.04,.08],[.02,-.10,-.10]);arms([.05,.2,.18],[.10,.5,-.16])},
 pray:(t,s)=>{gait(0,0,0);bone(2,-.25);reach(3,.24,1.24,-.02,0,-1,-1);reach(6,.24,1.24,.02,0,-1,1)},
 cheer:(t,s)=>{const j=Math.abs(Math.sin(t*5+s));bone(0,0,0,Math.sin(t*2+s)*.2,0,j*.05-.02);bone(1,.05);bone(2,.10);legs([.12*j,-.24*j,.10],[.12*j,-.24*j,-.10]);reach(3,.10,1.85+j*.06,-.30,-.4,0,-1);reach(6,.10,1.85+(1-j)*.06,.30,-.4,0,1)},
 handsup:(t,s)=>{gait(0,0,0);bone(1,-.05);bone(2,-.1);reach(3,.06,1.66,-.34,-.4,-.3,-1);reach(6,.06,1.66,.34,-.4,-.3,1)},
 wave:(t,s)=>{gait(0,0,0);bone(1,br(t,s));reach(6,.14,1.72,.34+Math.sin(t*8)*.10,-.4,-.3,1)},
 swim:(t,s)=>{bone(0,-1.35,0,0,0,-.55);bone(1,.10);bone(2,1.0);const k=t*5;legs([Math.sin(k*1.6)*.35,-.2],[-Math.sin(k*1.6)*.35,-.2]);bone(3,2.9+Math.sin(k)*1.4,.25);bone(4,.4);bone(5);bone(6,2.9+Math.sin(k+Math.PI)*1.4,-.25);bone(7,.4);bone(8)},
 crouch:(t,s,o)=>{bone(0,-.18,0,0,-.04,-.30);bone(1,-.22+br(t,s));bone(2,.30,0,o.look||0);reach(9,.14,.085,-.13,1,.1,-.2);reach(12,-.24,.12,.11,1,.1,.2);arms([.6,.9,.1],[.6,.9,-.1])}};
// ---------- clothes ----------
const SKINS=['#a96f48','#8f5c3b','#b57c54','#7c4e32','#c08a62','#9a6440'],PANTS=['#3a3f4a','#5a4a3a','#2c3550','#6a6458','#4a4038','#38424e','#7a6a50','#26282c'],SAR=['#c0392b','#1f7a5a','#8a2f7a','#d9862c','#2f5fa8','#c8306a','#e0b030','#3a8a9a'];
const LOOKS=new WeakMap();
function dress(k){let d=LOOKS.get(k);if(d&&d.sh===k.shirt&&d.v===k.v3)return d;const s=(k.seed??k.ph??0)*7.31+((k.x||0)+(k.y||0))*.013+(k.shirt?V.hex(k.shirt)[0]*.37+V.hex(k.shirt)[2]*.11:0),r=i=>rnd(s+i*17.3);const P=[],W3=k.wear||{};let sec=k.col2,tr=k.pants||PANTS[(r(1)*8)|0],shoe=k.shoes,pat=0,skin=k.skin||SKINS[(r(2)*6)|0],hair=k.hair||'#17110d';
 if(k.cop){P.push('hair','shirt','sleeveS','trousers','shoes','belt');if(k.qrt)P.push('vest','helmet');else P.push('cap');if(r(3)<.7)P.push('tache');tr=k.qrt?'#1c1e22':'#8a7448';sec=k.qrt?'#15171a':'#7a6438';shoe='#1a1210'}
 else if(k.saree){sec=sec||SAR[(r(4)*8)|0];P.push('longhair','sandals');if(k.kid){P.push('kurta','blouse','sleeveS','trousers')}else if(r(5)<.70)P.push('saree','blouse','sleeveS');else{P.push('kurta','blouse','sleeveS','trousers','dupatta');tr=V.mixc(k.shirt||'#c0392b','#ffffff',.7)}pat=r(6)<.35?4:r(6)<.5?2:0}
 else if(k.kid){P.push('hair','shirt','sleeveS',r(5)<.6?'shorts':'trousers','sandals');pat=r(6)<.4?3:0}
 else{P.push('hair');const q=r(5);if(k.kurta||q<.13)P.push('shirt','kurta','longsleeve');else P.push('shirt',q<.38?'longsleeve':'sleeveS');P.push(k.lungi||q>.93?'lungi':'trousers');P.push(r(7)<.55?'sandals':'shoes');if(r(8)<.42)P.push('tache');else if(r(8)<.62)P.push('beard','tache');if(r(9)<.06)P.push('topi');pat=q<.13?0:r(6)<.22?1:r(6)<.45?2:r(6)<.55?3:0;sec=sec||'#f0ece0'}
 for(const a in W3)if(W3[a]&&!P.includes(a))P.push(a);else if(!W3[a]&&P.includes(a))P.splice(P.indexOf(a),1);if(P.includes('trousers')||P.includes('shorts')||P.includes('lungi')||P.includes('saree')){}else P.push('trousers');if(!P.includes('trousers'))P.push('legs');
 if(P.includes('helmet')){for(const a of ['hair','longhair','cap'])if(P.includes(a))P.splice(P.indexOf(a),1)}
 let bits=0;const hi=[];let b1=0,b2=0;for(const a of P){const n=PART[a];if(!n)continue;n<16?b1|=1<<n:b2|=1<<(n-16)}const lin=c=>V.hex(c).map(v=>Math.pow(v/255,2.2));
 d={sh:k.shirt,v:k.v3,b1,b2,skin:lin(skin),hair:lin(hair),shirt:lin(k.shirt||'#8a8a8a'),pants:lin(tr),sec:lin(sec||'#e8d8a8'),shoe:lin(shoe||(r(10)<.5?'#2a201a':'#4a3626')),pat:k.pat??pat,sc:(k.kid?.70:.955+.09*r(11))*(k.size||1),s:s%100};LOOKS.set(k,d);return d}
V.dress=dress;
// ---------- everyone asked for this frame ----------
V.crowdR=()=>crowdR;const Q=[];let crowdR=1e9;let CUT=null;   // crowdR: how far off the last of those drawn stood. People well beyond that would be left out anyway, so they are not even lined up
V.folkBegin=()=>{Q.length=0;V.folk=0;const c=V.cam.position,dx=P.x*U-c.x,dz=P.y*U-c.z,l=Math.hypot(dx,dz);CUT=V.view.shot||V.filming||driving||l<.6?null:{x:c.x,z:c.z,dx:dx/l,dz:dz/l,l}};
// someone between the camera and you: they turn see-through, so you never lose sight of yourself in a crowd
const inWay=(q,S)=>{let w=1;if(CUT&&!q.o.first){const dx=q.x*U-CUT.x,dz=q.y*U-CUT.z,s=dx*CUT.dx+dz*CUT.dz,p=Math.abs(dx*CUT.dz-dz*CUT.dx);if(s>-.2&&s<CUT.l-.5&&p<.62)w=Math.max(.14,cl((p-.30)/.32))}S.see=(S.see??w)+(w-(S.see??w))*(1-Math.exp(-V.dt*10));return S.see};
// key: an object that is theirs alone (their walk and clothes are remembered on it). look: what they wear. o: pose, act (function after the pose), h height, held, aim, pitch, root (a matrix, for riders)
V.man=(key,x,y,ang,look,o={})=>{if(V.shy&&!o.first&&V.shy(x,y))return;if(V.keepOff&&!o.root){const k=V.keepOff(x,y);if(k<=0)return;if(k<1)o={...o,fade:(o.fade??1)*k}}   // (a road a film needs for itself: js/3d/title3.js)
 const c=V.cam.position,dx=x*U-c.x,dz=y*U-c.z,d=Math.hypot(dx,dz);if(d>(o.far||V.q.far*.5)||d>150||d>crowdR&&!o.first)return;Q.push({key,x,y,ang,look,o,d:o.first?-1:d})};
const v0=new T.Vector3();
function one(q,row){const {key,x,y,ang,look,o}=q,t=V.time,D=dress(look);let S=state.get(key);if(!S)state.set(key,S={x,y,v:0,ph:rnd(D.s)*P2,k:0,r:0,a:ang,up:0,f:V.frame});
 const dt=V.dt,mv=Math.hypot(x-S.x,y-S.y)*U;if(dt>0&&S.f!==V.frame){const back=((x-S.x)*Math.cos(ang)+(y-S.y)*Math.sin(ang))<-.3*Math.hypot(x-S.x,y-S.y);const vv=mv<1.5?mv/dt:0;S.v+=(vv-S.v)*(1-Math.exp(-dt*12));const cyc=(.95+.42*Math.min(S.v,6))*D.sc;if(mv<1.5)S.ph=(S.ph+(back?-1:1)*mv/cyc*P2)%P2;let hp=0;if(o.strafe&&mv>.003){hp=Math.atan2(y-S.y,x-S.x)-ang+(back?Math.PI:0);hp=cl(Math.atan2(Math.sin(hp),Math.cos(hp)),-1.2,1.2)}S.hip=(S.hip||0)+(hp-(S.hip||0))*(1-Math.exp(-dt*11));const k=cl(S.v/.9);S.k+=(k-S.k)*(1-Math.exp(-dt*12));S.r+=(cl((S.v-2.5)/2)-S.r)*(1-Math.exp(-dt*8));let da=(ang-S.a)%P2;if(da>Math.PI)da-=P2;if(da<-Math.PI)da+=P2;S.a+=da*(o.snap?1:1-Math.exp(-dt*16));S.vq=area==='dharavi'&&mv<1.5&&!o.root&&!o.abs&&!o.h?V.hop(S,x,y,dt,ang):0;S.x=x;S.y=y;S.f=V.frame}
 const A=S.a,s=D.s;prop.on=prop2.on=false;let open=3;   // 1 left hand open, 2 right hand open
 const hopH=S.vq>.01?vault(S,S.vq,A,x,y,D.sc):0;
 if(hopH);else if(typeof o.pose==='function')o.pose(t,s,o,S);else if(o.pose&&POSES[o.pose])POSES[o.pose](t,s,o,S);
 else{const lk=Math.sin(t*.43+s*3)*Math.sin(t*.19+s)*.5*(1-S.k);gait(S.ph,S.k,S.r,{look:(o.look||0)+lk,bend:br(t,s)*(1-S.k),lean:o.lean||0,nod:o.nod||0,hip:S.hip||0});if(S.k<.25&&!o.held&&!o.plain){const i=IDLE[(rnd(s*3.7)*IDLE.length)|0];if(S.k<.1)i(t,s)}}
 if(o.act&&!hopH)o.act(t,s,o,S);
 if(o.held){const id=o.held;if(BLADE.has(id)){}else{const up=o.aim??0;S.up+=((up?1:0)-S.up)*(1-Math.exp(-Math.max(dt,.001)*16));hold(id,S.up,o.pitch||0,o.kick||0)}open&=~2;if(LONG.has(id)||S.up>.45&&!BLADE.has(id))open&=~1}
 if(o.fists!=null)open&=~o.fists;
 // from the body's own space into the world
 const k=D.sc,h=(o.h||0)+(o.abs?0:V.floorAt?V.floorAt(x,y):area==='dharavi'&&!o.root&&!o.h?V.onMedian(x,y):0)+hopH;let m=o.root;if(m){for(let r=0;r<3;r++)for(let c=0;c<4;c++)root[r*4+c]=m[c*4+r];if(o.off){const f=o.off;for(let r=0;r<3;r++)root[r*4+3]+=root[r*4]*f[0]+root[r*4+1]*f[1]+root[r*4+2]*f[2]}if(o.turn){const c=Math.cos(o.turn),n=Math.sin(o.turn);for(let r=0;r<3;r++){const a=root[r*4],b=root[r*4+2];root[r*4]=a*c+b*n;root[r*4+2]=b*c-a*n}}if(k!==1&&!o.fit)for(let r=0;r<3;r++)for(let c=0;c<3;c++)root[r*4+c]*=k}
 else{const c=Math.cos(A)*k,n=Math.sin(A)*k;root[0]=c;root[1]=0;root[2]=-n;root[3]=x*U;root[4]=0;root[5]=k;root[6]=0;root[7]=h;root[8]=n;root[9]=0;root[10]=c;root[11]=y*U;
  if(o.tip){const [rz,rx,py]=o.tip;rot(rz,rx,0);const p=py||0;for(let r=0;r<3;r++){const a=root[r*4],b=root[r*4+1],e=root[r*4+2];for(let c2=0;c2<3;c2++)root[r*4+c2]=a*R9[c2]+b*R9[3+c2]+e*R9[6+c2];root[r*4+3]+=b*p-(root[r*4+1]*p)}}}
 const w=row*TW*4;for(let i=0;i<15;i++){const b=i*12,g=J[i];for(let r=0;r<3;r++){const a=root[r*4],c=root[r*4+1],e=root[r*4+2],O=w+i*12+r*4;const m0=a*M[b]+c*M[b+4]+e*M[b+8],m1=a*M[b+1]+c*M[b+5]+e*M[b+9],m2=a*M[b+2]+c*M[b+6]+e*M[b+10],m3=a*M[b+3]+c*M[b+7]+e*M[b+11]+root[r*4+3];data[O]=m0;data[O+1]=m1;data[O+2]=m2;data[O+3]=m3-m0*g[0]-m1*g[1]-m2*g[2]}}
 const T0=(i,c,a)=>{const O=w+i*4;data[O]=c[0];data[O+1]=c[1];data[O+2]=c[2];data[O+3]=a};let b2=D.b2|(open&1?1<<5:1<<4)|(open&2?1<<7:1<<6);T0(48,D.skin,D.b1);T0(49,D.hair,b2);T0(50,D.shirt,D.pat);T0(51,D.pants,0);T0(52,D.sec,0);T0(53,D.shoe,0);T0(54,[0,0,0],(o.fade??1)*(o.first?1:V.view.shot?cl((q.d-.25)/.12):V.strolling?cl((q.d-.7)/1.1):cl((q.d-.5)/.55)*inWay(q,S)));   // someone right in front of the lens fades out
 S.hx=root[0]*M[96+3]+root[1]*M[96+7]+root[2]*M[96+11]+root[3];S.hy=root[4]*M[96+3]+root[5]*M[96+7]+root[6]*M[96+11]+root[7];S.hz=root[8]*M[96+3]+root[9]*M[96+7]+root[10]*M[96+11]+root[11];S.head=[root[0]*M[24+3]+root[1]*M[24+7]+root[2]*M[24+11]+root[3],root[4]*M[24+3]+root[5]*M[24+7]+root[6]*M[24+11]+root[7]+.13*k,root[8]*M[24+3]+root[9]*M[24+7]+root[10]*M[24+11]+root[11]];
 for(const R of [prop2,prop])if(R.on&&V.putHeld){const P=R.m,e=pm.elements;for(let r=0;r<3;r++){for(let c=0;c<4;c++)e[c*4+r]=root[r*4]*P[c]+root[r*4+1]*P[4+c]+root[r*4+2]*P[8+c]+(c===3?root[r*4+3]:0)}e[3]=e[7]=e[11]=0;e[15]=1;V.putHeld(R.k,pm);(S.pm=S.pm||new T.Matrix4()).copy(pm)}
 return D}
const pm=new T.Matrix4();
V.folkEnd=()=>{if(!meshes)init();Q.sort((a,b)=>a.d-b.d);const n=Math.min(Q.length,V.q.people,MAXP),near=V.q.people>90?24:V.q.people>60?17:11;const N=[0,0,0,0,0],add=(k,r)=>{meshes[k].userData.r.array[N[k]++]=r};V.cam.getWorldDirection(v0);let r=0,used=0,last=0;
 for(let i=0;i<Q.length&&used<n;i++){const q=Q[i];last=q.d;if(q.d>9){const dx=q.x*U-V.cam.position.x,dz=q.y*U-V.cam.position.z;if((dx*v0.x+dz*v0.z)/q.d<-.1)continue}used++;const e=q.o.root,see=q.o.first||q.d<4?7:e?V.sees(e[12],e[13]+1,e[14],2.2):V.sees(q.x*U,(q.o.h||0)+(V.floorAt&&!q.o.abs?V.floorAt(q.x,q.y):0)+1,q.y*U,1.9);if(!see||q.o.under&&q.d>5&&!(see&1))continue;
  one(q,r);const sh=!q.o.under||q.d<5,hi=q.d<(q.o.under?Math.min(near,9):near)||q.o.fine;if(see&1)add(hi?0:1,r);if(sh&&see&2)add(q.d<5?2:3,r);if(sh&&see&4)add(4,r);r++}   // (under: somebody under a roof, whose shadow nobody sees)
 crowdR=used>=Math.min(V.q.people,MAXP)?last*1.25+6:Math.max(30,crowdR*1.6);if(crowdR>400)crowdR=1e9;
 N.forEach((k,i)=>{const o=meshes[i];o.geometry.instanceCount=k;o.visible=k>0;if(k)o.userData.r.needsUpdate=true});if(r)tex.needsUpdate=true;V.folk=r};
// ---------- on a motorbike, or at the bars of an auto ----------
const RL=new WeakMap();const look=(c,i,f)=>{let a=RL.get(c);if(!a)RL.set(c,a={});return a[i]||(a[i]=f())};
V.rider=(kind,c,w,x,y,ang,ro,h)=>{const M=c.mod&&c.mod.b&&!c.wrecked?modOf(c):null,sd=(c.i||0)*3.7+(c.l||0)+(c.shirt?V.hex(c.shirt)[1]:0),me=c===driving;
 if(kind==='bike'){const L=me?V.playerLook():look(c,'r',()=>({shirt:M?M.col:c.shirt||'#e8d6a8',col2:M?'#17181c':['#17181c','#c0392b','#e8e4da','#2f5fa8'][(rnd(sd)*4)|0],seed:sd,wear:{helmet:M||rnd(sd+1)<.6?1:0,longsleeve:M?1:0,shoes:M?1:0,sandals:M?0:undefined}}));
  V.man(me?P:look(c,'k',()=>({})),x,y,ang,L,{root:w.m.elements,fit:1,pose:'ride',sport:!!M,hx:M?-.24:-.22,hy:.905,peg:[-.06,.36,.17],...(M&&V.MODEL['mbike'+c.mod.s]||{}).rd,steer:w.st*.5,look:-w.st*.4,fists:3,first:me,far:90});return}
 const k=kind==='tuk',g=[.42,1.075,.29];V.man(me?P:look(c,'k',()=>({})),x,y,ang,me?V.playerLook():look(c,'r',()=>({shirt:k?c.shirt||'#e8e0d0':'#b8935a',seed:sd,wear:{trousers:1,lungi:0}})),{root:w.m.elements,fit:1,pose:'ride',off:[.02,0,0],hx:.02,hy:.90,grip:g,peg:[.44,.36,.17],steer:w.st*.5,look:-w.st*.5,fists:3,first:me,far:80});
 if(!me){const n=(rnd(sd+5)*3)|0;for(let i=0;i<n;i++)V.man(look(c,'p'+i,()=>({})),x,y,ang,look(c,'q'+i,()=>({shirt:['#7a9ab8','#c86a4a','#8ab06a','#d8c08a','#a86a9a'][(rnd(sd+i*3)*5)|0],saree:rnd(sd+i)<.45,seed:sd+i*5})),{root:w.m.elements,fit:1,pose:'sit',seat:.93,off:[-.74,0,n>1?(i?.26:-.26):.05],far:60})}};
V.playerLook=()=>{const sh=save.shirt||'#4f7f78';if(!V._pl||V._pl.shirt!==sh)V._pl={shirt:sh,skin:'#a96f48',hair:'#17110d',pants:'#39414f',shoes:'#3f5f7d',seed:3,pat:1,size:1.03,wear:{hair:1,shirt:1,sleeveS:1,longsleeve:0,kurta:0,trousers:1,lungi:0,sandals:1,shoes:0,tache:1,beard:0,topi:0}};return V._pl};
})();
