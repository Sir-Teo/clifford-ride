import test from 'node:test';
import assert from 'node:assert/strict';
import data from '../data/world.json' with {type:'json'};
import * as W from '../world.js';
import {makeOfficeLink,officeLinkBlocked} from '../office-link.js';

W.setData(data);
W.prepRoads();
const base=Math.max(...W.pts(data.buildings[1465][4]).map(q=>W.ground(...q)))+.25;
function build(D=W.D,lo=base){
  const boxes=[],piers=[],solids=[],roof=new W.Buf();
  makeOfficeLink({D,ground:W.ground,lin:W.lin,buf:()=>roof,box:(...q)=>boxes.push(q),
    cyl:(...q)=>piers.push(q),solid:(...q)=>solids.push(q)},lo);
  return {boxes,piers,solids,roof};
}
const {boxes,piers,solids,roof}=build();

test('the span depends on a fitted office, matching crossing and active water club',()=>{
  for(const d of [data,{...W.D,waterClub:null},{...W.D,waterClub:data.buildings[922]}])
    assert.equal(build(d).boxes.length,0);
  for(const i of [333,724]){
    const r=data.roads[i];
    for(const q of [null,r.with(1,r[1]+1),r.with(5,r[5].with(0,r[5][0]+1))]){
      const stale=build({...W.D,roads:data.roads.with(i,q)});
      assert.equal(stale.boxes.length+stale.solids.length+stale.roof.nv,0);
    }
  }
  assert.equal(build(W.D,NaN).solids.length,0);
});

test('a continuous pale cover and deck meet the office podium and the skewed club wall',()=>{
  const deck=boxes.find(([,x,y,z,w,h,d])=>d>35&&w>5.5&&Math.abs(y+h-37.64)<1e-6);
  const [,x,y,z,w,h,d]=deck;
  assert.ok(Math.abs(z-d/2+918.6)<1e-6);
  const ring=W.pts(data.buildings[923][4]);
  for(const q of [x-w/2,x,x+w/2]){
    assert.ok(W.inside(ring,q,z+d/2));
    assert.ok(!W.inside(ring,q,z+d/2-.1));
  }
  assert.ok(roof.nv>=16);
  const positions=roof.P.slice(0,roof.nv*3);
  assert.ok(positions.every(Number.isFinite));
  const ys=positions.filter((_,i)=>i%3===1);
  assert.ok(Math.min(...ys)>y+h+3&&Math.max(...ys)-Math.min(...ys)>.3);
  for(let i=0;i<positions.length;i+=12){
    assert.ok(Math.abs(positions[i+2]-z+d/2)<.001);
    assert.ok(Math.abs(positions[i+5]-z-d/2)<.001);
    if(i)assert.deepEqual(positions.slice(i,i+3),positions.slice(i-3,i));
  }
});

test('both roads and footways retain more than 5.2 m headroom, piers carry collision outlines',()=>{
  const clear=new Set();
  for(const [,x,y,z,w,h,d,,...angles] of boxes){
    assert.ok([x,y,z,w,h,d,...angles].every(Number.isFinite)&&Math.min(w,h,d)>0);
    assert.ok(x-w/2>=676.5&&x+w/2<=683);
    if(y>38)continue; // Exclude the pitched ribs high over the deck.
    for(const X of [x-w/2,x,x+w/2]){
      for(let i=0,N=Math.ceil(d/.32);i<=N;i++){
        const Z=z-d/2+d*i/N,gap=W.roadGap(X,Z);
        if(gap>3)continue;
        if(gap<0)clear.add(Z< -902.5?333:724);
        assert.ok(y-W.ground(X,Z)-W.roadY(5)>5.2,[X,Z,y].join());
      }
    }
  }
  assert.equal(clear.size,2);
  assert.equal(solids.length,4);
  for(const [x,z,w,d] of solids){
    assert.ok(piers.some(([,X,y,Z,r,h])=>x===X&&z===Z&&r*2<=w&&y+h>36));
    assert.ok(boxes.some(([,X,y,Z,W0,h,D])=>x===X&&z===Z&&w===W0&&d===D&&y<W.ground(x,z)));
    for(const X of [x-w/2,x+w/2])for(const Z of [z-d/2,z+d/2])assert.ok(W.roadGap(X,Z)>3);
  }
});

test('remove overlapping crowns and lamp, preserve adjacent lamps, low planting and parked car',()=>{
  const filtered=data.items.filter(([x,z,k])=>officeLinkBlocked({x:x/10,z:z/10,k}));
  assert.ok(filtered.some(([, ,k])=>k===0));
  assert.ok(filtered.some(([x,z,k])=>x===6774&&z===-9028&&k===3));
  assert.ok(filtered.every(([x,z,k])=>x>6740&&x<6851&&z> -9210&&z< -8830&&k<4));
  for(const [x,z,k] of [[676.9,-894.9,4],[685.3,-901.9,3],[680.4,-914.4,2]])
    assert.equal(officeLinkBlocked({x,z,k}),false);
});
