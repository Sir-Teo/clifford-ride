import test from 'node:test';
import assert from 'node:assert/strict';
import {Buf,lin,rng} from '../world.js';
import {villas} from '../garden-lane.js';
import {gardenVilla} from '../garden-villa.js';

function build(v){
  const parts=[],cells={};
  const box=(m,x,y,z,w,h,d,c,yaw,rx,rz)=>parts.push({m,x,y,z,w,h,d,rx,rz});
  gardenVilla({...v,x:0,z:0,base:0,lo:-.32,lin,rng,box,buf:m=>cells[m]??=new Buf()});
  return {parts,cells};
}
const homes=villas.filter(v=>v.row===1).sort((a,b)=>b.x-a.x);
const corner=build(homes[0]),next=build(homes[1]);

test('the two open steel shades on the northern end villa land on capped piers',()=>{
  const {parts}=corner;
  const posts=parts.filter(p=>p.m==='metal'&&p.w===.121&&p.d===.121);
  assert.equal(posts.length,4);
  const shades=new Set();
  for(const post of posts){
    const cap=parts.find(p=>p.x===post.x&&p.z===post.z&&p.w>.4&&p.h<.2&&Math.abs(p.y+p.h-post.y)<.005);
    assert.ok(cap);
    const beam=parts.find(p=>p.m==='metal'&&p.w>2&&Math.abs(p.x-post.x)<p.w/2&&
      Math.abs(post.z-p.z)<p.d/2&&p.y<post.y+post.h&&p.y+p.h>post.y+post.h);
    assert.ok(beam);
    shades.add(beam.y);
    assert.ok(beam.y-(cap.y-1.2)>2.25);
  }
  assert.equal(shades.size,2);
  const front=parts.filter(p=>p.m==='metal'&&Math.abs(p.rz)>.7&&p.z>5.8);
  for(const x of front){
    assert.ok(parts.some(p=>p.x===x.x&&p.y===x.y&&p.z===x.z&&p.rz===-x.rz));
  }
  assert.ok(front.filter(p=>p.y>6.4).length>=4);
  assert.ok(front.filter(p=>p.y<4.4).length>=8);
});

test('the second house has a glazed corner behind the upper rail and a clear lower balcony',()=>{
  const glass=next.cells.dquPane;
  const points=Array.from({length:glass.nv},(_,i)=>glass.P.subarray(3*i,3*i+3));
  const front=points.filter(([x,y,z])=>x>0&&y>6.5&&z>5.9);
  const side=points.filter(([x,y,z])=>x>4.45&&y>6.5&&z>4);
  assert.equal(front.length,2);
  assert.equal(side.length,2);
  assert.ok(!points.some(([x,y,z])=>x>0&&y>3.35&&y<6&&z>4.8));
  for(const q of [front,side])assert.ok(Math.abs(q[0][1]-q[1][1])>2.2);
  const pickets=next.parts.filter(p=>p.m==='metal'&&p.w<.04&&p.h>.68&&p.z>front[0][2]);
  assert.ok(pickets.filter(p=>p.y>6.3).length>20);
  assert.ok(pickets.filter(p=>p.y<4.4).length>20);
});

test('the neighbour beyond No. 2 has three lights facing the lane and four around the return',()=>{
  const v=villas.find(v=>v.style===10);
  const {parts,cells}=build(v);
  const g=cells.dquPane;
  const glass=Array.from({length:g.nv/4},(_,j)=>g.P.subarray(j*12,j*12+12))
    .filter(p=>p[1]>6.5&&p[7]>9);
  assert.equal(glass.length,2);
  for(const p of glass){
    const side=p[0]===p[3],axis=side?'z':'x',j=side?2:0;
    const posts=parts.filter(b=>b.m==='metal'&&Math.abs(b.y-p[1])<.001&&
      Math.abs(b.y+b.h-p[7])<.001&&(side?b.d:b.w)===.082).map(b=>b[axis]);
    assert.equal(posts.length,side?5:4);
    assert.ok(Math.abs(posts[0]-p[j])<.001&&Math.abs(posts.at(-1)-p[j+3])<.001);
  }
});

test('the corner blind sits between the upper lights and has two rows of woven diamonds',()=>{
  const g=corner.cells.white,rows=new Map();
  for(let j=0;j<g.nv;j+=4){
    const p=g.P.subarray(3*j,3*j+12);
    if(p[1]<7||p[2]<6.28||Math.abs(p[4]-p[10]-.086)>.0001)continue;
    assert.ok(Math.abs(p[0]-p[6]-.076)<.0001);
    assert.ok(p[0]<-2.15&&p[6]>-3.15);
    rows.set(p[1],(rows.get(p[1])??0)+1);
  }
  assert.deepEqual([...rows.values()],[7,7]);
});
