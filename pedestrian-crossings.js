// At a zebra the road tangent (tx,tz) is normal to the walking line.
// Look along the approaching vehicle's own axis, including its front corners.
function approach(c,f,hx,hz,front,width){
  const x=c.x-f.x,z=c.z-f.z;
  if(Math.abs(x)>36 || Math.abs(z)>36)return;
  const a=hx*c.tx+hz*c.tz,b=hx*c.tz-hz*c.tx,k=Math.abs(a);
  if(k<.5 || Math.abs(x*hz-z*hx)>c.half*k+width+.35)return;
  const along=(x*c.tx+z*c.tz)*Math.sign(a);
  const gap=along-k*front-Math.abs(b)*width;
  return {gap,k,along};
}

// The reader of this limit applies its own acceleration and braking.
// A driver already on the stripes needs to finish clearing the crossing.
export function zebraLimit(active,f,hx,hz,front,width,decel){
  let speed=Infinity;
  for(const c of active){
    const hit=approach(c,f,hx,hz,front,width);
    if(!hit || hit.along<=0)continue;
    const {gap,k}=hit;
    if(gap<.95 || (!c.started && gap<.95+k*stopping(f.v,decel)))continue;
    const space=Math.max(0,(gap-2.55)/k);
    speed=Math.min(speed,space*1.25,Math.sqrt(space*6));
  }
  return speed;
}

function stopping(v,decel){
  // Allow for the frame interval and the lag of a rendered vehicle.
  return v*v/(2*decel)+Math.max(0,v)*.25;
}

function occupied(c,f,hx,hz,front,width,decel){
  const x=f.x-c.x,z=f.z-c.z;
  const along=Math.abs(x*c.tx+z*c.tz),across=Math.abs(z*c.tx-x*c.tz);
  const a=Math.abs(hx*c.tx+hz*c.tz),b=Math.abs(hx*c.tz-hz*c.tx);
  if(along<front*a+width*b+.85 && across<c.half+front*b+width*a+.45)return true;
  const hit=approach(c,f,hx,hz,front,width);
  if(!hit || hit.along<=0)return false;
  // For a manually steered bike, wait for a gap instead of assuming braking.
  return hit.gap<1.35+hit.k*(decel?stopping(f.v,decel):Math.max(0,f.v)*2.5);
}

function clear(c,vehicles,people,bike){
  for(const f of vehicles)if(f.x!=null && f.r &&
    occupied(c,f,Math.sin(f.h),Math.cos(f.h),f.bus?5.3:2.5,f.bus?1.25:1,7))return false;
  for(const o of people)if(o.rider && o.x!=null && o.r &&
    occupied(c,o,Math.sin(o.h),Math.cos(o.h),.85,.36,2.8))return false;
  return !bike || !occupied(c,bike,Math.sin(bike.h),-Math.cos(bike.h),1,.4,0);
}

// At the convention centre the yellow centre line has no pedestrian
// refuge. Join the two validated sets of stripes into one reservation so
// a walker checks traffic on both carriageways before leaving the kerb.
function officeZebra(paths){
  const pair=[];
  for(const [road,list] of paths){
    if(road.i!==333&&road.i!==724)continue;
    const p=list.find(p=>Math.abs(p.x-656.85)<.001);
    if(p)pair.push(p);
  }
  if(pair.length===1){
    // The far side may be obstructed. Do not offer a half-crossing.
    const list=paths.get(pair[0].r);
    list.splice(list.indexOf(pair[0]),1);
  }
  if(pair.length!==2)return;
  const [a,b]=pair,z=(a.z+b.z)/2,half=Math.abs(a.z-b.z)/2+a.half;
  for(const p of pair){
    const far=p===a?b:a;
    Object.assign(p,{z,half,tx:Math.sign(p.tx),tz:0,far});
  }
}

