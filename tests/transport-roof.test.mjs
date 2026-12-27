import test from 'node:test';
import assert from 'node:assert/strict';
import * as W from '../world.js';
import data from '../data/world.json' with {type:'json'};
import {makeTransportRoof,transportBlocked} from '../transport-roof.js';
import {first} from '../mingwang-site.js';
import {terminalTop as top} from '../transport-site.js';

W.setData(data);
W.prepRoads();
const b=data.buildings[38],p=W.pts(b[4]);
let lo=-Infinity;
for(let i=0;i<p.length;i++){
  const [x,z]=p[i],[X,Z]=p[(i+1)%p.length],n=Math.ceil(Math.hypot(X-x,Z-z)/2);
  for(let j=0;j<n;j++)lo=Math.max(lo,W.ground(x+(X-x)*j/n,z+(Z-z)*j/n)+.25);
}
const t={p,top,lo,name:b[3],st:b[0],floors:b[1]};
function build(D,tops=[t]){
  const boxes=[],posts=[],fans=[],buf=new W.Buf(),glass=[],signs=[];
  const result=makeTransportRoof({D,tops,ground:W.ground,lin:W.lin,
    buf:m=>m==='stationGlass'?{quad:(...q)=>glass.push(q)}:buf,
    sign:(...a)=>signs.push(a),
    box:(...a)=>boxes.push(a),solid:(...a)=>posts.push(a),cyl:(...a)=>fans.push(a)});
  return {result,boxes,posts,fans,buf,glass,signs};
}
const {result,boxes,posts,fans,buf,glass,signs}=build(W.D);
function corners(x,z,w,d,angle){
  const X=Math.cos(angle),Z=Math.sin(angle);
  return [-1,1].flatMap(a=>[-1,1].map(b=>[x+X*w*a/2+Z*d*b/2,z-Z*w*a/2+X*d*b/2]));
}
test('only a matched transport terminal and current roads receive the roof and spans',()=>{
  const buildings=structuredClone(data.buildings);
  buildings[38][4][0]++;
  assert.equal(build({...data,buildings}).boxes.length,0);
  assert.equal(build(data,[]).boxes.length,0);
  const changed=build({...data,roads:[]});
  assert.equal(changed.result.spans.length,0);
  assert.equal(changed.posts.length,0);
  assert.equal(changed.glass.length+changed.signs.length,0);
  assert.equal(changed.result.panels,result.panels);
  const hotel=data.buildings.slice();
  hotel[922]=null;
  assert.equal(build({...data,buildings:hotel}).result.spans.length,1);
  assert.equal(build({...data,buildings:hotel}).signs.length,0);
});
test('the clipped roof carries six double bays, eight fan housings and the joined stair heads',()=>{
  assert.equal(result.panels,144);
  assert.equal(fans.filter(q=>q[4]>2).length,8);
  assert.ok(buf.P.subarray(0,buf.nv*3).every(Number.isFinite));
  assert.ok(boxes.some(([,,y,,w,h])=>y>top-1&&w>22&&h>2));
  for(const [,x,y,z,w,h,d,,r] of boxes){
    assert.ok([x,y,z,w,h,d,r].every(Number.isFinite)&&w>0&&h>0&&d>0);
    if(y<top-1)continue;
    for(const q of corners(x,z,w,d,r))assert.ok(W.inside(p,...q),q);
    assert.ok(y+h<top+2.3);
  }
  for(const [,x,y,z,r,h] of fans){
    for(let i=0;i<8;i++)assert.ok(W.inside(p,x+r*Math.cos(i*Math.PI/4),z+r*Math.sin(i*Math.PI/4)));
    assert.ok(y+h<top+2);
  }
});
test('both ends of each upper floor meet the actual footprint on either side of the streets',()=>{
  const [west,south]=result.spans,hotel=W.pts(data.buildings[922][4]);
  assert.ok(Math.abs(south.length-34.125)<.001);
  for(const {a:[x,z],dx,dz,length:L,width:w} of result.spans){
    const pos=(u,v)=>[x+dx*u-dz*v,z+dz*u+dx*v];
    for(const v of [-w/2,0,w/2]){
      assert.ok(W.inside(dx===1?hotel:p,...pos(-.22,v)));
      assert.ok(W.inside(dx===1?p:first,...pos(L+.22,v)));
    }
    const deck=boxes.find(([,X,y,Z,l,h])=>Math.abs(y+h-38.5)<.001&&
      l>L&&Math.hypot(X-x-L*dx/2,Z-z-L*dz/2)<.001);
    assert.ok(deck&&deck[6]>w-.3);
  }
  assert.equal(signs.length,1);
  const [[text,x,y,z,r,w,h,o]]=signs;
  assert.equal(text,'WELCOME');
  assert.equal(typeof o.draw,'function');
  assert.ok(Math.abs(x-west.a[0]-west.length/2)<.01&&z<west.a[1]-west.width/2);
  assert.ok(y-h/2>37.55&&y+h/2<43.5&&w<west.length&&r===Math.PI);
});
test('the hotel span is enclosed, the Mingwang crossing has an open band and a fin screen',()=>{
  const west=glass.filter(([a])=>a[0]<770),south=glass.filter(([a])=>a[0]>780);
  assert.ok(west.length>24&&south.length>80);
  assert.ok(west.every(([a,b,c])=>a[1]<38&&c[1]>43));
  assert.ok(south.every(([a,b,c])=>a[1]>41.5||c[1]<39.8));
  assert.equal(south.filter(([a])=>a[1]>41.5).length,south.length/2);
  // The shader needs metres along the span on both flanks. Building
  // panels use conventional UVs, so only the galleries get this marker.
  for(const [a,b,,,n,uv] of glass){
    const {a:[x,z],dx,dz,length}=result.spans[a[0]<770?0:1];
    assert.ok(Math.abs(n[0]*dx+n[2]*dz)<1e-6);
    for(const [i,[X,,Z]] of [a,b].entries()){
      assert.equal(uv[i][1],-length);
      assert.ok(Math.abs(uv[i][0]-((X-x)*dx+(Z-z)*dz))<1e-6);
    }
  }
  const fins=boxes.filter(([m,x,y,z,w,h])=>m==='white'&&z> -856&&w<.1&&h>5.5);
  assert.equal(fins.length,32);
  assert.equal(new Set(fins.map(q=>q[7])).size,12);
  for(const [,x,y,z,w,h,d,,r] of fins){
    assert.ok(y>37.3&&y+h<43.8);
    for(const c of corners(x,z,w,d,r))assert.ok(W.roadGap(...c)>2);
  }
});
test('both galleries clear roads, lamps and vehicles. Only interfering planting is removed',()=>{
  assert.equal(result.spans.length,2);
  const lamps=data.items.filter(a=>a[2]===3);
  const hidden=data.items.filter(([x,z,k])=>transportBlocked({x:x/10,z:z/10,k}));
  assert.equal(hidden.length,12);
  assert.ok(hidden.every(a=>a[2]===0||a[2]===2));
  assert.deepEqual(hidden.filter(([x])=>x>=8020&&x<=8240).map(a=>a.slice(0,3)),
    [[8020,-8628,0],[8072,-8609,0],[8129,-8587,0],[8183,-8567,0],[8237,-8546,0]]);
  assert.equal(transportBlocked({x:829,z:-852.6,k:0}),false);
  assert.ok(hidden.some(([x,z])=>x===8272&&z===-9423));
  assert.ok(hidden.some(([x,z])=>x===7922&&z===-8532));
  assert.equal(transportBlocked({x:827.2,z:-942.3,k:3}),false);
  for(const [,x,y,z,w,h,d,,r] of boxes){
    if(y>top-1)continue;
    if(y<37.55)assert.ok(W.roadGap(x,z)>3);
    assert.ok(y+h<43.8);
  }
  for(const {a:[x,z],dx,dz,length:L,width:w} of result.spans){
    for(let i=0;i<=80;i++)for(const v of [-w/2-.09,0,w/2+.09]){
      const X=x+L*i/80*dx-v*dz,Z=z+L*i/80*dz+v*dx;
      const gap=37.55-W.ground(X,Z);
      assert.ok(gap>5,[X,Z]);
      if(W.roadGap(X,Z)<=0)assert.ok(gap>(dx===1?8.9:6.1));
      for(const [u,v] of lamps)assert.ok(Math.hypot(u/10-X,v/10-Z)>2);
    }
  }
  assert.equal(posts.length,2);
  for(const q of posts)for(const c of corners(...q))assert.ok(W.roadGap(...c)>3);
});

