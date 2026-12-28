import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from '../lib/three.module.min.js';
import * as W from '../world.js';
import raw from '../data/world.json' with {type:'json'};
import {roadIndex,seg} from '../navigation.js';
import {laneMarks} from '../road-markings.js';
import {inlet} from '../road-wear.js';
import {laneTarget} from '../junction-path.js';
import {speedHumps,humpField} from '../speed-humps.js';
import {spineLids,spineGrates,spinePanels,spinePosts} from '../shan-spine.js';
import {westLids,westInlets} from '../haiqing-plates.js';

W.setData(raw);
W.prepRoads();
const spine=W.roads[13],west=W.roads[457],estate=W.pts(raw.estate[0]);
const {roadH}=roadIndex(W.roads);
const tables=marks=>speedHumps(W.roads,roadH,marks);
const fit=tables([]);
function check(r,x,z){
  for(const p of [estate,W.pts(raw.zones[r===spine?4:3][3])])
    assert.ok(W.inside(p,x,z),[r.i,x,z].join());
}

test('Three sets of opposing teeth contact both wheels and avoid the new ironwork',()=>{
  for(const [r,station,teeth,covers] of [[spine,103.5,8,[...spineLids,...spineGrates,...spinePanels]],
    [spine,256.5,14,[...spineLids,...spineGrates,...spinePanels]],
    [west,205.5,11,[...westLids,...westInlets]]]){
    const s=fit.find(q=>q.r===r&&q.d===station);
    assert.ok(s.table&&s.centred);
    assert.equal(s.count,teeth);
    const lift=humpField([s]);
    for(const u of [-1,0,1])for(const t of [-s.half+.14,-.7,.7,s.half-.14]){
      const p=s.point(u,t);
      check(r,...p);
      assert.ok(Math.abs(lift(...p)-(u?0:.05))<.0001);
    }
    assert.ok(tables([[s.x,s.z,r.w/2]]).every(q=>q.d!==station||q.r!==r));
    assert.ok(laneMarks(r).every(([a,b])=>a>station+.95||b<station-.95));
    for(const [i,[d,t]] of covers.entries()){
      assert.ok(Math.abs(d-station)>1.48);
      const [x,z,tx,tz]=W.at(r,d);
      check(r,x-tz*t,z+tx*t);
      for(const [D,U] of covers.slice(i+1))
        assert.ok(Math.hypot(d-D,t-U)>.88,[r.i,d,t,D,U].join());
    }
  }
});

test('The eight removable posts leave both traffic lines and the turns through 二街 and 五街 clear',()=>{
  const walls=[],bases=[];
  spinePosts({walls,ground:W.ground,box:(...b)=>bases.push(b),cyl(){}},spine);
  assert.equal(walls.length,8);
  for(const [m,x,,z] of bases)if(m==='plain'){
    for(const u of [-.25,.25])for(const v of [-.25,.25])check(spine,x+u,z+v);
  }
  for(const w of walls){
    const gap=(x,z)=>seg(x,z,w.slice(0,2),w.slice(2))[0];
    for(const dir of [-1,1])for(let d=22;d<279;d+=.13)
      assert.ok(gap(...laneTarget({r:spine,d,dir,plan:{exit:spine.len}}))>1.1);
    for(const z of [-12.3,13.5,76])for(let x=-1196;x<=-1184;x+=.1)
      for(let dz=-.64;dz<=.64;dz+=.16)assert.ok(gap(x,z+dz)>1.12);
  }
});

for(const compact of [false,true])test('Iron frames, drains and paint stay above the pavement in both districts, compact='+compact,()=>{
  const regions=[
    [spine,-1313,73,-1316.94,-1310.16,67,101.44],
    [spine,-1190,36,-1192.75,-1186.15,1,79],
    [spine,-1190,-15,-1192.97,-1187,-32,-.1],
    [spine,-1282,1,-1299.31,-1276.14,-1.91,22.3],
    [west,-790,290,-793.55,-790.02,288,294.44]
  ].map(([r,x,z,...bounds])=>({r,bounds,batches:['lane','laneIron','kerb','plain'].map(m=>{
    const b=m==='lane'?W.buf(m,...r.p[0]):W.buf(m,x,z);return [b,b.ni,m];
  })}));
  W.makeRoads([],compact);
  const ray=new T.Ray(new T.Vector3(),new T.Vector3(0,-1,0)),hit=new T.Vector3();
  for(const {r,bounds:[l,h,a,c],batches} of regions){
    const [road,...groups]=batches.map(([b,first,m])=>{
      const result=[],isRoad=m==='lane',pad=isRoad?16:0;
      for(let i=first;i<b.ni;i+=3){
        const j=b.I[i];
        if(b.N[j*4+1]<110||m==='kerb'&&b.C[j*4+3]!==inlet)continue;
        if(b.P[j*3]<l-pad||b.P[j*3]>h+pad||b.P[j*3+2]<a-pad||b.P[j*3+2]>c+pad)continue;
        result.push(Array.from(b.I.subarray(i,i+3),k=>new T.Vector3().fromArray(b.P,k*3)));
      }
      return result;
    });
    for(const group of groups){
      assert.ok(group.length>=4,[r.i,a,group.length].join());
      for(const face of group){
        new T.Triangle(...face).getMidpoint(ray.origin);
        const {x,y,z}=ray.origin;
        check(r,x,z);
        ray.origin.y++;
        let level=-Infinity;
        for(const tri of road)if(ray.intersectTriangle(...tri,false,hit))level=Math.max(level,hit.y);
        assert.ok(y-level>.001&&y-level<.024,[r.i,x,y,z,y-level].join());
      }
    }
  }
});

