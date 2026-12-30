import {spatialHash} from './navigation.js';
import {qingyiLanes} from './qingyi-site.js';

// Inferred private passages are decorative. Do not add to the road graph.
// Each strip has a unit tangent, length and half width in world metres.
function strip([x,z],[u,v],width){
  const length=Math.hypot(u-x,v-z);
  return {x,z,dx:(u-x)/length,dz:(v-z)/length,length,h:width/2};
}
const privateLanes=qingyiLanes();
const passages=privateLanes.map(({path,width})=>strip(...path,width));

// The same strip extents drive both bicycle suspension and pavement.
// Include the ends of the outer drainage bands on the sloping rows.
export function qingyiPassageAt(x,z){
  if(x< -455.03||x> -176.97||z>48||z< -556)return;
  const i=passages.findIndex(p=>{
    const a=x-p.x,b=z-p.z,u=a*p.dx+b*p.dz;
    return u>=0&&u<=p.length&&Math.abs(b*p.dx-a*p.dz)<=p.h;
  });
  return privateLanes[i];
}
export const qingyiPassage=(x,z)=>!!qingyiPassageAt(x,z);

// The map bike and minimap share the nine centre lines with the paving.
// Keep the eastern arm of 六街 in the normal road layer, including its gate.
export function qingyiWalks(){
  return privateLanes.map(({street,width,path})=>({
    n:street,w:width,p:path.map(p=>[...p]),c:8,foot:true,qingyi:true
  }));
}

export function drawQingyi(ctx,x,z){
  if(x< -625||x> -7||z< -726||z>218)return;
  ctx.strokeStyle='#dfc6a5';
  ctx.lineCap='butt';
  for(const {path:[[a,b],[A,B]],width} of privateLanes){
    if(x<a-170||x>A+170||z<B-170||z>b+170)continue;
    ctx.beginPath();
    ctx.moveTo(a,b);ctx.lineTo(A,B);
    ctx.lineWidth=width;
    ctx.stroke();
  }
}

// Project the same car/bay envelope used for the approach and parking meshes.
// The centre can sit outside the strip with a corner blocking a side street.
function overlaps(s,x,z,along,across,sin,cos){
  const u=(x-s.x)*s.dx+(z-s.z)*s.dz-s.length/2;
  const v=(z-s.z)*s.dx-(x-s.x)*s.dz;
  const a=Math.abs(s.dx*sin+s.dz*cos),b=Math.abs(s.dx*cos-s.dz*sin);
  return Math.abs(u)<s.length/2+along*a+across*b&&Math.abs(v)<s.h+along*b+across*a;
}

export function qingyiBayBlocked(x,z,angle){
  return x> -460&&x< -170&&z> -560&&z<51&&
    passages.some(s=>overlaps(s,x,z,2.9,1.75,Math.sin(angle),Math.cos(angle)));
}

// Continue the exact two sides of the door pad to the near edge of its
// address lane. Use the mapped eastern arm for the six doors on 青怡六街.
function link(entry,lane){
  const {x,z,nx,nz,depth}=entry,[[a,b],[c,d]]=lane.path;
  const slope=(d-b)/(c-a),side=nz>0?1:-1;
  const end=(b+(x-a)*slope-z-side*(lane.width/2-.16))/(nz-nx*slope);
  if(end<=depth||end>24||x+end*nx<a||x+end*nx>c)return null;
  return strip([x+nx*depth,z+nz*depth],[x+nx*end,z+nz*end],1.88);
}

// Reuse the same small neighbourhood of paving strips for clearing
// props during construction and for the walker's feet afterwards.
const paths=new WeakMap(),none=[];
export function qingyiPadStreet(roads,x,z){
  if(x< -465||x> -155||z< -590||z>80)return;
  const cell=paths.get(roads)?.get(x,z,none);
  if(!cell)return false;
  for(const s of cell){
    if(!s.pad)continue;
    const a=x-s.x,b=z-s.z,u=a*s.dx+b*s.dz;
    if(u>=-s.pad&&u<=s.length&&Math.abs(b*s.dx-a*s.dz)<=s.h)return s.street;
  }
  return false;
}

