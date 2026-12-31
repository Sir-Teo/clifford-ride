import test from 'node:test';
import assert from 'node:assert/strict';
import {makeSchoolPool} from '../school-pool.js';
import {lin} from '../mesh-buffer.js';
import {northernSite} from '../north-landmarks.js';

// Count the pool itself, excluding the separate stand and its fixtures.
// Exercise the same short metal trim filter as the compact world builder.
function build(compact){
  const boxes=[],cylinders=[],solids=[],labels=[];
  const deck=[],floor=[];
  const pen={scale(){},fillText(){},fillRect(...p){
    if(this.fillStyle==='#0b507e2a')floor.push(p);
  }};
  let triangles=0;
  const local=(x,z)=>x>345&&x<371.6&&z>-261.8&&z<-210.2;
  const W={
    ground:()=>-.125,lin,walls:[],mats:{},waterMat:{normalMap:{}},tx:c=>c,
    patch(x,z,X,Z,px,draw){
      draw({clearRect(){},fillRect(...p){deck.push([this.fillStyle,...p])}},X-x,Z-z);
    },
    cv:(w,h)=>[{width:compact?w/4:w,height:compact?h/4:h},pen],
    solid(...a){if(local(a[0],a[1]))solids.push(a)},
    box(m,x,y,z,w,h,d,col,angle=0){
      if(!local(x,z))return;
      triangles+=12;
      boxes.push({m,x,y,z,w,h,d,col,angle});
    },
    cyl(m,x,y,z,r,h,col,n){
      if(!local(x,z))return;
      triangles+=4*(compact?Math.min(7,n):n);
      cylinders.push({x,y,z,r,h});
    },
    buf:m=>({quad(a,b,c,d,n){
      if(local(a[0],a[2]))triangles+=2;
      if(m==='swimNumber')labels.push([a,b,c,d,n]);
    }})
  };
  makeSchoolPool(compact?{...W,box:northernSite(W).box,compact}:W);
  return {triangles,boxes,cylinders,solids,labels,deck,floor,map:W.mats.lapWater.map};
}

test('compact deck keeps the rose courses and averages subpixel drain slots',()=>{
  const full=build(false),compact=build(true);
  const stripes=surface=>surface.deck.filter(([color])=>color==='#bd8a81');
  assert.ok(stripes(full).length>0);
  assert.deepEqual(stripes(compact),stripes(full));
  assert.ok(compact.deck.length<400);
  for(const x of [3,30.45]){
    const slots=full.deck.filter(([color,u])=>color==='#776e60'&&x===u);
    const band=compact.deck.find(([color,u])=>color==='#776e6052'&&x===u);
    const area=slots.reduce((sum,[,,,w,d])=>sum+w*d,0);
    assert.ok(Math.abs(band[3]*band[4]*(0x52/255)/area-1)<.01);
  }
  for(const {floor,map} of [full,compact]){
    assert.equal(map.height,2*map.width);
    assert.equal(map.width,map===full.map?300:128);
    const width=map===full.map?map.width:map.width*4;
    const vertical=floor.filter(([,z,,d])=>z===0&&d===width*2);
    const horizontal=floor.filter(([x,,w])=>x===0&&w===width);
    assert.equal(vertical.length,100);
    assert.equal(horizontal.length,200);
    for(const [i,[x]] of vertical.entries())assert.ok(Math.abs(x/width-i/100)<1e-6);
    for(const [i,[,z]] of horizontal.entries())assert.ok(Math.abs(z/width-i/100)<1e-6);
  }
});

for(const compact of [true,false])test('Pool grips, treads and wall band stay attached, compact='+compact,()=>{
  const {triangles,boxes,cylinders,solids,labels}=build(compact);
  assert.ok(triangles<(compact?7100:7600),triangles);
  assert.deepEqual(solids,[[358.3,-236,26.5,51.55]]);
  // Two actual pieces must touch at every joint, even if the geometry
  // is small enough to be dropped by the distant trim simplifier.
  function joined(x,y,z){
    const boxesHere=boxes.filter(b=>{
      if(b.m!=='metal'||y<b.y||y>b.y+b.h)return false;
      const dx=x-b.x,dz=z-b.z,c=Math.cos(b.angle),s=Math.sin(b.angle);
      return Math.abs(c*dx-s*dz)<=b.w/2&&Math.abs(s*dx+c*dz)<=b.d/2;
    });
    const posts=cylinders.filter(p=>y>=p.y&&y<=p.y+p.h&&Math.hypot(x-p.x,z-p.z)<=p.r);
    assert.ok(boxesHere.length+posts.length>=2,[x,y,z].join());
  }
  for(const s of [-1,1]){
    const edge=358.3+s*12.5,wall=-236+s*25;
    assert.ok(boxes.some(b=>Math.abs(b.x-edge)<.03&&b.y<0&&b.y+b.h>.075&&b.d===50));
    for(let i=0;i<8;i++)for(const a of [-1,1]){
      const x=349.55+i*2.5;
      joined(x+.212*a,.23,wall-s*.125);
      joined(x+.212*a,.33,wall-s*.125);
      joined(x+.212*a,.33,wall+s*.095);
      joined(x+.068*a,.33,wall+s*.26);
    }
    for(const z of [-259.7,-236,-212.3])for(const a of [-1,1]){
      joined(edge-s*.09,.19,z+a*.264);
      joined(edge-s*.09,.045,z+a*.264);
    }
  }
  assert.equal(labels.length,48);
  for(const [a,b,,d,n] of labels){
    assert.ok(d[1]-a[1]>.105);
    // The side digits share the slope of the tilted starting surface.
    if(n[0])assert.ok(Math.abs((b[1]-a[1])/(b[2]-a[2])-.077*Math.sign(a[2]+236))<.001);
  }
});
