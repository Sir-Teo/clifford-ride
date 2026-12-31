import test from 'node:test';
import assert from 'node:assert/strict';
import * as W from '../world.js';
import data from '../data/world.json' with {type:'json'};
import {diewuSite} from '../diewu-site.js';
import {kangyiInfillModel,kangyiInfill,atKangyiInfill,kangyiInfillLift} from '../kangyi-infill.js';

W.setData(data);
W.prepRoads();
const {ground,lin,inside,roadGap}=W;
const enriched=kangyiInfillModel(data),bars=enriched.kangyiInfill;

test('Supplement keeps the original numbered-street records and retires on changed surveys',()=>{
  assert.equal(bars.length,2);
  assert.equal(enriched.buildings,data.buildings);
  assert.equal(data.buildings.filter(b=>diewuSite(b)?.group==='kangyi').length,90);
  assert.equal(kangyiInfillModel(enriched),enriched);
  for(const b of bars){
    assert.deepEqual(b.slice(0,4),[1,6,1,'']);
    assert.ok(b[4].every(Number.isInteger));
    const updated={...data,buildings:data.buildings.concat([b])};
    assert.equal(kangyiInfillModel(updated),updated);
  }
  for(const [key,i,ring] of [['roads',494,5],['roads',85,5],['roads',647,5],
    ['buildings',950,4],['buildings',954,4]]){
    const changed={...data,[key]:data[key].slice()};
    changed[key][i]=structuredClone(data[key][i]);
    changed[key][i][ring][0]++;
    assert.equal(kangyiInfillModel(changed),changed);
  }
});

function build(b){
  const p=W.pts(b[4]),mesh={},parts=[],vents=[],piers=[];
  const result=kangyiInfill({lin,ground,buf:k=>mesh[k]??=new W.Buf(),solid:(...s)=>piers.push(s),
    cyl:(...c)=>vents.push(c),box:(...s)=>parts.push(s)},p,b);
  return {...result,p,mesh,parts,vents,piers};
}

test('Paired continuous roofs, one pale headhouse and four lit stair stacks apiece',()=>{
  const [west,east]=bars.map(build);
  assert.ok(west.top-west.lo>east.top-east.lo+1.5);
  const guards=[950,954].map(i=>W.pts(data.buildings[i][4]));
  for(const t of [west,east]){
    const {top,lo,p,mesh,parts,piers,vents}=t;
    const other=t===west?east:west;
    function check(x,z){
      if(roadGap(x,z)<.1||inside(other.p,x,z)||guards.some(r=>inside(r,x,z)))
        assert.fail('obstruction at '+x+','+z);
    }
    assert.ok(p.every(([x,z])=>lo>ground(x,z)));
    assert.equal(piers.length,8);
    assert.equal(mesh.foyer.nv,4*4*5);
    assert.ok(mesh.dquPane.nv>=4*6*20&&mesh.rail.nv>0);
    assert.ok(vents.length>=28&&vents.length<=32);
    for(const [,x,y,z,w,h,d,,angle=0] of parts){
      assert.ok([x,y,z,angle].every(Number.isFinite)&&w>0&&h>0&&d>0&&y+h<=top+.001);
      for(const a of [-w/2,w/2])for(const b of [-d/2,d/2])
        check(x+a*Math.cos(angle)+b*Math.sin(angle),z-a*Math.sin(angle)+b*Math.cos(angle));
    }
    for(const B of Object.values(mesh)){
      B.orient();
      assert.ok(B.P.subarray(0,3*B.nv).every(Number.isFinite));
      for(let j=0;j<B.nv;j++)check(B.P[3*j],B.P[3*j+2]);
    }
    for(let i=0;i<piers.length;i+=2){
      const x=(piers[i][0]+piers[i+1][0])/2;
      const z=p[0][1]-(x-p[0][0])*.5/61.7;
      let previous=lo;
      for(let j=1;j<96;j++){
        const Z=z-.02*j,y=ground(x,Z)+kangyiInfillLift(x,Z,ground);
        assert.ok(Math.abs(y-previous)<.18);
        previous=y;
      }
    }
  }
});

test('the eight entrances block lateral jumps at the stair edges while leaving the treads clear',()=>{
  for(const b of bars){
    const {parts,piers}=build(b);
    const flights=new Map();
    for(const [,x,,z,w,,d] of parts){
      if(w!==2.64)continue;
      const run=flights.get(x)??[Infinity,-Infinity];
      flights.set(x,[Math.min(run[0],z-d/2),Math.max(run[1],z+d/2)]);
    }
    assert.equal(flights.size,4);
    for(const [x,[start,end]] of flights){
      const pair=piers.filter(([X])=>Math.abs(X-x)<1.32);
      assert.equal(pair.length,2);
      for(const [X,Z,w,d,yaw] of pair){
        const z=Z+(X-x)*Math.tan(yaw);
        assert.ok(Math.abs(z-d/2-start)<.001&&z+d/2>=end);
        assert.ok(Math.abs(X-x)+w/2>=1.3&&Math.abs(X-x)-w/2>.98);
      }
    }
  }
});

test('Footprint mask clears under-building props and retains the tree belt and road junction',()=>{
  const p=bars.map(b=>W.pts(b[4]));
  const items=data.items.map(([x,z,k,s])=>({x:x/10,z:z/10,k,s:s/100}));
  const removed=items.filter(atKangyiInfill);
  assert.ok(removed.length>0&&removed.every(t=>t.z<834&&t.k<3));
  assert.ok(!items.some(t=>p.some(r=>inside(r,t.x,t.z))&&!atKangyiInfill(t)));
  for(const [x,z] of [[-309.9,811],[-301,844],[-380,820],[-222,825]]){
    assert.equal(kangyiInfillLift(x,z,ground),0);
    assert.equal(atKangyiInfill({x,z,k:1,s:1}),false);
  }
});

test('each pair of bowed galleries shares one uninterrupted pier from ground floor to roof',()=>{
  for(const b of bars){
    const {parts,p,lo,floors}=build(b),[x,z]=p[0];
    const dividers=parts.filter(s=>s[0]==='plain'&&s[4]===.162&&s[6]===.89);
    assert.equal(dividers.length,4);
    for(const [j,[,X,Y,Z,,h]] of dividers.entries()){
      const u=61.7*(2+j*4)/16;
      assert.ok(Math.abs(X-x-u)<1e-6);
      assert.ok(Math.abs(Z-z-(13.6+.425-u*.5/61.7))<1e-6);
      assert.equal(Y,lo);
      assert.equal(h,floors*3.1);
    }
  }
});
