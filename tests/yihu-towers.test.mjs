import test from 'node:test';
import assert from 'node:assert/strict';
import {Buf,inside,lin,pts} from '../world.js';
import {yihuPlan,yihuElevation,compactYihu} from '../lake-towers.js';
import roofs from '../data/compact.json' with {type:'json'};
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
    const Q=new Buf(),B=new Buf(),bay=new Buf(),glass=new Buf(),rail=new Buf(),fh=3.1,hi=18,top=hi+30*fh;
    yihuElevation(plan,{Q,B,bay,glass,rail,hi,top,fh,bi,tint:[1,1,1],lin});
    const colour=lin('#d7ac65').map(c=>Math.floor(c*32768));
    const corners=[],surfaces=[];
    for(let i=0;i<Q.nv;i++){
      if(colour.every((c,j)=>Q.C[4*i+j]===c))corners.push(Q.P[i*3+1]);
      if(i%4===0&&Q.P[i*3+7]-Q.P[i*3+1]>5){
        surfaces.push([(Q.P[i*3]+Q.P[i*3+3])/2,(Q.P[i*3+2]+Q.P[i*3+5])/2,
          Q.P[i*3+1],Q.P[i*3+7]]);
      }
    }
    assert.equal(corners.length,4);
    assert.ok(Math.min(...corners)>top-2*fh&&Math.max(...corners)<top);
    // Six bridge rails plus both banks of balcony screens.
    assert.equal((glass.nv+rail.nv)/4,2*6*29+6);
    assert.ok(rail.nv>4*glass.nv);
    assert.ok(Q.nv+B.nv+bay.nv+glass.nv+rail.nv<9000);
    const points=new Map();
    for(const m of [Q,B,bay,glass,rail]){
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
    // Even though the core now has independent shading per recess,
    // require unbroken coverage from the plinth through the top slab.
    const core=surfaces.filter(([u,v])=>Math.hypot(u-x,v-z)<1e-4);
    assert.equal(core.length,8);
    let y=hi+fh;
    for(const [,,lo,high] of core){
      assert.ok(Math.abs(y-lo)<1e-4);
      y=high;
    }
    assert.ok(Math.abs(y-top)<1e-4);
  }
});

test('raised diamond and plaster fill one panel without stacked decals',()=>{
  for(const {bi,plan} of row){
    const Q=new Buf(),fh=3.1,hi=18,top=hi+30*fh;
    yihuElevation(plan,{Q,B:new Buf(),bay:new Buf(),glass:new Buf(),rail:new Buf(),hi,top,fh,bi,tint:[1,1,1],lin});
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

test('only the fourteen mapped compact towers wrap paired balconies and leave their end walls solid',()=>{
  const draw=(t,B,R)=>compactYihu(t,B,R,lin,data,()=>15);
  const towers=roofs.filter(t=>draw(t));
  assert.equal(towers.length,14);
  for(const t of towers){
    const changed=structuredClone(t);
    changed.p[0][0]+=.01;
    assert.equal(draw(changed),undefined);
    assert.equal(draw({...t,top:t.top+1}),undefined);
    assert.equal(draw({...t,name:'4座'}),undefined);
    const B=new Buf(),R=new Buf(),edge=draw(t,B,R);
    const {edges}=yihuPlan(t.p);
    for(const [i,e] of edges.entries()){
      const count=B.nv;
      assert.equal(edge(i,t.lo-.15),!!(e.end||e.front));
      if(e.end)assert.equal(B.nv,count);
    }
    // Four curved bays, four sash stacks and four outer gallery panels
    // on each of the two wings. All close at the original parapet.
    assert.equal(B.nv,4*(4*3+4+4*2));
    assert.ok(B.nv+R.nv<260);
    for(const mesh of [B,R]){
      let top=-Infinity;
      for(let k=0;k<mesh.nv;k++){
        const [x,y,z]=mesh.P.subarray(3*k,3*k+3);
        assert.ok(Number.isFinite(x+y+z));
        top=Math.max(y,top);
      }
      assert.ok(Math.abs(top-t.top)<.001);
    }
    for(let i=0;i<B.nv;i+=4){
      const start=B.U[2*i],end=B.U[2*i+2],id=B.C[4*i+3];
      assert.ok([11,13].includes(id%16));
      assert.ok(Math.abs(B.U[2*i+5]-31-1.4/3.1)<1e-4);
      if(start%1===0)continue;
      assert.ok(end>start);
      assert.equal(start,B.U[2*i-6]);
      assert.equal(id,B.C[4*i-1]);
    }
  }
});
