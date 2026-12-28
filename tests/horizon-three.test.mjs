import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from '../lib/three.module.min.js';
import * as W from '../world.js';
import raw from '../data/world.json' with {type:'json'};
import compact from '../data/compact.json' with {type:'json'};
import {shoreEntries} from '../shore-towers.js';
import {lobbyIndex} from '../tower-entry.js';
import {segmentDistance} from '../navigation.js';
import {threeFace,lower,upper,threeLift} from '../horizon-three-plan.js';
import {threeGarden} from '../horizon-three.js';
import {horizonGarden} from '../horizon-west.js';
import {returnFace} from '../horizon-returns.js';
import {parkClears,parkLift,westStation} from '../horizon-parking.js';

W.setData(raw);W.prepRoads();
const {D,ground}=W,p=W.pts(D.buildings[1149][4]),estate=W.pts(D.estate[0]),zone=W.pts(D.zones[14][3]);
const t=shoreEntries({...W,compact:true,tops:[],towerTops:structuredClone(compact)})
  .find(t=>threeFace(t.p,10));
function inside(x,z){
  assert.ok(W.inside(estate,x,z)&&W.inside(zone,x,z),[x,z].join());
}
test('the two court returns, three garden faces and balcony front on 3座 stay inside the two boundaries on the same lobby datum',()=>{
  assert.deepEqual(t.p,p);
  assert.deepEqual([t.name,t.floors,t.lo,t.top,t.lobby.edge],['3座',17,22.95,77.05,9]);
  const e=lobbyIndex(D,W.roads,W)(1149,p,t.lo);
  assert.equal(e.base,t.lo);
  assert.equal(e.edge,t.lobby.edge);
  assert.deepEqual(p.map((_,i)=>returnFace(t.name,p,i)).filter(Boolean),['slit','vent','wing','balconies','arcade','screen']);
  for(const [i,[x,z]]of p.entries()){
    const [X,Z]=p[(i+1)%p.length];
    for(let j=0;j<=100;j++)inside(x+(X-x)*j/100,z+(Z-z)*j/100);
    assert.equal(returnFace('1座',p,i),undefined);
    assert.equal(returnFace('3座',p.toReversed(),i),undefined);
    assert.equal(returnFace('3座',p.with(11,[1272,356.6]),i),undefined);
  }
  for(let s=168;s<207;s+=.05){
    const [x,z,a,b]=W.at(W.roads[241],s);
    for(const t of [-1,1])inside(x+2.3*b*t,z-2.3*a*t);
  }
});
const V=(...v)=>new T.Vector3(...v),walls=[],plants=[],tiles=[],fits=[],steps=[];
let triangles=0,grille=0,rails=0,piers=0,lights=0,vanes=0;
function corners(x,z,w,d,a=0){
  return [[-1,-1],[1,-1],[1,1],[-1,1]].map(([i,j])=>
    [x+i*w*.5*Math.cos(a)+j*d*.5*Math.sin(a),z-i*w*.5*Math.sin(a)+j*d*.5*Math.cos(a)]);
}
const buf=m=>({quad(a,b,c,d,n){
  for(const [x,y,z]of [a,b,c,d]){
    inside(x,z);
    assert.ok(Number.isFinite(y));
  }
  for(const [r,s]of [[b,c],[c,d]])assert.ok(V(...r).sub(V(...a)).cross(V(...s).sub(V(...a))).dot(V(...n))>1e-8);
  triangles+=2;
  if(n[1]===.56)vanes++;
  if(n[1]===1&&a[1]<t.lo-.2&&Math.max(...[a,b,c,d].map(([x,y,z])=>y-ground(x,z)))<.2)
    tiles.push(...a,...b,...c,...a,...c,...d);
}});
const site={...W,V,walls,fits,buf,box(m,x,y,z,w,h,d,c,a){
  for(const q of corners(x,z,w,d,a))inside(...q);
  if(c==='#d1c0a7')steps.push(y+h);
  if(m==='shoreStone')piers++;
  triangles+=12;
},beam(m,a,b,w){
  inside(a.x,a.z);inside(b.x,b.z);
  if(w===.033)grille++;
  if(w===.018)rails++;
  triangles+=12;
},cyl(m,x,y,z,r,h,c,n){
  for(const q of corners(x,z,2*r,2*r))inside(...q);
  if(m==='shoreLens')lights++;
  triangles+=n*4;
},solid(x,z,w,d,a){
  const q=corners(x,z,w,d,a);
  for(const [i,p]of q.entries())walls.push([...p,...q[(i+1)%4]]);
}};
threeGarden(site,plants);
const cost=triangles;
horizonGarden({...site,box(){},cyl(){}},t.lobby,plants,[]);
test('stone piers, open grille, low lights, louvres and six risers under the same roof',()=>{
  assert.ok(cost<3800,String(cost));
  assert.deepEqual([grille,rails,piers,steps.length,lights,fits.length],[14,32,2,6,2,6]);
  assert.ok(vanes>100);
  for(const [k,x,y,z]of fits){
    assert.equal(k,3);
    assert.ok(y>t.lo+6.2&&y<t.lo+15.5);
    inside(x,z);
  }
  assert.ok(Math.abs(steps.at(-1)-t.lo+.031)<.001);
  for(let i=1;i<steps.length;i++)assert.ok(steps[i]-steps[i-1]>.15&&steps[i]-steps[i-1]<.18);
  for(const {x,z}of plants)inside(x,z);
});

test('two separate approaches meet the brick footway and end before the stair and dark opening',()=>{
  const g=new T.BufferGeometry(),ray=new T.Raycaster(V(0,0,0),V(0,-1,0));
  g.setAttribute('position',new T.Float32BufferAttribute(tiles,3));
  const mesh=new T.Mesh(g);
  const items=D.items.filter(([x,z,k])=>k<3&&x>12550&&x<12800&&z>3460&&z<3630)
    .map(([x,z])=>({x:x/10,z:z/10}));
  const all=[...plants,...items];
  for(const {p,mid,half,end,stop}of [lower,upper]){
    for(const o of [-half+.021,-.141,0,.141,half-.021]){
      const u=mid+o,limit=end(u),[s,d]=westStation(...p(u,limit));
      assert.ok(s>188&&s<198&&Math.abs(d+3.586)<1e-6);
      assert.equal(threeLift(...p(u,limit+.001)),0);
      assert.equal(parkLift(...p(u,limit+.001)),.191);
      assert.ok(walls.some(w=>segmentDistance(...p(u,stop),w.slice(0,2),w.slice(2))<.021));
      let last;
      for(let r=stop+.011;r<limit-.001;r+=.041){
        const [x,z]=p(u,r),y=ground(x,z)+parkLift(x,z,ground);
        inside(x,z);
        assert.ok(parkClears({x,z,k:0})&&threeLift(x,z)>.094);
        ray.ray.origin.set(x,25,z);
        const h=ray.intersectObject(mesh)[0]?.point.y;
        assert.ok(Math.abs(h-y)<.009,[u,r,x,z,h,y].join());
        if(last!=null)assert.ok(Math.abs(y-last)<.132*.041);
        last=y;
        if(Math.abs(o)>.15||r<stop+.81)continue;
        assert.ok(all.every(t=>Math.hypot(t.x-x,t.z-z)>.711),[u,r,x,z].join());
        assert.ok(walls.every(w=>segmentDistance(x,z,w.slice(0,2),w.slice(2))>.66));
      }
    }
  }
  g.dispose();mesh.material.dispose();
});
