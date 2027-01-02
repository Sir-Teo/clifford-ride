import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync,readdirSync} from 'node:fs';
import data from '../data/world.json' with {type:'json'};
import * as W from '../world.js';
import {climber,smallTree} from '../loose-planting.js';
import {gardenGrowth} from '../cqu-growth.js';
import {cquApproaches,frontLine} from '../cqu-gardens.js';
import {cquPoint} from '../cqu-site.js';

W.setData(data);W.prepRoads();
// Record quads as [material, points].
function env(compact){
  const quads=[];
  return {quads,...W,compact,lin:()=>[1,1,1],mats:{vergeSprays:{},plain:{}},tx:()=>({}),
    cv:()=>[{},new Proxy({},{get:()=>()=>({}),set:()=>true})],
    box(){},cyl(){},buf:m=>({quad:(a,b,c,d)=>quads.push([m,[a,b,c,d]])})};
}
const low=q=>Math.min(...q.map(p=>p[1])),high=q=>Math.max(...q.map(p=>p[1]));
const near=(p,x,z)=>Math.hypot(p[0]-x,p[2]-z);

for(const compact of [false,true])test((compact?'compact':'full')+' · trunks reach the soil and run into the crown',()=>{
  for(let seed=1;seed<60;seed++){
    const e=env(compact),h=2+seed%5*.4;
    smallTree(e,10,3,20,{h,seed,lean:[.2,.1]});
    const wood=e.quads.filter(q=>q[0]==='plain').map(q=>q[1]),leaves=e.quads.filter(q=>q[0]==='vergeSprays').map(q=>q[1]);
    assert.ok(Math.min(...wood.map(low))<3);
    assert.ok(Math.max(...wood.map(high))>Math.min(...leaves.map(low))+.4);
    // No gap anywhere between soil and the lowest leaf.
    for(let y=3;y<Math.min(...leaves.map(low));y+=.1)assert.ok(wood.some(q=>low(q)<=y&&high(q)>=y));
  }
});

for(const compact of [false,true])test((compact?'compact':'full')+' · climbers stand in soil and touch their rail',()=>{
  const e=env(compact),rail=t=>[5+t,2+.1*t,8];
  climber(e,rail,3,[0,1],{soil:.5,seed:7});
  const wood=e.quads.filter(q=>q[0]==='plain').map(q=>q[1]);
  assert.ok(wood.every(q=>low(q)<.5&&q.some(p=>Math.abs(p[1]-rail(p[0]-5)[1])<.1)));
  for(const q of e.quads.filter(q=>q[0]==='vergeSprays').map(q=>q[1]))
    assert.ok(q.some(p=>Math.abs(p[2]-8)<.3&&p[1]<rail(p[0]-5)[1]+.35&&p[1]>.5),'a spray off the fence');
});

test('only rooted plants can hang or stand, and the C区 climbers follow the real rails',()=>{
  const dir=new URL('../',import.meta.url);
  for(const f of readdirSync(dir).filter(f=>f.endsWith('.js')&&f!=='loose-planting.js'))
    assert.ok(!/looseCrown|hang:/.test(readFileSync(new URL(f,dir),'utf8')),f);
  const e=env(false);gardenGrowth(e);
  const wood=e.quads.filter(q=>q[0]==='plain').map(q=>q[1]),sites=W.D.cqu.sites;
  const thin=wood.filter(q=>near(q[0],q[1][0],q[1][2])<.033);
  assert.ok(thin.length>100);
  for(const q of thin){
    const top=q[2],s=sites.find(s=>Math.abs(top[0]-s.x)<s.width/2+.2&&Math.abs((top[2]-s.z-(top[0]-s.x)*s.slope)*s.side-11.5)<4);
    if(!s||top[1]-q[0][1]>3.2)continue;
    const {gate}=cquApproaches(sites,W.ground).entries.find(e=>e.s===s),u=top[0]-s.x,F=frontLine(s,gate,W.ground,Math.sign(u));
    if(Math.abs(cquPoint(s,u,F.v)[1]-top[2])>.12)continue;
    assert.ok(Math.abs(top[1]-F.coping(u)-F.rail)<.12,'stem ends '+(top[1]-F.coping(u)-F.rail));
  }
});
