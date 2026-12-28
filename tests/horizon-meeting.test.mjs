import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from '../lib/three.module.min.js';
import * as W from '../world.js';
import raw from '../data/world.json' with {type:'json'};
import compact from '../data/compact.json' with {type:'json'};
import {shoreEntries} from '../shore-towers.js';
import {lobbyIndex} from '../tower-entry.js';
import {southLift} from '../horizon-south.js';
import {returnFace,gardenReturn} from '../horizon-returns.js';
import {parkLift} from '../horizon-parking.js';
import {sideCourt} from '../horizon-side-court.js';
import {courtPoint as p,courtLocal,courtLift,paths,plazaY,meetingFace} from '../horizon-meeting.js';
import {segmentDistance} from '../navigation.js';

W.setData(raw);
W.prepRoads();
const {D,ground,lin}=W;
const estate=W.pts(D.estate[0]),zone=W.pts(D.zones[14][3]);
const homes=shoreEntries({...W,compact:true,tops:[],towerTops:structuredClone(compact)})
  .filter(t=>[6,7].includes(t.lobby.south));
const full=lobbyIndex(D,W.roads,W);
const near=(pt,r)=>Math.min(...r.map((a,i)=>segmentDistance(...pt,a,r[(i+1)%r.length])));
function inside(x,z){
  assert.ok(W.inside(estate,x,z)&&W.inside(zone,x,z)&&W.roadGap(x,z)>.71,[x,z].join());
}

test('the two wings share exactly one edge, clear of the street entrances and inside Tianhu',()=>{
  assert.deepEqual(homes.map(t=>t.name),['6座','7座']);
  assert.deepEqual(homes[0].p.slice(12,14),homes[1].p.slice(3,5).reverse());
  assert.ok(Math.abs((homes[0].lo+homes[1].lo)/2-plazaY)<1e-5);
  for(const [j,{p,name,lobby,lo}] of homes.entries()){
    assert.deepEqual(p,W.pts(D.buildings[1151+j][4]));
    assert.equal(full(1151+j,p,lo).edge,lobby.edge);
    const sides=r=>r.map((_,i)=>meetingFace(name,r,i)).filter(Boolean);
    const types=['court','screened','common'];
    assert.deepEqual(sides(p),j?types.reverse():types);
    assert.equal(returnFace(name,p,lobby.edge),undefined);
    assert.deepEqual(sides(p.toReversed()),[]);
    for(const k of j?[3,4,5,6,7]:[9,10,11,12,13]){
      const changed=structuredClone(p);
      changed[k][0]+=.1;
      assert.deepEqual(sides(changed),[]);
    }
    for(const [i,a]of p.entries())for(let j=0;j<=72;j++){
      const q=a.map((v,k)=>v+(p[(i+1)%p.length][k]-v)*j/72);
      inside(...q);
      assert.ok(near(q,zone)>12.9&&near(q,estate)>28.98);
    }
  }
});

for(const mobile of [false,true])test('one party face and two arcades face the shared court, compact='+mobile,()=>{
  let party=0;
  for(const {p,name,lo,top}of homes){
    let openings=0,windows=0;
    for(let i=0;i<p.length;i++){
      const side=meetingFace(name,p,i);
      if(!side)continue;
      const buf=m=>({quad(a,b,c,d,n){
        if(side==='common'){
          assert.equal(name,'6座');
          party++;
          assert.equal(d[1],top);
        }else if(side==='court'&&m==='plain'&&a[1]<plazaY+1){
          assert.ok([a,b].every(([x,,z])=>courtLocal(x,z)[1]>7.6));
          openings++;
        }else if(m===(mobile?'compactTower':'foyer'))windows++;
      }});
      assert.ok(gardenReturn({ground,lin,buf},name,p,i,lo,top,mobile));
    }
    assert.equal(openings,1);
    assert.equal(windows,mobile?6:90);
  }
  assert.equal(party,1);
});

