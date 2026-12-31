import test from 'node:test';
import assert from 'node:assert/strict';
import * as W from '../world.js';
import data from '../data/world.json' with {type:'json'};
import {roadIndex} from '../navigation.js';
import {fuyinMart,martAccess,martGround,fuyinRoof} from '../fuyin-mart.js';
import {fuyinRing} from '../fuyin-mart-plan.js';

W.setData(data);
W.prepRoads();
const {nearRoad}=roadIndex(W.roads);
const noop=()=>{},g=new Proxy({createLinearGradient:()=>({addColorStop:noop})},
  {get:(t,k)=>t[k]??noop});

for(const compact of [true,false]){
  const profile=compact?'compact':'full';
  const tops=[],buffers={},signs=[],solids=[],night=[],mats={},boxes=[],shells=[];
  fuyinMart({...W,compact,tops,night,mats,cv:()=>[{},g],tx:()=>null,
    buf:(m,x)=>buffers[m==='plain'&&x<405?'posters':m]??=new W.Buf(),box:(...p)=>boxes.push(p),at:(...args)=>args,
    put:(m,g,pos,c,trim)=>shells.push({g,pos,trim}),
    sign:(...p)=>signs.push(p),solid:(...p)=>solids.push(p),cyl:noop});

  test(profile+' · two east-facing retailers occupy a single surveyed outline',()=>{
    assert.deepEqual(tops,[fuyinRoof(W.ground)]);
    assert.deepEqual(tops[0].p,fuyinRing);
    assert.deepEqual(signs.map(p=>p[0]),['赛百味','SUBWAY','']);
    assert.ok(signs.every(([,x,,,a])=>x>404.1&&a===Math.PI/2));
    assert.equal(buffers.martGlass.nv,4*(11+1));
    const backing=boxes.filter(b=>b[7]==='#225481');
    assert.equal(backing.length,1);
    assert.ok(backing[0][3]>59&&backing[0][3]<60.39);
    assert.equal(buffers.martFront.nv,2*25+6*4);
    const cards=buffers.posters;
    assert.equal(cards.ni,(12+16+10)*6);
    for(let i=0;i<cards.nv;i+=4){
      const a=3*i;
      assert.ok(cards.P[a]===cards.P[a+3]&&cards.P[a+2]>cards.P[a+5]&&cards.P[a+1]<cards.P[a+7]);
      assert.ok(cards.N[4*i]>125);
    }
    assert.equal(buffers.martFront.ni,24*3*2+6*6);
    for(const b of Object.values(buffers)){
      assert.ok(b.P.subarray(0,b.nv*3).every(Number.isFinite));
      assert.ok(b.I.subarray(0,b.ni).every(i=>i<b.nv));
    }
    assert.equal(Math.max(...boxes.map(([,x,y,z,w,h])=>y+h)).toFixed(3),tops[0].top.toFixed(3));
    for(const [x,z,w,d] of solids)for(const s of [-1,1])for(const t of [-1,1])
      assert.ok(nearRoad(x+s*w/2,z+t*d/2).e>1);
  });

  test(profile+' · eight hooded lanterns meet the tiled piers under the awnings',()=>{
    const {metal,martPearl:glass}=buffers;
    const piers=boxes.filter(([,x,,,w,,d])=>x===403.7&&w===.8&&d===.367);
    assert.equal(piers.length,8);
    assert.equal(metal.ni+glass.ni,8*12*3);
    for(const [i,[,x,y,z,w]] of piers.entries()){
      const wall=x+w/2,p=i*20*3,g=i*4*3;
      assert.ok(Math.abs(metal.P[p]-wall)<.0001);
      assert.ok(Math.abs(metal.P[p+9]-wall)<.0001);
      assert.ok(Math.abs(glass.P[g]-wall-.23)<.0001);
      assert.ok(Math.abs((glass.P[g+2]+glass.P[g+8])/2-z)<.0001);
      assert.ok(glass.P[g+1]>y+2.6&&glass.P[g+4]<y+2.79);
    }
  });

  test(profile+' · the ride sits under the pier and leaves a clear strip on the raised terrace',()=>{
    const [x,z,w,d]=solids.find(([,z])=>z===60.39);
    assert.ok(x-w/2>404.1&&x+w/2+.46<405.26);
    assert.equal(shells.length,3);
    assert.equal(new Set(shells.map(s=>s.g)).size,1);
    for(const {g,pos,trim} of shells){
      const [u,,v,,,,[a,,b]]=pos;
      assert.ok(trim&&g.index.count<=300);
      assert.ok(Math.abs(u-x)+a<=w/2&&Math.abs(v-z)+b<=d/2);
    }
    for(const edge of [405.26,405.86])
      assert.equal(martGround(edge,z,W.ground)+W.ground(edge,z),W.ground(404.1,55)+.49);
  });

  test(profile+' · the blue shop name and yellow subtitle share one face above the mat',()=>{
    const [,x,y,z,,w,h,style]=signs[2];
    const letters=[],bands=[];
    const ctx=Object.create(g);
    ctx.fillText=t=>letters.push([t,ctx.fillStyle]);
    ctx.fillRect=(...a)=>bands.push([ctx.fillStyle,...a]);
    style.draw(ctx,344,130);
    assert.deepEqual(letters.filter((_,i)=>i<6&&i%2).map(([t])=>t),['你','我','他']);
    assert.deepEqual(letters.slice(-2),[['Prime Mart','#372821'],['便 利 店','#372821']]);
    assert.deepEqual(bands.at(-1),['#efbb34',0,84,344,46]);
    const mat=boxes.find(b=>b[7]==='#873332');
    assert.equal(z,mat[3]);
    assert.ok(x>404.27&&y-mat[2]-h/2>2.37&&w>3.6);
    const b=buffers.martFront;
    for(let j=b.nv-24;j<b.nv;j++){
      const [x,y,z]=b.P.subarray(j*3,j*3+3);
      assert.ok(Math.abs(x-405.152)<.001&&Math.abs(z-52.71)<.39);
      assert.ok(y-mat[2]>.31&&y-mat[2]<1.25);
    }
  });

  test(profile+' · the service entrance, corner canopy and paired posts face 绿怡南路',()=>{
    const x=398.68;
    const canopy=boxes.find(([,a,,z])=>a===402.97&&z===76.92);
    assert.ok(canopy[4]<2.6&&canopy[4]>2.42);
    assert.ok(boxes.some(([,a,,z,w,h])=>a===x&&z===76.542&&w>1.05&&h>2));
    assert.ok(solids.some(([a,z,w])=>a===407.9&&z===80.07&&w===2.4));
    assert.ok(solids.every(([a,z,w,d])=>z+d/2<81.5&&
      (z<77||Math.abs(a-x)>w/2+.58)));
    const y=z=>W.ground(x,z)+martGround(x,z,W.ground);
    for(let z=78.19;z<81.69;z+=.02)assert.ok(Math.abs(y(z)-y(z+.02))<.0034);
    assert.ok(Math.abs(martGround(x,81.72,W.ground)-.143)<.0001);
    assert.equal(martGround(x,81.73,W.ground),0);
    assert.equal(martGround(x,84,W.ground),0);
  });

  test(profile+' · one cover supports the west post and two follow the approach',()=>{
    const b=buffers.laneIron;
    assert.equal(b.nv,12);
    for(let i=0;i<12;i++){
      const [x,y,z]=b.P.subarray(i*3,i*3+3);
      const lift=i<4?.143:W.roadY(W.roads[4].c);
      assert.ok(Math.abs(y-W.ground(x,z)-lift-.012)<.00001);
      if(i<4)assert.ok(Math.abs(x-406.88)<.41&&Math.abs(z-80.07)<.41);
      else assert.ok(x>407.8&&x<409&&nearRoad(x,z).e<0);
    }
  });

  test(profile+' · parking apron meets the bike surface and stops before the travel lane',()=>{
    const b=buffers.plain;
    for(let i=0;i<b.nv;i++){
      const [x,y,z]=b.P.slice(i*3,i*3+3);
      const delta=y-W.ground(x,z)-martGround(x,z,W.ground);
      assert.ok(delta>=-.002&&delta<=.012);
      assert.ok(nearRoad(x,z).e>.1);
    }
    for(const [x,z] of [[415.6,54],[397,89],[392,43],[407,81]])
      assert.equal(martGround(x,z,W.ground),0);
  });
}

