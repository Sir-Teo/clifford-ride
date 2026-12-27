import test from 'node:test';
import assert from 'node:assert/strict';
import {gateTower,gatePier} from '../gate-tower.js';
import {Euler,Vector3} from '../lib/three.module.min.js';

function build(x,tower){
  const y=16.05,z=-529;
  const boxes=[],beams=[],walls=[],signs=[],spires=[],poles=[];
  const sheets=[];
  const kit={
    buf:m=>({quad:(...args)=>sheets.push([m,...args])}),lin:col=>col,
    box:(m,x,y,z,w,h,d,c,ry=0,rx=0,rz=0)=>boxes.push({m,x,y,z,w,h,d,ry,rx,rz}),
    V:(...p)=>new Vector3(...p),
    beam:(m,a,b)=>beams.push([a,b]),
    sign:(text,x,y,z,ry)=>signs.push({x,y,z,ry}),
    solid:(...p)=>walls.push(p),
    pyr:(...p)=>spires.push(p),
    cyl:(...p)=>poles.push(p)
  };
  (tower?gateTower:gatePier)(kit,x,y,z);
  return {x,y,z,boxes,beams,walls,signs,spires,poles,sheets};
}

test('gate relief at rider height stays within the five original collision rectangles',()=>{
  for(const x of [-168,-158,-139,-120.6,-110]){
    const tower=x===-139;
    const {y,z,walls,boxes}=build(x,tower);
    const [width,depth]=tower?[5,5]:[1.75,3.15];
    assert.deepEqual(walls,[[x,z,width,depth]]);
    for(const b of boxes){
      assert(['plain','metal'].includes(b.m));
      assert(b.w>0&&b.h>0&&b.d>0);
      const rotation=new Euler(b.rx,b.ry,b.rz,'YXZ');
      for(const i of [-1,1])for(const j of [-1,1])for(const k of [-1,1]){
        const p=new Vector3(i*b.w/2,j*b.h/2,k*b.d/2).applyEuler(rotation);
        if(p.y+b.y+b.h/2-y>3.7)continue;
        assert(Math.abs(b.x+p.x-x)<=width/2+1e-6);
        assert(Math.abs(b.z+p.z-z)<=depth/2+1e-6);
      }
    }
  }
});

test('diamond ribs meet the four hips and the antenna seats in the roof',()=>{
  const {x,y,z,beams,spires,poles,signs,boxes}=build(-139,true);
  assert.equal(spires.length,1);
  const [,cx,eave,cz,width,rise]=spires[0];
  assert.equal(cx,x);
  assert.equal(cz,z);
  assert.equal(beams.length,44);
  const hips=[];
  for(const [a,b] of beams){
    assert.equal(a.y,eave);
    assert(b.y>a.y);
    const t=(b.y-eave)/rise;
    const radius=width/2*(1-t);
    assert(Math.abs(Math.max(Math.abs(a.x-x),Math.abs(a.z-z))-width/2)<1e-6);
    assert(Math.abs(Math.abs(b.x-x)-radius)<1e-6);
    assert(Math.abs(Math.abs(b.z-z)-radius)<1e-6);
    if(radius<1e-6)hips.push(a.toArray().join('/'));
  }
  assert.equal(new Set(hips).size,4);
  assert.equal(poles.at(-1)[2],eave+rise);
  assert.equal(signs.length,4);
  for(const s of signs){
    assert(Math.abs(s.x-x-2.465*Math.sin(s.ry))<1e-6);
    assert(Math.abs(s.z-z-2.465*Math.cos(s.ry))<1e-6);
    assert(s.y>y+9&&s.y<eave-2);
  }
  // Count unculled box equivalents even when the game instances them.
  const pier=build(-168,false);
  assert(boxes.length+beams.length+4*pier.boxes.length<=200);
});

test('the booth has two glazed leaves facing the avenue and raised windows on the other faces',()=>{
  const {x,y,z,sheets}=build(-139,true);
  const panes=sheets.filter(([,a,b,c])=>c[1]-b[1]>1&&Math.hypot(a[0]-b[0],a[2]-b[2])>.75);
  assert.equal(panes.length,8);
  for(const [,a,b,c,d,n] of panes){
    assert.ok(Math.abs(a[1]-y-(n[2]===1?.26:1.12))<1e-5);
    for(const p of [a,b,c,d]){
      assert.ok(Math.max(Math.abs(p[0]-x),Math.abs(p[2]-z))<2.5);
      assert.ok(n[0]*(p[0]-x)+n[2]*(p[2]-z)>2.41);
    }
  }
});
