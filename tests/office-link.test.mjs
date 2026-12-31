import test from 'node:test';
import assert from 'node:assert/strict';
import data from '../data/world.json' with {type:'json'};
import * as W from '../world.js';
import {makeOfficeLink,officeLinkBlocked} from '../office-link.js';

W.setData(data);
W.prepRoads();
const base=Math.max(...W.pts(data.buildings[1465][4]).map(q=>W.ground(...q)))+.25;
function build(D=W.D,lo=base,mats={}){
  const boxes=[],solids=[],buffers={white:new W.Buf(),metal:new W.Buf(),foyer:new W.Buf()};
  makeOfficeLink({D,mats,ground:W.ground,lin:W.lin,buf:m=>buffers[m],box:(...q)=>boxes.push(q),
    solid:(...q)=>solids.push(q)},lo);
  return {boxes,solids,roof:buffers.white,fins:buffers.metal,glass:buffers.foyer};
}
const {boxes,solids,roof,fins,glass}=build();

test('the span depends on a fitted office, matching crossing and active water club',()=>{
  for(const d of [data,{...W.D,waterClub:null},{...W.D,waterClub:data.buildings[922]}])
    assert.equal(build(d).boxes.length,0);
  for(const i of [333,724]){
    const r=data.roads[i];
    for(const q of [null,r.with(1,r[1]+1),r.with(5,r[5].with(0,r[5][0]+1))]){
      const stale=build({...W.D,roads:data.roads.with(i,q)});
      assert.equal(stale.boxes.length+stale.solids.length+stale.roof.nv+stale.fins.nv+stale.glass.nv,0);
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
    assert.ok(boxes.some(([,X,y,Z,W0,h,D])=>x===X&&z===Z&&W0<=w&&D<=d&&h>3&&y+h>36));
    assert.ok(boxes.some(([,X,y,Z,W0,h,D])=>x===X&&z===Z&&w===W0&&d===D&&y<W.ground(x,z)));
    for(const X of [x-w/2,x+w/2])for(const Z of [z-d/2,z+d/2])assert.ok(W.roadGap(X,Z)>3);
  }
});

test('east-west soffit fins stay above the road and align with pale bands on both levels',()=>{
  const runs=new Map();
  for(let k=0;k<fins.nv;k+=4){
    const [x,y,z,X,Y,Z]=fins.P.slice(3*k,3*k+6);
    // Use the same 3 m pavement margin as for the deck and its piers.
    for(let j=k;j<k+4;j++){
      const [a,h,b]=fins.P.slice(j*3,j*3+3);
      assert.ok([a,h,b].every(Number.isFinite));
      if(W.roadGap(a,b)<=3)assert.ok(h-W.ground(a,b)-W.roadY(5)>5.2,[a,h,b].join());
    }
    if(fins.N[k*4+1]!==-127)continue;
    assert.ok(X-x>5.9&&Y===y&&Z===z);
    // Less than half a pitch, retaining a dark reveal between slats.
    const width=fins.P[3*(k+2)+2]-z;
    assert.ok(width>.087&&width<.09);
    if(!runs.has(y))runs.set(y,[]);
    runs.get(y).push(z);
  }
  assert.equal(runs.size,2);
  for(const [y,zs] of runs){
    const bands=boxes.filter(([m,,Y,,,h])=>m==='white'&&Math.abs(y-Y)<1e-4&&h>.09);
    assert.equal(bands.length,7);
    for(let i=1;i<bands.length;i++){
      const a=bands[i-1][3],b=bands[i][3];
      const slats=zs.filter(z=>z>a&&z<b);
      assert.equal(slats.length,21);
      const left=slats[0]-a-.285,right=b-.285-slats.at(-1)-.44*(b-a-.57)/21;
      assert.ok(left>.05&&Math.abs(left-right)<.0001);
    }
  }
  const [lower,upper]=runs.keys();
  assert.deepEqual(runs.get(lower),runs.get(upper));
});

test('two glazed bands face each approach, leaving a clear slot beneath the canopy',()=>{
  const ribbons=new Map(),joints=new Set();
  for(let k=0;k<fins.nv;k+=4){
    if(!fins.N[k*4])continue;
    const [x,y,a,,,b]=fins.P.slice(3*k,3*k+6);
    assert.ok(Math.abs(Math.abs(a-b)-.034)<.0001);
    assert.ok((a-b)*fins.N[k*4]>0);
    joints.add([x,y,Math.min(a,b),Math.max(a,b)].join());
  }
  assert.equal(joints.size,84);
  for(let k=0;k<glass.nv;k+=4){
    const [x,y,a,,,b,,top]=glass.P.slice(3*k,3*k+9);
    const z=Math.min(a,b),end=Math.max(a,b);
    const side=Math.sign(x-679.75);
    assert.equal(glass.N[k*4],127*side);
    assert.ok((a-b)*(top-y)*side>0);
    // Both approaches should carry a cool horizon gradient within each
    // pane. Windings differ but the low edge is always the first pair.
    for(const offset of [0,1]){
      const lo=4*(k+offset),hi=4*(k+offset+2);
      assert.ok(glass.C[lo+2]>glass.C[lo+1]&&glass.C[lo+1]>glass.C[lo]);
      assert.ok(glass.C[hi+2]>glass.C[lo+2]*1.8&&glass.C[hi+2]<32768);
    }
    const key=side+','+y;
    if(ribbons.has(key))assert.ok(joints.delete([x,y,ribbons.get(key),z].join()));
    else assert.ok(Math.abs(z+918.6)<.001);
    ribbons.set(key,end);
    assert.ok(top<38.85||y>40.2);
    // A backing slab extending beyond the glass would hide it.
    assert.ok(!boxes.some(([,X,Y,Z,w,h,d])=>Math.abs((z+end)/2-Z)<d/2&&
      (y+top)/2>Y&&(y+top)/2<Y+h&&side*(X-x)+w/2>=0));
  }
  assert.equal(joints.size,0);
  assert.equal(ribbons.size,4);
  assert.ok([...ribbons.values()].every(z=>z>-883));
  assert.ok(!boxes.some(([m])=>m==='lobbyGlass'));
  const lit=build(W.D,base,{lobbyGlass:{}});
  assert.equal(lit.boxes.filter(([m])=>m==='lobbyGlass').length,4);
  assert.ok(boxes.length*12+(roof.ni+glass.ni+fins.ni)/3<4000);
});

test('remove overlapping crowns and lamp, preserve adjacent lamps, low planting and parked car',()=>{
  const filtered=data.items.filter(([x,z,k])=>officeLinkBlocked({x:x/10,z:z/10,k}));
  assert.ok(filtered.some(([, ,k])=>k===0));
  assert.ok(filtered.some(([x,z,k])=>x===6774&&z===-9028&&k===3));
  assert.ok(filtered.every(([x,z,k])=>x>6740&&x<6851&&z> -9210&&z< -8830&&k<4));
  for(const [x,z,k] of [[676.9,-894.9,4],[685.3,-901.9,3],[680.4,-914.4,2]])
    assert.equal(officeLinkBlocked({x,z,k}),false);
});
