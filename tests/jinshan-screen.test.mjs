import test from 'node:test';
import assert from 'node:assert/strict';
import data from '../data/world.json' with {type:'json'};
import * as W from '../world.js';
import {jinshanScreen,jinshanScreenAt} from '../jinshan-screen.js';

W.setData(data);W.prepRoads();
const r=W.roads[188];
function model(compact){
  const walls=[],boxes=[],poles=[],beams=[],night=[],mats={},batches={};
  const g={fillRect(){},stroke(){},beginPath(){},moveTo(){},lineTo(){},
    quadraticCurveTo(){},createLinearGradient:()=>({addColorStop(){}})};
  const signs=[];
  const env={...W,sign:(...q)=>signs.push(q),night,mats,walls,buf:m=>batches[m]??=new W.Buf(),
    box:(...p)=>boxes.push(p),cyl:(...p)=>poles.push(p),beam:(...p)=>beams.push(p),
    V:(...p)=>p,cv:(width,height)=>[{width,height},g],tx:c=>c};
  jinshanScreen(env,W.tunnel,compact);
  return {walls,boxes,poles,beams,night,mats,batches,signs};
}
const full=model(false),compact=model(true);

test('the freeway-side cut clears generic roadside objects and leaves the U-turn and far side open',()=>{
  for(let d=0;d<=395;d+=.25){
    const [x,z,u,v]=W.at(r,d);
    for(const w of [-7,-4,0,4,5.82,7,9.46,12]){
      const X=x+v*w,Z=z-u*w;
      if(d<26||d>378||w<5||w>11)assert.ok(!jinshanScreenAt(X,Z,r));
      if(d>=29&&d<=375&&w>5&&w<10)assert.ok(jinshanScreenAt(X,Z,r));
    }
  }
  assert.ok(W.D.items.filter(([x,z,k])=>k<4&&jinshanScreenAt(x/10,z/10,r)).length>25);
  assert.equal(jinshanScreenAt(716,-1331,W.roads[291]),false);
  jinshanScreen({roads:[]},W.tunnel,true);
  jinshanScreen({roads:W.roads},null,true);
});

test('barrier stays outside the lanes, follows the grade and keeps the narrow drain screened',()=>{
  assert.deepEqual(full.walls,compact.walls);
  assert.ok(full.walls.length>108);
  let pos;
  for(const [a,b,c,d] of full.walls){
    if(pos)assert.deepEqual(pos,[a,b]);
    pos=[c,d];
    for(let j=0;j<=4;j++){
      const x=a+(c-a)*j/4,z=b+(d-b)*j/4,gap=W.roadGap(x,z);
      assert.ok(gap>.135&&gap<.16,[x,z,gap].join());
      assert.ok(jinshanScreenAt(x,z,r));
    }
  }
  const {jinshanPanel:panel,metal}=full.batches;
  assert.equal(panel.nv/4,full.walls.length*2-1);
  let count=0;
  for(let i=0;i<metal.nv;i+=4){
    const [x,y,z]=metal.P.subarray(i*3,i*3+3);
    if(W.roadGap(x,z)>0)continue;
    assert.ok(Math.abs(y-W.ground(x,z)-W.roadY(r.c)-.034)<1e-4);
    count++;
  }
  assert.equal(count,8);
});

test('full and compact masts stand behind the mesh, with the same height and luminous heads',()=>{
  for(const {poles,beams,night,mats,boxes} of [compact,full]){
    const tall=poles.filter(([m])=>m==='white');
    assert.equal(tall.length,9);
    assert.equal(beams.filter(([m])=>m==='white').length,tall.length*7);
    assert.ok(night.some(([m,n])=>m===mats.jinshanLens&&n>1));
    for(const [,x,y,z,r,h] of tall){
      assert.ok(h>8&&W.roadGap(x,z)-r>1.2);
      assert.ok(boxes.some(([m,X,Y,Z])=>m==='jinshanLens'&&Y-y>8.5&&Math.hypot(x-X,z-Z)<2.1));
    }
  }
});

test('the batched verge stays clear of the expressway cut and within the detail budget',()=>{
  for(const {batches} of [compact,full]){
    let tris=0;
    for(const [m,B] of Object.entries(batches)){
      tris+=B.ni/3;
      for(let i=0;i<B.nv;i++){
        const [x,y,z]=B.P.subarray(3*i,3*i+3);
        assert.ok([x,y,z,B.U[2*i],B.U[2*i+1]].every(Number.isFinite));
        if(m==='jinshanGrass')assert.ok(W.roadGap(x,z)>.15);
        if(m==='jinshanPanel')assert.ok(W.roadGap(x,z)>.25);
        for(const [a,b,width] of W.tunnel.motorway.spans){
          const dx=b.x-a.x,dz=b.z-a.z;
          const u=((x-a.x)*dx+(z-a.z)*dz)/(dx*dx+dz*dz);
          if(u>=0&&u<=1)assert.ok(Math.hypot(x-a.x-u*dx,z-a.z-u*dz)>width,[m,x,z].join());
        }
      }
    }
    assert.ok(tris<6600,tris);
  }
  assert.ok(compact.batches.jinshanGrass.ni<full.batches.jinshanGrass.ni);
});

test('the two green boards and exit 18 face approaching traffic above the east expressway bore',()=>{
  for(const {signs,beams,boxes} of [full,compact]){
    const labels=[];
    assert.equal(signs.length,3);
    const g={fillRect(){},fillText:s=>labels.push(s),strokeRect(){},beginPath(){},
      ellipse(){},scale(){},fill(){}};
    for(const [,x,y,z,angle,w,h,options] of signs){
      options.draw(g,w*100,h*100);
      assert.ok(y-h/2>W.ground(x,z)+5.5);
      assert.ok((763-x)*Math.sin(angle)+(-1451-z)*Math.cos(angle)>20);
      assert.ok(x>749&&x<759&&z< -1479&&z> -1485);
    }
    for(const title of ['G1508','南村','黄埔','新光快速路','番禺大道','18','500 m'])
      assert.ok(labels.includes(title),title);
    const legs=boxes.filter(([m,,,,w])=>m==='plain'&&w===.67);
    assert.equal(legs.length,2);
    for(const [,x,,z] of legs)assert.ok(W.roadGap(x,z)>.36);
    assert.ok(beams.filter(([,[x,y,z]])=>z< -1478&&z> -1487&&x<760&&y>23).length>=48);
  }
});
