import test from 'node:test';
import assert from 'node:assert/strict';
import * as W from '../world.js';
import * as T from '../lib/three.module.min.js';
import raw from '../data/world.json' with {type:'json'};
import {parkClears,parkCut,parkLift,parkSurface,southParking} from '../horizon-parking.js';
import {east,eastPoint as point,eastStation,eastVerge} from '../horizon-east-bays.js';
import {eastFence} from '../horizon-fence.js';
import {parkingHeights,poseParkedCars} from '../parking-pose.js';
import {inlet} from '../road-wear.js';
import {carLow} from '../models.js';

W.setData(raw);
W.prepRoads();
const {D,ground}=W,r=W.roads[241],[start,end,marks]=east.rows[0];
const estate=W.pts(raw.estate[0]),district=W.pts(raw.zones[14][3]);
function inside(x,z){
  assert.ok(W.inside(estate,x,z)&&W.inside(district,x,z),[x,z].join());
}
test('the eastern shoulder follows 241 inside the district and ends before the garden hump',()=>{
  const roads=raw.roads.slice();
  roads[241]=structuredClone(roads[241]);
  roads[241][5][55]--;
  const changed={...D,roads,tianhuPark:null};
  assert.equal(southParking(changed),changed);
  assert.equal(marks.length,18);
  const cut=W.kerbCuts([]);
  for(let s=409.01;s<506.999;s+=.089){
    const [x,z]=W.at(r,s),[X,Z]=point(s,0);
    assert.ok(Math.hypot(X-x,Z-z)<.001);
    assert.equal(parkLift(x,z,ground),0);
    for(const d of [-5.72,-2.3,0,2.32,3.77,5.08,5.72])inside(...point(s,d));
    for(const d of [2.32,3.77,5.08,5.35]){
      const [a,b]=point(s,d),[S,t]=eastStation(a,b);
      assert.ok(Math.hypot(S-s,t-d)<.001);
      assert.equal(parkLift(a,b,ground),s>=start&&s<=end&&d<=5.08?.139:0);
      assert.ok(!parkCut(a,b,240));
      if(d===2.32&&s>=start&&s<=end)assert.ok(cut(a,b,r,.1)&&parkCut(a,b,241));
    }
  }
  for(const s of [409.78,507,508.5,511]){
    assert.ok(!parkCut(...point(s,2.33),241));
    assert.equal(parkLift(...point(s,3.71),ground),0);
  }
});

test('all 17 cars face the bend and all 68 wheel contacts sit on the rendered shoulder',()=>{
  const scene=new T.Scene(),mats={lane:new T.MeshBasicMaterial()},deck=[];
  const buf=m=>({quad(a,b,c,d){
    if(m==='lane'&&a[0]>1400&&a[2]>351)deck.push(...a,...b,...c,...a,...c,...d);
  }});
  parkSurface({buf,ground});
  const g=new T.BufferGeometry();
  g.setAttribute('position',new T.Float32BufferAttribute(deck,3));
  g.setIndex(Array.from({length:deck.length/3},(_,i)=>i));
  scene.add(new T.Mesh(g,mats.lane));
  const {eastCars,paint}=D.tianhuPark;
  const cars=eastCars.map(row=>({x:row[0]/10,z:row[1]/10,s:row[3]/100,...paint.get(row)}));
  assert.deepEqual(cars.map(c=>c.parkModel),[0,0,6,3,0,2,1,1,1,1,1,0,1,1,1,0,1]);
  const m=new Float32Array(cars.length*16);
  for(const [i,{x,z,s}] of cars.entries()){
    const [d]=eastStation(x,z),[X,Z]=point(d+1,3.72);
    assert.ok(d>marks[i]+2.43&&d<marks[i+1]-2.43);
    assert.ok((X-x)*Math.sin(s)+(Z-z)*Math.cos(s)>.93);
    new T.Matrix4().makeRotationY(s).setPosition(x,ground(x,z),z).toArray(m,i*16);
  }
  poseParkedCars({a:cars,m},Array(8).fill([carLow().g]),scene,mats,ground);
  const contacts=[];
  for(let i=0;i<cars.length;i++)for(const u of [-.82,.82])for(const v of [-1.35,1.35]){
    const {x,z,y}=new T.Vector3(u,0,v).applyMatrix4(new T.Matrix4().fromArray(m,16*i));
    contacts.push([x,z,y]);
  }
  assert.equal(contacts.length,68);
  for(let s=start+.019;s<end;s+=.098)for(const d of [2.31,3.689,5.06])contacts.push(point(s,d));
  const Y=parkingHeights(contacts.map(q=>q[0]),contacts.map(q=>q[1]),scene,mats,ground);
  for(const [i,[x,z,y]] of contacts.entries()){
    if(y!=null)assert.ok(Math.abs(y-Y[i])<.012,[x,z,y-Y[i]].join());
    assert.ok(Math.abs(Y[i]-ground(x,z)-parkLift(x,z))<.005);
  }
  g.dispose();
  mats.lane.dispose();
});

test('bin pair, service covers, shaded fence and two grates stay inside the surveyed strip',()=>{
  const items=[],trunks=[],posts=[];
  let grates=0,paving=0,bins=0,panels=0;
  function check(x,z){
    inside(x,z);
    const [s,t]=eastStation(x,z);
    assert.ok(t>=2.465&&t<=5.72&&s>=start-.01&&s<=end+.01,[x,z,s,t].join());
  }
  const site={ground,V:(...p)=>new T.Vector3(...p),
    buf:m=>({quad(a,b,c,d,n,uv,tint,kind){
      for(const [x,y,z] of [a,b,c,d])check(x,z);
      if(m==='plain'&&uv&&kind==null)++paving;
      if(m==='kerb'&&kind===inlet)++grates;
    }}),
    box(m,x,y,z,w,h,d,c,a=0){
      if(m==='metal')posts.push([x,z]);
      for(const u of [-w/2,w/2])for(const v of [-d/2,d/2])
        check(x+u*Math.cos(a)+v*Math.sin(a),z-u*Math.sin(a)+v*Math.cos(a));
    },
    beam(m,a,b){check(a.x,a.z);check(b.x,b.z)},
    solid(x,z,w,d,a){
      check(x,z);
      if(w>3){panels++;return}
      ++bins;
      const [s,t]=eastStation(x,z);
      assert.ok(s>444&&s<446&&t>4.6);
    }
  };
  eastVerge(site,items);
  eastFence(site);
  assert.equal(grates,2);
  assert.ok(paving>390&&paving<460);
  assert.deepEqual([bins,panels,posts.length],[2,23,24]);
  for(const [x,z,k] of D.items)if(k<=1&&eastStation(x/10,z/10)){
    assert.equal(k,0);
    assert.ok(!parkClears({x:x/10,z:z/10,k}));
    trunks.push([x/10,z/10]);
  }
  assert.equal(trunks.length,12);
  for(const {x,z,k} of items){
    check(x,z);
    assert.ok(!parkLift(x,z));
    if(k===0)trunks.push([x,z]);
  }
  assert.equal(trunks.length,31);
  for(const [x,z] of trunks){
    assert.ok(eastStation(x,z)[1]>5.34);
    for(const [a,b] of posts)assert.ok(Math.hypot(x-a,z-b)>.72);
  }
});
