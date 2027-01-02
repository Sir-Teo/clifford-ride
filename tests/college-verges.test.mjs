import test from 'node:test';
import assert from 'node:assert/strict';
import * as W from '../world.js';
import {Vector3} from '../lib/three.module.min.js';
import data from '../data/world.json' with {type:'json'};
import fleet from '../models/cars.json' with {type:'json'};
import {collegeVerges,vergeTraffic,vergeFit} from '../college-verges.js';
import {cuihuTraffic} from '../cuihu-gates.js';
import {carriageOffset,xueyuanCars} from '../xueyuan-ride.js';
import {equPaths} from '../equ-paths.js';
import {equCars} from '../equ-parking.js';
import {garageOpenings} from '../school-garage.js';
import {zebraCrossings} from '../tactile.js';
import {speedHumps} from '../speed-humps.js';
import {roadIndex,seg} from '../navigation.js';
import {schoolPlant} from '../academy-front.js';

W.setData(data);
W.prepRoads();
const {D,roads,ground}=W,r=roads[192],boundary=W.pts(D.estate[0]);
const paths=equPaths(D.equ.sites,ground,roads),local=equCars(D.equ.sites,ground,roads,paths);
const walls=[],labels=[],batch=new W.Buf(),noop=()=>{};
const items=collegeVerges({...W,solid:(...args)=>walls.push(args),sign:(...args)=>labels.push(args),
  cyl:noop,box:noop,buf:()=>batch,at:noop,put:noop});
const cars=items.filter(t=>t.k===4);

test('the corner kiosk roof reaches all four fascia corners and its seams follow the slopes',()=>{
  const x=249.266,z=-584.68,y=ground(x,z)+.096;
  const seams=[],legs=[];
  let roof;
  collegeVerges({...W,solid:noop,sign:noop,cyl:noop,box:noop,at:(...p)=>p,
    put:(m,g,[X,Y,Z,angle])=>{
      if(X===x&&Z===z)roof=g.clone().rotateY(angle);
      if(g.parameters.radiusTop===.014&&Math.abs(Z-z)<1.3)legs.push(g);
    },
    buf:(m,X,Z)=>X===x&&Z===z?{quad:(a,b,c,d,n)=>{if(n[1]>0)seams.push([a,b,c,d])}}:batch});
  const p=roof.attributes.position;
  for(const u of [-1,1])for(const v of [-1,1])
    assert.ok(Array.from({length:p.count},(_,i)=>i).some(i=>p.getY(i)<0&&
      p.getX(i)*u>=1.578/2&&p.getZ(i)*v>=1.583/2));
  assert.equal(seams.length,28);
  for(const q of seams)for(const [X,Y,Z] of q){
    const r=Math.max(Math.abs(X-x),Math.abs(Z-z));
    const gap=Y-y-2.474-(1.12/Math.SQRT2-r)*.164*Math.SQRT2/.29;
    assert.ok(gap>.003&&gap<.007);
  }
  assert.equal(legs.length,4);
  assert.equal(new Set(legs).size,1);
  assert.ok(legs[0].parameters.openEnded);
});

