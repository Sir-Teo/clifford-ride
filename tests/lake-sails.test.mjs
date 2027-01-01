import test from 'node:test';
import assert from 'node:assert/strict';
import {Object3D,Vector3} from '../lib/three.module.min.js';
import {placeTerraceTackle,placeSailTable} from '../finds.js';
import * as W from '../world.js';
import data from '../data/world.json' with {type:'json'};
import {lakeViews} from '../photo-views.js';
import {rideStart} from '../ride-starts.js';
import {lakeFloor,lakePaving} from '../lake-walk.js';
import {onPier,pierTop} from '../lake-pier.js';
import {yihuBrickLift} from '../yihu-junction.js';
import {sailGate} from '../lake-sail-gate.js';
import {sailApproach,sailFloor,sailPromenade,sailRail,clearSailWalk} from '../lake-sails.js';

W.setData(data);W.prepRoads();
const [h,p]=data.water.find(w=>w[3]==='祈福湖'),level=h/100,lake=W.pts(p);
function build(compact){
  const meshes={},solids=[],posts=[],items=[],boxes=[];
  const site={compact,ground:W.ground,mats:{lakeStone:{},lakeDownlight:{}},items,
    buf:m=>meshes[m]??=new W.Buf(),solid:(...row)=>solids.push(row),
    V:(...pos)=>new Vector3(...pos),box:(...args)=>boxes.push(args),beam(){},cyl:(...args)=>posts.push(args)};
  sailPromenade(site,level);
  const floorEnd=meshes.lakeStone.nv;
  sailRail(site,level);
  return {meshes,solids,posts,items,boxes,floorEnd};
}

test('the twin sails walk starts on the north sidewalk, clears the columns and stops before open water',()=>{
  const start=rideStart('#sailwalk');
  assert.equal(lakeViews['#sails'][2],'#sailwalk');
  assert.deepEqual(start,{x:384,z:864.28,h:0});
  const {solids,posts,items,boxes}=build(true);
  const piers=boxes.filter(([,x,y,z,w,h,d])=>z>858&&w===d&&h>3);
  assert.equal(piers.length,4);
  assert.equal(posts.filter(([,x,y,z,r,h])=>z>858&&h>3).length,0);
  const gate=solids.filter(([x,z])=>z>858);
  assert.equal(gate.length,5);
  for(const [,x,y,z,w,h,d] of piers)
    assert.ok(gate.some(([u,v,a,b])=>Math.abs(u-x)+w/2<=a/2&&Math.abs(z-v)+d/2<=b/2));
  const bins=gate.filter(([x,z])=>x>388);
  assert.equal(bins.length,2);
  assert.ok(bins.every(([x,z,w,d])=>x+w/2<388.94&&z+d/2<863.68));
  assert.ok(Math.abs(bins[0][1]-bins[1][1])>.67);
  const rail=solids.find(([x,z,w])=>z<800&&w>14);
  assert.ok(rail);
  const stop=rail[1]+rail[3]/2+.6;
  assert.ok(Math.abs(start.z-stop-64.435)<.001);
  for(const [x,z,k] of data.items)if(x>3690&&x<3990&&z>7980&&z<8650){
    const t={x:x/10,z:z/10,k};
    clearSailWalk(t);
    items.push(t);
  }
  for(const t of items)assert.ok(!sailApproach(t.x,t.z),JSON.stringify(t));
  for(const x of [383.35,384,384.65]){
    let last;
    for(let z=863.68;z>=stop;z-=.025){
      assert.ok(solids.every(([u,v,w,d])=>Math.abs(x-u)>=w/2+.6||Math.abs(z-v)>=d/2+.6));
      assert.ok(onPier(x,z)||lakePaving(x,z));
      if(W.inside(lake,x,z))assert.ok(onPier(x,z));
      const ground=W.ground(x,z);
      const y=onPier(x,z)?level+pierTop:lakeFloor(x,z,W.ground,level);
      if(last==null)assert.ok(Math.abs(y-ground-.26)<.001);
      else assert.ok(Math.abs(y-last)<.025*.18,'slope at '+z);
      assert.ok(y>ground+.08);
      last=y;
    }
  }
  for(const x of [376,392,540])assert.equal(onPier(x,803),false);
  assert.equal(onPier(384,798.65),false);
  assert.equal(onPier(384,807.26),false);
});

