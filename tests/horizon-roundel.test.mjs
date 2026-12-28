import test from 'node:test';
import assert from 'node:assert/strict';
import raw from '../data/world.json' with {type:'json'};
import * as W from '../world.js';
import * as T from '../lib/three.module.min.js';
import {segmentDistance} from '../navigation.js';
import {centre,radius,roundelGarden,centreline} from '../horizon-roundel.js';
import {northStation,passage as p,passageHeight,spurs,half} from '../horizon-north.js';
import {parkLift,parkClears} from '../horizon-parking.js';

W.setData(raw);
W.prepRoads();
const {ground,D}=W,estate=W.pts(D.estate[0]),zone=W.pts(D.zones[14][3]);
const home=W.pts(D.buildings[1144][4]);
function inside(x,z){
  assert.ok(W.inside(estate,x,z)&&W.inside(zone,x,z)&&!W.inside(home,x,z));
  const [s,t]=northStation(x,z);
  assert.ok(s>=559.4&&s<=581.12&&t<=-3.31+1e-9&&t>=-14.22,[x,z,s,t].join());
}
function garden(){
  const walls=[],deck=[],items=[];
  let slats=0,triangles=0;
  const site={ground,rng:W.rng,walls,lin:W.lin,V:(...q)=>new T.Vector3(...q),
    box(m,x,y,z,w,h,l,c,a=0){
      const u=Math.cos(a),v=Math.sin(a);
      for(const i of [-1,1])for(const j of [-1,1])inside(x+(u*i*w+v*j*l)/2,z+(u*j*l-v*i*w)/2);
      triangles+=12;
    },
    beam(m,a,b){
      inside(a.x,a.z);inside(b.x,b.z);
      assert.ok(a.distanceTo(b)>.1);
      slats++;triangles+=12;
    },
    cyl(m,x,y,z,r,h,c,n){
      for(const i of [-r,r])for(const j of [-r,r])inside(x+i,z+j);
      triangles+=4*n;
    },
    buf:()=>({quad(a,b,c,d,n){
      for(const [x,y,z] of [a,b,c,d]){
        inside(x,z);
        assert.ok(Number.isFinite(y)&&n.every(Number.isFinite));
      }
      triangles+=2;
      if(n[1]===1)deck.push(...a,...b,...c,...a,...c,...d);
    }})
  };
  roundelGarden(site,items);
  const g=new T.BufferGeometry();
  g.setAttribute('position',new T.Float32BufferAttribute(deck,3));
  const m=new T.Mesh(g),ray=new T.Raycaster(new T.Vector3(),new T.Vector3(0,-1,0));
  const height=(x,z)=>{
    ray.ray.origin.set(x,60,z);
    return ray.intersectObject(m)[0]?.point.y;
  };
  return {walls,slats,items,triangles,height};
}

test('the pierced screen and bench fit in the garden without crossing the path',()=>{
  const {items,walls,slats,triangles}=garden();
  assert.equal(slats,38);
  assert.equal(walls.length,18);
  assert.ok(triangles<5500);
  for(const {x,z,k,s} of items){
    inside(x,z);
    if(k===5){
      for(const u of [-.41,.41])for(const v of [-.96,.96]){
        const X=x+Math.cos(s)*u+Math.sin(s)*v,Z=z-Math.sin(s)*u+Math.cos(s)*v;
        assert.ok(Math.hypot(X-centre[0],Z-centre[1])<radius);
      }
    }else assert.equal(parkLift(x,z,ground),0);
  }
  for(const [x,z,k] of D.items)if(k===0||k===1)
    assert.ok(!parkClears({x:x/10,z:z/10,k}));
  for(let s=564.87;s<581.03;s+=.051)for(const offset of [-.29,0,.29]){
    const [x,z]=p(s,centreline(s)+offset);
    const gap=Math.min(...walls.map(q=>segmentDistance(x,z,q.slice(0,2),q.slice(2))));
    assert.ok(gap>.93);
    assert.ok(items.every(t=>t.k===2||Math.hypot(x-t.x,z-t.z)>.78));
  }
});

test('the stone circle and connector match the bicycle floor across the descending bend',()=>{
  const {height}=garden(),[X,Z]=centre;
  const check=(x,z)=>{
    const h=height(x,z),d=parkLift(x,z,ground);
    assert.ok(d>.081&&h>ground(x,z)+.067,[x,z,d,h].join());
    assert.ok(Math.abs(h-ground(x,z)-d)<.03,[x,z,h-ground(x,z)-d].join());
  };
  for(let j=0;j<36;j++)for(let r=.047;r<radius-.008;r+=.164)
    check(X+r*Math.sin(j),Z+r*Math.cos(j));
  const end=spurs[0]-half;
  for(let s=565;s<end-.01;s+=.071)for(const w of [-1.047,-.51,0,.51,1.047])
    check(...p(s,centreline(s)+w));
  for(const d of [9.32,10,11.4]){
    const [x,z]=p(end-.005,d);
    assert.ok(Math.abs(height(x,z)-passageHeight(end,d,ground))<.01);
  }
});