// Only join stripes with a clear landing on each outer pavement. The
// centre of the reservation lies between the two outside kerbs. This
// also handles unequal road widths and the slight skew at the circle.
function avenueZebras(paths){
  const roads=new Map();
  for(const [road,list] of paths)roads.set(road.i,list);
  for(const [i,j] of [[7,8],[17,18],[11,568],[649,224]]){
    const a=roads.get(i)||[],b=roads.get(j)||[];
    for(const p of a){
      // The far southern pair on 福怡路 has an obstructed median.
      if(i===649&&p.z>800)continue;
      const q=b.find(q=>!q.far&&Math.abs(i===11?q.x-p.x:q.z-p.z)<3);
      if(!q)continue;
      const x=p.x-p.tz*p.half,z=p.z+p.tx*p.half;
      const X=q.x-q.tz*q.half,Z=q.z+q.tx*q.half;
      const span=Math.hypot(X-x,Z-z),tx=(z-Z)/span,tz=(X-x)/span;
      const centre={x:(x+X)/2,z:(z+Z)/2,half:span/2};
      Object.assign(p,centre,{tx,tz,far:q});
      Object.assign(q,centre,{tx:-tx,tz:-tz,far:p});
    }
    for(const list of [a,b])for(let k=list.length-1;k>=0;k--)
      if(!list[k].far)list.splice(k,1);
  }
}

export function pedestrianCrossings(sites,at,junction){
  const active=[],paths=new Map();
  for(const [r,marks] of sites){
    paths.set(r,marks.map(d=>{
      const [x,z,tx,tz]=at(r,d);
      return {r,d,x,z,tx,tz,half:r.w/2};
    }));
  }

  if(junction)officeZebra(paths);
  avenueZebras(paths);

  // Seed some of the existing walkers on clear approaches. Nobody appears
  // in the carriageway. A walker can also reach a zebra in ordinary travel.
  function place(o,x,z,min,people){
    if(o.chat || o.rider || o.i>=7)return false;
    let best,nearest=150;
    for(const list of paths.values())for(const path of list){
      const d=Math.hypot(path.x-x,path.z-z);
      if(d<min+path.half+2 || d>=nearest || people.some(p=>p.plan===path||path.far&&p.plan===path.far))continue;
      best=path;
      nearest=d;
    }
    if(!best)return false;
    o.dir=best.d<best.r.len/2?1:-1;
    if(best.far)o.side=1;
    o.r=best.r;
    o.d=best.d-o.dir*(1.3+.12*(o.i%5));
    o.plan=best;
    o.x=null;
    o.wall=o.out=0;
    return true;
  }

  function release(o){
    if(o.cross){
      const index=active.indexOf(o.cross);
      if(index>=0)active.splice(index,1);
    }
    o.cross=o.plan=null;
  }
  function update(o,dt,step,vehicles,people,bike){
    if(!o.cross){
      const marks=paths.get(o.r);
      if(o.plan && o.plan.r!==o.r)o.plan=null;
      if(!marks || o.x==null)return false;
      for(const p of marks){
        if(p.far&&o.side!==1)continue;
        const ahead=(p.d-o.d)*o.dir;
        if(ahead<=0 || ahead>step || (o.plan!==p && o.i%3===0))continue;
        if(active.some(c=>c.path===p||c.far===p) || Math.hypot(o.x-p.x,o.z-p.z)>p.half+2.5){
          o.plan=null;
          continue;
        }
        o.cross={...p,path:p,wait:0,started:false,offset:o.side*(p.half+1.25)};
        o.d=p.d;
        active.push(o.cross);
        break;
      }
    }
    const c=o.cross;
    if(!c)return false;
    if(!c.started){
      c.wait+=dt;
      const heading=Math.atan2(o.side*c.tz,-o.side*c.tx);
      o.h+=Math.atan2(Math.sin(heading-o.h),Math.cos(heading-o.h))*Math.min(1,dt*6);
      if(c.wait>.7 && clear(c,vehicles,people,bike))c.started=true;
      else if(c.wait>8){
        // A parked rider or gridlock can block the crossing indefinitely.
        // Continue along the original pavement instead of entering traffic.
        release(o);
        return false;
      }
    }
    if(c.started){
      const end=c.half+1.25;
      c.offset=o.side*Math.max(-end,c.offset*o.side-step);
      const actual=((o.z-c.z)*c.tx-(o.x-c.x)*c.tz)*o.side;
      if(actual< -end+.18){
        if(c.far){
          // The one-way road tangents oppose each other. Keep the same
          // walking heading and continue on the other outer pavement.
          o.r=c.far.r;o.d=c.far.d;o.dir*=-1;
        }else o.side*=-1;
        release(o);
        return false;
      }
    }
    return true;
  }
  return {active,place,release,update};
}
