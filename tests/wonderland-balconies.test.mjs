import test from 'node:test';
import assert from 'node:assert/strict';
import data from '../data/world.json' with {type:'json'};
import {lin,rng,pts} from '../world.js';
import {schoolFace,wonderlandSkyline} from '../wonderland-skyline.js';

const base=41.25,fh=3.1,levels=31;
const near=(a,b)=>Math.abs(a-b)<1e-5;
function face(id,i,a,b){
  const u=b[0]-a[0],v=b[1]-a[1],len=Math.hypot(u,v);
  function local([x,y,z]){
    return [((x-a[0])*u+(z-a[1])*v)/len,y,((z-a[1])*u-(x-a[0])*v)/len];
  }
  const front=[],buf=m=>({quad:(A,B,C,D,N,uv,color)=>{
    if(N[2]*u-N[0]*v<len-.001)return;
    const [l,y,d]=local(A),[h,Y]=local(C);
    front.push({m,l,h,d,y,Y,uv,color});
  }});
  wonderlandSkyline({buf,lin,rng},id,i,a,b,base,fh,levels,1.4);
  return front;
}
const all=[];
for(let id=926;id<=949;id++){
  const p=pts(data.buildings[id][4]);
  p.forEach((a,i)=>{
    const b=p[(i+1)%p.length];
    if(schoolFace(id,i,a,b))all.push({id,i,a,b,front:face(id,i,a,b)});
  });
}

test('each open balcony has a separate skirt, railing and handrail above the slab',()=>{
  let balconies=0;
  for(const {id,i,front} of all){
    const rails=front.filter(p=>p.m==='rail');
    if(!rails.length)continue;
    const ranges=new Map();
    for(const r of rails){
      const story=Math.floor((r.y-base)/fh);
      assert.ok(story>0&&story<levels);
      const v=ranges.get(story)??[];
      v.push(r);
      ranges.set(story,v);
      const sameBay=p=>near(p.l,r.l)&&near(p.h,r.h);
      const skirt=front.find(p=>p.m==='foyer'&&sameBay(p)&&near(p.Y,r.y));
      const handrail=front.find(p=>p.m==='metal'&&sameBay(p)&&near(p.y,r.Y));
      assert.ok(skirt&&handrail,`unprotected opening at ${id} wall ${i}`);
      assert.ok(near(r.d,skirt.d)&&r.d<=handrail.d+.0001);
      assert.ok(front.some(p=>p.m==='plain'&&sameBay(p)&&near(p.Y,skirt.y)&&p.d>=r.d));
      balconies++;
    }
    assert.equal(ranges.size,levels-1);
    for(const row of ranges.values()){
      row.sort((a,b)=>a.l-b.l);
      for(let k=1;k<row.length;k++)assert.ok(row[k].l-row[k-1].h>.6);
    }
  }
  // Fourteen pairs, four returns and five narrow stair stacks.
  assert.equal(balconies,(14*2+4+5)*(levels-1));
});

test('drying racks stay between piers, behind the rails, with intact cloth atlas cells',()=>{
  const columns=new Set(),colors=new Set();
  for(const {id,i,a,b,front} of all){
    const laundry=front.filter(p=>p.m==='cloth');
    if(!laundry.length)continue;
    assert.deepEqual(laundry,face(id,i,a,b).filter(p=>p.m==='cloth'));
    for(const p of laundry){
      const [[u,v],,[U,V]]=p.uv;
      assert.equal(Math.floor(u*4),Math.floor(U*4));
      assert.ok(U-u>.24&&V-v>.9&&V<=1&&v>=0);
      columns.add(Math.floor(u*4));
      colors.add(p.color.join(','));
      const rod=front.find(r=>r.m==='metal'&&near(r.y,p.Y)&&near(r.d,p.d)&&r.l<p.l&&r.h>p.h);
      assert.ok(rod);
      assert.ok(front.some(r=>r.m==='rail'&&near(r.l,rod.l)&&near(r.h,rod.h)&&
        r.d>p.d+.2&&p.Y>r.Y&&p.Y<r.Y+1.4));
      assert.ok(!laundry.some(q=>q!==p&&p.l<q.h&&q.l<p.h&&p.y<q.Y&&q.y<p.Y));
    }
  }
  assert.deepEqual([...columns].sort(),[0,1,2,3]);
  assert.ok(colors.size>=4);
});
