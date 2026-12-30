import test from 'node:test';
import assert from 'node:assert/strict';
import * as W from '../world.js';
import {dquSiteIndex,dquEntrances} from '../dqu-site.js';
import {dquWalks} from '../dqu-walks.js';
import {dquDoors} from '../dqu-doors.js';
import raw from '../data/world.json' with {type:'json'};

W.setData(raw);
const data=W.D;
W.prepRoads();
const tops=[...dquSiteIndex(data,W).values()].flatMap(dquEntrances).map(dqu=>({dqu}));
const quads=[],buf=m=>({quad:(a,b,c,d,n,uv)=>quads.push({m,p:[a,b,c,d],uv,n})});
const env={ground:W.ground,roadGap:W.roadGap,roads:W.roads,buf,items:data.items,bays:data.bays};
const blocked=dquWalks(tops,env);
const same=(p,q)=>p.every((v,i)=>Math.abs(v-q[i])<1e-6);
const gap=([x,,z])=>W.roadGap(x,z);

test('trace pad seams to the near side of the correct sidewalk or service kerb',()=>{
  let built=0,angled=0,south=0,parked=0;
  for(const t of tops){
    const {door:e,street,roadIndex}=t.dqu;
    const half=Math.min(2.88,e.width-.06)/2-.54;
    const start=s=>{
      const x=e.x+e.dx*s+e.nx*e.depth,z=e.z+e.dz*s+e.nz*e.depth;
      return [x,W.ground(x,z)+.055,z];
    };
    const i=quads.findIndex(q=>same(q.p[0],start(half)));
    if(roadIndex===null||t.dqu.members[0]===1292){
      assert.equal(i,-1);
      if(roadIndex!==null)assert.ok([start(half),start(-half)].every(q=>gap(q)<2.1));
      continue;
    }
    if(i<0){
      // Every omitted strip is feasible with parked cars and bays removed.
      let count=0;
      dquWalks([t],{...env,items:data.items.filter(o=>o[2]!==4),bays:[],
        buf:()=>({quad:()=>count++})});
      assert.ok(count>0);
      parked++;
      continue;
    }
    const pad=new W.Buf();
    dquDoors([t],{ground:W.ground,box:()=>{},walls:[],mats:{dquEntry:true},
      buf:m=>m==='dquEntry'?pad:new W.Buf()});
    const verts=Array.from({length:pad.nv},(_,j)=>pad.P.slice(3*j,3*j+3));
    for(const side of [-half,half]){
      const expected=Float32Array.from(start(side));
      assert.ok(verts.some(v=>same(v,expected)));
    }
    assert.ok(same(quads[i+2].p[1],start(-half)));
    let last=i;
    while(last+3<quads.length&&same(quads[last].p[3],quads[last+3].p[0]))last+=3;
    const end=[quads[last].p[3],quads[last+2].p[2]];
    const r=W.roads[roadIndex],target=r.s?2.04:.13;
    for(const p of end){
      assert.ok(Math.abs(gap(p)-target)<.001);
      assert.ok(r.p.some(([x,z],j)=>{
        if(!j)return false;
        const [a,b]=r.p[j-1],dx=x-a,dz=z-b;
        const f=Math.max(0,Math.min(1,((p[0]-a)*dx+(p[2]-b)*dz)/(dx*dx+dz*dz)));
        return Math.abs(Math.hypot(p[0]-a-dx*f,p[2]-b-dz*f)-r.w/2-target)<.002;
      }));
    }
    if(Math.abs((end[0][0]-e.x)*e.dx+(end[0][2]-e.z)*e.dz-half)>.001)angled++;
    if(street==='绿怡南路')south++;
    built++;
  }
  assert.deepEqual([built,south,angled,parked],[238,54,17,28]);
});

// Test all separating axes from both polygons in world space.
function overlaps(a,b){
  const separate=(p,q)=>p.some(([x,z],i)=>{
    const [u,v]=p[(i+1)%p.length],project=([X,Z])=>(X-x)*(v-z)-(Z-z)*(u-x);
    return Math.max(...p.map(project))<Math.min(...q.map(project))||
      Math.max(...q.map(project))<Math.min(...p.map(project));
  });
  return !separate(a,b)&&!separate(b,a);
}

test('actual paving triangles follow grade and clear walls, parked bays, vehicles and scenery',()=>{
  const polygons=[];
  function add(x,z,p){
    if(x>830&&x<1410&&z> -110&&z<245)polygons.push({x,z,p});
  }
  for(const b of data.buildings){
    const p=W.pts(b[4]);
    add(...p[0],p);
  }
  const removed=[0,0,0,0,0];
  for(const [X,Z,k,A] of [...data.items,...data.bays.map(([x,z,a])=>[x,z,5,a])]){
    const x=X/10,z=Z/10;
    if(k!==5&&blocked({x,z,k})){removed[k]++;continue}
    const w=k===5?1.75:k===4?1.2:k===2?.6:.39,h=k===5?2.9:k===4?2.6:w;
    const a=k>=4?A/100:0,s=Math.sin(a),c=Math.cos(a);
    add(x,z,[[-w,-h],[-w,h],[w,h],[w,-h]].map(([u,v])=>[x+u*c+v*s,z-u*s+v*c]));
  }
  assert.deepEqual(removed,[52,5,195,0,0]);
  assert.ok(quads.length<2500);
  for(const {p,m,n,uv} of quads){
    assert.equal(m,'pave');
    assert.deepEqual(n,[0,1,0]);
    assert.ok(uv.flat().every(Number.isFinite));
    const xy=p.map(([x,,z])=>[x,z]);
    const [x,z]=xy[0];
    for(const q of polygons)if(Math.abs(q.x-x)<25&&Math.abs(q.z-z)<25)assert.ok(!overlaps(xy,q.p));
    for(const [a,b,c] of [[p[0],p[1],p[2]],[p[0],p[2],p[3]]]){
      assert.ok((b[2]-a[2])*(c[0]-a[0])-(b[0]-a[0])*(c[2]-a[2])>0);
      for(const [X,Y,Z] of [a,b,c,a.map((v,k)=>(v+b[k]+c[k])/3)]){
        assert.ok(W.roadGap(X,Z)>.12);
        assert.ok(Math.abs(Y-W.ground(X,Z)-.055)<.02);
      }
    }
  }
});

test('all rendered entrance pads and approach strips lift feet, including angled paths',()=>{
  let count=0;
  for(const {dqu:{door:e}} of tops){
    const d=(e.run+e.depth)/2;
    assert.equal(blocked.lift(e.x+e.nx*d,e.z+e.nz*d,W.inside),.055);
    count++;
  }
  assert.equal(count,271);
  for(const {p} of quads){
    const centre=i=>p.reduce((sum,v)=>sum+v[i],0)/4;
    assert.equal(blocked.lift(centre(0),centre(2),W.inside),.055);
  }
  assert.equal(blocked.lift(1102.2,-5.18,W.inside),0);
  assert.equal(blocked.lift(1103.4,.8,W.inside),0);
});

test('each step stays level across the jamb and rises to its own sill',()=>{
  for(const {dqu:{door:e}} of tops){
    for(let j=0;j<e.steps;j++){
      const d=e.run-.26*j-.13;
      for(const u of [-.38,0,.38]){
        const x=e.x+d*e.nx+u*e.dx,z=e.z+d*e.nz+u*e.dz;
        const y=W.ground(x,z)+blocked.lift(x,z,W.inside);
        assert.ok(Math.abs(y-(e.grade+(e.y-e.grade)*(j+1)/e.steps))<.00001);
      }
    }
  }
});
