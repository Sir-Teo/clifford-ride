import test from 'node:test';
import assert from 'node:assert/strict';
import data from '../data/world.json' with {type:'json'};
import * as W from '../world.js';
import {fitsJunction,inJunction,junctionLevel,junctionController,officeAxis} from '../fuhua-junction.js';
import {fuhuaSurface,fuhuaEdges,fuhuaPaving} from '../fuhua-paving.js';
import {driveStep} from '../player-drive.js';
import {segmentDistance} from '../navigation.js';
import {crossingPaving,junctionEdges} from '../fuhua-crossing.js';
import {junctionSignals,masts} from '../fuhua-signals.js';

W.setData(data);
W.prepRoads();
const buffers={},solids=[],walls=[],metal=[];
const site={
  ...W,walls,mats:{flatpaint:{}},box:(m,...args)=>{if(m==='metal')metal.push(args)},cyl(){},sign(){},
  solid:(...args)=>solids.push(args),buf:key=>buffers[key]??=new W.Buf()
};
const signals=junctionController(W.roads);
crossingPaving(site);
const planting=junctionEdges(site);
let fenceMarks=0;
for(let i=0;i<buffers.metal.nv*3;i+=12){
  const x=buffers.metal.P[i];
  if(x>611&&x<614)fenceMarks+=6;
}
junctionSignals(site,signals);
const paintLength=buffers.flatpaint.nv;
fuhuaPaving(site,true);

test('the junction only fits the paired through lines, north road and service entry together',()=>{
  assert.ok(W.fuhuaJunction);
  assert.ok(fitsJunction(W.roads));
  for(const i of [333,724,245,614]){
    const r=W.roads[i];
    for(const changes of [{w:r.w+.1},{one:1-r.one},{p:r.p.map(([x,z])=>[x+.1,z])}]){
      const roads=W.roads.with(i,{...r,...changes});
      assert.equal(junctionController(roads),undefined);
    }
  }
});

test('the four arrow borders stay clear of the illuminated lenses through the full cycle',()=>{
  const frame=buffers.white;
  const [x,z,,,offsets]=masts.find(([,,yaw,axis])=>axis===1&&yaw===0);
  const y=W.ground(x,z)+.194+6.206;
  for(const u of offsets){
    let corners=0;
    for(let i=0;i<frame.nv;i++){
      const [X,Y,Z]=frame.P.subarray(i*3,i*3+3);
      const dx=Math.abs(X-x+u),dy=Math.abs(Y-y);
      if(dx>.27||dy>.71||Math.abs(Z-z-.427)>.001)continue;
      assert.ok(dx>.225&&dy>.65);
      corners++;
    }
    assert.equal(corners,8);
  }
  assert.equal(signals.signals.length,6);
  for(let i=0;i<60;i++){
    signals.update(1);
    const active=signals.signals.filter(s=>s.axis===1&&s.mat.emissiveIntensity>1);
    assert.equal(active.length,1);
    assert.equal(active[0].color,signals.light(1));
  }
});

test('the crossed disc and two-line plate fit on the existing raised island without a new barrier',()=>{
  const signs=[],posts=[];
  junctionSignals({...site,buf:()=>new W.Buf(),sign:(...p)=>signs.push(p),
    solid:(...p)=>posts.push(p)},junctionController(W.roads));
  const [,x,y,z,,w,h,o]=signs.find(([label])=>label==='');
  assert.ok(x-w/2>608.5&&x+w/2<609.45&&z> -916.6&&z< -915.37);
  assert.ok(y-h/2>W.ground(x,z)+1.5);
  assert.equal(posts.length,8);
  const labels=[],arcs=[],noop=()=>{};
  o.draw({scale:noop,beginPath:noop,fill:noop,save:noop,restore:noop,
    rotate:noop,translate:noop,fillRect:noop,arc:(x,y,r)=>arcs.push(r),fillText:t=>labels.push(t)},120,180);
  assert.equal(arcs.length,2);
  assert.ok(arcs[0]>arcs[1]);
  assert.deepEqual(labels,['全路段']);
});

