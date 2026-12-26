import test from 'node:test';
import assert from 'node:assert/strict';
import * as W from '../world.js';
import * as G from '../garden-lane.js';
import {blocksTravelLane,roadIndex} from '../navigation.js';
import {parkedModel} from '../parking-pose.js';
import {schoolDeckHeight} from '../school-garage.js';
import data from '../data/world.json' with {type:'json'};

W.setData(data);
W.prepRoads();
const {roadH}=roadIndex(W.roads);
const {COURT:c,gardenSpaces:spaces,gardenView:view,villas}=G;
const boxes=[],walls=[],tops=[],cells={},letters=[];
const buf=k=>cells[k]??=new W.Buf();
const cv=(w,h)=>[{width:w,height:h},{fillRect(){},beginPath(){},ellipse(){},fill(){},
  arc(){},strokeRect(){},fillText(s){letters.push(s)}}];
const box=(m,x,y,z,w,h,d,col,s=0)=>{
  assert.ok([x,y,z,w,h,d,s].every(Number.isFinite)&&w>0&&h>0&&d>0);
  boxes.push({x,z,w:w/2,d:d/2,s});
};
G.gardenLane({ground:W.ground,box,buf,walls,tops,rng:W.rng,lin:W.lin,night:[],
  mats:{gardenLeaf:true},fits:[],cv,tx:v=>v});

// Half widths and half lengths follow the park and ride collision models.
function overlaps(a,b){
  const extent=(p,u,v)=>p.w*Math.abs(u*Math.cos(p.s)-v*Math.sin(p.s))+
    p.d*Math.abs(u*Math.sin(p.s)+v*Math.cos(p.s));
  const shared=(u,v)=>Math.abs((a.x-b.x)*u+(a.z-b.z)*v)<extent(a,u,v)+extent(b,u,v);
  return [a.s,b.s].every(s=>shared(Math.cos(s),-Math.sin(s))&&shared(Math.sin(s),Math.cos(s)));
}
function footprint(p){
  const xs=p.map(v=>v[0]),zs=p.map(v=>v[1]);
  const l=Math.min(...xs),r=Math.max(...xs),a=Math.min(...zs),b=Math.max(...zs);
  return {x:(l+r)/2,z:(a+b)/2,w:(r-l)/2,d:(b-a)/2,s:0};
}

test('the full garden strip follows the change from six to four homes per row',()=>{
  assert.equal(tops.length,136);
  assert.equal(data.buildings.filter(G.replacedGardenBuilding).length,49);
  assert.equal(data.yards.filter(([a,b,z])=>G.replacedGardenYard(a,z)).length,49);
  for(let r=0;r<25;r++)assert.equal(villas.filter(v=>v.row===r).length,r<18?6:4);
  assert.equal(tops.filter(t=>t.gardenVilla.feature).length,1);
  const roads=['绿怡花园十七街','绿怡花园十八街','绿怡花园十九街']
    .map(n=>W.roads.find(r=>r.n===n));
  const original=data.buildings.filter(b=>!G.replacedGardenBuilding(b)).map(b=>footprint(W.pts(b[4])));
  const homes=tops.map(t=>footprint(t.p));
  const zone=W.pts(data.zones.find(([n])=>n==='祈福新邨绿怡花园')[3]);
  for(const [i,h] of homes.entries()){
    assert.ok(!original.some(b=>overlaps(h,b)));
    assert.ok(!homes.some((b,j)=>j!==i&&overlaps(h,b)));
    for(const [x,z] of tops[i].p){
      assert.ok(W.inside(zone,x,z));
      assert.ok(W.roadGap(x,z)>1,[i,x,z]);
      assert.ok(G.gardenTurf(x,z));
    }
    assert.equal(tops[i].floors,3);
    assert.ok(tops[i].top>tops[i].lo+11);
  }
  for(let i=0;i<2;i++){
    const [south,north]=roads.slice(i,i+2).map(r=>r.p[0][1]);
    const strip=homes.filter(h=>h.z-h.d>north&&h.z+h.d<south);
    assert.equal(strip.length,12);
    assert.equal(strip.filter(h=>h.z<(north+south)/2).length,6);
  }
  // Check the actual overhanging tiled roofs, including the rotated corner home.
  const {P,nv}=cells.tile,perRoof=nv/tops.length;
  const roofs=tops.map((_,i)=>footprint(Array.from({length:perRoof},(_,j)=>{
    const k=(i*perRoof+j)*3;
    return [P[k],P[k+2]];
  })));
  for(const [i,r] of roofs.entries())assert.ok(!roofs.some((q,j)=>j!==i&&overlaps(q,r)),villas[i].seed);
});

