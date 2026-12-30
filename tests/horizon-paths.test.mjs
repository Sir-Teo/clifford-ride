import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from '../lib/three.module.min.js';
import * as W from '../world.js';
import raw from '../data/world.json' with {type:'json'};
import compact from '../data/compact.json' with {type:'json'};
import {shoreEntries} from '../shore-towers.js';
import {segmentDistance} from '../navigation.js';
import {parkLift,parkCut,parkClears} from '../horizon-parking.js';
import {passage as p,passageHeight,northGaps,northStation,spurs,half,depth} from '../horizon-north.js';
import {northPaths} from '../horizon-paths.js';

W.setData(raw);
W.prepRoads();
const {D,ground}=W;
const roofs=[1141,1144,1145,1146,1147].map(i=>W.pts(D.buildings[i][4]));
const estate=W.pts(D.estate[0]),zone=W.pts(D.zones[14][3]);
function inside(x,z){
  assert.ok(W.inside(estate,x,z)&&W.inside(zone,x,z),[x,z].join());
  assert.ok(!roofs.some(q=>W.inside(q,x,z)),[x,z].join());
}

test('ten openings meet the four halls, four smaller paths and both bollarded mouths',()=>{
  const towers=shoreEntries({...W,compact:true,tops:[],towerTops:structuredClone(compact)})
    .filter(t=>t.lobby.north||t.lobby.east&&t.lobby.name==='10座');
  assert.equal(towers.length,4);
  const matched=new Set(),cut=W.kerbCuts([]);
  for(const {lobby:e} of towers){
    const c=e.court;
    const paths=[e.outline];
    if(c){
      paths.push([[c.m-.86,c.edge[0]],[c.m+.86,c.edge[1]]]);
      if(c.walk)paths.push([[20.876,c.walk[0]],[22.796,c.walk[1]]]);
    }
    for(const path of paths){
      for(const [u,d] of path){
        const x=e.x+e.dx*u-e.dz*d,z=e.z+e.dz*u+e.dx*d;
        inside(x,z);
        const [s]=northStation(x,z);
        const gap=northGaps.find(([a,b])=>s>a+.084&&s<b-.084);
        assert.ok(gap,[e.name,s].join());
        assert.ok(parkCut(x,z,241)&&cut(x,z,W.roads[241],.1));
        assert.ok(Math.abs(parkLift(x,z,ground)-.1)<.009);
        matched.add(gap);
      }
    }
  }
  assert.equal(matched.size,8);
  const openings=northGaps.filter(g=>!matched.has(g));
  assert.equal(openings.length,2);
  for(const [i,[a,b]] of openings.entries()){
    assert.equal((a+b)/2,spurs[i]);
    for(let s=a+.001;s<b;s+=.17){
      const [x,z]=p(s,2.32);
      assert.ok(parkCut(x,z,241)&&!parkCut(x,z,240));
      assert.ok(parkLift(x,z,ground)>.12);
    }
  }
});

function features(){
  const walls=[],deck=[],posts=[],supports=[],grates=[],caps=[];
  function corners(x,z,w,l,a=0){
    const c=Math.cos(a),s=Math.sin(a);
    return [-1,1].flatMap(u=>[-1,1].map(v=>[x+.5*(w*c*u+l*s*v),z+.5*(l*c*v-w*s*u)]));
  }
  const plants=northPaths({
    ground,walls,rng:W.rng,lin:W.lin,V:(...a)=>new T.Vector3(...a),
    box(m,x,y,z,w,h,l,c,a){for(const q of corners(x,z,w,l,a))inside(...q)},
    cyl(m,x,y,z,r,h){
      if(r===.036&&h===.026)caps.push([x,z,y-.714]);
      if(r===.038&&h>3)supports.push([x,z]);
      for(const q of corners(x,z,r*2,r*2))inside(...q);
    },
    solid(x,z,w,l,a){
      if(w===.072&&l===.072)posts.push([x,z]);
      const [a1,b,c,d]=corners(x,z,w,l,a);
      walls.push([...a1,...b],[...b,...d],[...d,...c],[...c,...a1]);
    },
    beam(m,a,b){inside(a.x,a.z);inside(b.x,b.z)},
    buf:m=>({
      quad(a,b,c,d){
        for(const [x,y,z] of [a,b,c,d]){
          inside(x,z);
          if(m==='kerb')grates.push([x,y,z]);
          if(m==='pave')assert.ok(y>ground(x,z)+.045);
        }
        if(m==='pave')deck.push(...a,...b,...c,...a,...c,...d);
      },
      v(x,y,z){inside(x,z);return 0},tri(){}
    })
  });
  return {walls,deck,posts,supports,plants,caps,grates};
}

test('five steel posts at each entrance leave four clear lines for bicycles',()=>{
  const {walls,plants,posts,supports,caps,grates}=features();
  assert.equal(posts.length,10);
  assert.equal(supports.length,4);
  for(const {x,z} of plants)inside(x,z);
  assert.equal(caps.length,10);
  for(const [i,[x,z]] of posts.entries()){
    const [X,Z,y]=caps[i];
    assert.ok(Math.abs(y-ground(x,z)-parkLift(x,z,ground))<.00001);
    const [s,t]=northStation(x,z),[S,T]=northStation(X,Z);
    assert.ok(Math.abs(t-T)<.001&&Math.abs(s-S-(i===5?.166:0))<.001);
  }
  const pair=grates.filter(([x,,z])=>northStation(x,z)?.[0]>701);
  assert.equal(pair.length,8);
  for(const [x,y,z] of pair)assert.ok(Math.abs(y-ground(x,z)-parkLift(x,z,ground)-.012)<.0001);
  for(const s of spurs){
    for(const u of [-2.007,-.669,.669,2.007]){
      for(let d=2.28;d<depth;d+=.072){
        const [x,z]=p(s+u,d);
        inside(x,z);
        assert.ok(parkClears({x,z,k:0}));
        assert.ok(Math.min(...walls.map(q=>segmentDistance(x,z,q.slice(0,2),q.slice(2))))>.607);
        assert.ok(plants.every(t=>t.k===2||Math.hypot(t.x-x,t.z-z)>.68));
      }
    }
  }
  for(const [x,z,k] of D.items){
    if(k===2)continue;
    const q=northStation(x/10,z/10);
    assert.ok(!q||q[1]>=-2||q[1]< -depth||spurs.every(s=>Math.abs(s-q[0])>half));
  }
});

test('the descending decks cover the ground at the edge of the metre mesh',()=>{
  const {deck}=features(),g=new T.BufferGeometry();
  g.setAttribute('position',new T.Float32BufferAttribute(deck,3));
  const mesh=new T.Mesh(g),ray=new T.Raycaster(new T.Vector3(),new T.Vector3(0,-1,0));
  let max=0;
  for(const s of spurs)for(const u of [-2.91,-2.007,-.669,.669,2.007,2.91]){
    for(let d=2.276;d<=depth;d+=.079){
      const [x,z]=p(s+u,d),y=passageHeight(s+u,d,ground);
      assert.ok(Math.abs(ground(x,z)+parkLift(x,z,ground)-y)<.00001);
      max=Math.max(max,y-ground(x,z));
      assert.ok(Math.abs(y-passageHeight(s+u,d+.01,ground))<.002);
      ray.ray.origin.set(x,55,z);
      const h=ray.intersectObject(mesh)[0]?.point.y;
      assert.ok(h>ground(x,z)+.025&&Math.abs(h-y)<.024,[s,u,d,y,h].join());
    }
  }
  assert.ok(max>.61&&max<.68);
});
