import test from 'node:test';
import assert from 'node:assert/strict';
import {northBend,northBendBlocks,northWall} from '../school-north-bend.js';
import data from '../data/world.json' with {type:'json'};
import {schoolPlant} from '../academy-front.js';

test('north turn twin bin stays behind the lane boundary with an open slot above each label',()=>{
  const boxes=[],blocks=[];
  northBend({box:(m,x,y,z,w,h,d)=>boxes.push({x,y,z,w,h,d}),beam(){},cyl(){},lin:c=>c,buf:()=>({quad(){}})},0);
  northBendBlocks((x,z,w,d)=>blocks.push({x,z,w,d}));
  const bin=boxes.filter(b=>Math.abs(b.x-300.3)<.6&&b.z>-579&&b.z<-578);
  const labels=bin.filter(b=>b.w>.2&&b.w<.25&&b.h>.2);
  assert.equal(labels.length,2);
  const cap=bin.find(b=>b.y>1&&b.w>1);
  for(const label of labels){
    assert.ok(Math.abs(label.x-cap.x)<cap.w/2);
    assert.ok(!bin.some(b=>Math.abs(label.x-b.x)<b.w/2&&b.y<cap.y&&b.y+b.h>cap.y-.18));
  }
  for(const b of bin){
    assert.ok(blocks.some(k=>2*Math.abs(b.x-k.x)+b.w<=k.w&&2*Math.abs(b.z-k.z)+b.d<=k.d));
    assert.ok(b.z+b.d/2<-578.4);
  }
});

test('the five trees below the Food Street sign stay in place and frame the sightline',()=>{
  const trees=data.items.filter(([x,z,k])=>k===0&&x>2950&&x<3060&&z< -5820&&z> -6110);
  assert.equal(trees.length,5);
  for(const [x,z,k,s] of trees){
    const t={x:x/10,z:z/10,k,s:s/100};
    assert.equal(schoolPlant(t),false);
    assert.deepEqual([t.x,t.z],[x/10,z/10]);
    assert.ok(t.s>.4&&t.s<=(z> -5900?.47:.67));
  }
});

test('paired uprights meet the handrail and each stepped pier meets the next bay',()=>{
  const boxes=[],bars=[];
  northBend({beam(){},cyl(){},lin:c=>c,buf:()=>({quad:(...p)=>bars.push(p)}),
    box(m,x,y,z,w,h,d){if(z===-579.48)boxes.push({x,y,w,h,d})}},0);
  const piers=boxes.filter(b=>b.h===.514),sills=boxes.filter(b=>b.h===.178);
  assert.equal(piers.length,28);
  assert.equal(sills.length,13);
  for(const x of [northWall.left,northWall.right])
    assert.ok(piers.some(p=>Math.abs(p.x-x)<p.w/2&&p.d/2>.12));
  for(const b of [...sills,...boxes.filter(b=>b.h===.046)])
    for(const end of [-1,1])assert.ok(piers.some(p=>Math.abs(b.x+end*b.w/2-p.x)<p.w/2));
  assert.equal(bars.length,14*5*2*2);
  for(let j=0;j<bars.length;j+=2){
    const [a,b,c]=bars[j],[d,e]=bars[j+1];
    assert.ok(a[0]<b[0]&&d[2]<e[2]&&Math.abs((a[0]+b[0])/2-d[0])<1e-6);
    assert.ok(boxes.some(r=>r.h===.046&&Math.abs(d[0]-r.x)<r.w/2&&c[1]>r.y&&c[1]<r.y+r.h));
    assert.ok(a[1]<.965&&e[2]<-579.4);
  }
});