test('kerbs, road panels, light faces, lenses and paint have consistent triangle winding',()=>{
  for(const [name,{P,N,I,ni,nv}] of Object.entries(buffers)){
    assert.ok(nv>0&&ni>0,name);
    for(let k=0;k<ni;k+=3){
      const a=I[k]*3,b=I[k+1]*3,c=I[k+2]*3,n=I[k]*4;
      const x=P[b]-P[a],y=P[b+1]-P[a+1],z=P[b+2]-P[a+2];
      const u=P[c]-P[a],v=P[c+1]-P[a+1],w=P[c+2]-P[a+2];
      const dot=(y*w-z*v)*N[n]+(z*u-x*w)*N[n+1]+(x*v-y*u)*N[n+2];
      assert.ok(dot>0,name+' at '+P[a]+','+P[a+2]+' normal '+dot);
    }
  }
});

test('the five simulated vehicle lines each coincide with white paint at road height',()=>{
  const paint=buffers.flatpaint;
  for(const leg of signals.legs){
    let found=false;
    for(let i=0;i<paint.nv;i+=4){
      const coord=k=>[0,1,2,3].reduce((s,j)=>s+paint.P[(i+j)*3+k]/4,0);
      const x=coord(0),z=coord(2);
      if(Math.abs((leg.axis?z:x)-leg.line)>.02)continue;
      if(leg.road===614?x<618:x>615&&leg.axis)continue;
      const h=leg.road===614?W.roadY(7):i>=paintLength?W.roadY(6)+.025:junctionLevel(z,x);
      const gap=coord(1)-h-W.ground(x,z);
      assert.ok(gap>.003&&gap<.026,leg.road+' gap '+gap);
      found=true;
    }
    assert.ok(found,leg.road+' at '+leg.line);
  }
  for(const axis of [0,1]){
    for(const c of ['green','amber','red']){
      assert.equal(buffers['fuhua'+axis+c].nv,axis?2*17+4*12:4*17);
    }
  }
});

test('the parking bays clear the islands, entrance lane, and white fence',()=>{
  const cars=planting.filter(o=>o.k===4);
  assert.equal(cars.length,3);
  assert.ok(walls.length>=30);
  for(const {x,z,s} of cars){
    assert.ok(inJunction(x,z));
    assert.ok(Math.sin(s)<-.9&&Math.cos(s)>.3);
    for(const [a,b,c,d] of walls){
      if(Math.max(b,d)<z-1||Math.min(b,d)>z+1)continue;
      assert.ok(Math.max(a,c)<x-2||Math.min(a,c)>x+2);
    }
    assert.ok(planting.every(p=>p.k===4||Math.abs(p.x-x)>2.1||Math.abs(p.z-z)>1));
  }
  const fence=solids.filter(([x,z,w,d])=>x>611&&x<614&&z< -925&&d>5&&w<.2);
  assert.equal(fence.length,3);
  assert.ok(fence.reduce((n,[,,,d])=>n+d,0)>33);
  assert.ok(fence.every(([x,z,w,d,h])=>x+d*Math.abs(Math.sin(h))/2+w/2<614.5-1.05));
  for(let z=-960;z<=-919;z++){
    assert.ok(inJunction(614.5,z)&&inJunction(593,z));
    assert.ok(!inJunction(580,z));
  }
});

