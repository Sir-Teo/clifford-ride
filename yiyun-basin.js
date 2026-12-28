// Local 1.5 m terrain triangles beneath 倚云居. The 12 m height field
// reaches from the water to the tower plinths and the club parking.
// Keep the boundary on those original triangles. See docs/yiyun-pools.md.
const defaultStep=1.5;
const mix=(a,b,t)=>a+(b-a)*Math.max(0,Math.min(1,t));
function gap(r,x,z,open=false){
  let inside=false,d=Infinity;
  for(let j=open?0:r.length-1,i=open?1:0;i<r.length;j=i++){
    const [a,b]=r[j],[u,v]=r[i],X=u-a,Z=v-b;
    if((b>z)!==(v>z)&&x<a+(z-b)*X/Z)inside=!inside;
    const t=mix(0,1,((x-a)*X+(z-b)*Z)/(X*X+Z*Z));
    d=Math.min(d,(x-a-X*t)**2+(z-b-Z*t)**2);
  }
  return !open&&inside?0:Math.sqrt(d);
}

export function basinGrid(grid,{decks,flags,walk},level,road){
  const edge=[decks[1],decks[2],...flags[2]];
  const path=[[[-1147.2,455],walk[0][0]],...walk,[walk.at(-1)[1],[-1129.2,586]]];
  return refine(grid,-1150,452,49,97,(x,z,h)=>{
    const d=Math.min(...edge.map(p=>gap(p,x,z)));
    if(d>=20)return h;
    // Low planting bed at the coping, with a deeper cut beneath the water.
    const bank=level+mix(-.21,.09,d/2);
    let target=mix(bank,h,(d-2.1)/12.9);
    // Hold the brick walk at a gradual fall behind the pavilion. The
    // original broad cells produced a ridge across the winding path.
    for(const [[a,b],[c,e]] of path){
      if(z<b||z>e)continue;
      const t=(z-b)/(e-b),u=a+(c-a)*t;
      const y=28.03+Math.max(0,507-z)*.073+Math.max(0,z-533)*.029;
      const k=Math.min((7-Math.abs(x-u))/4,(d-.7)/1.02,(586-z)/9,(z-455)/7);
      target=mix(target,y,k);
    }
    // Keep the 12 m grid exactly under parked vehicles and the west towers.
    const buffer=Math.min(x+mix(1146.94,1150,(503-z)/3),gap(road,x,z,true)-11.69);
    return mix(h,target,buffer/1.44);
  });
}

// 迎风阁 has one connected terrace and a smaller lobe south of it.
// Leave both the road verge and every tower footing on the original grid.
export function breezeGrid(grid,{decks,flags},level,towers){
  const edge=[decks[0],decks[3],...flags[0]];
  return refine(grid,-1102,284,81,73,(x,z,h)=>{
    const d=Math.min(...edge.map(p=>gap(p,x,z)));
    if(d>=16)return h;
    const bank=level+mix(-.276,.072,d/2.24);
    const strength=Math.min((x+1102)/4.5,(-982-x)/5.8,(392-z)/8,
      (16-d)/13.6,...towers.map(q=>(gap(q,x,z)-2.5)/4));
    return mix(h,bank,strength);
  });
}

// A shared fine grid keeps the original diagonal and all four edges.
// Queries use exactly the same triangles as the visible hillside.
// Adjacent patches can supply the same height function on shared rows.
export function refine(grid,x0,z0,nx,nz,change,sharedRows,sharedColumns,step=defaultStep){
  // The finer spacing under short porch thresholds also divides 12 m exactly.
  const ratio=12/step;
  const heights=new Float32Array(nx*nz),delta=new Float32Array(nx*nz);
  for(let j=0;j<nz;j++)for(let i=0;i<nx;i++){
    const x=x0+i*step,z=z0+j*step,o=j*nx+i,h=grid(x,z);
    heights[o]=h;
    if((!i||i===nx-1)&&!sharedColumns?.includes(x))continue;
    if((!j||j===nz-1)&&!sharedRows?.includes(z))continue;
    const y=change(x,z,h);
    if(y===h)continue;
    heights[o]=y;
    delta[o]=heights[o]-h;
  }
  function offset(x,z){
    const fx=(x-x0)/step,fz=(z-z0)/step,i=Math.floor(fx),j=Math.floor(fz);
    if(i<0||i>=nx-1||j<0||j>=nz-1)return 0;
    const u=fx-i,v=fz-j,o=j*nx+i;
    const a=delta[o],b=delta[o+nx],c=delta[o+1+nx],d=delta[o+1];
    return u+v<=1?a+u*(d-a)+v*(b-a):c+(1-u)*(b-c)+(1-v)*(d-c);
  }
  return {x0,z0,nx,nz,step,offset,heights,vertices:nx*nz,indices:6*(nx-1)*(nz-1)*(1-1/(ratio*ratio))};
}

// Keep the first two triangle slots of each coarse cell in place.
// Other cutouts address the original grid directly by row and column.
export function basinMesh({x0,z0,nx,nz,heights,step=defaultStep},bounds,cols,p,uv,idx,first,k){
  const ratio=12/step;
  const w=bounds[1]-bounds[0],h=bounds[3]-bounds[2];
  const col=(x0-bounds[0])/12,row=(z0-bounds[2])/12;
  for(let j=0;j<nz;j++)for(let i=0;i<nx;i++){
    const x=x0+i*step,z=z0+j*step,o=j*nx+i,a=first+o;
    p.set([x,heights[o],z],a*3);
    uv.set([(x-bounds[0])/w,1-(z-bounds[2])/h],a*2);
    if(j===nz-1||i===nx-1)continue;
    const same=i%ratio===0&&j%ratio===0;
    idx.set([a,a+nx,a+1,a+nx,a+nx+1,a+1],same?6*((row+j/ratio)*(cols-1)+col+i/ratio):k);
    if(!same)k+=6;
  }
}