// The local asphalt is bounded by flush concrete drainage strips. Share
// vertices across strips, with world-space UVs matching neighbouring roads.
function surface(s,walk,ground,roadGap,buf){
  const bands=walk?[-s.h,s.h]:[-s.h,-s.h+.24,0,s.h-.24,s.h];
  const n=Math.ceil(s.length/(walk?.85:2.1));
  let last;
  const drawTo=(u,step)=>{
    const X=s.x+u*s.dx,Z=s.z+u*s.dz;
    const lift=walk?.055:.088;
    const row=bands.map(v=>{
      const x=X-v*s.dz,z=Z+v*s.dx;
      // Let the original street win where the two surfaces meet.
      const h=!walk&&roadGap(x,z)<.2?.05:lift;
      return [x,ground(x,z)+h,z];
    });
    // Subdivide abrupt changes of grade, particularly the eastern end
    // of 十街. Subdivide whole rows to keep all band edges watertight.
    if(last&&step>.55&&row.some(([x,y,z],j)=>{
      const [a,b,c]=last[j];
      return Math.abs((y+b)/2-ground((x+a)/2,(z+c)/2)-lift)>.035;
    })){
      drawTo(u-step/2,step/2);
      return drawTo(u,step/2);
    }
    if(last)for(let j=1;j<row.length;j++){
      const corners=[last[j-1],last[j],row[j],row[j-1]];
      const lane=!walk&&(j===2||j===3),uv=lane?.21:walk?.7:.45;
      const tint=lane?[.66,.64,.61]:walk?[.85,.78,.7]:[.68,.65,.59];
      buf(lane?'lane':'pave',X,Z).quad(...corners,[0,1,0],
        corners.map(([x,,z])=>[x*uv,z*uv]),tint);
    }
    last=row;
  };
  for(let i=0;i<=n;i++)drawTo(s.length*i/n,s.length/n);
}

export function qingyiPaths(tops,{ground,roadGap,roads,buf,items=[],approachesOnly=false}){
  const blocks=tops.filter(t=>t.qingyi&&t.walkup);
  const grid=spatialHash(12);
  if(roads)paths.set(roads,grid);
  if(!blocks.length)return ()=>false;
  const lanes=qingyiLanes(roads),strips=approachesOnly?[]:[...passages];
  // For isolated previews keep the shorter section if only the two
  // kettle ends were loaded. The complete west arm reaches 福怡路.
  if(approachesOnly&&blocks.some(t=>t.qingyi.street==='青怡六街'&&t.qingyi.roadIndex===null)){
    const {path:[[x,z],end],width}=lanes.find(l=>l.street==='青怡六街'&&l.roadIndex===null);
    const long=blocks.some(t=>t.qingyi.street==='青怡六街'&&t.qingyi.cx< -380);
    const start=long?x:-373;
    strips.push(strip([start,z+(end[1]-z)*(start-x)/(end[0]-x)],end,width));
  }
  // 一街 reaches the west garden behind all nine southern entrances.
  // Retain the short strip for isolated models of just the east group.
  if(approachesOnly&&blocks.some(t=>t.qingyi.street==='青怡一街')){
    const {path:[[x,z],end],width}=lanes[0];
    const west=blocks.some(t=>t.qingyi.street==='青怡一街'&&t.qingyi.cx< -320);
    const start=west?x:-312;
    strips.push(west?passages[0]:strip([start,z+(end[1]-z)*(start-x)/(end[0]-x)],end,width));
  }
  if(approachesOnly)for(const [i,l] of privateLanes.entries()){
    if(i===0||l.street==='青怡六街')continue;
    if(blocks.some(t=>t.qingyi.street===l.street))strips.push(passages[i]);
  }
  for(const s of strips)surface(s,false,ground,roadGap,buf);
  for(const {qingyi,walkup} of blocks){
    const lane=lanes.find(l=>l.street===qingyi.street&&l.roadIndex===qingyi.roadIndex);
    const s=lane&&link(walkup,lane);
    if(!s)continue;
    // The landing and continuation meet at depth. Stop at the first step.
    s.pad=walkup.depth-1.37;
    s.street=lane.street;
    surface(s,true,ground,roadGap,buf);
    strips.push(s);
  }

  for(const s of strips){
    const pad=s.pad||0,a=s.x-pad*s.dx,b=s.z-pad*s.dz;
    const c=s.x+s.length*s.dx,d=s.z+s.length*s.dz;
    // Enclose the longest rotated parked half-diagonal and pavement.
    const margin=s.h+2.87;
    grid.put(Math.min(a,c)-margin,Math.min(b,d)-margin,
      Math.max(a,c)+margin,Math.max(b,d)+margin,s);
  }
  const key=(x,z,k)=>(Math.round(x*10)*65536+Math.round(z*10))*8+k;
  const clear=new Set();
  for(const [X,Z,k,A] of items){
    const x=X/10,z=Z/10;
    if(x< -461||x> -167||z< -578||z>61)continue;
    const car=k===4,r=k===2?.58:.35;
    const sin=car?Math.sin(A/100):0,cos=car?Math.cos(A/100):1;
    if(grid.get(x,z,none).some(s=>overlaps(s,x,z,car?2.6:r,car?1.2:r,sin,cos)))
      clear.add(key(x,z,k));
  }
  return ({x,z,k})=>clear.has(key(x,z,k));
}
