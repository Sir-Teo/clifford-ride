import test from 'node:test';
import assert from 'node:assert/strict';
import * as W from '../world.js';
import raw from '../data/world.json' with {type:'json'};
import {southCheckpoint,checkpointTree,fitsCheckpoint} from '../horizon-checkpoint.js';

W.setData(raw);W.prepRoads();
const {D,ground,lin}=W,estate=W.pts(D.estate[0]);

test('South checkpoint sits inside the estate, clear of both pavements and road 242',()=>{
  const batches={};
  let triangles=0,stops=0;
  function check(x,z){
    assert.ok(W.inside(estate,x,z),[x,z].join());
    assert.ok(W.roadGap(x,z)>.1,[x,z,W.roadGap(x,z)].join());
  }
  function corners(x,z,w,d,a){
    const c=Math.cos(a),s=Math.sin(a);
    for(const u of [-w/2,w/2])for(const v of [-d/2,d/2])check(x+u*c+v*s,z-u*s+v*c);
  }
  southCheckpoint({D,lin,ground,buf:k=>batches[k]??=new W.Buf(),
    box(m,x,y,z,w,h,d,col,a){corners(x,z,w,d,a);triangles+=12},
    solid(x,z,w,d,a){corners(x,z,w,d,a);stops++},
    put(m,g,mat){
      const p=g.attributes.position;
      for(let i=0;i<p.count;i++)check(p.getX(i)+mat.elements[12],p.getZ(i)+mat.elements[14]);
      triangles+=p.count/3;
    }});
  for(const {P,nv,ni,I,N} of Object.values(batches)){
    for(let j=0;j<ni;j+=3){
      const [a,b,c]=I.subarray(j,j+3);
      assert.ok(a<nv&&b<nv&&c<nv);
      const delta=k=>[0,1,2].map(d=>P[k*3+d]-P[a*3+d]);
      const [x,y,z]=delta(b),[u,v,w]=delta(c);
      const [i,l,m]=N.subarray(a*4,a*4+3);
      assert.ok((y*w-z*v)*i+(z*u-x*w)*l+(x*v-y*u)*m>0,[a,b,c].join());
    }
    for(let j=0;j<nv;j++)check(P[3*j],P[3*j+2]);
    triangles+=ni/3;
  }
  assert.ok(triangles<=588,triangles);
  assert.equal(stops,9);
});

test('the half-glazed door faces 241 and clears the projecting sill',()=>{
  const angle=Math.atan2(32.3,73.1),c=Math.cos(angle),s=Math.sin(angle);
  const y=ground(1384.9+7.29*c+9.97*s,450.1-7.29*s+9.97*c)+.22;
  const panels=[],noop=()=>{};
  southCheckpoint({D,ground,lin,box:noop,solid:noop,put:noop,buf:k=>({
    quad(a,b,e,f,n){
      if(k!=='metal'||n[0]*s+n[2]*c>-.999)return;
      const q=[a,b,e,f].map(([x,h,z])=>[(x-1384.9)*c-(z-450.1)*s-7.29,h-y,
        (x-1384.9)*s+(z-450.1)*c-9.97]);
      if(q.every(([u,h,d])=>u>0&&h>=0&&h<2.1&&d< -1.18))panels.push(q);
    }
  })});
  assert.equal(panels.length,4);
  const [kick,glass]=panels.filter(q=>Math.abs(q[0][0]-q[1][0])<.7);
  assert.ok(kick[0][1]<.14&&kick[2][1]<glass[0][1]&&glass[2][1]>1.95);
});

test('Only the surveyed road pair gets the booth and its four relocated plants',()=>{
  assert.ok(fitsCheckpoint(D));
  assert.ok(!fitsCheckpoint({...D,roads:[]}));
  southCheckpoint({D:{roads:[]}});
  const moved=raw.items.map(checkpointTree).filter(Boolean);
  assert.equal(moved.length,4);
  for(const row of moved)assert.ok(D.items.some(t=>t.join()===row.join()),row.join());
});

test('the four canopy corners close and each gold diamond has a clear centre',()=>{
  const angle=Math.atan2(32.3,73.1),c=Math.cos(angle),s=Math.sin(angle);
  const noop=()=>{},faces=[],bars=[];
  southCheckpoint({D,ground,lin,box:noop,solid:noop,put:noop,buf:m=>({
    quad(a,b,e,f,n,uv,col){
      const points=[a,b,e,f].map(([x,y,z])=>[(x-1384.9)*c-(z-450.1)*s,y,(x-1384.9)*s+(z-450.1)*c]);
      if(m==='plain')faces.push(points);
      else bars.push({points,col});
    }
  })});
  assert.equal(faces.length,12);
  for(let i=0;i<faces.length;i++){
    const [a,b,e,f]=faces[i],next=faces[i-i%4+(i+1)%4];
    assert.deepEqual(a,next[1]);
    assert.deepEqual(f,next[2]);
    assert.ok(e[1]>b[1]);
    if(i>=4){
      assert.deepEqual(a,faces[i-4][3]);
      assert.deepEqual(b,faces[i-4][2]);
    }
  }
  for(const [centre,d] of [[-7.69,9.18],[10.07,9.97]]){
    const leaf=bars.filter(({points})=>Math.abs(points[0][2]-d)<.04);
    const gold=leaf.filter(({col})=>col[0]===lin('#d3a04a')[0]);
    assert.equal(gold.length,4);
    const height=gold.flatMap(q=>q.points).reduce((h,p)=>h+p[1]/16,0);
    for(const {points,col} of leaf){
      if(col[0]!==lin('#302b30')[0])continue;
      assert.ok([[0,centre],[1,height]].some(([i,v])=>
        points.every(p=>p[i]<v-.25)||points.every(p=>p[i]>v+.25)));
    }
  }
});
