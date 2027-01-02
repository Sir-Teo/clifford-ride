import test from 'node:test';
import assert from 'node:assert/strict';
import * as W from '../world.js';
import {courtBanks} from '../culture-lights.js';
import data from '../data/world.json' with {type:'json'};
import {hallEnd,hallStep} from '../culture-hall.js';
import {atClubBay,clubEntries,clubParking} from '../culture-approach.js';
import {cultureClubModel,makeCultureClub,cultureClubMap as plan,cultureClubBlocked,cultureClubLift} from '../culture-club.js';

W.setData(data);
W.prepRoads();
const d=cultureClubModel(data),site=d.cultureClub;
const night=[],panels={},boxes=[],signs=[],walls=[],tops=[],solids=[],mats={},patches=[];
const items=makeCultureClub({ground:W.ground,lin:W.lin,buf:k=>panels[k]??=new W.Buf(),
  box:(...a)=>boxes.push(a),cyl:(...a)=>boxes.push(a),solid:(...a)=>solids.push(a),
  sign:(...a)=>signs.push(a),speck:()=>{},patch:(x,z,X,Z,px,draw,lift)=>{
    draw(new Proxy({}, {get:(t,k)=>t[k]??(()=>{})}),X-x,Z-z);
    patches.push([x,z,X,Z,lift]);
  },walls,tops,mats,night},site);
// The last group must exactly match the estimated parking layout. Check
// the planting separately so an invalid landscape type still fails.
const n=clubParking().length,plants=items.slice(0,-n),cars=items.slice(-n);

test('2017 福华路 hall keeps its lettered blade, lower arcade and palms off the roadway',()=>{
  const blade=signs.find(([name])=>Array.isArray(name)&&name.join('')==='祈福农家菜馆');
  assert.ok(blade&&blade[4]===-Math.PI/2&&blade[6]>5.5&&blade[3]<-468);
  assert.equal(boxes.filter(([m])=>m==='cultureBrick').length,16);
  assert.ok(panels.cultureShop.nv>20&&mats.cultureBrick.map.image.width<=192);
  assert.ok(night.some(([m,k])=>m===mats.cultureShop&&k>0));
  const palms=plan.trees.filter(t=>t.k===1&&t.x<610);
  assert.equal(palms.length,16);
  for(const {x,z} of palms){
    assert.ok(W.roadGap(x,z)>3);
    assert.ok(cultureClubBlocked({x,z,k:0}));
    assert.ok(solids.some(([u,v])=>u===x&&v===z));
  }
  assert.ok(!cultureClubBlocked({x:608,z:-499,k:0}));
});

test('the hall drops to one storey south of the eleventh bay, as far as the yard',()=>{
  const mass=boxes.filter(([m,x,,,w])=>m==='plain'&&x===623.5&&w===21);
  const two=mass.find(b=>b[2]+b[5]>37.9),one=mass.find(b=>b[2]+b[5]===35.5);
  assert.ok(Math.abs(two[3]+two[6]/2-hallStep)<.01&&Math.abs(one[3]-one[6]/2-hallStep)<.01);
  assert.ok(Math.abs(one[3]+one[6]/2-hallEnd)<.01);
  assert.ok(boxes.every(([m,x,y,z,,h])=>z<hallStep+.6||z>hallEnd+2||x<612||x>634||y+h<36));
  for(const s of [[613,-394,613,hallEnd],[634,hallEnd,634,-394]])assert.ok(walls.some(w=>w.join()===s.join()));
});

test('drop-off opening and two four-step approaches meet the same hall landing',()=>{
  const route=(x,z)=>W.ground(x,z)+cultureClubLift(x,z,W.ground);
  for(const [x,z,dx,dz] of [[609.38,-452,1,0],[626,-473.22,0,1],[635.32,-470.4,-1,0],[612,hallEnd,0,-1]]){
    let last=route(x,z);
    for(let i=1;i<=125;i++){
      const y=route(x+dx*i/100,z+dz*i/100);
      assert.ok(y>=last-.0001&&y-last<.006);
      last=y;
    }
    assert.ok(Math.abs(last-30.69)<.001);
  }
  for(let x=610;x<644;x+=.2){
    const z=-474.65;
    assert.equal(cultureClubLift(x,z,W.ground),.089);
    for(const [u,v,w,d] of solids)assert.ok(Math.abs(x-u)>w/2+.81||Math.abs(z-v)>d/2+.81);
    assert.ok(plants.every(t=>Math.hypot(t.x-x,t.z-z)>1.3));
  }
  assert.equal(cultureClubLift(636.6,-470.5,W.ground),.089);
  assert.equal(cultureClubLift(601,-451,W.ground),0);
});

