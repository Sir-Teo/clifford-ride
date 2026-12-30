import assert from 'node:assert/strict';
import test from 'node:test';
import * as W from '../world.js';
import data from '../data/world.json' with {type:'json'};
import roofs from '../data/compact.json' with {type:'json'};
import {compactLuyi,rowWall} from '../luyi-compact.js';
import {luyiSiteIndex} from '../luyi-site.js';
import {eastEnds} from '../luyi-ends.js';
import {eastWalk} from '../luyi-east-parking.js';
import {qingluPlan} from '../qinglu-elevation.js';

W.setData(data);
W.prepRoads();
const full=luyiSiteIndex(W.D,W),compact=compactLuyi(roofs,W);
const homes=Array.from(full.values()).filter(t=>t.eastEnd);
const zone=data.zones.find(([s])=>s==='祈福新邨绿怡居');
const polys=[data.estate[0],zone[3]].map(r=>W.pts(r));
const check=([x,y,z])=>{
  assert.ok(Number.isFinite(y)&&W.roadGap(x,z)>.57,[x,y,z].join());
  for(const p of polys)assert.ok(W.inside(p,x,z));
};

test('twenty matching end walls replace only the avenue windows, in both profiles',()=>{
  assert.deepEqual(homes.map(t=>t.eastEnd.id),
    [492,496,500,504,528,532,553,555,601,613,632,644,653,672,693,712,733,752,777,806]);
  let n=0;
  for(const [roof,t] of compact.houses){
    if(!t.eastEnd)continue;
    const {id,x,z,X,Z,i,partner}=t.eastEnd;
    assert.deepEqual(t,full.get(W.D.buildings[id]));
    assert.deepEqual([roof.p[i],roof.p[i+1]],[[x,z],[X,Z]]);
    assert.equal(homes.find(q=>q.eastEnd.id===partner).eastEnd.partner,id);
    assert.ok(roof.top-t.base>13.175);
    for(const [u,v] of roof.p)for(const p of polys)assert.ok(W.inside(p,u,v));
    assert.equal(rowWall(t,i,12),null);
    assert.ok(rowWall({...t,eastEnd:null},i,12));
    const plan=qingluPlan(roof.p,{luyi:t});
    assert.equal(plan.filter(q=>q.endWall).length,id===496?2:1);
    if(id===496){
      assert.equal(rowWall(t,2,1),null);
      assert.ok(plan[2].cells.every(c=>c==='solid'));
    }
    assert.ok(plan[i].endWall&&plan[i].cells.every(c=>c==='solid'));
    assert.ok(plan[t.door.edge].cells.includes('stair'));
    n++;
  }
  assert.equal(n,20);
  const roads=W.D.roads.slice();
  roads[580]=data.roads[579];
  assert.ok(![...luyiSiteIndex({...W.D,roads},W).values()].some(t=>t.eastEnd));
  const buildings=W.D.buildings.slice();
  const b=buildings[752]=buildings[752].slice();
  b[4]=b[4].slice();
  b[4][4]--;
  assert.ok(!luyiSiteIndex({...W.D,buildings},W).get(b)?.eastEnd);
});

test('80 end windows, 14 corner lights, paired red discs, open leaves and ten solid screens stay on the site',()=>{
  const lights=new Set(),screens=[],fits=[];
  let faces=0,boxes=0,red=0,oblique=0;
  eastEnds({ground:W.ground,fits,buf:m=>({quad(a,b,c,d,n,uv,tint,id){
    for(const p of [a,b,c,d])check(p);
    const [x,y,z]=b.map((v,j)=>v-a[j]),[X,Y,Z]=c.map((v,j)=>v-a[j]);
    assert.ok((y*Z-z*Y)*n[0]+(z*X-x*Z)*n[1]+(x*Y-y*X)*n[2]>0,[m,a,b,c].join());
    if(m==='dquPane'){
      assert.ok(Number.isInteger(id)&&!lights.has(id));
      lights.add(id);
    }
    if(tint[0]===.579)red++;
    if(Math.abs(n[2])>.55&&Math.abs(n[2])<.7)oblique++;
    faces++;
  }}),box(m,x,y,z,w,h,d,t,a){
    for(const u of [-w/2,w/2])for(const v of [-d/2,d/2])
      check([x+u*Math.cos(a)+v*Math.sin(a),y,z+v*Math.cos(a)-u*Math.sin(a)]);
    if(m==='hedge')assert.ok(y<W.ground(x,z)&&y+h>W.ground(x,z)+.5);
    boxes++;
  },solid:(...b)=>screens.push(b)},homes);
  assert.deepEqual([lights.size,red,oblique,screens.length],[94,18,40,10]);
  assert.equal(fits.length,6);
  for(const [k,x,y,z] of fits){
    assert.equal(k,3);
    check([x,y,z]);
    assert.ok(x>87.9&&x<95.1&&z>74&&z<74.3);
  }
  assert.ok(faces*4+boxes*24<16000,[faces,boxes].join());
  for(const [x,z,w,d,a] of screens){
    assert.ok(w>4.39&&w<4.71);
    assert.ok(homes.every(({door:e})=>Math.abs(e.z-z)>w/2+3));
    for(const v of [-1,1])check([x+v*w/2*Math.cos(a),0,z-v*w/2*Math.sin(a)]);
  }
});

test('walkers and standing pairs keep the west pavement past all end gardens and three lamp posts',()=>{
  const r=W.roads[580];
  const lamps=W.D.items.filter(([x,z,k])=>k===3&&x===955&&z>=-2420&&z<145);
  assert.equal(lamps.length,3);
  assert.ok(!eastWalk({...r,i:581},4)&&!eastWalk(r,88)&&!eastWalk(r,-595));
  for(let z=-242;z<14;z+=.1){
    const {offset,turn,mix}=eastWalk(r,z);
    assert.equal(mix,1);
    for(const i of [0,1,-1]){
      const X=100.5+Math.min(z+212.6,0)*.5/30.9-offset+i*turn;
      for(const Z of [z-.42,z+.42]){
        assert.ok(offset-turn>=4.83);
        for(const {eastEnd:e} of homes)if(Z>=e.Z-.4&&Z<=e.z+.4)
          assert.ok(X-Math.max(e.x,e.X)>.89,[X,Z,e.id].join());
        for(const [x,v] of lamps)assert.ok(Math.hypot(X-x/10,Z-v/10)>.46,[X,Z].join());
      }
    }
  }
});