function model(){
  const walls=[],fits=[],items=[],paving=[];
  let stone=0,blades=0,triangles=0,vents=0,vertices=0;
  sideCourt({...W,walls,fits,V:(...q)=>new T.Vector3(...q),
    box(m,x,y,z,w,h,l,c,a=0){
      for(const i of [-1,1])for(const j of [-1,1])
        inside(x+i*w*.5*Math.cos(a)+j*l*.5*Math.sin(a),z+j*l*.5*Math.cos(a)-i*w*.5*Math.sin(a));
      if(m==='shoreStone')stone++;
      if(c==='#bcb8a6')vents++;
      assert.ok(y+h<73.15&&w>0&&h>0&&l>0);
      triangles+=12;
    },beam(m,a,b){
      for(const {x,z}of [a,b])inside(x,z);
      triangles+=12;
    },solid(x,z,w,d){walls.push([x-w/2,z-d/2,x+w/2,z+d/2])},
    cyl(m,x,y,z,r,h,c,n){inside(x,z);triangles+=4*n},
    buf:()=>({v(x,y,z){inside(x,z);return vertices++},tri(...idx){triangles+=idx.length/3},
      quad(a,b,c,d,n){
        const pts=[a,b,c,d];
        for(const [x,y,z]of pts){inside(x,z);assert.ok(Number.isFinite(y)&&y<73.15)}
        const v=q=>new T.Vector3(...q);
        for(const [q,r] of [[b,c],[c,d]])assert.ok(v(q).sub(v(a)).cross(v(r).sub(v(a))).dot(v(n))>1e-10,[a,n].join());
        if(n[1]===.552)blades++;
        if(n[1]===1&&pts.every(([x,y,z])=>Math.abs(y-ground(x,z)-.067)<.0001)){
          for(const [x,,z]of pts)assert.ok(homes.every(t=>!W.inside(t.p,x,z)));
          paving.push(...a,...b,...c,...a,...c,...d);
        }
        triangles+=2;
      }})},items);
  assert.deepEqual([stone,blades,vents,vertices],[4,112,24,134]);
  assert.ok(triangles<5000,String(triangles));
  assert.equal(fits.length,12);
  for(const [k,x,y,z]of fits){
    inside(x,z);
    assert.ok(k===3&&y-ground(x,z)>5);
  }
  return {walls,items,paving};
}

test('the fork by the palm planter reaches both rear courts with tyre support and room to turn',()=>{
  const {walls,items,paving}=model(),g=new T.BufferGeometry();
  g.setAttribute('position',new T.Float32BufferAttribute(paving,3));
  const mesh=new T.Mesh(g),ray=new T.Raycaster(new T.Vector3(),new T.Vector3(0,-1,0));
  assert.ok(D.items.some(([x,z,k])=>x===13567&&z===4200&&k===0));
  assert.equal(items.filter(v=>v.k===5).length,1);
  for(const {x,z,k,y}of items){
    inside(x,z);
    if(k===5)assert.equal(y,ground(x,z)+parkLift(x,z,ground));
    else assert.equal(courtLift(x,z),0);
  }
  for(const [l,r,a,b]of paths){
    for(let u=l+.015;u<r;u+=.109)for(let d=a+.017;d<b;d+=.086){
      const [x,z]=p(u,d);
      assert.equal(parkLift(x,z,ground),.067);
      ray.ray.origin.set(x,24,z);
      const h=ray.intersectObject(mesh)[0]?.point.y;
      assert.ok(Math.abs(h-ground(x,z)-.067)<.015,[x,z,h].join());
    }
  }
  assert.equal(courtLift(...p(19.903,3.562)),0);
  for(const [u,limit]of [[17.296,10.4],[22.348,7.81]]){
    for(const off of [-.15,0,.15])for(let d=-1.75;d<limit;d+=.06){
      const q=p(u+off,d);
      assert.equal(southLift(homes[0].lobby,...q)||courtLift(...q),.067);
      assert.ok(walls.every(w=>segmentDistance(...q,w.slice(0,2),w.slice(2))>.65));
      assert.ok(items.every(({x,z})=>Math.hypot(x-q[0],z-q[1])>.76));
    }
  }
});
