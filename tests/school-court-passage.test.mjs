import test from 'node:test';
import assert from 'node:assert/strict';
import {Scene,PerspectiveCamera} from '../lib/three.module.min.js';
import data from '../data/world.json' with {type:'json'};
import * as W from '../world.js';
import {internationalDoorWall} from '../international-plan.js';
import {internationalWalk} from '../school-international.js';
import {courtSill,passageFloor,passageClear} from '../school-court-stair.js';
import {academyLift} from '../academy-site.js';
import {courtPaths} from '../school-court-path.js';

W.setData(data);
W.prepRoads();
const sill=courtSill(W.ground),base=31.58,drop=base+.09-sill;

test('the east opening crosses the plaster and plinth in either direction',()=>{
  for(const sign of [-1,1]){
    const a=[334.6,-327],b=[334.6,-350.4],n=[sign,0,0],faces=[];
    const ends=sign>0?[a,b]:[b,a],batch={quad:(...args)=>faces.push(args)};
    for(const [lo,hi] of [[27,base],[base,55]])
      assert.ok(internationalDoorWall(batch,...ends,n,lo,hi,base,'stone',undefined,undefined,W.ground));
    assert.equal(faces.length,6);
    let across=0;
    for(const [l,r,t,u,normal] of faces){
      assert.deepEqual(normal,n);
      assert.ok([l,r,t,u].every(([x])=>x===334.6));
      assert.ok((l[2]-r[2])*sign>0&&t[1]>l[1]);
      if((l[2]+339.35)*(r[2]+339.35)<0){
        assert.ok(Math.abs(Math.abs(l[2]-r[2])-2.3)<1e-6);
        assert.ok(t[1]<sill-.1||l[1]>=sill+2.69);
        across++;
      }
    }
    assert.equal(across,2);
    assert.equal(internationalDoorWall(batch,a,[334.6,-332],n,28,56,base,'stone',
      undefined,undefined,W.ground),false);
  }
});

test('east descent has level treads and a graded exit only on the bottom landing',()=>{
  for(let u=2;u<10.46;u+=.1)
    assert.equal(passageFloor(u,28.67,drop),passageFloor(u,29.44,drop));
  for(let u=11.55;u<13.19;u+=.025){
    const floor=base+.09+passageFloor(u,30.1,drop);
    assert.ok(Math.abs(floor-W.ground(334.6,-327-u)-.044)<.018);
  }
  for(const [u,v] of [[.9,29],[7,27.96],[6,29.85],[11,29.3],[13.57,29],[4.1,27.83]])
    assert.equal(passageClear(u,v,null,drop),false);
  assert.ok(!passageClear(12.35,30,2.79-drop,drop));
});

test('108, the outdoor landing and the corner stay connected with the same walker and camera',()=>{
  const prev=globalThis.document,gradient={addColorStop(){}};
  const g=new Proxy({createLinearGradient:()=>gradient,createRadialGradient:()=>gradient},
    {get:(o,k)=>o[k]??(()=>{})});
  globalThis.document={createElement:()=>({getContext:()=>g})};
  try{
    const scene=new Scene(),wing=internationalWalk(scene,W.ground,true,base);
    wing.update(330,-329,0,0);
    let y=wing.height(0),x=324.44,z=-336.45;
    const path=[[x,-329.26],[333.43,-329.26],[333.43,-339.35],[334.6,-339.35]];
    for(const [X,Z] of [...path,...path.slice(0,-1).reverse(),[324.44,-336.45]]){
      const n=Math.ceil(Math.hypot(X-x,Z-z)/.03);
      for(let j=1;j<=n;j++){
        const a=x+j*(X-x)/n,b=z+j*(Z-z)/n;
        assert.equal(wing.pass(a,b,null,y),true,[a,b,y].join(' '));
        const h=wing.level(a,b,y)??W.ground(a,b)+academyLift(a,b,W.ground);
        assert.ok(Math.abs(y-h)<.019,[a,b,h,y].join(' '));
        assert.ok(wing.pass(a,b,h+1.71));
        y=h;
      }
      x=X;z=Z;
    }
    assert.equal(wing.pass(333.43,-329.26,null,wing.height(1)),false);
    const cam=new PerspectiveCamera(62,1.5,.04,100);
    function enclosed(x,y,z,X,Z){
      cam.position.set(x,y,z);cam.lookAt(X,y,Z);
      return wing.enclosed(cam);
    }
    assert.ok(enclosed(333.77,33.35,-329.37,333.77,-339));
    assert.ok(enclosed(333.79,32.85,-333.2,333.79,-339));
    assert.ok(enclosed(333.43,32.9,-335,300,-335));
    assert.ok(!scene.children.some(o=>o.visible&&/^(Gallery · 2F|10[4568]|International lobby|International atrium)/.test(o.name)));
    assert.ok(!enclosed(332.86,32.11,-339.35,340,-339.35));
    assert.ok(enclosed(333.19,32.14,-339.35,333.19,-329));
  }finally{globalThis.document=prev}
});

test('the paving joins both ends of the rose walk at the correct walking heights',()=>{
  const quads=[];
  courtPaths({ground:W.ground,lin:W.lin,buf:()=>({quad:(...p)=>quads.push(p)})});
  assert.ok(quads.length<125);
  for(const [x,z,h] of [[336.96,-329,.044],[334.64,-339.35,.044],
    [340,-364,.085],[392.2,-377,.085],[395.85,-356,.085],[375,-336.3,.085]]){
    const hit=quads.find(([a,b,c])=>x<=a[0]&&x>=b[0]&&z>=a[2]&&z<=c[2]);
    assert.ok(hit,[x,z].join(' '));
    for(const [u,y,v] of hit.slice(0,4))assert.ok(Math.abs(y-W.ground(u,v)-h)<1e-6);
    assert.equal(academyLift(x,z,W.ground),h);
  }
  for(const x of [339,350,389,396.2,400.45])assert.equal(academyLift(x,-339.35,W.ground),.085);
  assert.equal(academyLift(377,-379,W.ground),.085);
});
