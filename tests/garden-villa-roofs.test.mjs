import test from 'node:test';
import assert from 'node:assert/strict';
import {Buf,lin,rng} from '../world.js';
import {gardenVilla} from '../garden-villa.js';
import {villas} from '../garden-lane.js';

const homes=villas.filter(v=>v.row===1||v.row===2);
const near=(a,b)=>assert.ok(Math.abs(a-b)<1e-4,`${a} != ${b}`);
function build(v){
  const boxes=[],cells={};
  const box=(m,x,y,z,w,h,d,c,yaw)=>{
    assert.ok([x,y,z,w,h,d,yaw].every(Number.isFinite));
    assert.ok(w>0&&h>0&&d>0);
    const C=Math.abs(Math.cos(yaw)),S=Math.abs(Math.sin(yaw));
    assert.ok(Math.abs(x)+(w*C+d*S)/2<6.1);
    assert.ok(Math.abs(z)+(w*S+d*C)/2<8.5);
    boxes.push({m,x,y,z:v.front*z,w,h,d});
  };
  gardenVilla({...v,x:0,z:0,base:0,lo:-.4,box,buf:m=>cells[m]??=new Buf(),lin,rng});
  const points=b=>Array.from({length:b.nv},(_,i)=>[b.P[i*3],b.P[i*3+1],v.front*b.P[i*3+2]]);
  return {boxes,cells,points};
}

test('both 18街 rows have a continuous tiled L above the west bay with the deep notch on the east',()=>{
  assert.equal(homes.length,12);
  for(const v of homes){
    const {cells:{tile,pave},points}=build(v);
    const roof=points(tile),deck=points(pave),jamb=v.x-v.p[3][0],edge=.37-jamb;
    assert.equal(tile.nv,24);
    assert.equal(tile.ni,36);
    // The front eave stops over the west bay, even when viewed from the opposite side.
    const eaves=roof.filter(([,y])=>y<9.58);
    near(Math.max(...eaves.filter(([x])=>x>0).map(q=>q[2])),.77);
    near(Math.max(...eaves.filter(([, ,z])=>z>6.8).map(q=>q[0])),edge);
    near(Math.max(...roof.map(q=>q[1])),9.577+(v.plan?.rise??2.15));
    const pitch=(v.plan?.rise??2.15)/(7.626/2);
    near(Math.max(...roof.filter(q=>q[2]>4).map(q=>q[1])),9.577+pitch*(5.156+edge)/2);
    const seams=new Map();
    let area=0;
    for(let i=0;i<tile.ni;i+=3){
      const [a,b,c]=[0,1,2].map(j=>roof[tile.I[i+j]]);
      const cross=v.front*((b[2]-a[2])*(c[0]-a[0])-(b[0]-a[0])*(c[2]-a[2]));
      assert.ok(cross>0);
      area+=cross/2;
      const uv=i=>[tile.U[i*2],tile.U[i*2+1]];
      for(let j=0;j<3;j++){
        const I=tile.I[i+j],J=tile.I[i+(j+1)%3];
        const [p,q]=[roof[I],roof[J]],[[u,w],[U,W]]=[uv(I),uv(J)];
        near(Math.hypot(...p.map((x,k)=>x-q[k])),2.27*Math.hypot(u-U,w-W));
        const key=[p.join(','),q.join(',')].sort().join('/');
        seams.set(key,(seams.get(key)??0)+1);
      }
    }
    assert.equal([...seams.values()].filter(n=>n===1).length,6);
    assert.ok([...seams.values()].every(n=>n<=2));
    near(area,10.312*(6.856+.77)+(5.156+edge)*(6.856-.77));
    // The terrace runs to the recessed doors and the inside wall of the bay.
    assert.equal(deck.length,v.feature?8:4);
    if(v.feature){
      const east=deck.filter(([x])=>x>4.61);
      near(Math.max(...east.map(q=>q[2])),4.424);
      // Only the centre balcony projects beyond the service court.
      assert.ok(deck.every(([x,,v])=>v<4.425||x<=2.481));
    }
    for(const [,y] of deck)near(y,6.342);
    near(Math.min(...deck.map(q=>q[0])),-jamb);
    near(Math.max(...deck.map(q=>q[0])),4.62);
    near(Math.min(...deck.map(q=>q[2])),.4);
    near(Math.max(...deck.map(q=>q[2])),6.085);
  }
});

test('enclosed 18街 terraces have glazed returns and open ones retain a clear view',()=>{
  for(const v of homes){
    const {cells,points,boxes}=build(v);
    const front=points(cells.dquPane).filter(([x,y,z])=>x>0&&y>6.5&&z>5.9);
    const side=points(cells.dquPane).filter(([x,y,z])=>x>4.45&&y>6.5&&z>4);
    const closed=v.plan?.rail==='closed';
    assert.equal(front.length,closed?2:0);
    assert.equal(side.length,closed?2:0);
    assert.equal(boxes.filter(q=>q.m==='white'&&q.h===.109&&q.d>5.6).length,closed?1:0);
  }
});

test('each added condenser rests on two brackets anchored in the balcony band',()=>{
  for(const v of homes){
    const {boxes}=build(v);
    const cabinets=boxes.filter(b=>b.m==='white'&&b.y>6.3&&b.w===.879);
    assert.equal(cabinets.length,(v.feature||v.plan.unit)?1:0);
    if(!cabinets.length)continue;
    const unit=cabinets[0];
    const feet=boxes.filter(b=>b.y>6.3&&b.w===.089&&b.d===.289);
    assert.equal(feet.length,2);
    near((feet[0].x+feet[1].x)/2,unit.x);
    for(const pad of feet){
      assert.ok(Math.abs(pad.x-unit.x)<unit.w/2);
      near(pad.z,unit.z);
      assert.ok(pad.y+pad.h>=unit.y);
      const bar=boxes.find(b=>b.x===pad.x&&b.w===.052&&b.d===.494);
      const anchor=boxes.find(b=>b.x===pad.x&&b.w===.045&&b.h===.231);
      assert.ok(bar.y+bar.h>=pad.y&&bar.y<=anchor.y+anchor.h);
      assert.ok(bar.z-bar.d/2<=anchor.z+anchor.d/2);
      assert.ok(anchor.z-anchor.d/2<6.085+.094);
    }
  }
});
