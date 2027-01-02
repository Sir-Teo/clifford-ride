import assert from 'node:assert/strict';
import test from 'node:test';
import data from '../data/world.json' with {type:'json'};
import * as W from '../world.js';
import {eastGate,eastGateLift,eastBlocked,eastMap,eastPlants} from '../huoli2-gate.js';
import {huoliTrip,huoliView} from '../huoli-ride.js';

W.setData(data);W.prepRoads();
test('East approach runs to both towers, with a clear passage through the right lane',()=>{
  const walls=[],signs=[],strips=[];
  const towers=[5787,5788].map(i=>W.pts(W.D.buildings[i][4]));
  eastGate({ground:W.ground,lin:W.lin,
    buf:m=>({quad:(...args)=>strips.push([m,args.slice(0,4)])}),
    box(m,x,y,z,w,h,d){assert.ok(Number.isFinite(y)&&w>0&&h>0&&d>0)},
    cyl(m,x,y,z,r,h){assert.ok(Number.isFinite(y)&&r>0&&h>0)},
    solid:(...args)=>walls.push(args),sign:(...args)=>signs.push(args)});
  assert.ok(W.D.huoli2);
  assert.equal(signs.length,5);
  // The picture screen on the fascia carries no lettering.
  const [screen]=signs.splice(signs.findIndex(s=>s[0]===''&&s[5]>4),1);
  assert.ok(screen[7].draw&&screen[3]> -610.9);
  const [foyer]=signs.splice(2,1);
  assert.deepEqual(foyer[0],['CLIFFORD','APARTMENT']);
  const rail=strips.find(([m,q])=>m==='crossRail'&&q[0][0]===163.7);
  assert.ok(Math.abs(rail[1][1][0]-167.3)<1e-6);
  assert.ok(walls.some(([x,z,w])=>x===165.5&&z===-617.52&&w===3.6));
  const level=(x,z)=>W.ground(x,z)+eastGateLift(x,z,W.ground);
  for(let i=0;i<3;i++){
    const z=-617.06-i*.32;
    assert.ok(Math.abs(level(167.85,z-.32)-level(167.85,z)-.14)<1e-6);
  }
  assert.ok(Math.abs(level(165,-618.47)-level(167.85,-618.47))<1e-6);
  const [,plaqueX,,face,angle,w,,opts]=signs.shift();
  assert.ok(plaqueX-w/2>150.32&&plaqueX+w/2<=151.6&&face> -611&&angle===0);
  const printed=[];
  opts.draw({scale(){},fillRect(){},strokeRect(){},fillText(t){printed.push(t)}},200,300);
  assert.deepEqual(printed,['祈福新邨直饮水供水站','（北区）','祈福新邨家用净水机','售后服务中心','祈福直饮水','投币机']);
  assert.match(signs[1][0][0],/中国邮政储蓄银行/);
  assert.match(signs[0][0].replaceAll(' ',''),/祈福活力花园DYNAMICGARDEN/);
  assert.equal(eastMap.canopies.length,1);
  const [[a,z],[b]] =eastMap.canopies[0];
  for(const [m,q] of strips)for(const [x,y,z] of q){
    assert.ok(y-W.ground(x,z)>.1&&W.roadGap(x,z)>0);
    assert.ok(!towers.some(p=>W.inside(p,x,z)),[x,z]);
    if(m==='white')assert.ok(x>=149.9&&x<=162.1&&z>=-616.1&&z<=-604.9);
  }
  for(let z=-604;z>=-755;z-=.25){
    const x=z> -623?159.2:Math.max(155,159.2+(z+623)*.31);
    assert.ok(eastGateLift(x,z,W.ground)>.11&&eastBlocked({x,z,k:2}));
    for(const [u,v,w,d] of walls)assert.ok(Math.abs(x-u)>w/2+1||Math.abs(z-v)>d/2+1);
    for(const t of eastPlants())assert.ok(Math.hypot(t.x-x,t.z-z)>2.5);
  }
  for(const [u,v] of [[169.3,-735.5],[169.6,-637.5]]){
    const surfaces=[3,2.5,2.1,1.9,.65].map(d=>W.ground(u-d,v)+eastGateLift(u-d,v,W.ground));
    for(let i=0;i<4;i++)assert.ok(Math.abs(surfaces[i+1]-surfaces[i]-(i<3?.13:0))<.0001);
  }
  const route=huoliTrip(W.roads),d=249,view=huoliView(d,route.length-d);
  const [x,Z]=route.point(d),theta=route.segments.find(s=>s.to>=d).heading-view.pan;
  assert.ok(Math.abs(theta-Math.atan2((a+b)/2-x,Z-z))<.35);
  assert.ok(view.tilt>.04&&view.tilt<.3);
});