test('7-1 has ten glazed bays and a twin display over the shops beside the south landing',()=>{
  const panes=boxes.filter(([m])=>m==='mingGlass');
  const boards=boxes.filter(([,x,y,z,w,h,d,c])=>c==='#252b35');
  assert.equal(panes.length,10);
  assert.equal(boards.length,2);
  for(const [,x,y,z,w,h,d,,r] of [...panes,...boards]){
    assert.ok(y>37&&y+h<43.8&&z> -856);
    for(const p of corners(x,z,w,d,r))assert.ok(W.roadGap(...p)>2);
  }
  assert.equal(build({...W.D,mingwang:false}).boxes.filter(([m])=>m==='mingGlass').length,0);
});

test('the small bus lane restriction disc is mounted on the outer face of the lower mirror',()=>{
  const {a:[x,z],dx,dz,width}=result.spans[1];
  const points=[];
  for(let i=0;i<buf.nv;i++){
    const [u,h,v]=buf.P.subarray(i*3,i*3+3);
    if(h>37.8&&h<38.6&&v< -862){
      const across=(v-z)*dx-(u-x)*dz,along=(u-x)*dx+(v-z)*dz;
      assert.ok(across< -width/2-.13&&across> -width/2-.16);
      points.push(Math.hypot(along-14,h-38.2));
    }
  }
  assert.ok(points.length>150&&Math.abs(Math.max(...points)-.329)<.001);
});
