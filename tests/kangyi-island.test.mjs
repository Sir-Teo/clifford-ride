import test from 'node:test';
import assert from 'node:assert/strict';
import data from '../data/world.json' with {type:'json'};
import * as W from '../world.js';
import {Vector3} from '../lib/three.module.min.js';
import {kangyiIsland,gateApron,gateForecourt,islandVerge,gatePalms,gateStall} from '../kangyi-island.js';

W.setData(data);
W.prepRoads();

test('the new parking row clears the raised island and stops short of the pool fence',()=>{
  const items=W.D.items.map(([x,z,k,s])=>({x:x/10,z:z/10,k,s:s/100}));
  const old=items.filter(t=>t.k===4&&gateStall(t.x,t.z));
  assert.equal(old.length,4);
  const count=items.length;
  islandVerge(items);
  assert.equal(items.length,count);
  const row=items.filter(t=>t.k===4&&gateApron(t.x,t.z));
  assert.equal(row.length,5);
  const cut=W.kerbCuts([]);
  for(const t of row){
    assert.equal(t.s,0);
    assert.ok(t.x-1.2> -174.5);
    for(const u of [-1.2,1.2])for(const v of [-2.6,2.6])
      assert.ok(gateApron(t.x+u,t.z+v));
    assert.ok(cut(t.x,491.28,W.roads[619],0));
    assert.ok(!cut(t.x,485.77,W.roads[619],0));
  }
  for(const t of items.filter(t=>t.k===4)){
    assert.ok(!gateForecourt(t.x,t.z));
    for(const p of gatePalms()){
      const dx=p.x-t.x,dz=p.z-t.z;
      assert.ok(Math.abs(dx*Math.sin(t.s)+dz*Math.cos(t.s))>3.05||
        Math.abs(dx*Math.cos(t.s)-dz*Math.sin(t.s))>1.5);
    }
  }
});

test('the name wall faces the avenue, both lanes retain their full width and the boom pivots are solid',()=>{
  const boxes=[],solids=[],signs=[],batch={};
  let beams=0;
  kangyiIsland({ground:W.ground,lin:W.lin,V:(...args)=>new Vector3(...args),
    box:(...p)=>boxes.push(p),solid:(...p)=>solids.push(p),sign:(...p)=>signs.push(p),
    buf:m=>batch[m]??=new W.Buf(),beam:()=>beams++});
  assert.equal(signs.length,1);
  assert.equal(signs[0][4],Math.PI/2);
  assert.equal(batch.laneIron.ni,12);
  assert.ok(solids.some(([x,z,w,d])=>x===-175.55&&d>=4.16));
  for(const [x,z,w,d] of solids){
    for(const id of [21,619]){
      const {p:[[u,v],[U,V]],w:width}=W.roads[id];
      for(const a of [x-w/2,x+w/2]){
        const centre=v+(a-u)*(V-v)/(U-u);
        assert.ok(Math.abs(centre-z)>d/2+width/2);
      }
    }
  }
  // Cabinet caps sit on their plinths and support the arms.
  const heads=boxes.filter(p=>p[4]===.402);
  assert.equal(heads.length,2);
  for(const [m,x,y,z,w,h,d] of heads){
    const base=boxes.find(p=>p[1]===x&&p[3]===z&&p[4]===.36);
    const arm=boxes.find(p=>p[1]===x&&p[3]===z&&p[4]===.104);
    assert.ok(Math.abs(base[2]+base[5]-y)<1e-6);
    assert.ok(Math.abs(y+h-arm[2])<1e-6);
    assert.ok(Math.abs(z-483.42)+d/2<2.15);
    const {P,nv}=batch.metal;
    let bands=0;
    for(let k=0;k<nv*3;k+=3){
      if(Math.abs(P[k]-x)<.056&&Math.abs(P[k+2]-z)<.056&&P[k+1]>y+h)bands++;
    }
    assert.equal(bands,4*4*4);
  }
  // Gold bars project from each pier towards the lane. The adjacent
  // pool walk stays outside the south guard's final upright.
  const rails=solids.filter(([, ,w])=>w===.052);
  assert.equal(rails.length,2);
  const metal=batch.metal;
  for(const [x,z,w,d] of rails){
    const posts=new Set();
    for(let j=0;j<metal.nv*3;j+=3){
      const [u,y,v]=metal.P.subarray(j,j+3);
      if(Math.abs(u-x)>.001||Math.abs(v-z)>d/2+.001)continue;
      if(y<W.ground(x,z))posts.add(v.toFixed(3));
    }
    assert.equal(posts.size,10);
    assert.ok(Math.abs(z-491.85)>d/2+.285);
  }
  // The two top arcs share ten angular spans and leave a 10 cm lip.
  for(const [material,radius,height] of [['white',1.52,.26],['hedge',1.42,.66]]){
    const {P,nv}=batch[material];
    for(let j=-5;j<=5;j++){
      const x=-165.05+radius*Math.cos(j*Math.PI/10),z=483.42+radius*Math.sin(j*Math.PI/10);
      const y=W.ground(x,z)+height;
      let found=false;
      for(let k=0;k<nv*3;k+=3)if(Math.hypot(P[k]-x,P[k+1]-y,P[k+2]-z)<.001)found=true;
      assert.ok(found,material+' missing point '+j);
    }
  }
  const triangles=(beams+boxes.length)*12+2+Object.values(batch).reduce((n,b)=>n+b.ni/3,0);
  assert.ok(triangles<=1612,'island triangles '+triangles);
});
