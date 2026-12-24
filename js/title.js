// Title screen art: Mumbai skyline, local train, slum homes, kites, rickshaw and police chase.
function towers(t){
 for(let i=-1;i<12;i++){const n=Math.floor(t*6/130),k=i+n,a=i*130-(t*6)%130,h=170+rnd(k)*150;
  rect(a+20,570-h,62,h,'#77756c');for(let j=0;j<h/18-1;j++)rect(a+26,580-h+j*18,50,4,'rgba(60,60,55,.25)');
  if(rnd(k+3)>.7){line([[a+50,570-h],[a+50,525-h],[a+120,525-h]],'#66645c',4);line([[a+105,525-h],[a+105,550-h]],'#66645c',2)}}}
function train(t){
 rect(-20,468,W+40,12,'#4a453e');for(let i=0;i<9;i++)rect(i*180-(t*25)%180,478,22,100,'#4a453e');
 const a=((t*260+500)%2600)-1100;
 for(let i=0;i<4;i++){const b=a+i*262;rect(b,412,252,54,'#8f8a80');rect(b,446,252,14,'#6b3f36');rect(b,408,252,6,'#5d5478');
  for(let j=0;j<7;j++){rect(b+12+j*34,420,23,19,j==3?'#1d0c33':'#a99568');if(j==3){disc(b+121,427,5,'#e8a06b');rect(b+115,431,12,8,'#e8452c')}}
  disc(b+40,466,7,'#150a2b');disc(b+210,466,7,'#150a2b')}}
const walls=['#5f706b','#8a6a5e','#8f7450','#5d6672','#77706a','#69705a','#7d4f3e'];
function homes(t,base,speed,seed,w,dim){
 const off=t*speed,n=Math.floor(off/w);
 for(let i=-1;i<W/w+2;i++){const k=i+n+seed,a=i*w-off%w,h=48+rnd(k)*38,col=walls[Math.floor(rnd(k+1)*7)];
  const floors=rnd(k+2)>.45?2:1;let top=base;
  for(let f=0;f<floors;f++){const hh=f?h*.75:h,aa=a+(f?rnd(k+4)*22:0),ww=f?w-26:w-3;top-=hh;
   rect(aa,top,ww,hh,walls[(walls.indexOf(col)+f*3)%7]);
   for(let r=8;r<ww;r+=13)rect(aa+r,top,2,hh,'rgba(0,0,0,.13)');
   rect(aa+10,top+hh-34,19,34,'#2a123a');rect(aa+ww-37,top+14,24,20,rnd(k+f+6)>.35?'#b99a5a':'#221b18');
   line([[aa+ww-25,top+14],[aa+ww-25,top+34]],'#5a2a3a',2);
   poly([[aa-6,top+4],[aa+4,top-8],[aa+ww+6,top-3],[aa+ww+2,top+7]],rnd(k+f+8)>.6?'#3f5f7d':'#6e675f');
   for(let r=6;r<ww;r+=11)line([[aa+r,top-6],[aa+r-3,top+5]],'rgba(20,10,40,.35)',2)}
  for(let j=0;j<9;j++){const px=a+rnd(k*9+j)*(w-24),py=base-rnd(k*7+j+3)*h;
   rect(px,py,3+rnd(k+j)*5,Math.min(base-py,8+rnd(j+k*3)*34),j%2?'rgba(110,52,20,.45)':'rgba(25,22,16,.3)')}
  line([[a+w*.6,base-h+8],[a+w*.52,base-h+24],[a+w*.58,base-h+33],[a+w*.5,base-18]],'rgba(20,15,10,.55)',1.5);
  if(rnd(k+21)>.4){rect(a+36,base-30,27,22,'#6b4a34');for(const dx of [39,59])for(const dy of [27,12])disc(a+dx,base-dy,1.5,'#241a12')}
  for(let j=0;j<3;j++){const px=a+14+j*w/3.2;if(rnd(k+j+30)>.5){disc(px,top-9,8,'#171513');disc(px,top-9,3,'#5a5148')}else rect(px,top-11,14,8,'#7a4636')}
  const q=rnd(k+11);
  if(q>.72){rect(a+34,top-32,34,26,'#17161f');rect(a+38,top-38,26,7,'#2b2a36')}
  else if(q>.52){line([[a+60,top-4],[a+60,top-38]],'#26142f',3);x.beginPath();x.arc(a+60,top-40,13,.3,3.4);x.fillStyle='#d9d3e8';x.fill()}
  else if(q<.28){line([[a+8,top-34],[a+w/2,top-26],[a+w-8,top-34]],'#1d0c33',2);
   for(let j=0;j<4;j++){const px=a+16+j*(w-40)/3;poly([[px,top-30],[px+15,top-30],[px+14+Math.sin(t*4+j+k)*4,top-9],[px+1+Math.sin(t*4+j+k)*4,top-10]],walls[(j+k*3)%7<0?0:(j+k*3)%7])}}
  if(!dim&&rnd(k+13)>.62){const txt=['चाय','किराना','वड़ा पाव','मोबाइल रिपेयर','दूध डेयरी'][Math.floor(rnd(k+14)*5)];
   rect(a+4,base-h+1,w-11,24,'#a89258');rect(a+10,base-h+17,18,8,'rgba(95,45,20,.55)');x.fillStyle='#4a1c14';x.font='bold 17px "Noto Sans Devanagari",sans-serif';x.textAlign='center';x.fillText(txt,a+w/2-2,base-h+19,w-18)}}
 if(dim)rect(-20,base-200,W+40,200,'rgba(70,20,80,0)')}
