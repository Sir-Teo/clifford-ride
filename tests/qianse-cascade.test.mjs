import test from 'node:test';
import assert from 'node:assert/strict';
import * as W from '../world.js';
import data from '../data/world.json' with {type:'json'};
import {seg,roadIndex} from '../navigation.js';
import {zebraCrossings} from '../tactile.js';
import {edgeVerge,gardenWall} from '../qianse-edge.js';
import {cascadeFloor,cascadeGarden,cascadeVerge} from '../qianse-cascade.js';

W.setData(data);W.prepRoads();
const estate=W.pts(W.D.estate[0]),{nearRoad}=roadIndex(W.roads);
const stones=new W.Buf(),walls=[],boxes=[],beams=[],trim={},cells={},noop=()=>{};
const site={...W,walls,box:(...b)=>boxes.push(b),V:(...p)=>p,beam:(...b)=>beams.push(b),
  buf:(m,x,z)=>x===117&&z===-11?stones:cells[m]??=new W.Buf(),cyl:noop,
  details:{batch:(m,x,z,B,uv)=>trim[m]??=new B(uv)},solid(x,z,w,d){
    const u=x-w/2,v=x+w/2,a=z-d/2,b=z+d/2;
    walls.push([u,a,v,a],[v,a,v,b],[v,b,u,b],[u,b,u,a]);
  }};
const plants=cascadeGarden(site);
const items=W.D.items.map(([x,z,k,s])=>({x:x/10,z:z/10,k,s:s/100}));
edgeVerge(items);
const before=items.map(t=>({...t}));
cascadeVerge(items);
const rockWalls=walls.slice(),apronCount=cells.pave.nv;
// The west wall and its lamp and bin frame the entrance to the court.
gardenWall({...site,box:noop,beam:noop,cyl:noop,ball:noop,buf:m=>cells[m]??=new W.Buf(),
  mats:{parkTiles:true,parkRubble:true}});
const close=(a,b)=>assert.ok(Math.abs(a-b)<1e-5,a+' vs '+b);
const clearance=(x,z)=>Math.min(...walls.map(([a,b,c,d])=>seg(x,z,[a,b],[c,d])[0]));

test('the cascade stays more than 500 m inside the estate and opens onto the existing zebra',()=>{
  for(const [x,z,X,Z] of rockWalls)for(const p of [[x,z],[X,Z]]){
    assert.ok(W.inside(estate,...p));
    assert.ok(estate.every((a,i)=>seg(...p,a,estate[(i+1)%estate.length])[0]>500));
    assert.ok(nearRoad(...p).e>3);
  }
  const r=W.roads[580];
  assert.ok(zebraCrossings(W.roads).get(r).includes(103.15));
  const [x,z]=W.at(r,103.15);
  assert.equal(cascadeFloor(x+5.59,z),undefined);
  for(const v of [z-.69,z,z+.69]){
    for(let u=x;u<111.8;u+=.05)assert.ok(clearance(u,v)>.65);
    const approach=cascadeFloor(106.19,v);
    assert.ok(approach-W.ground(106.19,v)>.19&&approach-W.ground(106.19,v)<.23);
  }
  for(const [i,t] of items.entries()){
    const p=before[i];
    if(t.k>2||p.x<107||p.x>128.9||p.z< -17.4||p.z>5.2)assert.deepEqual(t,p);
    else if(p.z>=-12&&p.k===2)close(t.y,29.32);
  }
});

test('the upper stair, side rail and eight deeper courses line up, with no unguarded drop',()=>{
  const treads=boxes.filter(([m,,,,w])=>m==='pave'&&Math.abs(w-.347)<1e-6);
  assert.equal(treads.length,24);
  let h=26.64;
  for(const [i,[,x,b,,w,H]] of treads.entries()){
    h+=.175;
    close(b+H,h);
    for(const z of [-5.81,-5.12,-4.43])for(const u of [x-.49*w,x,x+.49*w]){
      close(cascadeFloor(u,z),h);
      assert.ok(clearance(u,z)>.59);
      assert.ok(h-W.ground(u,z)>.2);
    }
    const [u,v,X,Z]=rockWalls[i];
    close(u,x-w*.5);close(X,x+w*.5);
    assert.ok(Z<v&&Z>=-8.081);
  }
  close(h,30.84);
  assert.equal(boxes.filter(([m,,,,w,,d])=>m==='plain'&&Math.abs(w-1.041)<1e-6&&d===8.48).length,8);
  assert.equal(cascadeFloor(118,1),undefined);
  for(const [x,z] of [[116.89,0],[125.218,0],[126.5,-16.9],[127,4.7],[128.04,-7]])close(clearance(x,z),0);
  for(let z=-15.57;z<=3.57;z+=.08)for(const x of [126.71,127.09,127.47]){
    close(cascadeFloor(x,z),h);
    assert.ok(clearance(x,z)>.5);
  }
  assert.equal(cascadeFloor(129,-5),undefined);
});

