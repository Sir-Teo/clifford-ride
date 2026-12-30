import test from 'node:test';
import assert from 'node:assert/strict';
import * as W from '../world.js';
import data from '../data/world.json' with {type:'json'};
import {eastGateLift} from '../huoli2-gate.js';
import {huoliVerge,bankFront} from '../huoli2-bank.js';

W.setData(data);W.prepRoads();
const lift=(x,z)=>eastGateLift(x,z,W.ground);
test('Only the west bank of 332 opens onto the post office drive',()=>{
  const cut=W.kerbCuts([]),road=W.roads[332];
  for(let z=-765.5;z<=-756.5;z++){
    assert.ok(cut(223,z,road,-.05));
    assert.equal(lift(223,z),.254);
    assert.ok(!cut(230.8,z,road,-.05));
  }
  for(const z of [-767,-747.5])assert.ok(!cut(223,z,road,-.05));
});

test('Clear passage from the west kerb to the landing by the south steps',()=>{
  const walls=[];
  let boxes=0,quads=0;
  bankFront({ground:W.ground,lin:W.lin,buf:()=>({quad(){quads++}}),
    box(){boxes++},sign(){},solid:(...args)=>walls.push(args)});
  assert.ok(12*boxes+2*quads<=1200);
  const items=[{k:4,x:224.1,z:-761.5},...Array.from({length:31},(_,i)=>({k:i<10?i%2:2,x:212,z:-745}))];
  huoliVerge(items);
  assert.equal(items.filter(t=>t.k===5).length,8);
  assert.ok(items.every(t=>t.x<222||t.z> -755));
  const route=[[223,-759.45],[213.1,-759.45],[213.1,-728.35],[208.38,-728.35],
    [208.41,-732],[208.87,-739.6],[209.14,-749.01],[204.3,-749.01]];
  let y;
  for(let i=1;i<route.length;i++){
    const [a,b]=route[i-1],[c,d]=route[i],n=Math.ceil(Math.hypot(c-a,d-b)/.25);
    for(let j=0;j<=n;j++){
      const x=a+(c-a)*j/n,z=b+(d-b)*j/n,h=W.ground(x,z)+lift(x,z);
      assert.ok(lift(x,z)>.1);
      if(y!=null)assert.ok(Math.abs(h-y)<.16,[x,z,h,y]);
      y=h;
      for(const [u,v,w,l] of walls)assert.ok(Math.abs(u-x)>w/2+.36||Math.abs(z-v)>l/2+.36,[u,v,x,z]);
      for(const t of items)assert.ok(Math.hypot(t.x-x,t.z-z)>1.5,[x,z,t.x,t.z]);
    }
  }
});

test('the post office and bank names each have their own aligned translation on the shared sign',()=>{
  const labels=[];
  bankFront({ground:W.ground,lin:W.lin,buf:()=>({quad(){}}),box(){},solid(){},
    sign(...args){args.at(-1).draw({save(){},restore(){},scale(){},fillRect(){},
      fillText(...text){labels.push(text)}},1178,124)}});
  assert.deepEqual(labels.map(([t])=>t),['中国邮政','CHINA POST','中国邮政储蓄银行','POSTAL SAVINGS BANK OF CHINA']);
  for(const i of [0,2]){
    assert.equal(labels[i][1],labels[i+1][1]);
    assert.ok(labels[i][2]<labels[i+1][2]);
  }
});