function wires(t){
 for(let i=-1;i<6;i++){const a=i*300-(t*90)%300;rect(a,372,7,232,'#150a2b');rect(a-18,382,43,5,'#150a2b');
  for(let j=0;j<4;j++){x.beginPath();x.moveTo(a-14+j*11,384);x.quadraticCurveTo(a+150,415+j*17,a+286+j*11,384);x.strokeStyle='rgba(15,6,28,.75)';x.lineWidth=1.6;x.stroke()}}}
function sky(t){
 const kx=1190+Math.sin(t*1.3)*22,ky=300+Math.cos(t*1.7)*14;line([[kx,ky],[kx-90,ky+200]],'rgba(40,30,20,.4)',1);
 poly([[kx,ky-18],[kx+15,ky],[kx,ky+18],[kx-15,ky]],'#8a5a45');
 for(let i=0;i<9;i++){const a=(t*(35+rnd(i)*30)+rnd(i+5)*1500)%1500-100,b=250+rnd(i+9)*140+Math.sin(t*2+i)*8,f=Math.sin(t*11+i)*6;
  line([[a-9,b-f],[a,b],[a+9,b-f]],'#1d0c33',2.5)}}
function rickshaw(a,y,t){
 x.save();x.translate(a,y+Math.sin(t*22)*2);
 poly([[260,-10],[620,-60],[620,45],[260,10]],'rgba(255,230,150,.2)');
 poly([[0,0],[0,-70],[30,-135],[170,-135],[215,-70],[262,-35],[262,0]],'#9c8138');
 poly([[0,0],[0,-45],[262,-35],[262,0]],'#42594a');
 poly([[15,-75],[38,-120],[95,-120],[95,-75]],'#25163f');
 poly([[110,-75],[110,-120],[165,-120],[196,-75]],'#77837f');
 poly([[20,-135],[35,-150],[160,-150],[175,-135]],'#6e382a');
 for(let i=0;i<14;i++)disc(10+rnd(i+90)*235,-6-rnd(i+95)*34,2+rnd(i)*7,'rgba(85,45,18,.6)');
 disc(258,-18,9,'#d8cba8');
 for(const w of [45,220]){disc(w,5,30,'#0b0716');disc(w,5,13,'#c9c2d8');
  x.strokeStyle='#0b0716';x.lineWidth=4;x.beginPath();
  for(let k=0;k<3;k++){const g=t*14+k*1.05;x.moveTo(w-Math.cos(g)*13,5-Math.sin(g)*13);x.lineTo(w+Math.cos(g)*13,5+Math.sin(g)*13)}x.stroke()}
 x.restore()}
