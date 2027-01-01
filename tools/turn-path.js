// Real dry steering at a steady 3 m/s. Include three metres of approach
// and four and a half metres to unwind and leave on the new heading.
import {drivingStreet} from '../player-drive.js';
import {roll as driveStep} from '../tests/parking-roll.mjs';
import {canReverse} from '../road-direction.js';
import {at} from '../road-surface.js';

const speed=3,dt=.05;
const cross=(a,b)=>a[0]*b[1]-a[1]*b[0];
const dot=(a,b)=>a[0]*b[0]+a[1]*b[1];
const round=n=>+n.toFixed(4);
const free=()=>true;

function run(car,frames,steer,clear,rear){
  const axes={gas:speed/19,steer:0,wet:0,brake:false};
  for(let i=-20;i<frames+30;i++){
    axes.steer=i>=0&&i<frames?steer:0;
    driveStep(car,dt,axes,clear,rear);
    if(!car.v)return false;
  }
  return true;
}

function arc(h,theta,radius,rear){
  const frames=Math.ceil((Math.abs(theta)*radius/speed+.08)/dt);
  const sign=Math.sign(theta);
  // Include steering slew and release in the measured turn, without
  // teleporting the axles to the tangent or snapping the wheels back.
  let lo=0,hi=1,steer,car;
  for(let i=0;i<22;i++){
    steer=(lo+hi)/2;
    car={x:0,z:0,h,v:speed,steer:0};
    run(car,frames,sign*steer,free,rear);
    if(Math.abs(car.h-h)<Math.abs(theta))lo=steer;
    else hi=steer;
  }
  return {frames,steer:sign*steer,delta:[car.x,car.z]};
}

export function junctions(roads,ids){
  const nodes=new Map(),turns=[];
  for(const id of ids){
    const r=roads[id];
    if(!drivingStreet(r))continue;
    for(let i=0;i<r.p.length;i++){
      const point=r.p[i],key=point.join(',');
      if(!nodes.has(key))nodes.set(key,[]);
      for(const dir of [-1,1]){
        const available=dir>0?r.len-r.L[i]:r.L[i];
        if(available<10)continue;
        const [x,z]=at(r,r.L[i]+dir*9);
        const dx=x-point[0],dz=z-point[1],l=Math.hypot(dx,dz);
        if(l<8.8)continue;
        const reverse=canReverse(r,r.L[i]+dir*.01);
        nodes.get(key).push({id,point,dir,available,axis:[dx/l,dz/l],
          inbound:dir<0||reverse,outbound:dir>0||reverse,w:r.w});
      }
    }
  }
  for(const legs of nodes.values())for(const a of legs)for(const b of legs){
    if(a.id===b.id||!a.inbound||!b.outbound)continue;
    const u=a.axis.map(v=>-v),v=b.axis;
    const theta=Math.atan2(cross(u,v),dot(u,v));
    if(Math.abs(theta)<Math.PI/4||Math.abs(theta)>2*Math.PI/3)continue;
    turns.push({a,b,u,v,theta});
  }
  return turns;
}

export function tryTurn({a,b,u,v,theta},clear,rear){
  const [x,z]=a.point,h=Math.atan2(u[0],-u[1]);
  const lanes=leg=>{
    const max=leg.w/2-1;
    return [Math.min(1.55,leg.w*.21),0,-.7,.65,max,-max,-1.35,2.2,-2.2,3,-3].filter(x=>Math.abs(x)<=max);
  };
  const radii=[4.85,5.8,7,4.45,8.6],paths=[];
  const row={from:a.id,to:b.id,inDir:-a.dir,outDir:b.dir,x,z,degrees:Math.round(theta*180/Math.PI),attempts:0};
  for(const left of lanes(a))for(const right of lanes(b))for(let i=0;i<radii.length;i++){
    const path=paths[i]??=arc(h,theta,radii[i],rear);
    // Solve delta = incoming * u + outgoing * v + offset change.
    const d=[path.delta[0]+v[1]*right-u[1]*left,path.delta[1]-v[0]*right+u[0]*left];
    const before=cross(d,v)/cross(u,v),after=cross(u,d)/cross(u,v);
    if(before<3||after<3||before>a.available||after>b.available)continue;
    const car={x:x-u[0]*before-u[1]*left,z:z-u[1]*before+u[0]*left,h,v:speed,steer:0};
    const start=[car.x,car.z,h];
    row.attempts++;
    if(clear(...start)&&run(car,path.frames,path.steer,clear,rear)){
      return {...row,start,end:[car.x,car.z,car.h],offset:[round(left),round(right)],frames:path.frames,steer:path.steer};
    }
  }
  return row;
}