test('gate, parking, perimeter, 学院路 and the raised school field run west to east',()=>{
  const feature=tops.find(t=>t.gardenVilla.feature);
  const home=footprint(feature.p);
  assert.equal(home.z,c.z);
  assert.ok(Math.abs(home.x+home.w-(c.x-c.depth))<1e-6);
  assert.equal(-c.dz,1);
  assert.equal(c.dx,0);
  const eye=view.x+Math.sin(view.yaw)*Math.cos(view.p)*view.d;
  assert.ok(eye>home.x+home.w&&eye<c.x&&view.x>c.x);
  assert.ok(walls.some(([x,z,u,v])=>x===c.x&&u===c.x&&Math.min(z,v)<c.z-2&&Math.max(z,v)>c.z+2));
  const perimeter=Math.max(...walls.flatMap(([x,z,u])=>[x,u]));
  const street=W.roads.find(r=>r.n==='学院路');
  const [,west,north,,south]=data.sport.find(([k,x])=>k==='track'&&x===259);
  assert.ok(c.z>north&&c.z<south);
  assert.ok(perimeter<Math.min(...street.p.map(q=>q[0]))-street.w/2);
  assert.ok(west>Math.max(...street.p.map(q=>q[0]))+street.w/2);
  assert.ok(schoolDeckHeight(W.ground)>W.ground(street.p[0][0],c.z)+4);
  assert.equal(spaces.length,4);
  assert.deepEqual(spaces.map(parkedModel),[2,1,3,0]);
  for(const [i,car] of spaces.entries()){
    assert.ok(car.x-2.66>view.x&&car.x+2.66<perimeter-.25);
    assert.ok(Math.abs(Math.cos(car.s))<1e-6);
    if(i)assert.ok(car.z-spaces[i-1].z>=3);
    assert.ok(!blocksTravelLane(car.x,car.z,roadH,car.s));
  }
  for(const [x,z,u,v] of walls)for(let j=0;j<=8;j++)
    assert.ok(W.roadGap(x+(u-x)*j/8,z+(v-z)*j/8)>.5);
  for(const k of ['tile','lane','gardenTile','pave']){
    const {P,nv}=cells[k];
    for(let i=0;i<nv;i++)assert.ok(W.roadGap(P[3*i],P[3*i+2])>.07,[k,P[3*i],P[3*i+2]]);
  }
});

test('sign text runs left to right from the intended viewing side',()=>{
  assert.ok(letters.includes('绿怡花园十八街')&&letters.includes('2'));
  const {P,N,U,nv}=cells.gardenSign;
  assert.equal(nv,20);
  for(let i=0;i<nv;i+=4){
    const normal=Math.sign(N[i*4]);
    assert.equal(normal,[-1,1,-1,1,1][i/4]);
    const z=P[(i+1)*3+2]-P[i*3+2],u=U[(i+1)*2]-U[i*2];
    assert.ok(normal*z*u<0,'reversed street plate');
  }
});

test('original props and marked parking leave the new garden walls and four cars clear',()=>{
  const spacesAsBoxes=spaces.map(o=>({...o,w:1.2,d:2.6}));
  for(const [X,Z,k,A] of [...data.items,...data.bays.map(([x,z,s])=>[x,z,5,s])]){
    const x=X/10,z=Z/10;
    if(x<132||x>236||z< -580||z>76)continue;
    if(k===5?G.gardenBayBlocked(x,z):G.gardenBlocked({x,z,k}))continue;
    const s=k>=4?A/100:0;
    if(k>=4&&blocksTravelLane(x,z,roadH,s))continue;
    const w=k===5?1.75:k===4?1.2:k===2?.58:.36;
    const p={x,z,w,d:k===5?2.9:k===4?2.6:w,s};
    assert.ok(!spacesAsBoxes.some(q=>overlaps(q,p)),[X,Z,k].join(','));
    assert.ok(!boxes.some(q=>Math.abs(x-q.x)<12&&Math.abs(z-q.z)<12&&overlaps(q,p)),[X,Z,k].join(','));
  }
});
