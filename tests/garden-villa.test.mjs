import test from 'node:test';
import assert from 'node:assert/strict';
import {gardenVilla} from '../garden-villa.js';
import {Buf,rng,lin} from '../world.js';

function build(front,feature,width=9.6){
  const cells={},boxes=[],buf=m=>cells[m]??=new Buf();
  function box(m,x,y,z,w,h,d,c,yaw){
    assert.ok([x,y,z,w,h,d,yaw].every(Number.isFinite));
    assert.ok(w>0&&h>0&&d>0);
    const C=Math.abs(Math.cos(yaw)),S=Math.abs(Math.sin(yaw));
    const extX=Math.abs(x)+(w*C+d*S)/2,extZ=Math.abs(z)+(w*S+d*C)/2;
    const extra=y>8.9?.6:0;
    assert.ok(extX<=width/2+extra);
    const balcony=feature&&y>=2.98&&y<4.22&&front*z>=6.35;
    const condenser=feature&&y>=6.18&&y<7&&front*z>6;
    assert.ok(extZ<=(balcony?7.62:condenser?6.62:6.5+extra));
    boxes.push([m,x,y,z,w,h,d,c,yaw]);
  }
  gardenVilla({x:0,z:0,width,depth:13,front,base:0,lo:-.4,
    box,buf,lin,rng,seed:163,fits:[],feature});
  return {cells,boxes};
}

test('both villa orientations and the balcony variant have tiled roofs and three glazed floors',()=>{
  for(const [front,feature] of [[1,false],[-1,false],[-1,true]]){
    const {cells}=build(front,feature);
    const {tile,dquPane:g}=cells;
    assert.equal(tile.ni,36);
    for(const cell of Object.values(cells)){
      assert.ok(cell.P.subarray(0,cell.nv*3).every(Number.isFinite));
      assert.ok(cell.I.subarray(0,cell.ni).every(i=>i<cell.nv));
    }
    const ids=new Set(),levels=new Set();
    let corner=0,returns=0;
    for(let j=0;j<g.nv;j+=4){
      const id=g.C[j*4+3];
      ids.add(id);
      const s=front*g.P[j*3];
      const v=front*g.P[j*3+2];
      levels.add(Math.floor(g.P[j*3+1]/3.16));
      if(v>6&&s>.5)corner++;
      if(s>4.5&&v>6)returns++;
      for(let i=j;i<j+4;i++){
        assert.equal(g.C[i*4+3],id);
        for(let k=0;k<2;k++)assert.ok([.0015,.2485].some(t=>Math.abs(g.U[i*2+k]-t)<1e-6));
      }
    }
    assert.equal(levels.size,3);
    assert.equal(corner,6);
    assert.equal(returns,3);
    assert.ok(ids.size>=37);
  }
});

test('the featured balcony projects over the north approach above ground level',()=>{
  const rails=build(-1,true).boxes.filter(q=>q[3]<-7.5&&q[2]>3);
  assert.equal(rails.filter(q=>q[4]===.026).length,28);
  assert.equal(build(-1,false).boxes.filter(q=>q[3]<-7.5).length,0);
});

test('villa generation is deterministic',()=>{
  assert.deepEqual(build(1,true),build(1,true));
});

test('wider southern homes keep the porch and columns together with four extra windows per floor',()=>{
  const standard=build(1,false),wide=build(1,false,16.6);
  const entrance=({boxes})=>boxes.filter(b=>[1.405,.258,1.91,.108,1.79].includes(b[4]));
  const narrow=entrance(standard),broad=entrance(wide);
  assert.equal(broad.length,narrow.length);
  assert.ok(broad.length>=9);
  narrow.forEach((b,i)=>assert.ok(Math.abs(b[1]-broad[i][1])<1e-6));
  assert.equal(wide.cells.dquPane.nv-standard.cells.dquPane.nv,4*3*4);
});