test('both graphics levels keep the new deck above the slope with a clipped hedge off the walk',()=>{
  const a=build(false),b=build(true);
  assert.deepEqual(a.solids,b.solids);
  assert.deepEqual(a.posts,b.posts);
  assert.deepEqual(Object.keys(b.meshes).sort(),['hedge','kerb','lakeDownlight','lakeStone','metal','pave']);
  let triangles=0;
  for(const [key,mesh] of Object.entries(b.meshes)){
    // Keep the previous deck budget separate from the lamp shells
    // that replaced cylinders. Count all gate primitives below.
    if(key!=='metal'&&key!=='lakeDownlight')triangles+=mesh.ni/3;
    assert.equal(a.meshes[key].ni,mesh.ni);
    for(let i=0;i<mesh.nv;i++){
      const [x,y,z]=mesh.P.subarray(3*i,3*i+3);
      assert.ok(Number.isFinite(x+y+z));
      if(key==='hedge'){
        assert.ok(x<379.06||x>388.94);
        continue;
      }
      if(key==='kerb'){
        const rise=yihuBrickLift(x,z);
        assert.ok(rise>0);
        assert.ok(z>865.8&&z<866.4&&Math.abs(x-380.67)<.43);
        assert.ok(Math.abs(y-W.ground(x,z)-rise-.011)<.0001);
        continue;
      }
      if(key==='lakeStone'&&(i>=b.floorEnd||x>387.8&&x<388.55&&z>862))continue; // Bins, rail and retaining wall.
      if(mesh.N[4*i+1]<124)continue;
      const h=sailFloor(x,z,W.ground,level);
      assert.ok(y>W.ground(x,z)+.074,'terrain intrusion at '+[x,z]);
      assert.ok(Math.abs(y-h)<.01,'floor mismatch at '+[x,z]);
    }
  }
  assert.ok(triangles-28*26-54*10-136<2400); // Exclude posts, rails and bins previously drawn as boxes.
});

test('the 28 posts share watertight courses and a single cap on each square shaft',()=>{
  const mesh=new W.Buf(),walls=[];
  sailRail({ground:W.ground,mats:{},buf:()=>mesh,beam(){},V:(...p)=>new Vector3(...p),
    solid:(...a)=>walls.push(a)},level);
  assert.equal(mesh.ni/3,28*26+3*18*4+54*10);
  let rails=0;
  const tops=[];
  for(let i=0;i<mesh.nv;i+=4){
    const p=k=>new Vector3().fromArray(mesh.P,3*(i+k));
    const n=new Vector3().fromArray(mesh.N,4*i).normalize();
    assert.ok(p(1).sub(p(0)).cross(p(3).sub(p(0))).normalize().dot(n)>.999);
    if(p(0).distanceTo(p(1))>1){
      rails++;
      for(const {x,y,z} of [p(0),p(1),p(2),p(3)]){
        const h=y-sailFloor(x,z,W.ground,level);
        assert.ok(Math.min(Math.abs(h-.35),Math.abs(h-.696))<.067);
      }
      continue;
    }
    if(n.y<.999)continue;
    const {x,y,z}=p(0).lerp(p(2),.5);
    assert.ok(Math.abs(y-sailFloor(x,z,W.ground,level)-.915)<.001);
    assert.ok(walls.some(([a,b,w,d])=>Math.abs(x-a)<=w/2&&Math.abs(z-b)<=d/2));
    assert.ok(tops.every(v=>v.distanceTo(p(0))>1));
    tops.push(p(0));
    // Four side quads per course. The fourth vertex on the lower
    // course must coincide with the first on the one above.
    for(let j=1;j<=8;j++){
      const upper=-4*j,lower=upper-16;
      assert.deepEqual(p(upper),p(lower+3));
    }
  }
  assert.equal(tops.length,28);
  assert.equal(rails,54*5);
});

test('only the fishing set at the entrance moves, keeping its identity and reach',()=>{
  const prop=(k,name,x,z)=>({id:'s'+k+name,k,x,z,R:12.431,wait:.273,
    home:[x,0,z,0],m:new Object3D()});
  const gear=prop('fish','The big one',385.399965847,860.319417064);
  const others=[prop('fish','No bites',543.11,361.08),prop('fish','Quiet business',469.4,860.33),
    prop('egret','Standing order',385.4,860.32)];
  const props=[...others,gear],before=JSON.stringify(others);
  placeTerraceTackle(props,level);
  assert.equal(JSON.stringify(others),before);
  assert.deepEqual([gear.id,gear.R,gear.wait],['sfishThe big one',12.431,.273]);
  const [x,y,z,heading]=gear.home;
  assert.deepEqual([x,z],[gear.x,gear.z]);
  assert.deepEqual(gear.m.position.toArray(),[x,y,z]);
  assert.equal(gear.m.rotation.y,heading);
  assert.ok(onPier(x,z)&&Math.abs(y-level-pierTop)<.004);
  assert.ok(x-384>3&&Math.hypot(x-384,z-799.845)<gear.R);
  assert.ok(Math.hypot(x-384,z-864.28)>gear.R);
  // At the front rail the upper section of the rod clears the crossbar.
  const v=z-799.065,rod=1+.35*(v-1.5)/.8;
  assert.ok(rod>.76&&v>1.5&&v<2.3&&heading===Math.PI);
});