function badge(t){
 const p=prog(t,1,.7);if(!p)return;
 x.save();x.translate(640,248);const k=back(p);x.scale(k,k);
 const shape=(w,h,n)=>[[-w+n,-h],[-150,-h],[0,-h-38],[150,-h],[w-n,-h],[w,-h+n],[w,h-n],[w-n,h],[150,h],[0,h+38],[-150,h],[-w+n,h],[-w,h-n],[-w,-h+n]];
 x.shadowColor='rgba(0,0,0,.55)';x.shadowBlur=40;x.shadowOffsetY=14;
 poly(shape(500,190,55),'#5d3320');x.shadowColor='transparent';
 poly(shape(484,176,48),'#8a6a38');poly(shape(470,164,42),'#33423f');poly(shape(448,144,34),'#42544f');
 x.shadowBlur=0;
 for(let i=0;i<170;i++){const a=rnd(i+60)*960-480,b=rnd(i+260)*340-170,edge=Math.abs(a)>390||Math.abs(b)>120;
  x.globalAlpha=edge?.8:.28;x.beginPath();x.ellipse(a,b,2+rnd(i)*(edge?20:11),2+rnd(i+5)*8,rnd(i+9)*3,0,7);x.fillStyle=i%3?'#6e3718':'#2b1c10';x.fill();
  if(i%6==0)rect(a,b,3,Math.min(172-b,20+rnd(i+2)*60),'#6e3718')}
 x.globalAlpha=1;for(const a of [-440,440])for(const b of [-135,135]){disc(a,b,9,'#2b1c10');disc(a-2,b-2,3,'#8d8478')}
 x.restore()}
function police(a,y,t){
 x.save();x.translate(a,y+Math.sin(t*19)*2);
 const red=Math.floor(t*7)%2;
 x.shadowColor=red?'#ff2848':'#2f7bff';x.shadowBlur=50;x.fillStyle=x.shadowColor;x.fillRect(95,-112,50,15);x.shadowBlur=0;
 poly([[0,0],[0,-48],[45,-55],[75,-98],[170,-98],[215,-55],[275,-42],[275,0]],'#a5a094');
 poly([[62,-58],[83,-88],[118,-88],[118,-58]],'#25163f');poly([[128,-58],[128,-88],[163,-88],[193,-58]],'#25163f');
 x.fillStyle='#3c4658';x.fillRect(0,-38,275,16);
 x.fillStyle='#fff4d6';x.font='bold 15px system-ui,sans-serif';x.textAlign='center';x.fillText('POLICE',135,-25);
 for(let i=0;i<14;i++)disc(15+rnd(i+70)*245,-8-rnd(i+80)*38,2+rnd(i)*7,'rgba(90,45,18,.6)');
 wheel(55,2,t);wheel(220,2,t);x.restore()}
function wheel(a,b,t){disc(a,b,29,'#0b0716');disc(a,b,13,'#c9c2d8');x.strokeStyle='#0b0716';x.lineWidth=4;x.beginPath();
 for(let k=0;k<3;k++){const g=t*17+k*1.05;x.moveTo(a-Math.cos(g)*13,b-Math.sin(g)*13);x.lineTo(a+Math.cos(g)*13,b+Math.sin(g)*13)}x.stroke()}
const soundText=()=>silent()?keyOrTap('\u266a TAP OR PRESS ENTER FOR MUSIC','\u266a TAP FOR MUSIC'):keyOrTap('M','TAP HERE')+(muted?': UNMUTE':': MUTE');