test('the white loops and single rail meet the posts on all seventeen sloping panels',()=>{
  const {P,U,ni,nv}=buffers.fuhuaLoops;
  assert.equal(nv,17*4);
  assert.equal(ni,17*6);
  const parts=metal.filter(([x,,z])=>x>611&&x<614&&z< -925);
  const posts=parts.filter(p=>p[3]===.078),rails=parts.filter(p=>p[3]===.058);
  assert.equal(posts.length,18);
  assert.equal(rails.length,17);

  assert.equal(fenceMarks,(18*2+2)*6);
  assert.ok(parts.length*12+(ni+fenceMarks)/3<760);
  const near=(a,b)=>assert.ok(Math.abs(a-b)<.0001,[a,b].join());
  for(const [i,[x,y,z,,height,length,,yaw,pitch]] of rails.entries()){
    const rise=-length*Math.sin(pitch),run=length*Math.cos(pitch);
    assert.deepEqual([...U.slice(8*i,8*i+8)],[0,0,0,1,9,1,9,0]);
    for(const j of [0,1]){
      const d=j-.5,[X,Y,Z]=posts[i+j],base=W.ground(X,Z)+junctionLevel(Z);
      near(x+d*run*Math.sin(yaw),X);
      near(z+d*run*Math.cos(yaw),Z);
      near(y+d*rise,base+.127);
      near(Y,base+.06);
      const v=i*12+j*9;
      near(P[v],X);near(P[v+2],Z);
      near(P[v+1],base+.18);
      assert.ok(P[v+1]<y+d*rise+height);
      near(P[v+1+(j?-3:3)],base+.64);
    }
  }
});

test('all three bays reverse north between the parked cars and the white fence',()=>{
  const cars=planting.filter(t=>t.k===4),edges=walls.slice(),out=[];
  for(const [x,z,w,d,h] of solids)if(x>611&&z< -925&&d>5){
    const u=d*Math.sin(h)/2,v=d*Math.cos(h)/2;
    edges.push([x-u,z-v,x+u,z+v,w/2]);
  }
  // Probe both ends of the fleet wheelbase range. Keep the other two
  // cars in their stalls and check the clearance at every physics step.
  for(const t of cars)for(const rear of [1.269,1.454]){
    const car={x:t.x,z:t.z,h:Math.PI-t.s,v:0,steer:0};
    function clear(x,z,h){
      for(const o of [-1.71,0,1.71]){
        const X=x+o*Math.sin(h),Z=z-o*Math.cos(h);
        for(const [a,b,c,d,r=0] of edges)
          assert.ok(segmentDistance(X,Z,[a,b],[c,d],out)>1.05+r,[X,Z,a,b].join());
        for(const q of cars)if(t!==q){
          const u=X-q.x,v=Z-q.z;
          assert.ok(Math.abs(u*Math.sin(q.s)+v*Math.cos(q.s))>3.45||
            Math.abs(u*Math.cos(q.s)-v*Math.sin(q.s))>1.99,[t.z,X,Z,q.z].join());
        }
      }
      return true;
    }
    for(let i=0;i<310&&car.x>598;i++){
      const steer=car.h>Math.PI+.075||car.z< -960.55&&car.h>Math.PI/2+.08?1:0;
      driveStep(car,.05,{gas:-.42,steer,brake:false,wet:0},clear,rear);
    }
    assert.ok(car.x<=598&&car.z< -962&&car.z> -970);
  }
});

test('the painted median continues east and the southern crossing falls to its dropped kerb',()=>{
  for(let x=628.5;x<=710;x+=.25){
    assert.ok(inJunction(x,officeAxis(x)));
    if(x>629)assert.ok(!inJunction(x,officeAxis(x)+2.5));
  }
  const level=W.roadY(6);
  assert.ok(Math.abs(fuhuaSurface(594,-891,level)-junctionLevel(-891))<.001);
  for(const z of [-889,-863,-854,-837,-799]){
    const [l,r]=fuhuaEdges(z,true);
    for(const [x,s] of [[l,-1],[r,1]]){
      assert.equal(fuhuaSurface(x-s,z,level,true),level+.025);
      assert.equal(fuhuaSurface(x+s,z,level,true),undefined);
      assert.equal(fuhuaSurface(x+s*2.15,z,level),undefined);
      assert.ok(Math.abs(fuhuaSurface(x+s,z,level)-level-(z===-854?.047:.121))<.001);
    }
  }
});

