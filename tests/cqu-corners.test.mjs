import test from 'node:test';
import assert from 'node:assert/strict';
import {Matrix4,Vector3} from '../lib/three.module.min.js';
import data from '../data/world.json' with {type:'json'};
import * as W from '../world.js';
import {cquCorners,streets,west,east} from '../cqu-corners.js';
import {fuhuaCourtGates} from '../fuhua-25.js';
import {streetCentre} from '../cqu-site.js';
import {cquLawn} from '../cqu-lawn.js';

W.setData(data);W.prepRoads();
const ring=W.pts(W.D.estate[0]);
function build(fn,compact){
  const walls=[],solids=[],boxes=[],lamps=[],cyls=[];let tris=0;
  const buffers=new Map(),seen=[];
  const buf=(m,x,z)=>{
    if(!buffers.has(m))buffers.set(m,new W.Buf());
    seen.push([m,x,z]);return buffers.get(m);
  };
  const env={...W,walls,night:[],canopyLamps:lamps,compact,tops:[],fits:compact?undefined:[],
    cv:()=>[{},new Proxy({},{get:()=>()=>{},set:()=>true})],tx:()=>null,mats:{cquBoards:{},cquPlate:{},cquIron:{},shadeMirror:{},foyer:{}},
    V:(x,y,z)=>new Vector3(x,y,z),buf,at:()=>new Matrix4(),
    box(m,x,y,z,w,h,d){boxes.push([m,x,y,z,w,h,d]);tris+=12},cyl(m,x,y,z,r,h,c,n=14){cyls.push([m,x,y,z,r,h,c]);tris+=4*n},
    beam(){tris+=12},pyr(){tris+=6},put(m,g){tris+=(g.index?.count??g.attributes.position.count)/3},
    solid(x,z,w,d){solids.push([x,z,w,d])}};
  const items=fn(env);
  for(const b of buffers.values())tris+=b.ni/3;

  return {walls,solids,boxes,cyls,lamps,tris,items,buffers};
}
const built=[false,true].map(c=>[cquCorners,fuhuaCourtGates,cquLawn].map(f=>build(f,c)));

test('one way streets alternate and each has an entrance at one end',()=>{
  assert.equal(streets.length,22);
  for(const n of streets){
    const a=west[n]??'',b=east[n]??'';
    if(a&&b)assert.ok(a.includes('no')!==b.includes('no'),'street '+n);
  }
});

test('posts, lamps, bins, gates and booths leave the carriageways clear',()=>{
  for(const b of built[0]){
    for(const [x,z,X,Z] of b.walls){
      assert.ok([x,z,X,Z].every(Number.isFinite));
      for(const t of [0,.5,1]){
        const p=[x+(X-x)*t,z+(Z-z)*t];
        assert.ok(W.inside(ring,...p),p+' outside');
        assert.ok(W.roadGap(...p)>.12,p+' on the road '+W.roadGap(...p));
      }
    }
    for(const [x,z,w,d] of b.solids)if(x>410)assert.ok(W.roadGap(x,z)>Math.min(w,d)/2-.06,[x,z]+' solid '+W.roadGap(x,z));
  }
});

test('each eastern mouth with a disc has its post by 福华路',()=>{
  const posts=built[0][0].cyls.filter(([,x,,z,,h,c])=>x>585&&z<310&&c==='#39806a'&&h>2.72);
  for(const n of Object.keys(east)){
    const z=streetCentre(streets.indexOf(+n),598);
    assert.ok(posts.some(p=>p[1]<600&&Math.abs(p[3]-z)<9),'street '+n);
  }
});

test('the new street furniture keeps to its triangle budget',()=>{
  const full=built[0].map(b=>Math.round(b.tris)),small=built[1].map(b=>Math.round(b.tris));
  assert.ok(full.reduce((a,b)=>a+b)<131500,full.join());
  assert.ok(small.reduce((a,b)=>a+b)<72500,small.join());
  for(const b of built.flat())for(const g of b.buffers.values())for(let i=0;i<g.nv*3;i++)assert.ok(Number.isFinite(g.P[i]));
});

test('street scenes leave the filmed kerbs for the passages between the terraces',async()=>{
  const {placePassageFinds}=await import('../finds.js'),{vergeGaps}=await import('../cqu-site.js');
  const prop=(k,x,z)=>({k,x,z,m:{position:{set(){}},rotation:{set(){}}}});
  const list=[prop('tea',470,-448),prop('dog',471,-448),prop('fish',470,-448),prop('tea',300,-448)];
  placePassageFinds(list,W.ground,vergeGaps);
  for(const p of list.slice(0,2)){
    assert.ok(Math.hypot(p.x-470,p.z+448)<80&&W.roadGap(p.x,p.z)>3.5);
    assert.ok(p.home.every(Number.isFinite));
  }
  assert.ok(Math.hypot(list[0].x-list[1].x,list[0].z-list[1].z)>5);
  assert.deepEqual(list.slice(2).map(p=>p.x),[470,300]);
});