test('fine paving follows the wheel surface, and trees, chain posts and screen leave the paths open',()=>{
  // Check the centre of each sloped tile, skipping the foundation faces.
  const q=cells.pave;
  let tiles=0;
  for(let i=0;i<apronCount;i+=4){
    const [x,h,z]=q.P.subarray(i*3,i*3+3);
    const [X,H,Z]=q.P.subarray(i*3+6,i*3+9);
    if(X===x||Z===z)continue;
    close(cascadeFloor((x+X)/2,(z+Z)/2),(h+H)/2);
    tiles++;
  }
  assert.equal(tiles,16);
  for(const [x,z,X,Z,w] of [[108.45,-21.19,108.45,-8.43,.69],[111.55,-19.15,111.55,8.1,.46],
    [111.57,-5.12,116.88,-5.12,.69],[115.12,1.09,115.12,-4.95,.44]]){
    for(let i=0;i<=100;i++)for(const d of [-w,0,w]){
      const u=x+(X-x)*i/100+(X===x?d:0),v=z+(Z-z)*i/100+(Z===z?d:0);
      assert.ok(clearance(u,v)>.44,[u,v].join());
      assert.ok(cascadeFloor(u,v)>W.ground(u,v)+.019);
      for(const t of plants)if(!t.k)assert.ok(Math.hypot(u-t.x,v-t.z)>.98);
    }
  }
  assert.equal(boxes.filter(([m])=>m==='foyer').length,1);
  for(const q of Object.values(cells))assert.ok(q.P.every(Number.isFinite)&&q.nv>0);
});

test('both paving outlines follow the entrance slope without a raised collision edge',()=>{
  const q=cells.plain;
  for(const [x,z] of [[107.74,-13.28],[111.31,-12.45]]){
    let count=0;
    for(let i=0;i<q.nv;i++){
      const [u,h,v]=q.P.subarray(3*i,3*i+3);
      const d=Math.max(Math.abs(u-x),Math.abs(v-z));
      if(d>.42)continue;
      assert.ok(d>.36);
      close(h,cascadeFloor(u,v)+.005);
      assert.ok(clearance(u,v)>.5);
      count++;
    }
    assert.equal(count,16);
  }
});

test('the six hanging chains enter the seven metal collars and clear the basin',()=>{
  const chain=beams.filter(([m,,,w])=>m==='metal'&&w===.018);
  assert.equal(chain.length,36);
  const {plain,metal}=trim;
  assert.equal((plain.ni+metal.ni)/3,7*86);
  assert.equal(metal.nv,7*16);
  const centres=[];
  for(let i=0;i<7;i++){
    const x=(metal.P[48*i]+metal.P[48*i+24])/2,z=metal.P[48*i+2];
    centres.push([x,z]);
    for(let j=0;j<16;j++)close(metal.P[48*i+3*j+1],26.64+(j%2?.33:.29));
    const base=plain.P.slice(i*216,i*216+3);
    close(base[0]-x,.117);
    assert.ok(base[1]<26.672,'foot enters basin');
  }
  for(let i=0;i<6;i++){
    const span=chain.slice(i*6,i*6+6);
    const [x,z]=centres[i],[u,v]=centres[i+1];
    const wall=rockWalls.find(([a,b])=>Math.hypot(x-a,z-b)<.0001);
    close(wall[2],u);close(wall[3],v);
    for(const [p,a,b] of [[span[0][1],x,z],[span[5][2],u,v]]){
      close(p[1],26.95);
      close(Math.hypot(p[0]-a,p[2]-b),.09);
    }
    for(let j=1;j<6;j++)assert.deepEqual(span[j-1][2],span[j][1]);
    const low=span[2][2][1];
    assert.ok(low>26.8&&low<26.87);
  }
});

test('every open rock base is buried in a shelf or the sloping basin liner',()=>{
  assert.equal(stones.nv,61*21);
  assert.equal(stones.ni,61*33*3);
  for(let i=0;i<stones.nv;i+=3){
    const [x,y,z]=stones.P.subarray(i*3,i*3+3);
    const t=(x-116.89)/(.347*24);
    let support=t>=0&&t<=1&&z>=-14.2&&z<=-6.47-1.61*t*t?26.805+.192*t:0;
    for(const [m,u,h,v,w,H,d] of boxes){
      if(m==='plain'&&Math.abs(x-u)<=w/2&&Math.abs(z-v)<=d/2)
        support=Math.max(support,h+H);
    }
    assert.ok(y<=support,'exposed underside at '+[x,y,z]);
    assert.ok(stones.C[i*4]<stones.C[(i+2)*4],'shade at foot');
  }
});
