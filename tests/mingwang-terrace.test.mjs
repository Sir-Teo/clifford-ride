import test from 'node:test';
import assert from 'node:assert/strict';
import data from '../data/world.json' with {type:'json'};
import * as W from '../world.js';
import {courtRings,plazaLevel,mingwangModel,mingwangBlocked} from '../mingwang-site.js';
import {makeMingwangCourt} from '../mingwang-court.js';
import {makeEastCourtMingwang} from '../mingwang-east.js';
import {cutMingwang,excavations,makeMingwangTerrace,terraceFlights,mingwangFloor,mingwangStairs} from '../mingwang-terrace.js';

W.setData(data);
W.prepRoads();
const boxes=[],walls=[],stairs=[],buffers={},fixtures=[];
const env={ground:W.ground,lin:W.lin,mats:{},night:[],walls,
  box:(...args)=>boxes.push(args),solid:(...args)=>stairs.push(args),
  buf:m=>buffers[m]??=new W.Buf()};
makeMingwangTerrace(env);
const boundary=walls.slice(-10);
env.box=(...args)=>fixtures.push(args);
makeMingwangCourt(env);
makeEastCourtMingwang(env);
const step=W.terr.step;
const almost=(a,b)=>Math.abs(a-b)<.0001;

// Area of a deck triangle or slab inside one removed terrain cell.
// Clip against all four cell boundaries so even thin uncovered seams count.
function areaInCell(p,x,z){
  for(const [axis,v,dir] of [[0,x,1],[0,x+step,-1],[1,z,1],[1,z+step,-1]]){
    const q=[];
    for(let j=0;j<p.length;j++){
      const a=p[j],b=p[(j+1)%p.length],A=dir*(a[axis]-v),B=dir*(b[axis]-v);
      if(A>=0)q.push(a);
      if(A*B<0)q.push(a.map((u,i)=>u+(b[i]-u)*A/(A-B)));
    }
    p=q;
  }
  return Math.abs(p.reduce((s,[a,b],i)=>{
    const [c,d]=p[(i+1)%p.length];
    return s+a*d-b*c;
  },0))/2;
}

test('only the intended whole terrain cells disappear and both levels seal every cut',()=>{
  const g=W.terrainGeometry(W.terr,W.box),pos=g.attributes.position;
  const indices=g.index.array,before=indices.slice();
  const covers=[];
  for(const [m,x,y,z,w,h,d] of boxes)if(m==='plain'&&(almost(y+h,plazaLevel)||x===732.5&&w===20&&z< -710.1))
    covers.push([[x-w/2,z-d/2],[x+w/2,z-d/2],[x+w/2,z+d/2],[x-w/2,z+d/2]]);
  // Ignore the intermediate landing and channel finish. The lower floor
  // spans the full opening even beneath the stairs and escalators.
  const {P,I,ni}=buffers.pave;
  for(let i=0;i<ni;i+=3){
    const h=P[I[i]*3+1];
    if(almost(h,plazaLevel)||almost(h,27.38))
      covers.push([0,1,2].map(j=>[P[I[i+j]*3],P[I[i+j]*3+2]]));
  }
  cutMingwang(g,step,W.box);
  const cells=[];
  for(let k=0;k<indices.length;k+=6){
    if(indices[k+1]===before[k+1]){
      for(let j=0;j<6;j++)if(indices[k+j]!==before[k+j])assert.fail('partial cell removed');
      continue;
    }
    const x=pos.getX(before[k]),z=pos.getZ(before[k]);
    assert.ok(excavations.some(([a,b,c,d])=>x>=a&&z>=b&&x+step<=c&&z+step<=d));
    for(let j=0;j<6;j++)assert.equal(indices[k+j],before[k]);
    const area=covers.reduce((s,p)=>s+areaInCell(p,x,z),0);
    assert.ok(Math.abs(area-step**2)<.002,`deck at ${x},${z} covers ${area} m²`);
    cells.push([x,z]);
  }
  assert.equal(cells.length*step**2,excavations.reduce((s,[a,b,c,d])=>s+(c-a)*(d-b),0));
  for(const ring of courtRings){
    const cut=cells.reduce((s,[x,z])=>s+areaInCell(ring,x,z),0);
    const area=ring.reduce((sum,[x,z],i)=>{
      const [X,Z]=ring[(i+1)%ring.length];
      return sum+(x*Z-X*z)/2;
    },0);
    assert.ok(Math.abs(cut-area)<.001,'no original terrain crosses an open court');
  }
  g.dispose();
});

test('the retaining slabs penetrate the hillside outside the two open stairways',()=>{
  const foundations=boxes.filter(([m,,y,,,h])=>m==='plain'&&almost(y+h,plazaLevel-.12));
  const gaps=[];
  for(const [i,[a,b,c,d]] of boundary.entries()){
    const [X,Z]=boundary[(i+1)%boundary.length];
    if(X!==c||Z!==d)gaps.push([c,d,X,Z]);
    const n=Math.ceil(Math.hypot(c-a,d-b)*4);
    for(let j=0;j<=n;j++){
      const x=a+(c-a)*j/n,z=b+(d-b)*j/n,H=W.ground(x,z);
      assert.ok(H<plazaLevel-.1&&W.roadGap(x,z)>1.5);
      assert.ok(foundations.some(([,X,y,Z,w,,depth])=>Math.abs(x-X)<=w/2+.001&&
        Math.abs(z-Z)<=depth/2+.001&&y<H-.15),`open edge at ${x},${z}`);
    }
  }
  assert.deepEqual(gaps,[[722.5,-712,742.5,-712],[738.55,-638,719.45,-638]]);
});

