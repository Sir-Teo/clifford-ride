// Replace a simplified skin only when the corresponding surveyed shell
// will be drawn, leaving the collision polygon and roof table untouched.
import {isTerminal as isTransportCentre} from './transport-site.js';

function sameBuilding(t,b){
  if(!b||!Array.isArray(t.p)||(t.name??'')!==b[3]||t.floors!==b[1]||t.p.length*2!==b[4].length)return false;
  return t.p.every(([x,z],i)=>x===b[4][2*i]/10&&z===b[4][2*i+1]/10);
}
export function isOffice(t,D){
  return t.name==='祈福总部'&&sameBuilding(t,D?.office?.block);
}
export function isTerminal(t,D){
  return !!t.terminal&&isTransportCentre(D?.buildings?.[38])&&sameBuilding(t,D.buildings[38]);
}

// All coordinates, support positions, entrances, wall collisions and sign
// dimensions come from the full models. Scale raster surfaces in metres
// and use the same close-detail cells as the street furniture.
export function northernSite(W){
  const cv=(w,h)=>{
    const f=Math.min(.5,1536/w,384/h);
    const [canvas,pen]=W.cv(Math.ceil(w*f),Math.ceil(h*f));
    pen.scale(f,f);
    return [canvas,pen];
  };
  const patch=(a,b,c,d,px,...rest)=>W.patch(a,b,c,d,Math.min(px,5,465/Math.max(c-a,d-b)),...rest);
  const sign=(text,x,y,z,ry,w,h,o)=>W.sign(text,x,y,z,ry,w,h,
    {...o,pixelsPerMetre:Math.min(o?.streetPlate?155:55,416/Math.max(w,h),Math.sqrt(68000/(w*h)))});
  const cyl=(m,x,y,z,r,h,t,n=14,R=r)=>W.cyl(m,x,y,z,r,h,t,Math.min(n,r<.33?6:10),R);
  // Close trim uses the shared unit cube. Preserve the far silhouette
  // of long extrusions and the columns supporting the open sheds.
  const box=(m,x,y,z,w,h,d,col,ry=0,rx=0,rz=0)=>{
    const max=Math.max(w,h,d);
    if(max<.32&&Math.min(w,h,d)<.034&&m==='metal')return;
    if(max<14&&Math.max(w*h,h*d,w*d)<3.3&&!(h>2&&w>.18&&d>.18)&&
       (m==='white'||m==='metal')&&W.details){
      W.details.box(m,x,y,z,w,h,d,typeof col==='string'?W.lin(col):col,ry,rx,rz);
      return;
    }
    W.box(m,x,y,z,w,h,d,col,ry,rx,rz);
  };
  // Keep short rafters and braces in the same cells as the adjacent
  // posts. Both endpoints stay on the slope of the steel shed.
  const beam=(m,a,b,w,h,col)=>{
    const dx=b.x-a.x,dy=b.y-a.y,dz=b.z-a.z,L=Math.hypot(dx,dy,dz);
    if(!L)return;
    box(m,(a.x+b.x)/2,(a.y+b.y-h)/2,(a.z+b.z)/2,w,h,L,col,
      Math.atan2(dx,dz),-Math.asin(dy/L));
  };
  return {...W,cv,patch,sign,cyl,box,beam,compact:true};
}

// These two outlines are open sheds. Build the real posts and roofs once,
// without a second wall through the aisle or a solid block under the eaves.
export function isVehicleShed(t,D){
  return t.st===5&&t.floors===1&&!!D?.vehicleYard?.plan.some(b=>sameBuilding(t,b));
}
