import test from 'node:test';
import assert from 'node:assert/strict';
import * as W from '../world.js';
import data from '../data/world.json' with {type:'json'};
import {seg} from '../navigation.js';
import {bank,deckY,groveLift,groveBlocked,strips,turn,eighthTurn} from '../shan-grove-plan.js';
import {circle,outer} from '../shan-star-plan.js';
import {grovePlants} from '../shan-grove.js';
import {courtBanks,makeShanCourt} from '../shan-court.js';
import {shanLift,shanGardens} from '../shan-gardens.js';
import {southWalks} from '../shan-south-plan.js';

W.setData(data);
W.prepRoads();
const boundaries=[data.estate[0],data.zones[4][3]].map(t=>W.pts(t));
function local(x,z,m=0){
  for(const p of boundaries){
    assert.ok(W.inside(p,x,z),[x,z].join());
    if(m)for(let i=0;i<p.length;i++)assert.ok(seg(x,z,p[i],p[(i+1)%p.length])[0]>m);
  }
}
const {ground}=W,sites=W.D.shan.sites;
const floor=(x,z)=>ground(x,z)+shanLift(x,z,sites,ground);
const close=(a,b,d=.000001)=>assert.ok(Math.abs(a-b)<d,[a,b].join());
const [x,n,X,s]=bank,cap=x+1.53;
function assemble(){
  const walls=[],boxes=[],faces=[];
  const env={ground,lin:W.lin,walls,mats:{shanWeave:{}},box(...q){boxes.push(q)},
    buf(m){
      return {nv:0,v(){this.nv++},tri(){},quad(...q){faces.push({m,q:q.slice(0,4),normal:q[4]})}};
    }};
  makeShanCourt(env,sites);
  return {walls,boxes,faces};
}

test('the grove continues south of the old end to the measured width of 七街',()=>{
  assert.equal(data.zones[4][0],'山泉居');
  const a=strips[0].at(-1),b=strips[1][0],c=strips[1].at(-1),d=strips[2][0];
  assert.deepEqual([a.x,a.z,b.x,b.z],[-1308,160.5,-1308,165.5]);
  assert.deepEqual([c.z,d.x],[turn[1],turn[2]]);
  const end=strips[2].at(-1);
  [end.x,end.z-end.v,end.x,end.z+end.v].forEach((v,i)=>close(v,southWalks[0].at(-1)[i]));
  close(c.d+end.d,86.1773,.0001);
  for(let z=128;z<=177;z+=.1){
    const roundel=Math.hypot(-1308-circle[0],z-circle[1])<=outer;
    close(floor(-1308,z),ground(-1308,z)+(roundel?.19:.16));
  }
  // The existing circular surface must still win at the small overlap.
  close(floor(-1309,128.5),ground(-1309,128.5)+.19);
});

test('the rendered bends, walls and trees leave the cycling lines clear within both boundaries',()=>{
  const {walls,faces}=assemble();
  const planted=courtBanks().concat(shanGardens(sites,W.roads,W.D.items));
  for(const t of planted)if(t.y==null)assert.ok(!groveBlocked(t),[t.x,t.z].join());
  const trees=[];
  grovePlants(trees);
  for(const p of trees)local(p.x,p.z,p.s*[6.25,3.11,1][p.k]);
  for(const p of strips)for(let i=1;i<p.length;i++){
    const a=p[i-1],b=p[i];
    for(let j=0;j<=80;j++)for(const u of [-.64,0,.64]){
      const lerp=k=>a[k]+(b[k]-a[k])*j/80;
      const x=lerp('x')+u*lerp('u'),z=lerp('z')+u*lerp('v');
      assert.ok(groveLift(x,z,ground)>.15);
      local(x,z);
      for(const w of walls)assert.ok(seg(x,z,w.slice(0,2),w.slice(2))[0]>.55);
    }
  }
  let count=0;
  for(const {m,q,normal} of faces)if(m==='shanWeave'&&q[0][0]< -1287&&q[0][2]>166&&q[0][2]<eighthTurn[3]){
    assert.ok(normal[1]>.95);
    for(const [x,y,z] of q){
      local(x,z);
      close(y,ground(x,z)+.16);
    }
    count++;
  }
  assert.ok(count>150);
});

test('three dark risers, five pale benches and the planted bank share the landing',()=>{
  const {walls,boxes,faces}=assemble();
  const risers=faces.filter(({q,normal})=>normal[0]===-1&&q[0][0]>=x&&q[0][0]<cap&&q[0][2]>=n&&q[0][2]<s);
  assert.equal(risers.length,45);
  assert.equal(new Set(risers.map(t=>t.q[0][0])).size,3);
  const seats=boxes.filter(([m,u,y,v,w,h,d])=>m==='pave'&&w===.52&&d===2.32&&u>cap&&v>n&&v<s);
  assert.equal(seats.length,5);
  for(const [,u,y,v] of seats){
    local(u,v);
    close(y-deckY,.39);
    assert.ok(walls.some(w=>seg(u,v,w.slice(0,2),w.slice(2))[0]<.01));
  }
  for(const {q} of risers){
    const [u,,v]=q[0];
    close(q[0][1],floor(u,v),.0006);
    close(q[3][1],floor(u+.51,v),.0006);
  }
  for(let v=n+.01;v<s;v+=.12){
    const y=floor(x,v);
    assert.ok(deckY-y>.47&&deckY-y<.58);
    for(let i=0;i<=30;i++)close(floor(x+i*.051,v),y+(deckY-y)*i/30);
    close(floor(cap+.86,v),deckY);
  }
  const palms=courtBanks().filter(t=>t.k===1&&t.x>=cap&&t.x<X&&t.z>n&&t.z<s);
  assert.equal(palms.length,3);
  for(const p of palms)close(p.y,deckY,.02);
});