test('steps, pier bases and railings stay clear of both access roads on the sloping site',()=>{
  // The four isolated piers in B1 must carry the upper escalator landing.
  const piers=fixtures.filter(([m,x,y,z,w,h,d])=>m==='plain'&&almost(y,27.38)&&
    h>4&&w<.4&&d<.4&&x>710&&x<716&&z> -671&&z< -666);
  assert.equal(piers.length,4);
  for(const [,x,y,z,,h] of piers){
    assert.ok(W.inside(courtRings[0],x,z));
    assert.ok(fixtures.some(([m,a,b,c,w,,d])=>m==='metal'&&w>4&&d>3&&
      Math.abs(x-a)<w/2&&Math.abs(z-c)<d/2&&b<=y+h&&b>y+h-.1));
  }
  assert.equal(stairs.length,0);
  assert.equal(terraceFlights.length,2);
  for(const {x,z:top,w,d,sign} of terraceFlights){
    const z=top+sign*d/2;
    const tread=boxes.filter(([m,a,,b])=>m==='white'&&Math.abs(a-x)<.01&&Math.abs(b-z)<d/2);
    assert.ok(tread.length>5);
    let height=plazaLevel;
    for(const [,,y,Z,width,h,,,,,tilt] of tread){
      for(const u of [-.43,0,.43]){
        const X=x+u*w;
        assert.ok(Math.abs(mingwangFloor(X,Z,W.ground)-(y+h+Math.tan(tilt)*(X-x)))<.001);
      }
      const rise=height-y-h;
      assert.ok(rise>-.001&&rise<.26&&width>=w);
      height=y+h;
    }
    for(const dir of [-1,1]){
      for(let i=0;i<=40;i++){
        const X=x+w*(i/40-.5),Z=z+dir*d/2;
        assert.ok(W.roadGap(X,Z)>.3);
        assert.ok(boxes.some(([m,a,y,b,u,h,v])=>m==='plain'&&Math.abs(X-a)<=u/2+.001&&
          Math.abs(Z-b)<=v/2+.001&&y<W.ground(X,Z)),'flight meets the slope');
      }
    }
  }
  for(const [,x,y,z,w,h,d,,yaw=0,tilt=0] of [...boxes,...fixtures]){
    assert.ok(w>0&&h>0&&d>0);
    const depth=d*Math.abs(Math.cos(tilt))+h*Math.abs(Math.sin(tilt));
    for(const a of [-w/2,w/2])for(const b of [-depth/2,depth/2]){
      const X=x+a*Math.cos(yaw)+b*Math.sin(yaw),Z=z+b*Math.cos(yaw)-a*Math.sin(yaw);
      assert.ok(W.roadGap(X,Z)>.3,`street conflict at ${X},${Z}`);
    }
  }
});

test('both halves of each flight reach the retail deck, with handrails and guards intact',()=>{
  const clear=(x,z)=>walls.every(([a,b,c,d])=>{
    const u=c-a,v=d-b,t=Math.max(0,Math.min(1,((x-a)*u+(z-b)*v)/(u*u+v*v)));
    return Math.hypot(x-a-u*t,z-b-v*t)>.29;
  });
  for(const {x,z,w,d,sign} of terraceFlights){
    for(const offset of [-.42,-.2,.2,.42]){
      const X=x+offset*w;
      for(let i=0;i<=100;i++){
        const Z=z+sign*i*d/100;
        assert.ok(clear(X,Z)&&mingwangStairs(X,Z));
        const height=mingwangFloor(X,Z,W.ground);
        assert.ok(Math.abs(height-(plazaLevel+(W.ground(X,z+sign*d)+(sign>0?.045:0)-plazaLevel)*i/100))<.09);
      }
      assert.equal(mingwangFloor(X,z-sign*.05,W.ground),plazaLevel);
      assert.equal(mingwangFloor(X,z+sign*(d+.01),W.ground),undefined);
    }
    for(const u of [-.478,0,.478])assert.ok(!clear(x+w*u,z+sign*d/2));
  }
  for(const [x,z] of [[724,-644],[721,-673],[720,-691],[729,-706]])
    assert.ok(clear(x,z)&&mingwangFloor(x,z,W.ground)===plazaLevel);
  for(const ring of courtRings)for(const [x,z] of ring)assert.ok(!clear(x,z));
  for(const [x,z] of W.roads[616].p)assert.equal(mingwangFloor(x,z,W.ground),undefined);
});

test('keep the original planting sequence while clearing the rear landing',()=>{
  const {items}=mingwangModel(data);
  const moved=items.filter((t,i)=>t!==data.items[i]&&t[2]!==4);
  assert.deepEqual(moved.map(t=>t[2]).sort(),[0,0,0,2,2,2]);
  for(const [i,t] of items.entries()){
    const [a,b,k]=t,x=a/10,z=b/10;
    if(k>=3||x<715||x>754||z< -720||z> -704)continue;
    assert.ok(!mingwangStairs(x,z));
    if(x>=722.5&&x<=742.5&&z>=-714.4&&z<=-709)assert.ok(mingwangBlocked({x,z,k}));
    if(t===data.items[i])continue;
    assert.deepEqual(t.slice(2),data.items[i].slice(2));
    assert.ok(W.roadGap(x,z)>1&&!mingwangBlocked({x,z,k}));
    assert.equal(mingwangFloor(x,z,W.ground),undefined);
  }
});
