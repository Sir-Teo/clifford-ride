import assert from 'node:assert/strict';
import test from 'node:test';
import * as W from '../world.js';
import d from '../data/world.json' with {type:'json'};
import {xiaofengModel,xiaofengSites,xiaofengTerraces,xiaofengMap,
  makeXiaofengGrounds,xiaofengBlocked,xiaofengDrive,xiaofengLift} from '../xiaofeng-site.js';
W.setData(d);
W.prepRoads();
const D=xiaofengModel(W.D),g=W.ground;
xiaofengTerraces(D,W.terr,d.box);
const mesh={},walls=[],boxes=[];
const plants=makeXiaofengGrounds({...W,D,walls,buf:key=>mesh[key]??=new W.Buf(),
  box:(...a)=>boxes.push(a),ball(){}});
const {decks,beds,courts,pools}=xiaofengMap;
const floor=(x,z)=>g(x,z)+xiaofengLift(x,z,g);
test('only five new towers, and a revised street or a new building suspends the overlay',()=>{
  assert.equal(xiaofengModel(D),D);
  assert.equal(xiaofengModel(d).buildings,d.buildings);
  assert.equal(D.xiaofeng.plan.length,5);
  for(const r of [20,648]){
    const q={roads:structuredClone(d.roads),buildings:d.buildings};
    q.roads[r][5][1]++;
    assert.equal(xiaofengModel(q),q);
  }
  const newer={roads:d.roads,buildings:[...d.buildings,D.xiaofeng.plan[3]]};
  assert.equal(xiaofengModel(newer),newer);
  assert.deepEqual(makeXiaofengGrounds({D:{}}),[]);
});
test('stepped outlines face north, with level canopy thresholds and no overlap',()=>{
  const estate=W.pts(d.estate[0]);
  xiaofengSites.forEach(({p,x,z,y},i)=>{
    const b=D.xiaofeng.plan[i];
    assert.deepEqual(b.slice(0,4),[2,31,1,'']);
    assert.deepEqual(W.pts(b[4]),p);
    assert.equal(p.length,40);
    assert.ok(p[0][0]>p[1][0]&&p[0][1]===p[1][1]&&p[1][1]===z-21);
    for(const [u,v] of p){
      assert.ok(xiaofengBlocked({x:u,z:v})&&W.inside(estate,u,v));
      assert.ok(W.roadGap(u,v)>10);
      assert.ok(g(u,v)<y+1&&g(u,v)>y-6);
      assert.ok(!xiaofengSites.some(s=>s.p!==p&&W.inside(s.p,u,v)));
    }
    for(let a=-1.5;a<=1.5;a+=.5)for(let t=21;t<=24;t+=.25)
      assert.ok(Math.abs(floor(x+a,z-t)-y-.12)<.015);
  });
});
test('road and kerb heights unchanged, open ride from road 20 to the central court',()=>{
  const g={...d.terrain,H:Float32Array.from(d.terrain.h,v=>v/20)};
  const before=g.H.slice();
  xiaofengTerraces(D,g,d.box);
  for(let i=0;i<before.length;i++)if(before[i]!==g.H[i]){
    const x=d.box[0]+i%g.nx*12,z=d.box[2]+Math.floor(i/g.nx)*12;
    assert.ok(z>=860&&x>=-694&&x<=-514&&z<=1028);
    if(z===860)assert.ok(x<=-658);
  }
  for(let z=853;z<928;z+=.5){
    assert.ok(Math.abs(floor(-628,z+.5)-floor(-628,z))<.165);
    assert.ok(xiaofengLift(-628,z,W.ground)>.07);
    assert.ok(plants.every(t=>Math.hypot(t.x+628,t.z-z)>3.8));
  }
  assert.ok(courts.some(p=>W.inside(p,-628,920)));
  for(const [x,z,k] of d.items)if(k>=3)assert.ok(!xiaofengBlocked({x:x/10,z:z/10,k}));
});
test('basin above grade, planted beds clear of walks, finite grounded geometry',()=>{
  assert.equal(walls.length,pools[0].length);
  for(const q of pools[0])assert.ok(g(...q)<41.18);
  for(const p of beds)for(const q of p)assert.ok(!decks.some(w=>W.inside(w,...q)));
  for(const {x,z} of plants){
    assert.ok(![...decks,...courts,...pools,...xiaofengSites.map(s=>s.p)].some(q=>W.inside(q,x,z)),[x,z].join(','));
    assert.ok(W.roadGap(x,z)>1.8);
  }
  for(const b of Object.values(mesh)){
    assert.ok(b.P.subarray(0,b.nv*3).every(Number.isFinite));
    assert.ok(b.I.subarray(0,b.ni).every(i=>i<b.nv));
    for(let i=0;i<b.nv;i++){
      const [x,y,z]=b.P.subarray(i*3,i*3+3);
      assert.ok(y>g(x,z)+.025);
    }
  }
  assert.ok(boxes.every(([,x,y,z,w,h,d])=>w>0&&h>0&&d>0&&Number.isFinite(x+y+z)));
});

