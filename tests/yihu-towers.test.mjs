import test from 'node:test';
import assert from 'node:assert/strict';
import {Buf,inside,lin,pts} from '../world.js';
import {yihuPlan,yihuElevation} from '../lake-towers.js';
import data from '../data/world.json' with {type:'json'};

const row=data.buildings.slice(1124,1138).map((b,i)=>({
  name:b[3],bi:1124+i,p:pts(b[4]),plan:yihuPlan(pts(b[4]))
}));

test('the curved and wide towers follow the lake past the bend and leave two solid walls on each end',()=>{
  assert.deepEqual(row.filter(t=>t.plan.wide).map(t=>t.name).sort(),
    ['7座','8座','9座','10座','11座','16座'].sort());
  for(const {p,plan:{edges,front,P,dx,dz}} of row){
    assert.equal(edges.filter(e=>e.end).length,4);
    assert.ok(front[0].u < -22 && front.at(-1).u > 22);
    assert.ok(front.every((e,i)=>e.v>17&&(!i||front[i-1].u<e.u)));
    for(const [i,e] of edges.entries()){
      const [x,,z]=P([e.u,e.v],0);
      assert.ok(Math.hypot(x-p[i][0],z-p[i][1])<1e-8);
      if(e.front)assert.ok(!e.end&&e.dx*dx+e.dz*dz<-.52);
    }
  }
});

test('each lake front has a solid core, two banks of balconies and a gold crown below the roof',()=>{
  for(const {bi,plan} of row){
    const Q=new Buf(),B=new Buf(),bay=new Buf(),glass=new Buf(),fh=3.1,hi=18,top=hi+30*fh;
    yihuElevation(plan,{Q,B,bay,glass,hi,top,fh,bi,tint:[1,1,1],lin});
    const colour=lin('#d7ac65').map(c=>Math.floor(c*32768));
    const corners=[],surfaces=[];
    for(let i=0;i<Q.nv;i++){
      if(colour.every((c,j)=>Q.C[4*i+j]===c))corners.push(Q.P[i*3+1]);
      if(i%4===0&&Q.P[i*3+7]-Q.P[i*3+1]>75){
        surfaces.push([(Q.P[i*3]+Q.P[i*3+3])/2,(Q.P[i*3+2]+Q.P[i*3+5])/2]);
      }
    }
    assert.equal(corners.length,4);
    assert.ok(Math.min(...corners)>top-2*fh&&Math.max(...corners)<top);
    assert.equal(glass.nv/4,2*6*29);
    assert.ok(Q.nv+B.nv+bay.nv+glass.nv<9000);
    const points=new Map();
    for(const m of [Q,B,bay,glass]){
      assert.ok(m.nv>0&&m.P.subarray(0,m.nv*3).every(Number.isFinite));
      for(let j=0;j<m.nv*4;j+=4)assert.ok(Math.abs(Math.hypot(m.N[j],m.N[j+1],m.N[j+2])-127)<1);
      for(let i=0;i<m.nv*3;i+=3){
        const x=m.P[i],z=m.P[i+2];
        points.set([x,z].join(),[x,z]);
      }
    }
    for(const t of row)if(t.bi!==bi){
      for(const [x,z] of points.values())assert.ok(!inside(t.p,x,z),bi+' intrudes into '+t.bi);
    }
    const [x,,z]=plan.P([0,23.88],hi+fh);
    assert.ok(surfaces.some(([u,v])=>Math.hypot(u-x,v-z)<1e-4));
  }
});

test('raised diamond and plaster fill one panel without stacked decals',()=>{
  for(const {bi,plan} of row){
    const Q=new Buf(),fh=3.1,hi=18,top=hi+30*fh;
    yihuElevation(plan,{Q,B:new Buf(),bay:new Buf(),glass:new Buf(),hi,top,fh,bi,tint:[1,1,1],lin});
    const {wide,P,dx,dz}=plan,half=wide?2.65:2.43;
    const [X,Y,Z]=P([0,wide?27.58:27.19],top-2*fh);
    const panel=i=>{
      const x=Q.P[i*3]-X,y=Q.P[i*3+1]-Y,z=Q.P[i*3+2]-Z;
      const u=-x*dx-z*dz,v=x*dz-z*dx;
      return Math.abs(u)<=half+.001&&v>=-.001&&v<.141&&y>=-.001&&y<=2*fh+.001?[u,y]:null;
    };
    let area=0;
    for(let i=0;i<Q.ni;i+=3){
      const a=panel(Q.I[i]),b=panel(Q.I[i+1]),c=panel(Q.I[i+2]);
      if(a&&b&&c)area+=Math.abs((b[0]-a[0])*(c[1]-a[1])-(b[1]-a[1])*(c[0]-a[0]))/2;
    }
    assert.ok(Math.abs(area-4*half*fh)<.005,bi+' projected area '+area);
  }
});
