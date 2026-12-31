import assert from 'node:assert/strict';
import test from 'node:test';
import data from '../data/world.json' with {type:'json'};
import * as W from '../world.js';
import {roadIndex} from '../navigation.js';
import {courtSigns} from '../cuiyi-signs.js';
import {signSites} from '../street-signs.js';
import {tenth,tenthLift} from '../luyi-streets.js';
import {tenthLane} from '../luyi-courts.js';
import {tenthApproaches} from '../luyi-tenth-stop.js';
import {luyiTables} from '../luyi-tables.js';
import {humpField} from '../speed-humps.js';

W.setData(data);
W.prepRoads();
const {roads}=W,r=roads[593],{roadH}=roadIndex(roads),ring=W.pts(data.estate[0]);
const mesh={},boxes=[],cylinders=[],posts=[],signs=[];
const S={...W,buf:k=>mesh[k]??=new W.Buf(),box:(...a)=>boxes.push(a),
  cyl:(...a)=>cylinders.push(a),solid:(...a)=>posts.push(a),sign:(...a)=>signs.push(a)};
courtSigns(S,tenth);
tenthApproaches(S);

test('two hanging 10 plates, west no-entry and 20 below the east arrow',()=>{
  const sites=signSites([r],roadH);
  assert.equal(sites.length,2);
  assert.ok(sites.every(s=>s.meadows&&s.name==='绿怡十街'));
  assert.ok(sites[0].z>tenth.axis(sites[0].x)&&sites[1].z<tenth.axis(sites[1].x));
  const words=[];
  const g=new Proxy({fillText:t=>words.push(t)},{get:(o,k)=>o[k]??(()=>{})});
  assert.equal(signs.length,4);
  for(const s of signs)s.at(-1).draw(g,240,160);
  const label=['绿怡','10','MEADOWS','STREET','街'];
  assert.deepEqual(words,[...label,...label,'20']);
  const [west,east,arrow,limit]=signs;
  assert.ok(Math.sin(west[4])<0&&Math.sin(east[4])<0);
  assert.ok(arrow[2]>limit[2]+.7&&Math.sin(arrow[4])>.85&&Math.cos(arrow[4])>.4);
  const bar=boxes.find(([m,x,,,w])=>m==='white'&&x< -120&&w>.6);
  assert.ok(bar&&bar[8]===-Math.PI/2&&bar[2]-W.ground(bar[1],bar[3])>2.2);
});

test('the west shoulder supports all four wheels and two brushes beside the white car',()=>{
  const car=tenthLane().find(c=>c.k===4),left=car.x-2.5*Math.abs(Math.sin(car.s))-Math.abs(Math.cos(car.s));
  const [x,z,w,d,yaw]=posts.find(a=>a[2]>2),c=Math.cos(yaw),s=Math.sin(yaw);
  for(const u of [-w/2,w/2])for(const v of [-d/2,d/2]){
    const X=x+c*u+s*v,Z=z-s*u+c*v;
    assert.equal(tenthLift(X,Z),.13);
    assert.ok(X<left-.2&&W.roadGap(X,Z)>.46);
  }
  const brushes=cylinders.filter(a=>a[4]===.218);
  assert.equal(brushes.length,2);
  for(const [,x,y,z,r] of brushes){
    assert.ok(Math.abs(y-W.ground(x,z)-.13)<.001&&x+r<left-.2);
    assert.equal(tenthLift(x,z),.13);
  }
  const B=mesh.metal,contacts=[];
  for(let i=0;i<B.nv;i++){
    const [x,y,z]=B.P.subarray(3*i,3*i+3);
    assert.ok(W.inside(ring,x,z)&&Number.isFinite(y));
    if(x> -117.2&&x< -115&&Math.abs(y-W.ground(x,z)-.13)<.004){
      assert.equal(tenthLift(x,z),.13);
      if(!contacts.some(([a,b])=>Math.hypot(x-a,z-b)<.31))contacts.push([x,z]);
    }
  }
  assert.equal(contacts.length,4);
});

test('the rear canopy frame spans the hopper lid and meets the roof',()=>{
  const parts=boxes.filter(([m,x])=>m==='metal'&&x> -117.5&&x< -114.65);
  const lid=parts.find(b=>b[4]===.419),roof=parts.find(b=>b[6]===1.097);
  const uprights=parts.filter(b=>b[4]===.032&&b[6]===.032);
  const bars=parts.filter(b=>b[7]==='#a7a598');
  assert.equal(uprights.length,2);
  assert.equal(bars.length,2);
  for(const [,x,y,z,w,H] of uprights){
    assert.ok(Math.abs(y-lid[2]-lid[5])<1e-6);
    assert.ok(Math.abs(y+H-roof[2])<1e-6);
    for(const [,X,,Z,W,,D,,a] of [lid,roof]){
      const u=(x-X)*Math.cos(a)-(z-Z)*Math.sin(a);
      const v=(x-X)*Math.sin(a)+(z-Z)*Math.cos(a);
      assert.ok(2*Math.abs(u)+w<W&&2*Math.abs(v)+w<D);
    }
    for(const [,X,Y,Z,,height,d] of bars){
      assert.ok(Y>y&&Y+height<y+H);
      assert.ok(Math.abs(Math.hypot(X-x,Z-z)-d/2)<1e-6);
    }
  }
  assert.ok(parts.length<=44);
});

test('signals, bins and planting leave the two approaches inside the estate and open for bikes',()=>{
  assert.equal(posts.filter(a=>a[2]===.62&&a[3]===.55).length,2);
  for(const [x,z] of posts)assert.ok(W.inside(ring,x,z)&&W.roadGap(x,z)>.5);
  for(const [,x,y,z,w,h,d,,a=0] of boxes){
    assert.ok(Number.isFinite(y)&&h>0);
    for(const u of [-w/2,w/2])for(const v of [-d/2,d/2]){
      const X=x+u*Math.cos(a)+v*Math.sin(a),Z=z-u*Math.sin(a)+v*Math.cos(a);
      assert.ok(W.inside(ring,X,Z)&&W.roadGap(X,Z)>.05,[X,Z].join());
    }
  }
  for(let d=0;d<r.len;d+=.25)for(const side of [-1,1]){
    const [x,z,u,v]=W.at(r,d),X=x-side*v*.69,Z=z+side*u*.69;
    assert.ok(W.inside(ring,X,Z));
    for(const [a,b,w,d] of posts)
      assert.ok(Math.hypot(X-a,Z-b)>Math.hypot(w,d)/2+.52);
  }
});

test('one rubber strip follows the revised bend and the superseded source line cannot activate it',()=>{
  const len=Math.hypot(227.6,.8),old={...r,p:[r.p[0],r.p.at(-1)],len,L:[0,len]};
  assert.ok(!luyiTables(roads.with(593,old),[]).some(s=>s.r.i===593));
  assert.equal(signSites([old],roadH).filter(s=>s.meadows).length,0);
  assert.doesNotThrow(()=>tenthApproaches({roads:roads.with(593,old)}));
  const strips=luyiTables(roads,[]).filter(s=>s.r===r),lift=humpField(strips);
  assert.equal(strips.length,1);
  const [t]=strips;
  assert.equal(t.count,22);
  assert.ok(t.diagonal&&!t.table&&t.x<82&&t.x>79);
  assert.equal(lift(85.3,-212.65),0);
  for(const side of [-1,1]){
    assert.equal(lift(...t.point(0,side*.69)),.05);
    assert.equal(lift(...t.point(side*.26,side*.69)),0);
    assert.ok(W.roadGap(...t.point(0,side*t.half))<-.68);
  }
});
