import test from 'node:test';
import assert from 'node:assert/strict';
import * as W from '../world.js';
import data from '../data/world.json' with {type:'json'};
import {lakeFloor,lakePaving,lakePlants,bankLimits} from '../lake-walk.js';
import {ringWalk} from '../lake-ring-walk.js';
import {southClearing} from '../lake-south.js';

W.setData(data);
W.prepRoads();
const [height,outline]=data.water.find(q=>q[3]==='祈福湖');
const lake={o:W.pts(outline)},level=height/100;
const floor=(x,z)=>lakeFloor(x,z,W.ground,level);

test('southwest entrance joins 环湖西路, the old path junction and the western promenade',()=>{
  const cut=W.kerbCuts([[2422,8260]]);
  const road=W.roads[621];
  assert.ok(cut(242.17,826,road,0));
  assert.ok(Math.abs(floor(242.17,826)-W.ground(242.17,826)-W.roadY(road.c))<.001);
  const items=data.items.map(([x,z,k,s])=>({x:x/10,z:z/10,k,s:s/100}))
    .filter(t=>t.x>238&&t.x<289&&t.z>803&&t.z<837);
  lakePlants(items,W.ground,level,bankLimits(lake,W.roads[718]),W.roads,lake);
  const trunks=items.filter(t=>t.k<2);
  assert.ok(trunks.length>10);
  for(const t of trunks)assert.ok(!ringWalk(t.x,t.z,.8),[t.x,t.z].join());
  const route=[[242.17,826],W.roads[714].p[0],[261,822.7],[273,823],[283,817]];
  for(let i=1;i<route.length;i++){
    const [u,v]=route[i-1],[a,b]=route[i],d=Math.hypot(a-u,b-v)/48;
    let y=floor(u,v);
    for(let j=1;j<=48;j++){
      const x=u+(a-u)*j/48,z=v+(b-v)*j/48;
      assert.ok(lakePaving(x,z)&&!W.inside(lake.o,x,z)&&!southClearing(x,z,.8));
      assert.ok(Math.abs(floor(x,z)-y)<d*.14);
      y=floor(x,z);
      for(const t of trunks)assert.ok(Math.hypot(t.x-x,t.z-z)>1.6);
    }
  }
});
