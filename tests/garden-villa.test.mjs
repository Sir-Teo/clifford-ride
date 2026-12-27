import test from 'node:test';
import assert from 'node:assert/strict';
import {gardenVilla} from '../garden-villa.js';
import {Buf,rng,lin} from '../world.js';

function build(front,feature,width=9.6){
  const cells={},boxes=[],buf=m=>cells[m]??=new Buf();
  function box(m,x,y,z,w,h,d,c,yaw,rx=0,rz=0){
    assert.ok([x,y,z,w,h,d,yaw].every(Number.isFinite));
    assert.ok(w>0&&h>0&&d>0);
    const C=Math.abs(Math.cos(yaw)),S=Math.abs(Math.sin(yaw));
    const extX=Math.abs(x)+(w*C+d*S)/2,extZ=Math.abs(z)+(w*S+d*C)/2;
    const extra=y>8.9?.6:0;
    assert.ok(extX<=width/2+extra);
    const balcony=feature&&y>=2.98&&y<4.34&&front*z>=6.35;
    const condenser=feature&&y>=6.18&&y<7&&front*z>6;
    assert.ok(extZ<=(balcony?7.69:condenser?6.62:6.5+extra));
    boxes.push([m,x,y,z,w,h,d,c,yaw,rx,rz]);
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
  assert.equal(rails.filter(q=>Math.abs(q[10])>.5).length,10);
  assert.ok(rails.some(q=>q[4]>2&&q[5]===.037));
  // Both returns are open. No full-height steel sheets beside the rail.
  for(const [m,x,h,z,w,H,d] of build(-1,true).boxes)
    if(m==='metal'&&h>3.1&&h<4.4&&z<-6.4)assert.ok(d<.4||H<.15);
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


test('No. 2 has three crossed panels per balcony, one shaded blue bay and a tiled coping',()=>{
  const {boxes,cells}=build(-1,true);
  for(const y of [3.16,6.32]){
    const bars=boxes.filter(([m,x,h,z,,,,,,,angle])=>
      m==='metal'&&Math.abs(angle)>.5&&h>y&&h<y+1.25&&z<-5.85&&z>-6.35);
    assert.equal(bars.length,6);
    for(let i=0;i<3;i++){
      const [r,s]=bars.slice(i*2,i*2+2);
      assert.equal(r[1],s[1]);
      assert.equal(r[10],-s[10]);
      assert.ok(r[1]>-.66&&r[1]<2.24);
    }
  }
  const {dquPane:g,no2Ceramic:t,no2Canopy:reflection}=cells;
  const blue=[];
  for(let i=0;i<g.nv;i++){
    const [x,y,z]=g.P.subarray(3*i,3*i+3);
    if(y>7&&x<0&&z<-6.2){
      blue.push([x,y,z]);
      assert.ok(g.C[4*i+2]>3*g.C[4*i]);
    }
  }
  assert.equal(blue.length,4);
  const ceramic=Array.from({length:t.nv},(_,i)=>t.P.subarray(i*3,i*3+3));
  const cap=ceramic.filter(([,y,z])=>y>9.6&&z<-6.84);
  assert.ok(cap.length>0);
  assert.equal(reflection.nv,8);
  assert.ok(!build(-1,false).cells.no2Ceramic);
});

test('the practice ring lies horizontally above the cabinet, left of both entrance posts',()=>{
  const {cells:{metal:ring,no2Acrylic:board}}=build(-1,true);
  // Measure from the board centre so a shifted mounting must carry its rim.
  const cx=(board.P[0]+board.P[3])/2,cz=board.P[2]-.387;
  assert.ok(Math.abs(cx-3.17)<.001&&Math.abs(cz+6.481)<.001);
  const radii=[];
  for(let i=0;i<ring.nv;i++){
    const [x,y,z]=ring.P.subarray(3*i,3*i+3);
    assert.ok(x>2.24&&y>3.04&&y<3.08&&z<-6.2);
    radii.push(Math.hypot(x-cx,z-cz));
  }
  assert.ok(radii.length>0&&Math.min(...radii)>.21&&Math.max(...radii)<.24);
});
