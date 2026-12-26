import test from 'node:test';
import assert from 'node:assert/strict';
import * as W from '../world.js';
import data from '../data/world.json' with {type:'json'};
import {makeTransportRoof,transportBlocked} from '../transport-roof.js';

W.setData(data);
W.prepRoads();
const b=data.buildings[38],p=W.pts(b[4]);
let lo=-Infinity;
for(let i=0;i<p.length;i++){
  const [x,z]=p[i],[X,Z]=p[(i+1)%p.length],n=Math.ceil(Math.hypot(X-x,Z-z)/2);
  for(let j=0;j<n;j++)lo=Math.max(lo,W.ground(x+(X-x)*j/n,z+(Z-z)*j/n)+.25);
}
const top=lo+4*4.2+1;
const t={p,top,lo,name:b[3],st:b[0],floors:b[1]};
function build(D,tops=[t]){
  const boxes=[],posts=[],fans=[],buf=new W.Buf();
  const result=makeTransportRoof({D,tops,ground:W.ground,lin:W.lin,buf:()=>buf,
    box:(...a)=>boxes.push(a),solid:(...a)=>posts.push(a),cyl:(...a)=>fans.push(a)});
  return {result,boxes,posts,fans,buf};
}
const {result,boxes,posts,fans,buf}=build(W.D);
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
  assert.equal(changed.result.panels,result.panels);
  const hotel=data.buildings.slice();
  hotel[922]=null;
  assert.equal(build({...data,buildings:hotel}).result.spans.length,1);
});
test('the grid stays on the clipped roof and avoids the advertising sphere and drum',()=>{
  assert.ok(result.panels>=140&&result.panels<=160);
  assert.equal(fans.filter(q=>q[4]>2).length,8);
  assert.ok(buf.P.subarray(0,buf.nv*3).every(Number.isFinite));
  for(const [,x,y,z,w,h,d,,r] of boxes){
    assert.ok([x,y,z,w,h,d,r].every(Number.isFinite)&&w>0&&h>0&&d>0);
    if(y<top-1)continue;
    for(const q of corners(x,z,w,d,r))assert.ok(W.inside(p,...q),q);
    const u=(806-x)*Math.cos(r)-(-900-z)*Math.sin(r);
    const v=(806-x)*Math.sin(r)+(-900-z)*Math.cos(r);
    const gap=Math.hypot(Math.max(0,Math.abs(u)-w/2),Math.max(0,Math.abs(v)-d/2));
    assert.ok(gap>=3&&Math.hypot(gap,top+9-y-h)>8);
  }
  for(const [,x,y,z,r,h] of fans){
    for(let i=0;i<8;i++)assert.ok(W.inside(p,x+r*Math.cos(i*Math.PI/4),z+r*Math.sin(i*Math.PI/4)));
    assert.ok(Math.hypot(806-x,-900-z)>8+r&&y+h<top+2);
  }
});
test('two high covers leave road surfaces, sign bands, lamps and original parking clear',()=>{
  assert.equal(result.spans.length,2);
  const lamps=data.items.filter(a=>a[2]===3);
  const hidden=data.items.filter(([x,z,k])=>transportBlocked({x:x/10,z:z/10,k}));
  assert.ok(hidden.length>0&&hidden.length<10&&hidden.every(a=>a[2]===0||a[2]===2));
  for(const [,x,y,z,w,h,d,,r] of boxes){
    if(y>top-1)continue;
    if(y<lo+6)assert.ok(W.roadGap(x,z)>3);
    else{
      // Lower sign centre = lo+4.1, height 2.8. Adjacent posters
      // start at lo+7.1 and the high sign stays up at top−2.2.
      assert.ok(y>lo+5.5&&y+h<lo+7.1);
    }
  }
  for(const {a:[x,z],dx,dz,length:L,width:w} of result.spans){
    for(let i=0;i<=80;i++)for(const v of [-w/2,0,w/2]){
      const X=x+L*i/80*dx-v*dz,Z=z+L*i/80*dz+v*dx;
      const gap=lo+6.25-W.ground(X,Z);
      assert.ok(gap>5,[X,Z]);
      if(W.roadGap(X,Z)<=0)assert.ok(gap>(dx===1?8.5:5.5));
      for(const [u,v] of lamps)assert.ok(Math.hypot(u/10-X,v/10-Z)>2);
    }
  }
  assert.equal(posts.length,2);
  for(const q of posts)for(const c of corners(...q))assert.ok(W.roadGap(...c)>3);
});
