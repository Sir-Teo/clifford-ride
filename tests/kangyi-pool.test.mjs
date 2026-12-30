import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from '../lib/three.module.min.js';
import * as W from '../world.js';
import data from '../data/world.json' with {type:'json'};
import {kangyiPool} from '../kangyi-pool.js';

W.setData(data);
W.prepRoads();
const estate=W.pts(data.estate[0]),garden=W.pts(data.zones[7][3]);
const within=(x,z)=>W.inside(estate,x,z)&&W.inside(garden,x,z);
function build(compact){
  const walls=[],solids=[],boxes=[],rocks=[],tile=new W.Buf(),mesh=new W.Buf(),hedge=new W.Buf();
  let water,apron;
  kangyiPool({
    walls,ground:W.ground,lin:W.lin,buf:m=>m==='hedge'?hedge:m==='tile'?tile:mesh,box:(...a)=>boxes.push(a),
    solid:(...a)=>solids.push(a),at:(x,y,z)=>[x,y,z],put:(m,g,p)=>rocks.push(p),
    blob:(x,y,z)=>rocks.push([x,y,z]),speck(){},
    patch(x,z,X,Z,pixels,draw){
      apron=[x,z,X,Z,pixels];
      draw(new Proxy({},{get:()=>()=>{}}),X-x,Z-z);
    },
    pond(p){
      water=new T.CatmullRomCurve3(p.map(([x,z])=>new T.Vector3(x,0,z)),true)
        .getPoints(40).slice(0,-1).map(({x,z})=>[x,z]);
      return Math.max(...water.map(([x,z])=>W.ground(x,z)))+.12;
    }
  },compact);
  return {walls,solids,boxes,rocks,tile,mesh,hedge,water,apron};
}

const full=build(false),compact=build(true);
test('the pool, chairs and closed perimeter coincide across both graphics profiles',()=>{
  for(const key of ['walls','solids','boxes','rocks','water'])assert.deepEqual(compact[key],full[key]);
  assert.equal(compact.rocks.length,9);
  assert.equal(compact.solids.filter(([x])=>x===-207.5).length,4);
  assert.ok(compact.mesh.ni<full.mesh.ni&&(compact.mesh.ni+compact.hedge.ni)/3<1400);
  assert.ok(compact.apron[4]<full.apron[4]);
});

test('the water and paving stay on the level shelf inside 康怡居',()=>{
  const {water,apron:[x,z,X,Z],solids,boxes}=compact;
  assert.ok(W.inside(water,-193,505));
  for(const [u,v] of water)assert.ok(u>x+.35&&u<X-.35&&v>z+.35&&v<Z-.35);
  const h=W.ground(-193,505);
  for(let u=x;u<=X;u++)for(let v=z;v<=Z;v++)
    assert.ok(Math.abs(W.ground(u,v)-h)<.002&&within(u,v));
  for(const [a,b,w,d] of solids)for(const i of [-1,1])for(const j of [-1,1])
    assert.ok(!W.inside(water,a+i*w/2,b+j*d/2));
  for(const [,x,y,z] of boxes)assert.ok(within(x,z)&&Number.isFinite(y));
});

for(const [name,{walls,mesh}] of [['compact',compact],['full',full]]){
  test(name+' fence follows both kerb and rising ground, leaving room beside road 619',()=>{
    assert.equal(walls.length,4);
    for(const [i,[x,z,X,Z]] of walls.entries()){
      assert.deepEqual([X,Z],walls[(i+1)%4].slice(0,2));
      const starts=[];
      for(let j=0;j<mesh.nv;j++){
        const [a,y,b]=mesh.P.subarray(3*j,3*j+3);
        if(Math.abs(x===X?a-x:b-z)>.002)continue;
        if(y-W.ground(a,b)<.21)starts.push(x===X?b:a);
      }
      starts.sort((a,b)=>a-b);
      assert.ok(starts.length>100);
      assert.ok(starts[0]-Math.min(x===X?z:x,x===X?Z:X)<.16);
      assert.ok(Math.max(x===X?z:x,x===X?Z:X)-starts.at(-1)<.16);
      for(let j=1;j<starts.length;j++)assert.ok(starts[j]-starts[j-1]<.22);
      for(let j=0;j<=80;j++){
        const a=x+(X-x)*j/80,b=z+(Z-z)*j/80;
        assert.ok(within(a,b)&&W.roadGap(a,b)>1.14);
      }
    }
  });
}

test('level rail sections meet the east rise and the two planting rows stay behind the fence',()=>{
  const {boxes,mesh,solids,hedge}=compact;
  assert.equal(boxes.filter(([m,x,,z,w])=>m==='plain'&&x===-174.5&&w===.46).length,6);
  const chairs=solids.filter(([x])=>x===-207.5);
  assert.ok(chairs.every(([,z,w,d],i)=>z>504&&w<.7&&(!i||z-chairs[i-1][1]>d)));
  let joins=0,east=0,west=0;
  for(let i=0;i<mesh.nv;i++){
    const [x,y,z]=mesh.P.subarray(3*i,3*i+3);
    if(x===-178&&Math.abs(y-W.ground(x,z)-.25)<.001)joins++;
  }
  for(let i=0;i<hedge.nv;i++){
    const [x,,z]=hedge.P.subarray(3*i,3*i+3);
    assert.ok(z>492.6&&z<517.5);
    if(x>-176&&x<-174.85)east++;
    if(x>-209.6&&x<-208.4)west++;
  }
  assert.equal(joins,4);
  assert.equal(east+west,hedge.nv);
  assert.ok(east>200&&west>200);
});

test('shelter tiles keep their scale on every hip and the east notice clears the eave',()=>{
  const floor=W.ground(-208.85,495.33);
  for(const {tile,mesh} of [full,compact]){
    assert.equal(tile.nv,16);
    for(let i=0;i<16;i+=4){
      for(const k of [i,i+2]){
        const span=Math.hypot(tile.P[k*3]-tile.P[k*3+3],tile.P[k*3+2]-tile.P[k*3+5]);
        assert.ok(Math.abs(span-2.52*Math.abs(tile.U[k*2]-tile.U[k*2+2]))<.0001);
      }
      assert.ok(Math.abs(tile.U[2*i+5]*2.52-Math.hypot(2.14,.81))<.0001);
    }
    let marks=0;
    for(let i=0;i<mesh.nv;i++){
      const [x,y,z]=mesh.P.subarray(3*i,3*i+3);
      if(x< -207.04||x> -207.01||z<496||z>497)continue;
      assert.ok(y-floor>1.93&&y-floor<2.6);
      if(x> -207.03)marks++;
    }
    assert.equal(marks,20);
  }
});
