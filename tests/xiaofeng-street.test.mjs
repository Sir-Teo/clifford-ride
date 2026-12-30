import test from 'node:test';
import assert from 'node:assert/strict';
import * as W from '../world.js';
import data from '../data/world.json' with {type:'json'};
import {benchPlan,benchPoint,benchStation,benchCut,benchLift,bays} from '../xiaofeng-parking.js';
import {xiaofengGrade} from '../xiaofeng-grade.js';
import {xiaofengStreet} from '../xiaofeng-street.js';
import {obstructedParking} from '../parking-clearance.js';
import {roadIndex,blocksTravelLane} from '../navigation.js';
import {speedHumps} from '../speed-humps.js';
import {zebraCrossings} from '../tactile.js';

// A change to a single verifiable road cell prevents applying the new
// strip while leaving the prior western cut and apartment pads intact.
const k=(848+1900)/12*392+(-622+2350)/12,h=data.terrain.h;
W.setData({...data,terrain:{...data.terrain,h:h.with(k,h[k]+1)}});
const before=W.terr.H.slice();
before[k]=Math.fround(h[k]/20);
W.setData(data);W.prepRoads();
const {D,roads,ground,terr}=W,current=terr.H;
const r=roads[20],estate=W.pts(D.estate[0]),cars=D.xiaofengCourt.cars,{roadH}=roadIndex(roads);
function check(x,z){
  assert.ok(W.inside(estate,x,z),[x,z].join());
}
function clear(x,z,pad=0,ignore){
  for(const row of cars)if(row!==ignore){
    const [X,Z,,a]=row,u=x-X/10,v=z-Z/10,c=Math.cos(a/100),s=Math.sin(a/100);
    assert.ok(Math.abs(u*c-v*s)>1.12+pad||Math.abs(u*s+v*c)>2.52+pad,[X,Z,x,z].join());
  }
}
function maxima(H){
  terr.H=H;
  let cross=0,centre=0,edge=0;
  for(let d=1;d<225;d+=.125){
    const [x,z,u,v]=W.at(r,d);
    const at=(s,t)=>ground(x+u*s-v*t,z+v*s+u*t);
    const along=t=>Math.abs(at(1,t)-at(-1,t))/2;
    cross=Math.max(cross,Math.abs(at(0,3.8)-at(0,-3.8))/7.6);
    edge=Math.max(edge,along(-3.8),along(3.8));
    centre=Math.max(centre,along(0));
  }
  return {cross,edge,centre};
}

test('the bench stays inside Qifu and keeps the earlier tower court and 月明轩 lane fit',()=>{
  const H=before.slice();
  xiaofengGrade(D,{...terr,H},W.box);
  assert.deepEqual(H,current);
  let changed=0;
  for(let i=0;i<H.length;i++)if(before[i]!==H[i]){
    changed++;
    const x=-2350+i%392*12,z=-1900+Math.floor(i/392)*12;
    assert.ok(z>=836&&z<=860&&x>=-706&&x<=-526);
    for(let t=-12;t<=12;t++)for(const s of [-12,12]){check(x+t,z+s);check(x+s,z+t)}
  }
  assert.equal(changed,43);
  const lane=roads[1111];
  try{
    const old=maxima(before),now=maxima(current);
    assert.ok(old.cross>.248&&old.edge>.393);
    assert.ok(now.cross<.034&&now.edge<.167&&now.centre<.149);
    assert.ok(ground(-700,837)>ground(-540,849)+20);
    for(let d=0;d<lane.len;d+=.5){
      const [x,z,u,v]=W.at(lane,d);
      for(const t of [-1.9,0,1.9]){
        terr.H=before;
        const y=ground(x-t*v,z+t*u);
        terr.H=current;
        assert.ok(Math.abs(ground(x-t*v,z+t*u)-y)<.004);
      }
    }
  }finally{terr.H=current}
});

test('the arc has a white zebra and three yellow tables with open gutters',()=>{
  assert.ok(zebraCrossings(roads).get(r).includes(124.1));
  const stale={...r,p:r.p.with(1,[-605,849])};
  assert.ok(!zebraCrossings(roads.with(20,stale)).get(stale)?.includes(124.1));
  const tables=speedHumps(roads,roadH,[]).filter(t=>t.r===r&&t.d<300);
  assert.deepEqual(tables.map(t=>t.d),[172.5,211.5,256.5]);
  for(const t of tables){
    assert.equal(t.count,12);
    assert.ok(t.table&&t.centred&&t.half===3.54);
    for(const u of [-.94,.94])for(const v of [-3.54,3.54]){
      const p=t.point(u,v);check(...p);clear(...p);
    }
  }
});

