import test from 'node:test';
import assert from 'node:assert/strict';
import * as W from '../world.js';
import data from '../data/world.json' with {type:'json'};
import {layout} from '../equ-plan.js';
import {cuihuT,cuihuTDoor} from '../equ-t.js';

W.setData(data);
W.prepRoads();
const sites=layout().filter(s=>s.k==='T').map((s,i)=>({...s,index:i,seed:5050+i,
  floors:5,base:W.ground(s.x,s.z)+.16}));

function build(s){
  const batches={},boxes=[],fits=[];
  const buf=key=>batches[key]??=new W.Buf();
  const box=(key,x,y,z,w,h,d,c,a)=>boxes.push({key,x,y,z,w,h,d,c,a});
  cuihuT({buf,box,fits,ground:W.ground,lin:W.lin},s);
  const local=(x,y,z)=>[(x-s.x)*Math.cos(s.a)+(z-s.z)*Math.sin(s.a),y-s.base,
    (z-s.z)*Math.cos(s.a)-(x-s.x)*Math.sin(s.a)];
  return {batches,boxes,fits,local};
}

test('Cuihu T wings follow all three rows and leave a recessed central entrance',()=>{
  assert.equal(sites.length,20);
  assert.deepEqual([...new Set(sites.map(s=>s.tag))].sort(),['E7','M7','W6']);
  for(const s of sites){
    const {batches,boxes,fits,local}=build(s);
    const door=cuihuTDoor(s),[u,,v]=local(door.x,s.base,door.z);
    assert.ok(Math.abs(u)<.001&&Math.abs(v-8.99)<.001&&door.width>=1.8);
    const ground=W.ground(door.x,door.z);
    assert.ok(ground<s.base&&s.base-ground<1.5);
    for(const b of boxes){
      const [x,y,z]=local(b.x,b.y,b.z);
      assert.ok(b.w>0&&b.h>0&&b.d>0&&Math.abs(b.a+s.a)<.001);
      assert.ok(Math.abs(x)-b.w/2>=.91 || z+b.d/2<=v+.2 || y>=2.34,
        'the canopy must leave walking headroom');
    }
    assert.ok(fits.length>0&&fits.every(f=>f[0]===3&&f.slice(1,7).every(Number.isFinite)));
    const foot=batches.pave,rail=batches.flowerRail??batches.crossRail;
    for(const [x,z] of s.p){
      let supported=false;
      for(let i=0;i<foot.nv;i++){
        const p=3*i;
        if(Math.hypot(x-foot.P[p],z-foot.P[p+2])<.001&&foot.P[p+1]<W.ground(x,z))supported=true;
      }
      assert.ok(supported,'footing at each corner');
    }
    const levels=new Set();
    for(let i=0;i<rail.nv;i++){
      const [x,y,z]=local(...rail.P.subarray(i*3,i*3+3));
      assert.ok(Math.abs(x)>1.29&&Math.abs(x)<5.81&&z>=9.96&&z<12.59);
      levels.add(Math.sign(x)*Math.floor(y/3.03));
    }
    assert.deepEqual(levels,new Set([-4,-3,-2,-1,1,2,3,4]));
    const pane=batches.dquPane;
    const ids=new Set();
    for(let i=0;i<pane.nv;i+=4){
      const [x,y,z]=local(...pane.P.subarray(i*3,i*3+3));
      if(Math.abs(x)>1.3&&z>9.97)ids.add(pane.C[i*4+3]);
      assert.ok(y>0&&y<15.15);
    }
    assert.ok(ids.size>=9,'the two stacks of sliders have independent room lighting');
  }
});

test('Cuihu T roof and light well stay within the terrace envelope and mesh budget',()=>{
  for(const s of sites){
    const {batches,boxes,local}=build(s);
    let triangles=boxes.length*12,peak=0;
    for(const b of Object.values(batches)){
      triangles+=b.ni/3;
      for(let i=0;i<b.nv;i++){
        const [u,y,v]=local(...b.P.subarray(3*i,3*i+3));
        assert.ok(Math.abs(u)<=8.1&&v>=-10.18&&v<=12.59&&Number.isFinite(y));
        assert.ok(Math.abs(u)>1.1||v>1.8,'light well open to the north');
        peak=Math.max(peak,y);
      }
      for(let i=0;i<b.ni;i++)assert.ok(b.I[i]<b.nv);
    }
    assert.ok(triangles<5000);
    assert.ok(Math.abs(peak-16.05)<.001);
  }
});
