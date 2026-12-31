import test from 'node:test';
import assert from 'node:assert/strict';
import {RedFormat,NoColorSpace} from '../lib/three.module.min.js';
import * as W from '../world.js';
import {dquSiteIndex,dquEntrances} from '../dqu-site.js';
import {dquDoors} from '../dqu-doors.js';
import raw from '../data/world.json' with {type:'json'};

W.setData(raw);
const data=W.D;
W.prepRoads();
const plans=dquSiteIndex(data,W);
const tops=[...plans.values()].flatMap(dquEntrances).map(dqu=>({dqu}));

function rectangle(x,z,width,depth,angle){
  return {x,z,w:width/2,d:depth/2,c:Math.cos(angle),s:Math.sin(angle)};
}

// Separating axis checks use the full dimensions of the garden walls,
// returns, hedges and posts. Ignore intended joins within a single portal.
function overlaps(a,b){
  const x=a.x-b.x,z=a.z-b.z,cos=Math.abs(a.c*b.c+a.s*b.s),sin=Math.abs(a.c*b.s-a.s*b.c);
  const separate=(p,q)=>Math.abs(x*p.c-z*p.s)>=p.w+q.w*cos+q.d*sin ||
    Math.abs(x*p.s+z*p.c)>=p.d+q.d*cos+q.w*sin;
  return !separate(a,b)&&!separate(b,a);
}

test('the full door and garden assemblies clear neighbouring entrances, streets and props',()=>{
  const props=[];
  for(const [X,Z,k,a] of data.items){
    const x=X/10,z=Z/10;
    if(x<850||x>1390||z< -90||z>230||plans.blocksItem({x,z,k}))continue;
    const w=k===4?2.4:k===2?1.2:.78;
    props.push(rectangle(x,z,w,k===4?5.2:w,k===4?a/100:0));
  }
  const cells={},groups=[];
  let count=0,gardens=0;
  for(const t of tops){
    const {x,z,dx,dz,width,gardenDepth}=t.dqu.door;
    assert.ok(Math.min(2.88,width-.06)-1.08>1.16);
    const boxes=[],walls=[];
    const local=props.filter(o=>Math.abs(o.x-x)<15&&Math.abs(o.z-z)<9);
    function box(m,X,Y,Z,w,h,d,c,angle){
      assert.ok([X,Y,Z,w,h,d,angle].every(Number.isFinite)&&w>0&&h>0&&d>0);
      const r=rectangle(X,Z,w,d,angle);
      for(const s of [-r.w,r.w])for(const v of [-r.d,r.d]){
        const u=X+s*r.c+v*r.s,b=Z-s*r.s+v*r.c;
        assert.ok(W.roadGap(u,b)>.2);
      }
      assert.ok(!local.some(o=>overlaps(o,r)),m+' collision with scenery');
      boxes.push(r);
    }
    dquDoors([t],{ground:W.ground,box,walls,mats:{dquEntry:true},buf:k=>cells[k]??=new W.Buf()});
    assert.equal(walls.length,gardenDepth?6:2);
    for(const [a,b,c,d] of walls){
      const u=(a-x)*dx+(b-z)*dz,v=(c-x)*dx+(d-z)*dz;
      assert.ok(u*v>0&&Math.min(Math.abs(u),Math.abs(v))>.58);
    }
    for(const g of groups){
      if(Math.abs(g.x-x)>23||Math.abs(g.z-z)>7)continue;
      assert.ok(!g.boxes.some(a=>boxes.some(b=>overlaps(a,b))));
    }
    groups.push({x,z,boxes});
    count+=boxes.length;
    if(gardenDepth)gardens++;
  }
  assert.equal(groups.length,271);
  assert.equal(gardens,257);
  let triangles=count*12;
  for(const b of Object.values(cells)){
    triangles+=b.ni/3;
    assert.ok(b.P.subarray(0,b.nv*3).every(Number.isFinite));
    assert.ok(b.U.subarray(0,b.nv*2).every(v=>v>=0&&v<=1));
    assert.ok(b.I.subarray(0,b.ni).every(i=>i<b.nv));
  }
  assert.ok(triangles<155000);
});

test('the lanterns and garden fronts use one shared texture set and one night control',()=>{
  const canvases=[],mats={},night=[],walls=[];
  const cv=(width,height)=>{
    const paint=[],ctx={fillRect(...a){paint.push([this.fillStyle,...a])},fillText(){},strokeRect(){},
      scale(){},save(){},restore(){},beginPath(){},rect(){},clip(){},
      createRadialGradient(){return {addColorStop(){}}},createLinearGradient(){return {addColorStop(){}}}};
    const c={width,height,paint};canvases.push(c);
    return [c,ctx];
  };
  const args={ground:W.ground,box(){},walls,buf:()=>new W.Buf(),mats,night,cv,tx:c=>({image:c})};
  dquDoors([{}],args);
  assert.equal(canvases.length,0);
  dquDoors(tops.slice(0,2),args);
  dquDoors(tops.slice(2,4),args);
  assert.equal(canvases.length,3);
  assert.equal(night.length,1);
  const [material,brightness,day]=night[0];
  assert.equal(material,mats.dquEntry);
  assert.ok(material.bumpScale>0 && brightness>1 && day===0);
  assert.equal(material.map.image.width,1024);
  assert.equal(material.bumpMap.image.width,512);
  assert.equal(material.bumpMap.format,RedFormat);
  assert.equal(material.bumpMap.colorSpace,NoColorSpace);
  assert.ok(material.emissiveMap.image.paint.some(([c])=>c==='#ffb057'));
});

test('十八街 service pipes fit the break beside gate 1399 and leave the steps clear',()=>{
  const t=tops.find(t=>t.dqu.members[0]===1399),{x,z,gardenDepth}=t.dqu.door;
  const pipes=[],beds=[],line=z-gardenDepth+.54;
  dquDoors([t],{ground:W.ground,walls:[],mats:{dquEntry:true},buf:()=>new W.Buf(),
    box(m,X,Y,Z,w,h,d){
      if(m==='hedge'&&X<x)beds.push(X+w/2);
      if(m==='metal'&&Math.abs(Z-line+.126)<.001)pipes.push([X-w/2,X+w/2]);
    }});
  assert.equal(pipes.length,13);
  const west=Math.max(...beds);
  for(const [a,b] of pipes)assert.ok(a>west&&b<x-1.07);
});

test('both lanterns have closed corner seams and outward-facing folds above and below the panes',()=>{
  const t=tops.find(t=>t.dqu.members[0]===1428),metal=new W.Buf();
  dquDoors([t],{ground:W.ground,box(){},walls:[],mats:{dquEntry:true},
    buf:m=>m==='metal'?metal:new W.Buf()});
  const {P,N,I,ni}=metal,ends=new Map();
  for(let i=0;i<ni;i+=3){
    const [a,b,c]=I.subarray(i,i+3);
    if(Math.abs(N[a*4+1])!==90)continue;
    const point=k=>P.slice(k*3,k*3+3);
    const u=point(b).map((x,j)=>x-P[a*3+j]),v=point(c).map((x,j)=>x-P[a*3+j]);
    const ny=u[2]*v[0]-u[0]*v[2];
    assert.ok(ny*N[a*4+1]>0);
    const key=point(c).join();
    if(!ends.has(key))ends.set(key,new Map());
    const corners=ends.get(key);
    for(const corner of [point(a).join(),point(b).join()])corners.set(corner,(corners.get(corner)||0)+1);
  }
  assert.equal(ends.size,4);
  for(const corners of ends.values())assert.deepEqual([...corners.values()],[2,2,2,2]);
});
