import test from 'node:test';
import assert from 'node:assert/strict';
import {Vector3} from '../lib/three.module.min.js';
import * as W from '../world.js';
import data from '../data/world.json' with {type:'json'};
import {makeDormRoofs} from '../dorm-roofs.js';

W.setData(data);
W.prepRoads();
function roof(id,compact=false){
  const [,floors,,,ring]=W.D.buildings[id];
  const p=Array.from({length:ring.length/2},(_,i)=>[ring[2*i]/10,ring[2*i+1]/10]);
  const top=Math.max(...p.map(a=>W.ground(...a)))+.25+floors*3.6+1;
  const boxes=[],cells={},buf=m=>cells[m]??=new W.Buf();
  const box=(m,x,y,z,w,h,d)=>{
    assert.ok([x,y,z,w,h,d].every(Number.isFinite)&&w>0&&h>0&&d>0);
    boxes.push({m,x,y,z,w,h,d});
  };
  makeDormRoofs({buf,box,compact,lin:W.lin},{p,top,floors,academy:id});
  return {p,boxes,cells,top};
}

test('the dorm roof caps, frames and panels stay on the roof and leave all four courts open',()=>{
  for(const id of [765,766]){
    const {p,boxes,cells,top}=roof(id);
    const courts=id===765?[[355.7,381,39.8,47.3]]:
      [[277.1,287.1,0,10],[264,301,18.4,28.7],[277.1,287.1,36.5,46.5]];
    const bounds=(l,r,n,s)=>{
      for(const [a,b,c,d] of courts)assert.ok(l>=b||r<=a||n>=d||s<=c);
    };
    for(const [l,r,n,s] of courts)assert.ok(!W.inside(p,(l+r)/2,(n+s)/2));
    for(const {x,y,z,w,h,d} of boxes){
      assert.ok(y>=top-1.01&&y+h<top+1.2);
      bounds(x-w/2,x+w/2,z-d/2,z+d/2);
      for(const u of [-1,1])for(const v of [-1,1])assert.ok(W.inside(p,x+u*w/2,z+v*d/2),[id,x,z]);
    }
    for(const {P,N,U,I,nv,ni} of Object.values(cells)){
      assert.ok(U.subarray(0,2*nv).every(Number.isFinite));
      for(let i=0;i<nv;i++){
        const [x,y,z]=P.subarray(3*i,3*i+3);
        assert.ok(W.inside(p,x,z)&&y>=top-1&&y<top+1.2,[id,x,y,z]);
      }
      for(let i=0;i<ni;i+=3){
        const [a,b,c]=I.subarray(i,i+3);
        const tri=[a,b,c].map(j=>new Vector3().fromArray(P,3*j));
        const xs=tri.map(q=>q.x),zs=tri.map(q=>q.z);
        bounds(Math.min(...xs),Math.max(...xs),Math.min(...zs),Math.max(...zs));
        const n=tri[1].sub(tri[0]).cross(tri[2].sub(tri[0])).normalize();
        assert.ok(n.y>.8&&n.dot(new Vector3().fromArray(N,a*4))>125);
      }
    }
  }
});

test('collector banks face south on the long dorm while the short links have separate slats',()=>{
  const long=roof(766),short=roof(765);
  assert.ok(long.cells.tile.ni>0&&short.cells.tile.ni>long.cells.tile.ni);
  const {N,nv}=long.cells.metal;
  assert.ok(nv>100);
  for(let i=0;i<nv;i++)assert.ok(N[4*i+2]>0);
  for(const east of [true,false]){
    const slats=short.boxes.filter(b=>b.w<.4&&b.d>6&&(b.x>368)===east);
    assert.ok(slats.length>8);
  }
});

test('the nine roof banks keep their broad joints and finer paired seams',()=>{
  const {cells:{metal,tile},boxes}=roof(766);
  assert.ok(boxes.length*12+(metal.ni+tile.ni)/3<1950);
  // Group by the north edge, checking each leaf against its backing.
  const rows=new Map();
  for(let i=0;i<metal.nv;i+=4){
    const [x,y,z]=metal.P.subarray(i*3,i*3+3);
    if(!rows.has(z))rows.set(z,[]);
    rows.get(z).push({x,y,end:metal.P[i*3+6],red:metal.C[i*4],low:metal.C[i*4+4]});
  }
  assert.equal(rows.size,9);
  for(const [z,[base,...leaves]] of rows){
    assert.equal(leaves.length,z>54?38:24);
    let previous=base.x;
    for(const [i,leaf] of leaves.entries()){
      const gap=i%2 ? .03 : i ? .146 : .073;
      assert.ok(Math.abs(leaf.x-previous-gap)<.001);
      assert.ok(leaf.y>base.y&&leaf.red>leaf.low);
      previous=leaf.end;
    }
    assert.ok(Math.abs(base.end-previous-.073)<.001);
  }
});

test('compact collectors stand above the slab with every support seated',()=>{
  const full=roof(766),compact=roof(766,true);
  const {top,cells:{metal},boxes}=compact;
  const feet=boxes.filter(b=>b.m==='metal'&&b.w<.1);
  assert.equal(feet.length,90);
  for(const foot of feet)assert.equal(foot.y,top);
  for(let i=1;i<metal.nv*3;i+=3){
    assert.ok(metal.P[i]>top+.42);
    assert.ok(Math.abs(metal.P[i]-full.cells.metal.P[i]-.95)<.001);
  }
  assert.deepEqual(compact.cells.tile.P,full.cells.tile.P);
});
