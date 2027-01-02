import test from 'node:test';
import assert from 'node:assert/strict';
import {courtWalk,sideline} from '../school-court-walk.js';
import {lin} from '../world.js';

test('the high screen faces the court, with an open approach under its east canopy',()=>{
  const boxes=[],quads=[],hits=[];
  courtWalk({ground:()=>-.085,lin,mats:{hedge:true,vergeSprays:true},
    patch(x,z,X,Z,density,draw){
      assert.ok(Math.round((X-x)*density)*Math.round((Z-z)*density)<22000);
      draw({fillRect(){}},X-x,Z-z);
    },
    // The gatehouse beyond the east end is measured in school-court-edge.test.mjs.
    box:(m,x,y,z,w,h,d)=>{if(x<400)boxes.push({m,x,y,z,w,h,d})},
    solid:(...s)=>{if(s[0]<400)hits.push(s)},
    buf:(m,x)=>({quad(...q){
      assert.ok(q.flat(2).every(v=>v===undefined||Number.isFinite(v)));
      // The gatehouse hood projects west of x=400. Use its batch origin.
      if((x??q[0][0])<400)quads.push({m,q});
    }})});
  const rails=boxes.filter(b=>b.m==='metal'&&b.z===-337.32&&b.w>3);
  assert.equal(rails.length,7);
  for(const r of rails)assert.ok(Math.abs(r.x+r.w/2-392.4)<.001);
  for(const r of rails.slice(3))assert.ok(r.x-r.w/2>389);
  const canopy=boxes.find(b=>b.w>4&&b.d>1&&b.y>2.3);
  assert.ok(canopy.x+canopy.w/2>393.6&&canopy.x-canopy.w/2<389.16);
  for(const [x,z,w,d] of hits){
    assert.ok(z-d/2> -339.35+.45);
    assert.ok(Math.abs(x-393)-w/2>.55);
  }
  for(const {x,y,z,w,h,d} of boxes){
    if(y+h<.1||y>2.25)continue;
    assert.ok(z-d/2>sideline&&z-d/2> -338.9);
    assert.ok(Math.abs(x-393)-w/2>.55||z-d/2> -336.75);
  }
  const bins=hits.filter(([,z])=>z< -338.2);
  assert.equal(bins.length,2);
  for(const [x,z] of bins){
    const faces=quads.filter(({m,q:[a]})=>m==='white'&&Math.abs(a[0]-x)<.56&&Math.abs(a[2]-z)<.24);
    assert.equal(faces.filter(({q})=>q[4][1]===1).length,2);
    const slats=faces.filter(({q})=>q[8]&&q[4][2]===-1);
    assert.equal(slats.length,10);
    for(const s of [-1,1]){
      const sides=faces.filter(({q})=>q[4][0]===s);
      assert.equal(sides.length,5);
      for(const {q:[a,b]} of sides)assert.ok((a[2]-b[2])*s>0);
    }
    assert.equal(faces.filter(({q:[a]})=>a[1]>.76&&Math.abs(a[0]-x)<.06).length,2);
  }
  assert.ok(quads.some(({m,q:[a]})=>m==='hedge'&&a[0]>352&&a[0]<355));
  const leaves=quads.filter(({m})=>m==='vergeSprays');
  assert.equal(leaves.length,200);
  // The eighth argument fills the alpha channel. Zero made the
  // entire planting disappear at the material's alpha threshold.
  for(const {q} of leaves)assert.equal(q[7],undefined);
  assert.ok(boxes.length*12+quads.length*2<=2400);
});