test('the 30 disc faces eastbound traffic on 鸿福路 and the two hedge rows leave the footway open',()=>{
  const [plate]=labels.filter(q=>q[1]>250&&q[3]< -580);
  const [,x,y,z,yaw,w,h,o]=plate;
  assert.ok(o.streetPlate&&w===h&&Math.sin(yaw)<-.98);
  assert.ok(z> -584.1&&z< -583.8&&y-h/2>ground(x,z)+1.79);
  const rings=[],text=[];
  o.draw({scale:noop,beginPath:noop,arc:(u,v,r)=>rings.push(r),fill:noop,
    fillText:t=>text.push(t)},128,128);
  assert.deepEqual(text,['30']);
  assert.ok(rings[0]>rings.at(-1));
  for(const [X,Z,width,depth,angle=0] of walls.filter(([u,v])=>u>251&&v< -580))
    for(const a of [-width/2,width/2])for(const b of [-depth/2,depth/2]){
      const u=X+a*Math.cos(angle)+b*Math.sin(angle),v=Z-a*Math.sin(angle)+b*Math.cos(angle);
      assert.ok(v> -585.8-(u-240.4)*.7/62+1.95);
    }
  const stale=roads.with(11,{...roads[11],one:0});
  const signs=[];
  collegeVerges({...W,roads:stale,solid:noop,sign:(...args)=>signs.push(args),
    cyl:noop,box:noop,buf:()=>({quad:noop}),at:noop,put:noop});
  assert.ok(!signs.some(q=>q[1]>250&&q[3]< -580));
  const {P,N,I,ni}=batch,point=i=>new Vector3().fromArray(P,3*i);
  const levels=new Set();
  for(let i=0;i<ni;i+=3){
    const [a,b,c]=I.subarray(i,i+3),p=point(a);
    if(p.x<251||p.z> -580)continue;
    const normal=point(b).sub(p).cross(point(c).sub(p)).normalize();
    assert.ok(normal.dot(new Vector3().fromArray(N,4*a).divideScalar(127))>.95);
    if(normal.y>.97)levels.add(Math.round(p.y-ground(p.x,p.z)));
    assert.ok(p.z> -585.8-(p.x-240.4)*.7/62+2.06);
  }
  assert.deepEqual(levels,new Set([1,2]));
});

function extent({x,z,s,parkModel}){
  const {mn,s:d}=fleet.head.cars[parkModel].geo;
  const sin=Math.sin(s),cos=Math.cos(s);
  const dist=(a,b)=>Math.hypot(...[(a-x)*cos-(b-z)*sin,(a-x)*sin+(b-z)*cos]
    .map((v,j)=>Math.max(0,mn[j*2]-v,v-mn[j*2]-d[j*2])));
  const corner=[];
  for(const u of [mn[0],mn[0]+d[0]])for(const v of [mn[2],mn[2]+d[2]])
    corner.push([x+u*cos+v*sin,z-u*sin+v*cos]);
  return {corner,dist};
}

test('the two pairs of leaves, kiosk and Lakeside Point sign stay inside Qifu and clear the side streets',()=>{
  assert.equal(vergeFit(roads),true);
  for(const i of [192,651,677,678,10,620])assert.deepEqual(collegeVerges({roads:roads.with(i,roads[i+1])}),[]);
  assert.deepEqual(collegeVerges({roads,D:{}}),[]);
  assert.ok(batch.nv>0&&batch.P.slice(0,batch.nv*3).every(Number.isFinite));
  assert.deepEqual(labels.map(q=>q[0]).filter(Boolean),['◆ 湖畔豪庭','LAKESIDE  POINT']);
  const spaces=local.filter(t=>t.x>220&&t.x<255&&t.z>260).map(extent);
  function clear(x,z,b){
    assert.ok(W.inside(boundary,x,z)&&Math.min(...boundary.map((a,i)=>seg(x,z,a,boundary[(i+1)%boundary.length])[0]))>300);
    assert.ok(W.roadGap(x,z)>-.01,[x,z,W.roadGap(x,z)].join());
    assert.ok(paths.clear(x,z,b),[x,z].join());
    assert.ok(spaces.every(t=>t.dist(x,z)>b),[x,z].join());
  }
  for(const [x,z,w,d,a=0] of walls){
    for(const j of [-.5,0,.5])for(let i=0;i<=8;i++){
      const u=i/8-.5;
      clear(x+w*u*Math.cos(a)+d*j*Math.sin(a),z-w*u*Math.sin(a)+d*j*Math.cos(a),.015);
    }
  }
  for(const {x,z,k} of items)if(k!==4)clear(x,z,.23);
  for(const [x,z] of [[228.37,309.474],[247.591,329.921]]){
    const pair=walls.filter(([X,Z])=>X===x&&Math.abs(Z-z)<3.3);
    assert.equal(pair.length,2);
    assert.ok(Math.abs(pair[0][1]-pair[1][1])-pair[0][3]>5.6);
  }
});

