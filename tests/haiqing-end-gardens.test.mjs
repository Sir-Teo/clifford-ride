import test from 'node:test';
import assert from 'node:assert/strict';
import * as W from '../world.js';
import {endGarden,westCourt,gardenDepth} from '../haiqing-end-gardens.js';
import {haiqingGardens} from '../haiqing-gardens.js';
import {fitHaiqing,haiqingBlocked} from '../haiqing-site.js';
import {hupanEnv} from '../hupan-kit.js';
import {segmentDistance} from '../navigation.js';
import data from '../data/world.json' with {type:'json'};

W.setData(data);
W.prepRoads();
const sites=W.D.haiqing.sites;
const selected=sites.filter(westCourt).map(s=>fitHaiqing(s,W.ground));
const estate=W.pts(data.estate[0]),zone=W.pts(data.zones[3][3]);
const testLocation=(x,z)=>{
  assert.ok(W.inside(estate,x,z)&&W.inside(zone,x,z)&&W.roadGap(x,z)>.9,[x,z].join());
};
const quads={},walls=[],boxes=[];
const nearest=(x,z)=>Math.min(...walls.map(p=>segmentDistance(x,z,p.slice(0,2),p.slice(2))));
for(const s of selected){
  const local=hupanEnv({...W,walls,buf:m=>quads[m]??=new W.Buf(),box:(...p)=>boxes.push(p)},s);
  endGarden(local,s);
}

test('only the two exposed west returns on 469 have the guarded garden fit',()=>{
  assert.deepEqual(selected.map(s=>s.index),[17,28]);
  assert.equal(W.D.zones[3][0],'海晴居');
  assert.equal(walls.length,12);
  for(const s of selected){
    endGarden({},{...s,lane:{...s.lane,c:5}});
    endGarden({},{...s,dir:-s.dir});
    const b=s.depth/2,a=s.width/2-.264;
    for(const side of [-1,1])for(let i=0;i<=64;i++){
      const u=side*a,v=-b-gardenDepth(s)*i/64;
      const x=s.x+s.fz*u+s.fx*v,z=s.z-s.fx*u+s.fz*v;
      assert.ok(nearest(x,z)<.001);
    }
    for(let u=-1.35;u<=1.35;u+=.15)for(let v=b-2.46;v<s.reach;v+=.3)
      assert.ok(nearest(s.x+s.fz*u+s.fx*v,s.z-s.fx*u+s.fz*v)>8);
  }
  for(const [m,buf] of Object.entries(quads)){
    const {P,nv}=buf;
    assert.ok(P.subarray(0,3*nv).every(Number.isFinite),m);
    for(let i=0;i<nv;i++)testLocation(P[3*i],P[3*i+2]);
  }
  assert.equal(quads.walkupIron.nv,24);
  assert.ok(quads.hedge.nv===24&&quads.white.nv>=348);
  for(const [,x,,z,w,h,d,,yaw] of boxes){
    assert.ok(w>0&&h>0&&d>0);
    for(const i of [-.5,.5])for(const j of [-.5,.5])
      testLocation(x+i*w*Math.cos(yaw)+j*d*Math.sin(yaw),z+j*d*Math.cos(yaw)-i*w*Math.sin(yaw));
  }
});

test('the stone bank leaves the west stalls and original paths clear in both directions',()=>{
  const stalls=W.D.bays.filter(([x,z])=>x>=-7850&&x<=-7800&&z>1600&&z<2270);
  assert.ok(stalls.length>=14);
  for(const [X,Z,A] of stalls){
    const c=Math.cos(A/100),s=Math.sin(A/100);
    for(let i=-2.9;i<=2.91;i+=.05)for(const j of [-1.398,1.398]){
      const x=X/10+i*s+j*c,z=Z/10+i*c-j*s;
      assert.ok(nearest(x,z)>.39,[x,z].join());
    }
  }
  const hedges=haiqingGardens(sites,W.roads,W.D.items);
  for(const {x,z,s,k} of hedges)if(x> -780&&x< -757&&z>154&&z<229)
    assert.ok(nearest(x,z)>(k===2?s*.85+.094:.48),[x,z].join());
  for(const [X,Z,size] of [[-7751,1561,75],[-7781,2298,119]]){
    const x=X/10,z=Z/10;
    testLocation(x,z);
    assert.ok(W.D.items.some(t=>t[0]===X&&t[1]===Z&&t[2]===0&&t[3]===size));
    assert.ok(!haiqingBlocked({x,z,k:0,s:size/100}));
    assert.ok(nearest(x,z)>5);
  }
  for(const i of [457,468,469,470]){
    const r=W.roads[i];
    for(let d=0;d<=r.len;d+=.25){
      const [x,z]=W.at(r,d);
      assert.ok(nearest(x,z)>r.w/2+1.66);
    }
  }
});

test('pier necks separate the bands and all eight drain slots clear their plate',()=>{
  for(const s of selected){
    const local=hupanEnv({...W,walls:[]},s),piers=[],metal=[];
    const v=-s.depth/2-gardenDepth(s);
    endGarden({...local,buf:()=>new W.Buf(),
      block:(x,y,z,w,h,d)=>{if(w===d&&z===v)piers.push([x,y,w,y+h])},
      quad:(m,p)=>{if(m==='metal')metal.push(p)}},s);
    assert.equal(piers.length,15);
    for(let i=0;i<piers.length;i+=3){
      const [post,collar,cap]=piers.slice(i,i+3);
      assert.equal(post[0],collar[0]);
      assert.equal(post[0],cap[0]);
      assert.ok(collar[2]>post[2]&&cap[2]>post[2]);
      assert.ok(Math.abs(post[3]-cap[1])<1e-6);
      assert.ok(cap[1]-collar[3]>.15);
    }
    if(s.index!==17)continue;
    const [plate,...slots]=metal.slice(6);
    assert.equal(slots.length,8);
    const [a,b,c]=plate;
    for(const slot of slots)for(const [x,y,z] of slot){
      assert.ok(x>a[0]&&x<c[0]&&z>a[2]&&z<b[2]);
      const surface=a[1]+(b[1]-a[1])*(z-a[2])/(b[2]-a[2]);
      assert.ok(Math.abs(y-surface-.005)<1e-6);
    }
  }
});