test('tree replacement and parked vehicles leave the shop door and corner clear',()=>{
  const items=data.items.map(([x,z,k])=>({x:x/10,z:z/10,k}));
  const n=items.length;
  martAccess(items);
  assert.ok(items.length<n);
  assert.ok(items.every(t=>!W.inside(fuyinRing,t.x,t.z)));
  const row=items.slice(-12);
  assert.equal(row.filter(t=>t.k===4).length,6);
  assert.equal(row.filter(t=>t.k===5).length,6);
  for(const t of row){
    const d=t.k===4?2.63:1.2;
    assert.ok(t.x-d>405.9&&nearRoad(t.x+d,t.z).e>0);
    assert.ok(Math.abs(t.z-54.38)>2.3);
    assert.ok(row.every(u=>t===u||Math.abs(t.z-u.z)>(u.k===4||t.k===4?1.92:1)));
  }
});

test('the raised approach ends under the mat and stays flat outside the scooter bays',()=>{
  const lift=(x,z)=>martGround(x,z,W.ground);
  assert.equal(lift(405.9,51.93),.277);
  assert.equal(lift(405.9,57.8),.277);
  for(const [x,h] of [[405.9,.387],[406.375,.332],[406.85,.277],[410,.277]])
    assert.ok(Math.abs(lift(x,54.38)-h)<1e-6);
  for(const z of [53.3,54.38,55.45]){
    const top=W.ground(405.89,z)+lift(405.89,z);
    const road=W.ground(405.9,z)+lift(405.9,z);
    assert.ok(top-road>.05&&top-road<.15);
  }
});