test('the restored rows clear garage mouths, crossings, tables and traffic in both directions',()=>{
  assert.equal(cars.length,36);
  const covers=cars.filter(c=>c.silverCover);
  assert.equal(covers.length,1);
  const [car]=covers;
  assert.equal(car.parkModel,2);
  assert.equal(car.silverCover,'lime');
  assert.ok(Math.cos(car.s)>.99&&car.z>318&&car.z<320);
  const {roadH}=roadIndex(roads),marks=zebraCrossings(roads),cross=[];
  for(const [R,ds] of marks)for(const d of ds)cross.push([...W.at(R,d).slice(0,2),R.w/2]);
  const humps=speedHumps(roads,roadH,cross).filter(t=>t.r===r);
  const parked=[];
  for(const a of cars){
    const {corner}=extent(a);
    const xx=corner.map(([x,z])=>Math.abs(x-W.at(r,z+590.3)[0]));
    // Two metres farther out on the villa side north of 绿怡南路.
    const out=a.x<240&&a.z<84?2.13:0;
    assert.ok(Math.max(...xx)<5.405+out&&Math.min(...xx)>3.32+out);
    assert.ok(humps.every(p=>Math.abs(p.z-a.z)>3.48),a.z);
    for(const [x,z] of corner){
      if(x>240)assert.ok(garageOpenings.every(([u,v])=>z<u-1||z>v+1));
      for(const d of marks.get(r))assert.ok(Math.abs(W.at(r,d)[1]-z)>4.2);
      for(const other of [...cars,...xueyuanCars()])if(a!==other)
        assert.ok(extent(other).dist(x,z)>.814,[x,z,other.z].join());
    }
    parked.push({z:a.z,edge:Math.min(...xx)});
  }
  const usual=r.w*.23;
  for(const dir of [-1,1])for(const fps of [15,30,60])for(const speed of [1,7,12]){
    const k=1-Math.exp(-5/fps);
    let z=dir>0?-590:369,u=usual;
    for(let s=z;s>=-590&&s<=369;s+=dir*speed/fps){
      z+=(s-z)*k;
      const target=vergeTraffic(s,s>0?cuihuTraffic(s,usual):carriageOffset(s,usual));
      u+=(target-u)*k;
      assert.ok(u>=1.65);
      for(const c of parked)if(Math.abs(z-c.z)<7.85)assert.ok(c.edge-u-1.5>.05,c.z+' '+z);
    }
  }
});

test('the four pavement lamps stand inside planted islands',()=>{
  const lamps=D.items.map(([x,z,k])=>({x:x/10,z:z/10,k})).filter(t=>t.k===3&&schoolPlant(t)===false&&t.x===246.87);
  assert.deepEqual(lamps.map(t=>t.z).sort((a,b)=>a-b),[-382.2,-254.2,-62.2,1.7]);
});

test('the service block beside 25 fits the gap east of the villas and behind the palms',()=>{
  const body=walls.find(([,z,w])=>w>10&&z>269&&z<300);
  assert.ok(body);
  const [x,z,w,d]=body;
  const west=x-w/2,east=x+w/2;
  const strip=D.equ.sites.filter(s=>s.x<216&&s.z>260&&s.z<300);
  assert.ok(strip.length>0);
  for(const s of strip)assert.ok(s.x+s.w/2<west-1.5);
  for(const t of [...items,...local]){
    if(t.z<=z-d/2-3||t.z>=z+d/2+3)continue;
    assert.ok(t.x<west-1.2||t.x>east+1.4);
  }
  assert.ok(!walls.some(([X,Z,a,b])=>Math.abs(X-230.53)<.01&&Math.abs(Z-291.83)<b/2+.78));
});
