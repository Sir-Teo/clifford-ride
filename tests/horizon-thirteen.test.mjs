import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from '../lib/three.module.min.js';
import * as W from '../world.js';
import raw from '../data/world.json' with {type:'json'};
import compact from '../data/compact.json' with {type:'json'};
import {shoreEntries} from '../shore-towers.js';
import {towerCourt,courtLift} from '../horizon-courts.js';
import {atriumGarden,aisleEnds,aisleLift,near,far} from '../horizon-thirteen.js';
import {spurs,passage as p,passageHeight,half,depth} from '../horizon-north.js';
import {segmentDistance} from '../navigation.js';
import {parkingHeights} from '../parking-pose.js';

W.setData(raw);
W.prepRoads();
const {ground,lin,D}=W;
const zone=W.pts(D.zones[14][3]),estate=W.pts(D.estate[0]);
const entries=shoreEntries({...W,compact:true,tops:[],towerTops:structuredClone(compact)});
const e=entries.find(t=>t.name==='13座'&&t.floors===17).lobby;
const atrium=W.pts(D.buildings[1141][4]);
const ramp=spurs[1]-half;
const point=(u,d)=>[e.x+u*e.dx-d*e.dz,e.z+u*e.dz+d*e.dx];
function inside(x,z){
  assert.ok(W.inside(zone,x,z)&&W.inside(estate,x,z));
  assert.ok(entries.every(t=>!W.inside(t.p,x,z))&&!W.inside(atrium,x,z));
  assert.ok(W.roadGap(x,z)>1.99);
}
function build(){
  const walls=[],items=[],scooters=[],pave=new W.Buf(),lamps=[],trees=[];
  const crowns=[];
  let triangles=0;
  const buf=m=>({quad(a,b,c,d,n,uv,rgb){
    triangles+=2;
    for(const [x,y,z] of [a,b,c,d]){
      inside(x,z);
      assert.ok(Number.isFinite(y));
    }
    const v=p=>new T.Vector3(...p);
    for(const [q,r] of [[b,c],[c,d]])
      assert.ok(v(q).sub(v(a)).cross(v(r).sub(v(a))).dot(v(n))>1e-8);
    if(m==='pave')pave.quad(a,b,c,d,n,uv,rgb);
    else if(n[1]>.7&&n[1]<1)crowns.push([a,b,c,d,n]);
  }});
  function cyl(m,x,y,z,r,h,c,n){
    assert.ok(Number.isFinite(y+h));
    if(m==='shoreLens')lamps.push([x,z]);
    if(h>2)trees.push([x,z]);
    for(let k=0;k<n;k++)inside(x+r*Math.cos(2*Math.PI*k/n),z+r*Math.sin(2*Math.PI*k/n));
    triangles+=4*n;
  }
  atriumGarden({ground,lin,buf,cyl,walls},e,items,scooters);
  for(const {x,z} of items){
    inside(x,z);
    assert.equal(aisleLift(e,x,z,ground),0);
  }
  assert.equal(lamps.length,1);
  assert.equal(trees.length,5);
  assert.equal(scooters.length,1);
  assert.ok(triangles<730, String(triangles));
  const geometry=new T.BufferGeometry();
  geometry.setAttribute('position',new T.BufferAttribute(pave.P.slice(0,pave.nv*3),3));
  geometry.setIndex(new T.BufferAttribute(pave.I.slice(0,pave.ni),1));
  const mesh=new T.Mesh(geometry),ray=new T.Raycaster(new T.Vector3(),new T.Vector3(0,-1,0));
  return {mesh,walls,crowns,scooter:scooters[0],level(x,z){
    ray.ray.origin.set(x,55,z);
    return ray.intersectObject(mesh)[0]?.point.y;
  }};
}

test('six fieldstones have paired sloping faces that close along a tilted ridge',()=>{
  const {crowns}=build();
  assert.equal(crowns.length,12);
  for(let i=0;i<crowns.length;i+=2){
    const [a,,,d,n]=crowns[i],[A,,,D,N]=crowns[i+1];
    assert.deepEqual(a,D);
    assert.deepEqual(d,A);
    assert.ok(Math.abs(a[1]-d[1])>.03);
    assert.ok(new T.Vector3(...n).dot(new T.Vector3(...N))<.95);
    for(const [q,,r,,normal] of crowns.slice(i,i+2)){
      const v=new T.Vector3(...r).sub(new T.Vector3(...q));
      assert.ok(Math.abs(v.dot(new T.Vector3(...normal)))<1e-7);
    }
  }
});

test('gold scooter has both tyres on the apron above the sloping ground',()=>{
  const {scooter:t,mesh}=build();
  assert.ok(t.c[0]>.9&&t.c[1]>.5&&t.c[2]<.1);
  assert.equal(t.k,5);
  const X=[],Z=[];
  for(const u of [-.414,0,.414])for(const d of [-.97,-.57,.662,.97]){
    const x=t.x+Math.cos(t.s)*u+Math.sin(t.s)*d,z=t.z-Math.sin(t.s)*u+Math.cos(t.s)*d;
    inside(x,z);
    X.push(x);Z.push(z);
  }
  const y=parkingHeights(X,Z,{children:[mesh]},{pave:mesh.material},ground);
  for(const [i,x] of X.entries()){
    const z=Z[i],h=courtLift(e,x,z,ground);
    assert.ok(h>.36&&h<.5);
    assert.ok(Math.abs(ground(x,z)+h-y[i])<.002);
  }
});

test('the seat platform joins the stepped branch and preserves the four post gaps',()=>{
  const {level,walls}=build();
  towerCourt({...W,walls,buf(){return {quad(){}}},box(){},cyl(){}},e,[],[]);
  const [a,b]=aisleEnds(e);
  assert.ok(b-a>2.1);
  function clear(x,z){
    for(const q of walls)
      assert.ok(segmentDistance(x,z,q.slice(0,2),q.slice(2))>.613,[x,z,q].join());
  }
  for(let u=a+.28;u<b-.18;u+=.19){
    const top=d=>{
      const [x,z]=point(u,e.court.a+d);
      return ground(x,z)+courtLift(e,x,z,ground);
    };
    assert.ok(Math.abs(top(.004)-top(-.004))<.002);
  }
  for(const d of [near+.34,(near+far)/2,far-.34]){
    let prev,steps=0;
    for(let s=697.971;s<ramp;s+=.017){
      const [x,z]=p(s,d),y=level(x,z);
      assert.ok(Math.abs(y-ground(x,z)-courtLift(e,x,z,ground))<.002);
      if(prev&&y-prev>.09){
        assert.ok(Math.abs(y-prev-.111)<.0005);
        steps++;
      }
      prev=y;
      if(d===(near+far)/2)clear(x,z);
    }
    assert.equal(steps,2);
    assert.ok(Math.abs(prev-passageHeight(ramp,d,ground))<.001);
  }
  for(const s of [697.789,697.927,698.071]){
    for(let d=8.51;d<11.91;d+=.062){
      const [x,z]=p(s,d);
      assert.ok(Math.abs(level(x,z)-ground(x,z)-courtLift(e,x,z,ground))<.002);
      clear(x,z);
    }
  }
  for(const u of [-2.007,-.669,.669,2.007])
    for(let d=2.28;d<depth;d+=.07){
      const [x,z]=p(spurs[1]+u,d);
      clear(x,z);
      assert.equal(aisleLift(e,x,z,ground),0);
    }
});
