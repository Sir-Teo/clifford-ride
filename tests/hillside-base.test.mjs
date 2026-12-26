import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import * as W from '../world.js';
import {cuiyiIndex} from '../cuiyi-site.js';
import {qingyiSite} from '../qingyi-site.js';
import {diewuSite} from '../diewu-site.js';
import {planDiewuDoors} from '../diewu-doors.js';
import {walkupPlan} from '../diewu-elevation.js';
import {qingluPlan} from '../qinglu-elevation.js';
import {hillsideBase} from '../hillside-base.js';

function draw(ground,a,b,hi,elevation){
  const quads=[],buf=material=>({quad:(...args)=>quads.push({material,p:args.slice(0,4),n:args[4]})});
  hillsideBase({ground,buf,lin:W.lin},{a,b,hi,elevation,stone:W.lin('#dad7ce')});
  return quads;
}

test('the raised strip and louvers stop short of stairs, short faces and rising ground',()=>{
  const wall=ground=>draw(ground,[0,0],[15,0],10,
    {cells:['window','window','stair','window','window'],sideDoor:2});
  assert.deepEqual(wall(()=>8.8),[]);
  assert.deepEqual(draw(()=>3,[0,0],[.35,0],10,{cells:['solid'],sideDoor:-1}),[]);
  const quads=wall(x=>x>11?9.1:6);
  assert.ok(quads.some(q=>q.material==='metal'));
  for(const {material,p} of quads){
    assert.ok(p.every(([x])=>x<=5.85)||p.every(([x])=>x>=9.15));
    if(material==='metal')assert.ok(p.every(([x])=>x<11));
  }
});

test('foundation trim follows the real walk-up slopes below each occupied floor',t=>{
  W.setData(JSON.parse(readFileSync(new URL('../data/world.json',import.meta.url))));
  W.prepRoads();
  const {D,roads,ground}=W,pairs=cuiyiIndex(D.buildings,roads);
  const tops=D.buildings.flatMap((b,index)=>{
    const pair=pairs.get(b);
    if(pair&&pair.owner!==b)return [];
    const p=pair?.p||W.pts(b[4]),cuiyi=pair?.site,qingyi=qingyiSite(b,roads),diewu=diewuSite(b);
    if(!cuiyi&&!qingyi&&!diewu)return [{p}];
    if(p.reduce((s,[x,z],i)=>{const [u,v]=p[(i+1)%p.length];return s+x*v-z*u},0)>0)p.reverse();
    const heights=p.flatMap(([x,z],i)=>{
      const [u,v]=p[(i+1)%p.length],steps=Math.ceil(Math.hypot(u-x,v-z)/2);
      return Array.from({length:steps},(_,j)=>ground(x+(u-x)*j/steps,z+(v-z)*j/steps));
    });
    return [{p,index,cuiyi,qingyi,diewu,lo:Math.max(...heights)+.25,min:Math.min(...heights)}];
  });
  planDiewuDoors(tops,{ground,roadGap:W.roadGap,items:D.items});
  const seen=new Set();
  let surfaces=0,metal=0;
  for(const site of tops){
    const {p,diewu,walkup,lo:hi,min,index}=site;
    if(index==null||hi-min<=1.25)continue;
    const plans=diewu?walkupPlan(p,diewu,walkup):qingluPlan(p,site);
    p.forEach((a,i)=>{
      const b=p[(i+1)%p.length],L=Math.hypot(b[0]-a[0],b[1]-a[1]);
      for(const {material,p:points,n} of draw(ground,a,b,hi,plans[i])){
        seen.add(index);
        surfaces++;
        assert.ok(material==='plain'||material==='metal');
        if(material==='metal')metal++;
        assert.ok(Math.abs(Math.hypot(...n)-1)<.001);
        for(const [x,y,z] of points){
          const depth=((z-a[1])*(b[0]-a[0])-(x-a[0])*(b[1]-a[1]))/L;
          assert.ok(depth>0&&depth<.09&&y<hi);
          if(material==='metal')assert.ok(y>ground(x,z)+.3);
          if(walkup?.edge===i)assert.ok(Math.hypot(x-walkup.x,z-walkup.z)>1.64);
        }
      }
    });
  }
  assert.ok(seen.size>110&&seen.has(49)&&seen.has(454));
  assert.ok(metal>0&&surfaces<15000);
  t.diagnostic(`${seen.size} blocks, ${surfaces*2} triangles, ${metal} metal faces`);
});