test('the joints of both verges match the kerb cuts and all 40 parked vehicles',()=>{
  assert.equal(benchPlan(D),D);
  assert.equal(cars.length,40);
  const blocked=obstructedParking(D.items);
  for(let d=104;d<257;d+=.087)for(const t of [-10,-4,4,10]){
    const p=benchPoint(d,t);
    check(...p);
    const [u,v]=benchStation(...p);
    assert.ok(Math.hypot(u-d,v-t)<1e-8);
  }
  for(const [a,b,s] of bays)for(let d=a+.01;d<b;d+=.112){
    assert.ok(benchCut(...benchPoint(d,3.82*s),20));
    assert.equal(benchLift(...benchPoint(d,6.17*s)),.171);
    assert.equal(benchLift(...benchPoint(d,2.75*s)),0);
  }
  for(const car of cars){
    const [x,z,,a]=car,c=Math.cos(a/100),s=Math.sin(a/100);
    assert.ok(!blocked(...car)&&!blocksTravelLane(x/10,z/10,roadH,a/100));
    for(const v of [-2.54,0,2.54])for(const u of [-1.137,1.137]){
      const X=x/10+u*c+v*s,Z=z/10-u*s+v*c;
      check(X,Z);clear(X,Z,0,car);
      assert.ok(W.roadGap(X,Z)>.19);
      assert.ok(!D.buildings.slice(5513,5519).some(b=>W.inside(W.pts(b[4]),X,Z)));
      assert.equal(benchLift(X,Z),.171);
    }
  }
});

test('paving and planting stay clear of the parked cars and leave the drive open',()=>{
  const B={},part=(m,x,y,z)=>{check(x,z);assert.ok(Number.isFinite(y))};
  const signs=[];
  const items=xiaofengStreet({...W,buf:key=>B[key]??=new W.Buf(),box:part,cyl:part,sign:(...args)=>signs.push(args),
    solid:(x,z,w,d)=>{check(x,z);clear(x,z,Math.max(w,d)/2);assert.ok(Math.abs(x+628)>3.3)}});
  assert.equal(signs.length,1);
  const [[name,x,y,z,heading,width,height]]=signs;
  assert.equal(name,'晓峰园');assert.equal(heading,Math.PI);
  assert.ok(Math.abs(x+623.33)+width/2<.78&&z<854.14&&z>853.24);
  assert.ok(y-height/2>W.ground(x,854.14)+.74);
  for(const {x,z} of items){check(x,z);clear(x,z,.198)}
  for(const b of Object.values(B)){
    assert.ok(b.I.slice(0,b.ni).every(j=>j<b.nv));
    for(let j=0;j<b.nv*3;j+=3){check(b.P[j],b.P[j+2]);assert.ok(Number.isFinite(b.P[j+1]))}
  }
});

test('the two pedals face the road and the hydrant and hedge stay behind the bins',()=>{
  const boxes=[],rods=[],edges=[];
  xiaofengStreet({...W,buf:()=>new W.Buf(),sign:()=>{},box:(...b)=>boxes.push(b),
    cyl:(...r)=>rods.push(r),solid:(x,z,w,d,a)=>edges.push([x,z,w,d,a])});
  const bins=edges.filter(e=>e[2]===.529);
  const pedals=boxes.filter(e=>e[7]==='#14161c');
  assert.equal(bins.length,2);assert.equal(pedals.length,2);
  for(const [i,[x,z,w,d,a]] of bins.entries()){
    const [,u,,v]=pedals[i];
    assert.ok(Math.abs((u-x)*Math.cos(a)-(v-z)*Math.sin(a))<.002);
    assert.ok((u-x)*Math.sin(a)+(v-z)*Math.cos(a)>d/2);
  }
  for(const width of [.42,2.66]){
    const [x,z,,depth]=edges.find(e=>e[2]===width);
    const [station,t]=benchStation(x,z);
    assert.ok(station>243&&station<246.32&&t-depth/2>6.1);
  }
  // Indexed box and capped cylinder triangle counts for all eight posts
  // plus the hydrant, tablet, bins and hedge, before distance culling.
  const fixtures=boxes.filter(b=>b[4]!==1.056); // exclude the unchanged parking stops
  const previous=8*216+11*12+9*4; // posts, boxes and the nine-sided sign pole
  assert.ok(8*6*6*2+fixtures.length*12+rods.reduce((s,r)=>s+4*r[7],0)<=previous-208);
});

test('hood on the west lawn stands clear of the driveway and all four plinth corners meet the slope',()=>{
  const boxes=[],rods=[],walls=[];
  xiaofengStreet({...W,buf:()=>new W.Buf(),sign:()=>{},box:(...p)=>boxes.push(p),
    cyl:(...p)=>rods.push(p),solid:(...p)=>walls.push(p)});
  const [,x,y,z,w,h,d]=boxes.find(b=>b[7]==='#786d5f');
  for(const X of [x-w/2,x+w/2])for(const Z of [z-d/2,z+d/2]){
    assert.equal(benchLift(X,Z),.171);
    assert.ok(ground(X,Z)+.171<y+h&&ground(X,Z)+.171>y);
    clear(X,Z,.4);
  }
  const stack=rods.filter(p=>p[1]===x&&p[3]===z);
  assert.equal(stack.length,4);
  let top=y+h;
  for(const part of stack){
    assert.ok(Math.abs(part[2]-top)<1e-6);
    top+=part[5];
  }
  assert.ok(stack[2][4]>stack[0][4]&&stack[2][8]<stack[1][4]);
  assert.ok(walls.some(b=>b[0]===x&&b[1]===z&&b[2]>stack[0][4]*2));
});