test('uphill booth and side barrier leave a clear ride beside a graded parking row',()=>{
  const barriers=[];
  const vehicles=makeXiaofengGrounds({...W,D,walls:[],buf:()=>new W.Buf(),box(){},ball(){},
    solid:(...a)=>barriers.push(a)
  }).filter(t=>t.k===4);
  assert.equal(vehicles.length,5);
  for(const [i,t] of vehicles.entries()){
    for(const u of [-.87,.87])for(const v of [-1.56,1.56])
      assert.equal(xiaofengLift(t.x+u,t.z+v,g),.08);
    assert.ok(Math.abs(t.x+628)>4);
    if(i)assert.ok(t.z-vehicles[i-1].z>5.3);
  }
  const entry=barriers.filter(([x,z])=>z<860&&x> -630&&x< -615);
  assert.equal(entry.length,2);
  for(const [x,z,w,d] of entry){
    assert.ok(x-w/2>-626&&z-d/2>853);
    assert.ok(W.roadGap(x,z)>3);
  }
  // The visible driveway and riding surface share the same shoulder
  // transition over the hollow behind the street kerb.
  for(let z=856;z<881;z+=.25)for(const x of [-630,-628,-626])
    assert.ok(Math.abs(floor(x,z+.25)-floor(x,z))<.05);
});

test('southern apron stays inside the estate, wraps the tower and meets both garden paths',()=>{
  const ring=W.pts(d.estate[0]);
  const route=[[-635.25,967.8],[-636.75,979.5],[-642.75,992.5],
    [-642,1013.5],[-638.6,1019],[-631,1024.5],[-624.5,1027.75],
    [-606.25,1027.75],[-598.5,1023.5],[-589.75,1015],[-588.75,993.5],
    [-589.75,982.5],[-594,978.25],[-604,976.75],[-615.4,976.8]];
  const south=decks.filter(p=>p.some(([,z])=>z>985));
  assert.ok(south.length>0);
  for(const p of south)for(const q of p){
    assert.ok(W.inside(ring,...q));
    assert.ok(!xiaofengSites.some(t=>W.inside(t.p,...q)));
  }
  for(const path of [route,[[-628,920],[-619,921],[-570.5,930],[-570.5,938]],
      [[-628,920],[-628,928],[-619,944],[-615.4,977],[-615.4,982]]]){
    let y=floor(...path[0]);
    for(let i=1;i<path.length;i++){
      const [a,b]=path[i-1],[u,v]=path[i],n=Math.ceil(Math.hypot(u-a,v-b)/.27);
      for(let j=1;j<=n;j++){
        const x=a+(u-a)*j/n,z=b+(v-b)*j/n,h=floor(x,z);
        assert.ok(h>g(x,z)+.07&&Math.abs(h-y)<.16,[x,z,h-y].join());
        assert.ok(!xiaofengSites.some(t=>W.inside(t.p,x,z)));
        y=h;
      }
    }
  }
});

test('the open lane leads to the circle and leaves the side barrier and footpaths alone',()=>{
  for(let z=851;z<927;z+=.24)for(const x of [-629.4,-628,-626.6])assert.ok(xiaofengDrive(x,z));
  for(const [x,z] of [[-620,856.4],[-623.5,857.9],[-632,865],[-614,922],[-628,934],[-627,949]])
    assert.equal(xiaofengDrive(x,z),false);
});
