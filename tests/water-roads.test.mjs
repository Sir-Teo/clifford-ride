import assert from 'node:assert/strict';
import test from 'node:test';
import * as W from '../world.js';
import data from '../data/world.json' with {type:'json'};
import {roadIndex,waterIndex} from '../navigation.js';
import {drivingWater} from '../player-drive.js';
import {gardenBridge} from '../lake-garden-entry.js';
import {Vector3} from '../lib/three.module.min.js';

W.setData(data);
W.prepRoads();
const water=data.water.map(([y,p,holes])=>{
  const o=W.pts(p),xs=o.map(a=>a[0]),zs=o.map(a=>a[1]);
  return {o,y:y/100,h:holes.map(W.pts),b:[Math.min(...xs),Math.max(...xs),Math.min(...zs),Math.max(...zs)]};
});
const waterAt=waterIndex(water,W.inside);
const {nearRoad}=roadIndex(W.roads);
const blocked=drivingWater({ground:W.ground,waterAt},nearRoad);

test('water cells preserve the shoreline and dry islands at vertices and between them',()=>{
  const direct=(x,z)=>water.find(({b,o,h})=>x>b[0]&&x<b[1]&&z>b[2]&&z<b[3]&&
    W.inside(o,x,z)&&!h.some(p=>W.inside(p,x,z)))??null;
  const check=(x,z)=>assert.equal(waterAt(x,z),direct(x,z));
  for(const w of water)for(const p of [w.o,...w.h])for(const [x,z] of p){
    check(x,z);check(x-.1,z+.1);check(x+.1,z-.1);
  }
  for(let x=-2352;x<2256;x+=24)for(let z=-1920;z<1920;z+=24)check(x,z);
});

test('the raised lanes clear their water polygons in both directions, open water stays blocked',()=>{
  for(const [id,start,end] of [[717,8,38],[163,415,490],[237,106,160]]){
    let wet=0;
    for(let d=start;d<end;d+=.1){
      const [x,z,u,v]=W.at(W.roads[id],d);
      for(const o of [-1.4,0,1.4]){
        const X=x-o*v,Z=z+o*u;
        if(waterAt(X,Z))wet++;
        assert(!blocked(X,Z),[id,d,o]);
      }
    }
    assert(wet>180);
  }
  const [x,z,u,v]=W.at(W.roads[717],21);
  assert(waterAt(x,z));
  for(const side of [-1,1]){
    const X=x-side*3.3*v,Z=z+side*3.3*u;
    assert(waterAt(X,Z));
    assert(blocked(X,Z));
  }
  assert(blocked(300,600));
  assert(drivingWater({waterAt,ground:()=>0},nearRoad)(x,z));
  assert(drivingWater({waterAt,ground:W.ground},()=>null)(x,z));
});

test('both bridge rails climb with the deck and end before the path landing',()=>{
  const beams=[],posts=[],walls=[];
  gardenBridge({ground:W.ground,lin:W.lin,buf:()=>new W.Buf(),box(){},walls,V:(...v)=>new Vector3(...v),
    beam:(m,a,b)=>beams.push([a,b]),cyl:(m,x,y,z)=>posts.push([x,z])});
  assert.equal(walls.length,4);
  assert.equal(beams.length,4);
  for(const [a,b] of beams){
    assert(b.y-a.y>3.8&&b.x<534);
    for(let i=0;i<=30;i++){
      const {x,y,z}=a.clone().lerp(b,i/30);
      assert(Math.abs(y-W.ground(x,z)-(y-W.ground(x,z)>1?1.221:.57))<.001);
    }
  }
  assert.equal(posts.length,4);
  assert(Math.abs(Math.hypot(posts[0][0]-posts[2][0],posts[0][1]-posts[2][1])-4.78)<.001);
});
