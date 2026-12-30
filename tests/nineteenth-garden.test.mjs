import test from 'node:test';
import assert from 'node:assert/strict';
import data from '../data/world.json' with {type:'json'};
import * as W from '../world.js';
import {seg} from '../navigation.js';
import {nineteenthGarden,nineteenthLift,nineteenthVerge} from '../nineteenth-garden.js';

W.setData(data);
W.prepRoads();
const point=(u,d)=>{
  const x=734.9+u;
  return [x,88.8-(x-603.2)*6.2/254.9+d];
};
const kept=data.items.map(([x,z,k,s])=>({x:x/10,z:z/10,k,s:s/100}))
  .filter(t=>t.x>608&&t.x<853&&t.z>80&&t.z<155&&!nineteenthVerge(t));
const distance=(x,z,walls)=>Math.min(...walls.map(([a,b,c,d])=>seg(x,z,[a,b],[c,d])[0]));
for(const compact of [true,false]){
  const mode=compact?'compact':'full',walls=[],basin=[],buffers={},boxes=[];
  const items=nineteenthGarden({roads:W.roads,ground:W.ground,lin:W.lin,compact,
    walls,box:(...p)=>boxes.push(p),cyl(){},water:(...p)=>basin.push(p),buf:m=>buffers[m]??=new W.Buf()});
  test(mode+' · two unobstructed bends join the walk from the street',()=>{
    const path=[[7,4.1],[7,8.25],[6.5,10.37],[5.4,12],[3.92,13.16],[1.53,15.78],[.05,18],[.05,44.32]];
    for(const side of [-1,1])for(let i=1;i<path.length;i++){
      const [a,b]=path[i-1],[c,d]=path[i];
      const n=Math.ceil(Math.hypot(c-a,d-b)/.09);
      for(let k=0;k<=n;k++){
        const t=k/n,v=b+(d-b)*t,[x,z]=point((a+(c-a)*t)*side,v);
        assert.ok(distance(x,z,walls)>.74,`bed edge at ${x},${z}`);
        if(v>7)assert.ok(nineteenthLift(x,z)>=.102);
        assert.ok([...kept,...items].every(p=>Math.hypot(p.x-x,p.z-z)>(p.k===4?3:.78)));
      }
    }
    // The two bin edges and weighted posts stay in the outermost
    // strip of roadway, leaving the continuous footway behind them.
    for(const [x,z] of walls)assert.ok(z-point(x-734.9,0)[1]>4.4);
  });
  test(mode+' · pedal bins face the lane, the notice sits inside the middle bed',()=>{
    const bins=boxes.filter(b=>b[5]===.857);
    assert.equal(bins.length,2);
    // Leave room to reverse out of the first eastbound space at (748.5,89.2).
    assert.ok(distance(746.12,89.27,walls)>.95);
    assert.ok(bins.every(b=>b[1]+.26<745));
    for(const [,x,y,z,w,h,d] of bins){
      const offset=z-point(x-734.9,0)[1];
      assert.ok(offset+d/2<5&&offset-d/2>4.4);
      assert.ok(Math.abs(y-W.ground(x,z)-.19)<.001);
      assert.ok(boxes.some(b=>b[1]===x&&b[3]<z&&b[4]===.126));
    }
    for(let x=722;x<748;x+=.1)assert.ok(distance(x,point(x-734.9,6.25)[1],walls)>.65);
    const sign=boxes.find(b=>b[4]===.554);
    assert.ok(sign[1]<734.9&&sign[1]>731&&distance(sign[1],sign[3],walls)<1.28);
  });
  test(mode+' · level water and rim stay above the sloping plaza',()=>{
    assert.equal(basin.length,1);
    const [[g,x,h,z]]=basin,p=g.attributes.position;
    for(let k=0;k<p.count;k++){
      const X=x+p.getX(k),Z=z+p.getZ(k);
      assert.ok(Math.abs(p.getY(k))<.0001);
      assert.ok(h-W.ground(X,Z)-nineteenthLift(X,Z)>.09);
      if(k)assert.ok(distance(X,Z,walls)<.34);
    }
    // Exclude the outer edge where the ride surface transitions to grass.
    const {P,nv}=buffers.pave;
    for(let i=0;i<nv;i++){
      const x=P[3*i],y=P[3*i+1],z=P[3*i+2],lift=nineteenthLift(x,z);
      if(lift)assert.ok(Math.abs(y-W.ground(x,z)-lift)<.0001);
    }
  });
}

test('the avenue keeps its two parking rows out of the forecourt',()=>{
  const cars=kept.filter(t=>t.k===4&&t.x>700&&t.z<95);
  assert.ok(cars.every(t=>Math.abs(t.x-734.9)>13));
  assert.ok(cars.every(t=>cars.every(q=>t===q||Math.hypot(q.x-t.x,q.z-t.z)>5.85)));
  assert.equal(kept.filter(t=>t.crownPose&&t.k===1).length,32);
  const unrelated={x:594,z:93,k:0};
  assert.equal(nineteenthVerge(unrelated),false);
  assert.deepEqual(unrelated,{x:594,z:93,k:0});
  assert.equal(nineteenthLift(741,110),0);
  assert.deepEqual(nineteenthGarden({roads:[]}),[]);
});