test('the palm aisle covers sit between the bay stripes and fence, and the longer cuts follow the grade',()=>{
  const cuts=[],leaves=[],lids=[],frame=[];
  for(const key of ['lane','iron']){
    const {P,nv}=buffers[key];
    for(let i=0;i<nv*3;i+=12){
      const [x,y,z,,,Z,X,Y]=P.subarray(i,i+8);
      const w=X-x,d=Z-z;
      if(key==='lane'&&(Math.abs(w-.025)<.001||Math.abs(d-.029)<.001)){
        cuts.push(i);
        for(const t of [.25,.5,.75]){
          const h=y+(Y-y)*t-W.ground(x+w*t,z+d*t)-junctionLevel(z+d*t);
          assert.ok(h>.001&&h<.01,[x,z,h].join());
        }
      }
      if(z< -951||z> -944||x<609||X>613)continue;
      if(key==='iron'){
        lids.push(x);
        for(const bay of [-952.43,-946.99])for(const side of [-1,1]){
          const line=a=>bay+side*1.37+(a-607.58)/Math.tan(-1.2);
          const gap=segmentDistance((x+X)/2,(z+Z)/2,[604.89,line(604.89)],[610.09,line(610.09)],[]);
          assert.ok(gap>w/2+.053);
        }
      }
      if(key==='lane'&&Math.abs(w-2.22)<.001){
        if(frame.length)assert.ok(Math.abs(frame.at(-1)-z)<.0001);
        frame.push(Z);
        if(frame.length%2){
          assert.ok(Math.abs(d-.084)<.001);
          continue;
        }
        assert.ok(Math.abs(d-.27)<.001);
        assert.ok(x>610.09&&X<613.31-.16);
        assert.ok(!leaves.length||leaves.at(-1)<z);
        leaves.push(Z);
      }
    }
  }
  assert.equal(cuts.length,66);
  assert.equal(lids.length,2);
  assert.equal(frame.length,17);
  assert.equal(leaves.length,8);
});

for(const compact of [false,true])test('square office dividers and crossing reflectors have only exterior faces, compact='+compact,()=>{
  const markers=new Map(),n=compact?6:8;
  junctionEdges({...site,compact,box(){},solid(){},walls:[],buf:(name,x,z)=>{
    const b=new W.Buf();
    if(name==='metal'&&(x>640||x===596.42))markers.set([x,z],b);
    return b;
  }});
  let cones=0,posts=0,refuges=0;
  for(const [[x,z],{P,N,ni,nv}] of markers){
    if(z===-916.5||z===-891.88){
      refuges++;
      let rows=0;
      assert.ok(ni/3<108);
      for(let i=0;i<nv;i+=4){
        if(N[4*i+1]!==127)continue;
        const start=z+(rows++-4.5)*.486;
        for(let k=0;k<4;k++){
          const [X,Y,Z]=P.subarray(3*(i+k),3*(i+k+1));
          assert.ok(Math.abs(Z-start-(k===1||k===2?.486:0))<.00005);
          assert.ok(Math.abs(Y-W.ground(X,Z)-junctionLevel(Z)-.11)<.00001);
        }
      }
      assert.equal(rows,9);
      continue;
    }
    const square=x>640,sides=square?4:n;
    if(square){
      cones++;
      assert.equal(z,officeAxis(x));
      assert.ok(x<655||x>658.45);
    }else posts++;
    const base=W.ground(x,z)+(square?.187:junctionLevel(z)+.175);
    const top=base+(square?.577:.691);
    assert.equal(ni/3,14*sides+sides-2);
    for(let i=0;i<nv;i+=4){
      const j=3*i;
      if(N[4*i+1]===127){
        for(let k=0;k<4;k++)assert.ok(Math.abs(P[j+3*k+1]-top)<.00001);
      }else{
        const band=Math.floor(i/(4*sides));
        const rise=Math.abs(P[j+4]-P[j+7]);
        assert.ok(Math.abs(rise-(square&&band>=1&&band<=4?.076:0))<.00001);
        assert.ok(P[j+1]>=base-.00001&&P[j+4]>P[j+1]);
      }
    }
  }
  assert.equal(refuges,2);
  assert.equal(cones,12);
  assert.equal(posts,4);
});
