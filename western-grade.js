// The south-western perimeter runs along a hillside. The elevation grid
// describes the uncut hillside, including a 41% slope across both lanes.
// Estimate a road bench around the existing longitudinal alignment only.
import {pts,ground} from './road-surface.js';
const clip=t=>Math.max(0,Math.min(1,t));
const signature=p=>p?.reduce((h,v)=>31*h+v|0,0);

export function westernGrade(data,{nx,nz,H,h,step},box){
  if(nx!==392||nz!==314||step!==12||box[0]!==-2350||box[2]!==-1900)return;
  const road=data.roads?.[20],index=(x,z)=>(z-box[2])/step*nx+(x-box[0])/step;
  if(road?.[0]!==5||road[1]!==7.6||signature(road[5])!==-424115899||
    h[index(-802,800)]!==1024)return;
  const line=pts(road[5]),segments=[],updates=[];
  let offset=0;
  for(let i=1;i<line.length&&offset<650;i++){
    const [x,z]=line[i-1],dx=line[i][0]-x,dz=line[i][1]-z,len=Math.hypot(dx,dz);
    if(offset+len>150)segments.push({x,z,tx:dx/len,tz:dz/len,len,offset});
    offset+=len;
  }
  // Compute every candidate against the same original profile. Leave
  // previously graded terrace vertices and the Xiaofeng drive alone.
  for(let x=-1090;x<=-646;x+=step)for(let z=572;z<=860;z+=step){
    const k=index(x,z);
    if(H[k]!==Math.fround(h[k]/20))continue;
    let across=22,d,X,Z;
    for(const {x:a,z:b,tx,tz,len,offset} of segments){
      const t=Math.min(len,Math.max(0,(x-a)*tx+(z-b)*tz));
      const u=a+t*tx,v=b+t*tz,gap=Math.hypot(x-u,z-v);
      if(gap<across){X=u;Z=v;d=offset+t;across=gap}
    }
    if(!(d>150&&d<650))continue;
    // The downhill side backs onto the Yueming entrance stairs. Narrow
    // the blend there and lower the crest to keep the landings usable.
    const inner=d>230&&d<430&&Z>z;
    const weight=clip((d-158)/42)*clip((650-d)/42)*(inner?clip((20-across)/4):clip((22-across)/4.5));
    const dip=(1.95+2.9*clip((d-210)/48)*clip((390-d)/56))*clip((d-150)/78)*clip((650-d)/50);
    const level=ground(X,Z)-dip;
    let y=H[k]+weight*(level-.016*across-H[k]);
    // A corner of these uphill grid triangles extends under the outer
    // pavement, even though their high vertices are 18–21 m from the
    // centre. Ease that shoulder without increasing the deepest cut.
    if(z>Z&&d>205&&d<600&&across>17.5){
      const toe=level+.23*(across-17.5);
      y=Math.min(y,Math.max(toe,H[k]-11.6));
    }
    updates.push([k,y]);
  }
  for(const [k,y] of updates)H[k]=y;

  // Ease the approach to the Yueming island and the first private bend.
  // Keep the central column and the existing apartment terrace vertices.
  if(data.yue&&signature(data.roads[data.yue.start][5])===-2074673774&&
    h[index(-970,656)]===820){
    for(const [x,z,y] of [[-982,680,44.8],[-970,680,42.7]]){
      const k=index(x,z);
      if(Math.fround(h[k]/20)===H[k]||updates.some(([i])=>i===k))H[k]=y;
    }
    for(const z of [644,656])for(const x of [-982,-958]){
      const k=index(x,z);
      if(H[k]===Math.fround(h[k]/20))H[k]=H[index(-970,z)]+(x===-982 ? .43 : -.14);
    }
  }
}
