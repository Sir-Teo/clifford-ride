import test from 'node:test';
import assert from 'node:assert/strict';
import data from '../data/world.json' with {type:'json'};
import * as W from '../world.js';
import {northernSite} from '../north-landmarks.js';
import {makeYaofu,yaofuBlocked} from '../yaofu-tunnel.js';
import {northMouth,southMouth} from '../yaofu-grade.js';

W.setData(data);
W.prepRoads();
const road=W.roads[567];
function build(compact){
  const boxes=[],cylinders=[],solids=[],signs=[],words=[],walls=[],mats={},night=[],buffers={};
  const grad=()=>({addColorStop(){}});
  const g={strokeText(){},fillText:t=>words.push(t),save(){},restore(){},translate(){},rotate(){},scale(){},
    fill(){},fillRect(){},stroke(){},beginPath(){},closePath(){},lineTo(){},moveTo(){},
    roundRect(){},ellipse(){},quadraticCurveTo(){},createRadialGradient:grad,createLinearGradient:grad};
  const site={roads:W.roads,ground:W.ground,mats,night,walls,lin:W.lin,rng:W.rng,
    cv:(w,h)=>[{w,h},g],tx:c=>c,cyl:(...args)=>cylinders.push(args),buf:m=>buffers[m]??=new W.Buf(),
    box:(...box)=>boxes.push(box),solid:(...q)=>solids.push(q),
    sign:(...p)=>{signs.push(p);p[7].draw?.(g,1100,240)}};
  const items=makeYaofu(compact?northernSite(site):site);
  return {boxes,cylinders,solids,signs,words,walls,mats,night,buffers,items};
}

function distance(road,x,z){
  let gap=Infinity;
  for(let i=1;i<road.p.length;i++){
    const [a,b]=road.p[i-1],[c,d]=road.p[i],u=c-a,v=d-b;
    const f=Math.min(1,Math.max(0,((x-a)*u+(z-b)*v)/(u*u+v*v)));
    gap=Math.min(gap,Math.hypot(x-a-f*u,z-b-f*v));
  }
  return gap;
}

for(const compact of [true,false]){
  const scene=build(compact),name=compact?'compact':'full';
  test(name+' · southwest direction board and service fittings stay on the verge',()=>{
    assert.ok(scene.words.includes('洗车'));
    assert.ok(scene.words.includes('←  向前80米'));
    for(const color of ['#c32d25','#565853']){
      const [m,x,,z,r]=scene.cylinders.find(c=>c[6]===color);
      assert.equal(m,'plain');
      assert.ok(distance(road,x,z)-r>6);
    }
  });
  test(name+' · both portals and all 89 m of the sidewalk remain open',()=>{
    const {items,walls,mats,boxes,buffers,words,signs}=scene;
    assert.equal(mats.yaofuPaint.map.w,compact?512:1024);
    assert.deepEqual(words.filter(t=>t==='30'),['30','30']);
    assert.ok(words.includes('祈福南湾半岛')&&words.includes('祈福·名望天下'));
    assert.equal(boxes.filter(([m,x])=>m==='yaofuLamp'&&x>962).length,30);
    for(const [i,d] of [northMouth,southMouth].entries()){
      const [x,z,u,v]=W.at(road,d),[,X,y,Z,a]=signs[2*i];
      assert.ok((u*Math.sin(a)+v*Math.cos(a))*(i?1:-1)>.99);
      assert.ok(Math.hypot(X-x,Z-z)<.05&&y-W.ground(x,z)>7);
    }
    for(const [x,z,X,Z] of walls){
      for(const f of [0,.5,1])assert.ok(distance(road,x+f*(X-x),z+f*(Z-z))>5.91);
    }
    for(const {x,z,k} of items)if(k!==2)assert.ok(distance(road,x,z)>6.65);
    const {nv,P,N}=buffers.yaofuPaint;
    for(let i=0;i<nv;i++)if(N[4*i+1]<0)
      assert.ok(P[3*i+1]-W.ground(P[3*i],P[3*i+2])>4.79);
    for(let d=northMouth;d<=southMouth;d+=.5){
      const [x,z,u,v]=W.at(road,d);
      for(const side of [-1,1])assert.ok(yaofuBlocked({x:x+v*side*9,z:z-u*side*9},road));
    }
    assert.equal(yaofuBlocked({x:1090,z:-646},road),false);
  });

  test(name+' · four brick strips stay off the crossing and eight lamp banks face down',()=>{
    const {pave,yaofuLamp}=scene.buffers;
    const [x,z,u,v]=W.at(W.roads[48],0);
    const rows=new Set(),centres=new Set();
    for(let i=0;i<pave.nv*3;i+=3){
      const [a,y,b]=pave.P.subarray(i,i+3),t=v*(a-x)-u*(b-z);
      assert.ok(Math.abs(t)>4.52);
      assert.ok(y-W.ground(a,b)>.23&&y-W.ground(a,b)<.41);
      rows.add(Math.round(t/5));
    }
    assert.deepEqual([...rows].sort((a,b)=>a-b),[-2,-1,1,2]);
    assert.equal(yaofuLamp.ni/3,2*(8*15+4*8));
    for(let j=0;j<yaofuLamp.nv;j+=4){
      const [a,y,b]=yaofuLamp.P.subarray(j*3,j*3+3);
      if(y-W.ground(a,b)<3)continue;
      assert.ok(yaofuLamp.N[j*4+1]<0);
      centres.add([a,b].join());
    }
    assert.equal(centres.size,8*15);
  });

  test(name+' · checkpoint hardware clears all three arms and preserves the zebra',()=>{
    const {solids}=scene;
    assert.equal(solids.length,13);
    for(const [x,z,w,d,a] of solids)for(const i of [-1,1])for(const j of [-1,1]){
      const X=x+(i*w*Math.cos(a)+j*d*Math.sin(a))/2;
      const Z=z+(j*d*Math.cos(a)-i*w*Math.sin(a))/2;
      for(const r of [W.roads[48],W.roads[689],road])assert.ok(distance(r,X,Z)>r.w/2+.37);
      assert.ok(yaofuBlocked({x:X,z:Z},road));
    }
    assert.equal(yaofuBlocked({x:958,z:-461},road),false);
  });
}