test('west hall preserves its source and the added north hall yields to newer geometry',()=>{
  assert.equal(site.old,data.buildings[5766]);
  assert.equal(d.buildings,data.buildings);
  assert.equal(cultureClubModel(d),d);
  assert.equal(tops.length,2);
  assert.deepEqual(tops[0].p,W.pts(site.old[4]));
  for(const t of tops)assert.ok(t.cultureClub&&t.floors===2&&t.lo<t.top);
  const buildings=data.buildings.slice();
  buildings[5766]=structuredClone(site.old);
  buildings[5766][4][0]++;
  for(const src of [{...data,buildings},{...data,roads:[]},{...data,pools:[]},{...data,sport:[]},
    {...data,buildings:[...data.buildings,site.plan[1]]}])assert.equal(cultureClubModel(src),src);
});

test('two doubles courts, five numbered basketball ends and two training baskets',()=>{
  assert.equal(plan.tennis.length,2);
  assert.equal(plan.courts.length,3);
  const poles=solids.filter(s=>s[2]===.38&&s[3]===.38);
  assert.equal(poles.length,7);
  for(const [X,Z] of [[704.8,-418.3],[724.2,-425.6],[724.2,-411]]){
    assert.ok(poles.some(([x,z])=>Math.hypot(x-X,z-Z)<.001));
  }
  const bases=solids.filter(s=>s[2]===.91);
  assert.equal(bases.length,2);
  assert.ok(bases.every(([x,z])=>Math.abs(z+418.3)>7.3&&Math.abs(x-724.2)<.001));
  assert.ok(signs.some(([t])=>t==='祈福文化会所网球场'));
  for(const [[x,z],,[X,Z]] of plan.tennis){
    assert.ok(Math.abs(X-x-10.97)<.001&&Math.abs(Z-z-23.77)<.001);
  }
  assert.deepEqual(plan.courts.map(([[x,z],,[X,Z]])=>X-x>Z-z),[true,true,false]);
  for(const court of [...plan.tennis,...plan.courts])for(const [x,z] of court){
    assert.equal(cultureClubLift(x,z,W.ground),.104);
    assert.ok(patches.some(([a,b,c,d,l])=>x>=a&&x<=c&&z>=b&&z<=d&&l===.104));
  }
  assert.ok(mats.cultureMesh.alphaTest>0&&mats.cultureGlass.transparent);
  for(const mesh of Object.values(panels))assert.ok(mesh.P.subarray(0,mesh.nv*3).every(Number.isFinite));
});

test('walls clear the retained pool apron, streets and two open approaches',()=>{
  for(const [a,b,c,d] of walls)for(let i=0;i<=100;i++){
    const x=a+(c-a)*i/100,z=b+(d-b)*i/100;
    assert.ok(W.roadGap(x,z)>2.1,[x,z]);
    assert.ok(x<639.2||x>668.8||z< -444.8||z> -390.2);
    if(z> -394)for(const u of [699.5,731.5])assert.ok(Math.abs(x-u)>1.75);
  }
  for(const x of [699.5,731.5]){
    assert.equal(cultureClubLift(x,-388,W.ground),.085);
    assert.ok(cultureClubBlocked({x,z:-388,k:0}));
    assert.ok(!cultureClubBlocked({x,z:-388,k:4}));
  }
  assert.ok(plants.length>plan.trees.length);
  assert.ok(plants.every(({k})=>[0,1,2].includes(k)),'Landscape items must never spawn parked vehicles');
  for(const {x,z} of plants)assert.ok(W.roadGap(x,z)>2.1,[x,z]);
});

test('runtime model keeps the hall plinths above grade and the original street parking intact',()=>{
  assert.equal(W.D.cultureClub.old,W.D.buildings[5766]);
  for(const {p,lo,top} of tops){
    for(const [x,z] of p){
      const step=lo-W.ground(x,z);
      assert.ok(step>=0&&step<.4);
    }
    assert.ok(top>lo+7&&top<lo+10);
  }
  for(const [mat,x,y,z,w,h] of boxes){
    assert.ok(mat&&[x,y,z,w,h].every(Number.isFinite)&&w>0&&h>0);
  }
  for(const [u,v,k] of data.items){
    const x=u/10,z=v/10;
    if(k!==4||x<600||x>765||z< -487||z> -365)continue;
    assert.ok(!cultureClubBlocked({x,z,k}));
    for(const p of plan.trees)assert.ok(Math.hypot(p.x-x,p.z-z)>3);
  }
});

