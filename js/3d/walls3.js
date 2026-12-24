// The 3D view: what the camera may not pass, taken from what is really drawn. Every large surface of a room (walls, the
// wall over a doorway, cupboards, counters, big signs, a sloping roof) is entered in a grid of 10 cm cells, 12.5 cm layers high.
// Thin things (poles, beams, wires, table legs) are left out: the camera may pass those.
(()=>{const V=V3,CELL=.10,LAY=.125,THIN=.24,STEP=.06;
// group: what V.collect made. top: how high to look (at most 32 layers, 4 m, from `from` upwards)
V.wallGrid=(group,from=.25)=>{let x0=1e9,z0=1e9,x1=-1e9,z1=-1e9;const parts=[],signs=new Set(V.sheets.map(s=>s&&s.mat));group.updateMatrixWorld(true);
 group.traverse(o=>{if(!o.geometry||o.material!==V.matA&&!signs.has(o.material)||!o.geometry.index)return;const b=o.geometry.boundingBox;parts.push(o.geometry);x0=Math.min(x0,b.min.x);z0=Math.min(z0,b.min.z);x1=Math.max(x1,b.max.x);z1=Math.max(z1,b.max.z)});
 if(!parts.length)return null;x0=Math.max(x0,-10);z0=Math.max(z0,-10);x1=Math.min(x1,140);z1=Math.min(z1,140);
 const w=Math.ceil((x1-x0)/CELL)+1,h=Math.ceil((z1-z0)/CELL)+1,G=new Uint32Array(w*h),top=from+32*LAY;
 for(const g of parts){const p=g.attributes.position.array,ix=g.index.array;for(let i=0;i<ix.length;i+=3){const a=ix[i]*3,b=ix[i+1]*3,c=ix[i+2]*3,ax=p[a],ay=p[a+1],az=p[a+2],bx=p[b]-ax,by=p[b+1]-ay,bz=p[b+2]-az,cx=p[c]-ax,cy=p[c+1]-ay,cz=p[c+2]-az;
  if(Math.max(ay,ay+by,ay+cy)<from||Math.min(ay,ay+by,ay+cy)>top)continue;const l1=Math.hypot(bx,by,bz),l2=Math.hypot(cx,cy,cz),l3=Math.hypot(bx-cx,by-cy,bz-cz),lm=Math.max(l1,l2,l3);if(lm<THIN)continue;
  const nx=by*cz-bz*cy,ny=bz*cx-bx*cz,nz=bx*cy-by*cx,area2=Math.hypot(nx,ny,nz);if(area2/lm<THIN)continue;   // how wide the triangle is across its longest side
  const n1=Math.ceil(l1/STEP),n2=Math.ceil(l2/STEP);for(let u=0;u<=n1;u++)for(let v=0,m=Math.floor(n2*(1-u/n1)+1e-6);v<=m;v++){const s=u/n1,t=v/n2,y=ay+by*s+cy*t;if(y<from||y>=top)continue;const i2=Math.floor((ax+bx*s+cx*t-x0)/CELL),j2=Math.floor((az+bz*s+cz*t-z0)/CELL);if(i2>=0&&j2>=0&&i2<w&&j2<h)G[j2*w+i2]|=1<<((y-from)/LAY|0)}}}
 return{x0,z0,w,h,G,from}};
// is there a surface in this cell? (game pixels and metres)
V.wallIn=(q,x,y,h)=>{const l=Math.floor((h-q.from)/LAY);if(l<0||l>31)return false;const i=Math.floor((x*.01-q.x0)/CELL),j=Math.floor((y*.01-q.z0)/CELL);return i>=0&&j>=0&&i<q.w&&j<q.h&&(q.G[j*q.w+i]>>>l&1)===1};
})();