test('the game table moves outside both walks and remains reachable from the same entrance',()=>{
  const table={k:'mahjong',id:'smahjongLast round',home:[383.56,20.7,862.95,.015],R:8.5,
    x:383.56,z:862.95,m:new Object3D()};
  const other={...table,x:440};
  placeSailTable([table,other],W.ground);
  assert.equal(other.x,440);
  assert.equal(table.id,'smahjongLast round');
  assert.equal(table.R,8.5);
  assert.equal(table.home[3],.015);
  assert.ok(!sailApproach(table.x,table.z));
  assert.ok(Math.hypot(table.x-380.67,table.z-859.09)>2);
  assert.ok(Math.hypot(table.x-384,table.z-862)<table.R);
  assert.deepEqual(table.m.position.toArray(),table.home.slice(0,3));
});

test('the 714 fishing stool leaves the fork and its rod clears the west rail posts',()=>{
  const gear={k:'fish',x:277.407,z:860.351,id:'sfishQuiet business',R:11,m:new Object3D()};
  const other={...gear,x:385.4,m:new Object3D()};
  placeTerraceTackle([gear,other],level);
  const [x,y,z,a]=gear.home;
  assert.ok(onPier(x,z)&&x<382&&other.x-x>6);
  assert.deepEqual(gear.m.position.toArray(),[x,y,z]);
  assert.equal(a,Math.PI);
  assert.ok(Math.hypot(384-x,802-z)<gear.R);
  const rod=x-.26-.02*(2.3-(z-799.065))/.8;
  for(let j=0;j<=9;j++)assert.ok(Math.abs(376.7+j*14.6/9-rod)>.4);
});

test('the three caged lights have open internal seams and the slotted grate stays beside both wheels',()=>{
  const meshes={},boxes=[],posts=[];
  const floor=(x,z)=>sailFloor(x,z,W.ground,level);
  sailGate({ground:W.ground,mats:{lakeStone:{},lakeDownlight:{}},
    buf:m=>meshes[m]??=new W.Buf(),box:(...row)=>boxes.push(row),
    cyl:(...row)=>posts.push(row),solid(){}},floor);
  const {lakeDownlight:glass,metal}=meshes;
  assert.equal(glass.ni/3,3*32);
  assert.equal(metal.ni/3,3*(32+8)+20);
  const tyre=W.lin('#2d3135'),wheels=[],{lakeStone:plain}=meshes;
  for(let i=0;i<plain.nv;i++){
    if(tyre.every((v,j)=>Math.abs(plain.C[i*4+j]-v*32768)<1))wheels.push(plain.P[i*3]);
  }
  assert.equal(wheels.length,4*24);
  const right=Math.max(...wheels);
  let cover=0;
  for(let i=0;i<metal.nv;i++){
    const [x,y,z]=metal.P.subarray(3*i,3*i+3);
    if(z<863)continue;
    assert.ok(x>right&&x<388.94&&z<863.68);
    const rise=y-floor(x,z);
    assert.ok(rise>.003&&rise<.01);
    cover++;
  }
  assert.equal(cover,40);
  const cost=Object.values(meshes).reduce((n,b)=>n+b.ni/3,0)+12*boxes.length+
    posts.reduce((n,row)=>n+4*row[7],0);
  assert.equal(meshes.kerb.ni,6);
  assert.equal(cost,1142);
});

test('number 2 and its palm stand in the hedge west of the promenade',()=>{
  const palm={k:1,x:378.8,z:863.1};
  clearSailWalk(palm);
  for(const compact of [true,false]){
    const {solids,boxes,meshes}=build(compact);
    const [x,z,w,d]=solids.find(([x,z])=>x<379&&z>858);
    assert.ok(x-w/2>palm.x+.4&&z-d/2>palm.z+.4);
    assert.ok(x+w/2<378.96&&z+d/2<863.26);
    assert.ok(!sailApproach(x,z)&&!sailApproach(palm.x,palm.z));
    const [pole,board]=boxes.filter(([,u,,v])=>u===x&&Math.abs(z-v)<.04);
    assert.ok(pole[2]<=W.ground(x,z)&&pole[2]+pole[5]>board[2]);
    assert.equal(board[4],w);
    const metal=meshes.metal;
    let count=0;
    for(let i=0;i<metal.nv;i++){
      const [u,y,v]=metal.P.subarray(3*i,3*i+3);
      if(Math.abs(u-x)>.4||Math.abs(v-z)>.1)continue;
      assert.ok(Math.abs(u-x)<w/2&&y>board[2]&&y<board[2]+board[5]);
      assert.ok(v>z+board[6]/2&&v<z+d/2);
      count++;
    }
    assert.equal(count,25*4);
  }
});