test('seven groups leave the club entrances open and keep the standard vehicle envelope on stone',()=>{
  assert.deepEqual(cars,clubParking());
  assert.equal(cars.length,18);
  let rows=0;
  for(let i=6600;i<7600;i++)if(atClubBay(i/10,-378)&&!atClubBay((i-1)/10,-378))rows++;
  assert.equal(rows,7);
  const existing=data.items.filter(t=>t[2]===4);
  for(const [i,t] of cars.entries()){
    assert.equal(t.k,4);
    assert.ok(Math.abs(Math.cos(t.s))>.99);
    assert.ok(existing.every(([x,z])=>Math.hypot(t.x-x/10,t.z-z/10)>5.5));
    assert.ok(cars.slice(0,i).every(p=>Math.abs(p.x-t.x)>2.7));
    for(const dx of [-1.2,1.2])for(const dz of [-2.6,2.6]){
      const x=t.x+dx*Math.cos(t.s)+dz*Math.sin(t.s);
      const z=t.z-dx*Math.sin(t.s)+dz*Math.cos(t.s);
      assert.ok(atClubBay(x,z));
      assert.ok(W.roadGap(x,z)>.55);
      assert.equal(cultureClubLift(x,z,W.ground),.094);
      assert.ok(cultureClubBlocked({x,z,k:2}));
      assert.ok(!cultureClubBlocked({x,z,k:4}));
      assert.ok(Math.abs(W.ground(x,z)-W.ground(t.x,t.z))<.065);
    }
    assert.ok(plan.trees.every(p=>Math.hypot(p.x-t.x,p.z-t.z)>3.65));
  }
  for(const [l,a,r,b] of clubEntries)for(let x=l+.1;x<r;x+=.44)for(let z=a+.04;z<b+.31;z+=.23){
    assert.equal(cultureClubLift(x,z,W.ground),.085);
    assert.equal(atClubBay(x,z),false);
    assert.ok(W.roadGap(x,z)>.08);
  }
});

test('the open gates, sideline stools and tied shades leave the playing surfaces clear',()=>{
  assert.ok(mats.cultureMesh.transparent&&mats.cultureMesh.depthWrite===false);
  assert.equal(solids.filter(q=>q[2]===.34).length,8);
  assert.equal(solids.filter(q=>q[2]===.61).length,3);
  for(const [x,z,w,d] of solids.filter(q=>q[2]===.34||q[2]===.61)){
    for(const dx of [-w/2,w/2])for(const dz of [-d/2,d/2]){
      assert.ok(!plan.courts.some(ring=>W.inside(ring,x+dx,z+dz)));
    }
  }
  for(const x of [699.5,731.5]){
    for(const [,u,,v,w,,d] of boxes.filter(q=>q[3]>-391.71&&q[3]< -390.93)){
      assert.ok(Math.abs(u-x)>w/2+1.68||d>5);
    }
  }
});

test('the arched seating row faces the practice court without obstructing a gate or sideline',()=>{
  const row=solids.filter(([x,z])=>x>732&&x<735&&z< -419);
  assert.equal(row.filter(([, ,w])=>w===.18).length,4);
  assert.ok(row.some(([, ,w,d])=>w===.65&&d>5));
  for(const [x,z,w,d] of row){
    assert.ok(x-w/2>plan.courts[0][2][0]&&x+w/2<735.6&&z-d/2> -427);
  }
  for(const [x,limit] of [[699.5,-399],[731.5,-414]]){
    for(const [u,z,w,d] of solids)if(z+d/2>limit&&z-d/2< -382){
      assert.ok(Math.abs(u-x)>w/2+.8);
    }
  }
});

test('court lights aim both ways at shared fences and the halo fades with time of day',()=>{
  const count=courtBanks.reduce((n,bank)=>n+(bank[4]?6:3),0);
  assert.equal(count,42);
  assert.equal(boxes.filter(([mat])=>mat==='cultureFlood').length,count);
  assert.equal(panels.cultureScatter.nv,4*count);
  const glow=mats.cultureScatter;
  assert.equal(glow.depthWrite,false);
  assert.equal(glow.uniforms.strength.value,0);
  const [,power]=night.find(([mat])=>mat===glow);
  glow.emissiveIntensity=.6*power;
  assert.equal(glow.uniforms.strength.value,.6);
  glow.emissiveIntensity=0;
});
