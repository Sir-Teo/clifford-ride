import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import * as W from '../world.js';
import {diewuSite} from '../diewu-site.js';
import {planDiewuDoors} from '../diewu-doors.js';
import {walkupPlan} from '../diewu-elevation.js';
import {kangyiVerge} from '../kangyi-verge.js';

test('fences on the twenty-one paired entrances follow the slopes without crossing paths or planted trees',()=>{
  const data=JSON.parse(readFileSync(new URL('../data/world.json',import.meta.url)));
  W.setData(data);
  W.prepRoads();
  const {ground,roadGap,rng}=W;
  const tops=data.buildings.map(b=>{
    const p=W.pts(b[4]),diewu=diewuSite(b);
    if(!diewu)return {p};
    if(p.reduce((sum,[x,z],i)=>{
      const [X,Z]=p[(i+1)%p.length];
      return sum+x*Z-X*z;
    },0)>0)p.reverse();
    let hi=-Infinity;
    for(let i=0;i<p.length;i++){
      const [x,z]=p[i],[X,Z]=p[(i+1)%p.length],n=Math.ceil(Math.hypot(X-x,Z-z)/2);
      for(let j=0;j<n;j++)hi=Math.max(hi,ground(x+(X-x)*j/n,z+(Z-z)*j/n));
    }
    return {p,diewu,lo:hi+.25};
  });
  const items=data.items,blocked=planDiewuDoors(tops,{ground,roadGap,items});
  let sites=0,fences=0,green=0,triangles=0;
  for(const {p,diewu,walkup:e} of tops){
    if(!e||!walkupPlan(p,diewu,e)[e.edge].kangyiCentre)continue;
    const {x,z,dx,dz}=e;
    const nearby=tops.filter(t=>t.p.some(([a,b])=>Math.abs(a-x)<50&&Math.abs(b-z)<50));
    const indoors=(a,b)=>nearby.some(t=>W.inside(t.p,a,b));
    const trees=items.filter(([a,b,k])=>k<=1&&Math.abs(a/10-x)<16&&Math.abs(b/10-z)<16
      &&!blocked({x:a/10,z:b/10,k}));
    const walls=[],mesh={},buf=k=>(mesh[k]??=new W.Buf());
    kangyiVerge(e,{ground,roadGap,indoors,items,blocked,buf,walls,rng});
    sites++;
    fences+=walls.length;
    if(mesh.hedge.ni)green++;
    assert.equal(mesh.walkupIron.nv,4*walls.length);
    for(const [a,b,u,v] of walls){
      // Collision lines and visible rails stay on one side of the entrance.
      const at=(X,Z)=>(X-x)*dx+(Z-z)*dz;
      assert.ok(at(a,b)*at(u,v)>0&&Math.min(Math.abs(at(a,b)),Math.abs(at(u,v)))>1.66);
    }
    for(const batch of Object.values(mesh)){
      triangles+=batch.ni/3;
      for(let i=0;i<batch.nv;i++){
        const [a,y,b]=batch.P.subarray(3*i,3*i+3);
        assert.ok(Number.isFinite(y)&&Math.abs((a-x)*dx+(b-z)*dz)>1.35);
        assert.ok(!indoors(a,b)&&roadGap(a,b)>.2);
        assert.ok(trees.every(([X,Z])=>Math.hypot(a-X/10,b-Z/10)>.26));
      }
    }
  }
  assert.equal(sites,21);
  assert.equal(fences,102+34+16+8);
  assert.equal(green,16);
  assert.ok(triangles<19000);
});