test('The front half-cover fits just one parked hatchback and leaves the bonnet and rear glass open',async()=>{
  const {sunshade}=await import('../shan-sunshade.js');
  const {shanCars}=await import('../shan-parking.js');
  const cars=shanCars(),shaded=cars.filter(t=>t.sunshade);
  assert.equal(shaded.length,1);
  const [t]=shaded;
  assert.equal(t.parkModel,2);
  assert.ok(t.c[0]>.95&&t.c[1]>.69&&t.c[2]<.05);
  assert.ok(Math.sin(t.s)<-.99);
  const row=cars.filter(q=>Math.abs(q.z-t.z)<3.51&&Math.abs(q.x-t.x)<1);
  assert.deepEqual(row.map(q=>q.parkModel),[1,2,0]);
  assert.equal(row.filter(t=>t.samplePaint).length,2);
  const cover=sunshade(),{position:p,normal:n,color:c}=cover.geometry.attributes;
  assert.equal(cover.geometry.index.count,7*26*6);
  for(let i=0;i<p.count;i++){
    const x=p.getX(i),z=p.getZ(i);
    assert.ok(z>-.19&&z<1.17&&Math.abs(x)<1.02);
    assert.ok(c.getZ(i)>c.getY(i)&&c.getY(i)>c.getX(i));
    assert.ok(p.getY(i)>.65&&p.getY(i)<1.49);
    assert.ok(Math.abs(new T.Vector3().fromBufferAttribute(n,i).length()-1)<.0001);
    if(i%27===13)assert.ok(n.getY(i)>.65);
    check(spine,t.x+x*Math.cos(t.s)+z*Math.sin(t.s),t.z-x*Math.sin(t.s)+z*Math.cos(t.s));
  }
  cover.geometry.dispose();cover.material.dispose();
});

test('Western 二街 keeps the two removable posts to the sides of the three fixed posts',async()=>{
  const {northRuns}=await import('../shan-north.js');
  const walls=[];
  spinePosts({box(){},cyl(){},walls,ground:W.ground},spine);
  const mouth=walls.filter(([x])=>x< -1277);
  assert.equal(mouth.length,2);
  for(const w of mouth){
    for(const d of [-.7,0,.7])for(const e of northRuns[0].edge)
      assert.ok(seg(...e.at(d),w.slice(0,2),w.slice(2))[0]>.91);
  }
  assert.equal(spineGrates.filter(([d])=>d>217&&d<295).length,7);
  assert.equal(spineLids.filter(([d])=>d>217&&d<295).length,6);
});

test('The silver cover follows the parked hatchback between the white off-roader and SUV',async()=>{
  const {silverCover}=await import('../shan-sunshade.js');
  const {shanCars}=await import('../shan-parking.js');
  const cars=shanCars(),covered=cars.filter(t=>t.silverCover==='orange');
  assert.equal(covered.length,1);
  const [t]=covered,i=cars.indexOf(t);
  assert.deepEqual(cars.slice(i-1,i+2).map(t=>t.parkModel),[6,2,1]);
  assert.ok(t.samplePaint&&cars[i-1].samplePaint&&!cars[i+1].samplePaint);
  const {geometry:g}=silverCover(W),{position:p,color:c}=g.attributes;
  let tape=0;
  for(let j=0;j<p.count;j++){
    const x=p.getX(j),z=p.getZ(j),h=p.getY(j);
    assert.ok(Math.abs(x)<1.18&&Math.abs(z)<2.29&&h>.093&&h<1.612);
    check(spine,t.x+x*Math.cos(t.s)+z*Math.sin(t.s),t.z-x*Math.sin(t.s)+z*Math.cos(t.s));
    if(c.getX(j)>c.getZ(j)*3){
      tape++;
      assert.ok(Math.abs(x)>.93&&h>.94&&h<1.04&&z>.48&&z<.83);
    }
  }
  assert.equal(tape,96);
  g.dispose();
});
