import {spatialHash} from './navigation.js';
// The ride journal samples the network twice, using different intervals
// for distance statistics and for the reach of a collectible. Keep each
// scratch index local to its pass and preserve the original sample order.
export function namedStreets({roads,at},rideable,ground){
  const names=new Map();
  for(const road of roads){
    if(!rideable(road)||!road.n)continue;
    let s=names.get(road.n);
    if(!s){
      s={n:road.n,len:0,lo:Infinity,hi:-Infinity,b:0,P:[]};
      names.set(road.n,s);
    }
    const count=Math.max(1,Math.round(road.len/6)),prior=s.P.length;
    for(let i=0;i<count;i++){
      const a=at(road,(i+.5)*road.len/count),y=ground(a[0],a[1]);
      s.lo=Math.min(s.lo,y);
      s.hi=Math.max(s.hi,y);
      // Only earlier segments can be the opposite half of a divided road.
      let twin=false;
      for(let j=0;j<prior;j++){
        const p=s.P[j],dx=p[0]-a[0],dz=p[1]-a[1];
        if(dx*dx+dz*dz<3600&&Math.abs(p[2]*a[2]+p[3]*a[3])>.9&&Math.abs(dx*a[2]+dz*a[3])<4){
          twin=true;
          break;
        }
      }
      if(!twin)s.len+=road.len/count;
      s.P.push(a);
    }
  }
  for(const s of names.values())s.P=null;
  return names;
}

// Skip roads whose complete sample box is too far from the point AND
// outside its polygon. A street inside a district always counts, even
// when another street passes closer to the district's label.
export function discoveryReach({roads,at,inside},rideable,list){
  const lines=[];
  for(const road of roads){
    if(!rideable(road))continue;
    const points=new Float64Array((Math.floor(road.len/5)+1)*2);
    let left=Infinity,right=-Infinity,top=Infinity,bottom=-Infinity;
    for(let d=0,i=0;d<=road.len;d+=5){
      const p=at(road,d),x=p[0],z=p[1];
      points[i++]=x;points[i++]=z;
      left=Math.min(left,x);right=Math.max(right,x);
      top=Math.min(top,z);bottom=Math.max(bottom,z);
    }
    lines.push({left,right,top,bottom,points});
  }
  nextPlace:for(const place of list){
    if(place.t>1)continue;
    let best=1e9,x0=Infinity,x1=-Infinity,z0=Infinity,z1=-Infinity;
    if(place.o)for(const p of place.o){
      x0=Math.min(x0,p[0]);x1=Math.max(x1,p[0]);
      z0=Math.min(z0,p[1]);z1=Math.max(z1,p[1]);
    }
    for(let i=0;i<lines.length;i++){
      const line=lines[i],a=line.points;
      const check=place.o&&line.left<=x1&&line.right>=x0&&line.top<=z1&&line.bottom>=z0;
      if(!check){
        const dx=Math.max(0,line.left-place.x,place.x-line.right);
        const dz=Math.max(0,line.top-place.z,place.z-line.bottom);
        if(dx*dx+dz*dz>=best)continue;
      }
      for(let j=0;j<a.length;j+=2){
        const x=a[j],z=a[j+1];
        if(check&&x>=x0&&x<=x1&&z>=z0&&z<=z1&&inside(place.o,x,z))continue nextPlace;
        const dx=x-place.x,dz=z-place.z;
        best=Math.min(best,dx*dx+dz*dz);
      }
    }
    const d=Math.sqrt(best);
    if(place.o)place.R=d+14;
    else if(d>place.R-1.5)place.R=d+(place.t?14:2.5);
  }
}

// Both the discovery radius and a district's outline can award the same
// find. Index their union once, keeping the journal's first-match order.
export function discoveryIndex(list){
  const grid=spatialHash(128),empty=[];
  for(const p of list){
    if(p.t>1)continue;
    const r=Math.max(p.R||0,p.t===0?90:0);
    let a=p.x-r,b=p.z-r,c=p.x+r,d=p.z+r;
    if(p.o)for(const [x,z] of p.o){
      a=Math.min(a,x);b=Math.min(b,z);c=Math.max(c,x);d=Math.max(d,z);
    }
    grid.put(a,b,c,d,p);
  }
  return (x,z)=>grid.get(x,z,empty);
}
