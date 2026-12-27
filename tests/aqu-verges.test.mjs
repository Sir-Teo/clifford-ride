import {test} from 'node:test';
import assert from 'node:assert/strict';
import data from '../data/world.json' with {type:'json'};
import * as W from '../world.js';
import {seg} from '../navigation.js';
import {aquSigns} from '../aqu-ride.js';
import {aquSites,aquDoor,aquPoint} from '../aqu-site.js';
import {fuxiangCorner} from '../aqu-corner.js';
import {palmSeat,vergePlants} from '../aqu-verges.js';

W.setData(data);
W.prepRoads();

function build(compact){
  const cells={},mats={},boxes=[],pots=[],walls=[],signs=[],night=[];
  const env={night,ball:compact?()=>{}:null,D:compact?W.D:undefined,buf:m=>cells[m]??=new W.Buf(),mats,
    ground:W.ground,lin:W.lin,walls,box:(...a)=>boxes.push(a),cyl:(...a)=>pots.push(a),
    sign:(s,x,y,z,yaw,w,h,opt)=>{
      const labels=[],ctx=new Proxy({fillText:t=>labels.push(t)},{get:(v,k)=>v[k]??(()=>{})});
      opt.draw(ctx,w*160,h*160);
      signs.push({x,y,z,yaw,w,h,opt,labels});
    }};
  for(const args of aquSigns)fuxiangCorner(env,...args);
  return {boxes,pots,signs,cells,mats,walls,night};
}

test('Eighth Street has two discs on the same pole facing approaching traffic',()=>{
  const {signs,mats,night}=build(false),[arrow,speed]=signs.filter(t=>t.yaw===-Math.PI/2);
  assert.ok(night.some(([m,a])=>m===mats.aquGlobe&&a>1));
  assert.ok(speed.labels.includes('20'));
  assert.equal(arrow.x,speed.x);
  assert.equal(arrow.z,speed.z);
  assert.ok(speed.y+speed.h/2<arrow.y-arrow.h/2);
  assert.ok([arrow,speed,...signs.filter(t=>t.w>1)].every(t=>t.opt.streetPlate));
});

test('both profiles support the palm and pots and pitch the shield down to the street',()=>{
  for(const compact of [true,false]){
    const {boxes,pots,cells,mats}=build(compact);
    const [X,Y,Z]=palmSeat(W.ground);
    assert.ok(pots.some(([,x,y,z])=>x===X&&y===Y&&z===Z));
    const feet=pots.filter(([m,x,,z])=>m==='plain'&&x>1109&&z< -255&&z> -257)
      .filter(p=>!pots.some(q=>q[1]===p[1]&&q[2]<p[2]));
    assert.equal(feet.length,6);
    for(const [,x,y,z,r] of feet){
      assert.ok(boxes.some(([m,u,v,w,a,b,d])=>m==='kerb'&&Math.abs(v+b-y)<1e-6&&
        Math.abs(x-u)+r<a/2&&Math.abs(z-w)+r<d/2));
    }
    assert.equal(cells.aquCanopy.nv,4);
    const [x,y,z,X1,Y1,Z1]=cells.aquCanopy.P;
    assert.ok(y>Y1&&x===X1&&z<Z1&&Z1-z>1.48);
    assert.ok(Y1>W.ground(X1,Z1)+2.45);
    assert.ok(mats.aquCanopy.transparent&&!mats.aquCanopy.depthWrite);
    for(const {nv,P} of Object.values(cells))assert.ok(P.subarray(0,nv*3).every(Number.isFinite));
  }
});

test('clipped planting follows the signs without closing the paired paths',()=>{
  const {walls,pots}=build(false);
  const sites=aquSites.filter(s=>[399,400,584,585,586].includes(s.index));
  const plants=vergePlants(W.ground);
  assert.equal(plants.filter(t=>t.k===0).length,3);
  const posts=pots.filter(([m])=>m==='metal');
  for(const {x,z,k,y} of plants){
    assert.ok(W.roadGap(x,z)>1);
    if(!k)for(const [,u,,v] of posts)assert.ok(Math.hypot(x-u,z-v)>.6);
    if(k===2)assert.ok(y>W.ground(x,z)&&y<W.ground(x,z)+1.5);
    for(const s of sites)assert.ok(Math.abs(x-s.x-aquDoor(s))>1.1);
  }
  for(const [x,z,X,Z] of walls){
    assert.ok(Math.min(W.roadGap(x,z),W.roadGap(X,Z))>1);
    for(const s of sites){
      const u=aquDoor(s);
      for(let v=10.8;v<s.apron(u);v+=.1)
        assert.ok(seg(...aquPoint(s,u,v),[x,z],[X,Z])[0]>.66);
    }
  }
});
