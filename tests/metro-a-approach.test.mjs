import test from 'node:test';
import assert from 'node:assert/strict';
import * as W from '../world.js';
import data from '../data/world.json' with {type:'json'};
import {metroAApproach,metroAHeight} from '../metro-a-approach.js';

W.setData(data);W.prepRoads();
const A=W.metroSite.portals[0],P=A.point;
const height=(u,v)=>metroAHeight(...P(u,v),W.ground,A);
const coords=(x,z)=>{
  const c=Math.cos(A.angle),s=Math.sin(A.angle);
  x-=A.front[0];z-=A.front[1];
  return [x*c-z*s,x*s+z*c];
};
test('Exit A follows the three granite treads, then releases the walker onto the north footway',()=>{
  const base=W.ground(...A.front);
  for(const [v,y] of [[1,.46],[1.8,.355],[2.3,.25],[2.7,.145],[3,.126]])
    assert.ok(Math.abs(height(0,v)-base-y)<.001);
  for(const [u,v] of [[0,13],[5,1],[0,-1],[-15.75,5]])
    assert.equal(height(u,v),undefined);
  assert.equal(metroAHeight(...P(0,1),W.ground,{...A,way:0}),undefined);
  assert.equal(metroAHeight(...P(0,1),W.ground,null),undefined);
});

test('Exit A planters and bollard clear path 565, with the same paved turn for touch and desktop',()=>{
  const solids=[],signs=[],quads=[],boxes=[],fittings=[];
  metroAApproach({ground:W.ground,mats:{yardLamp:{}},lin:W.lin,buf:()=>({quad:(...q)=>quads.push(q)}),
    solid:(x,z,w,d)=>solids.push([...coords(x,z),w,d]),sign:(...s)=>signs.push(s),
    box:(...b)=>boxes.push(b),cyl:(...a)=>fittings.push(a)},A);
  assert.equal(signs.length,2);
  assert.equal(solids.length,6);
  const lamps=fittings.filter(([m])=>m==='yardLamp');
  assert.equal(lamps.length,3);
  for(const [,x,y,z] of lamps){
    const [u,v]=coords(x,z);
    assert.ok(y>height(u,v)+3);
    assert.ok(solids.some(([U,V])=>Math.abs(U-u-.86)<.001&&Math.abs(V-v)<.001));
  }
  for(const k of [-7,-11.9])for(const [U,,w] of solids)
    assert.ok(Math.abs(k-U)>w/2+.85);
  assert.ok(boxes.length*12+quads.length*2+fittings.reduce((sum,f)=>sum+4*f[7],0)<960);
  const points=W.roads[565].p.map(p=>coords(...p));
  assert.ok(Math.abs(points[2][0]+14.84)<.05);
  for(let i=1;i<points.length;i++){
    const [u,v]=points[i-1],[U,V]=points[i];
    for(let j=1;j<=80;j++){
      const a=u+(U-u)*j/80,b=v+(V-v)*j/80;
      assert.ok(Number.isFinite(height(a,b)));
      assert.ok(solids.every(([x,z,w,d])=>Math.abs(x-a)>w/2+.85||Math.abs(z-b)>d/2+.85));
    }
  }
});

test('merged panels keep the original slope and tactile band at every sample',()=>{
  const quads=[];
  metroAApproach({ground:W.ground,mats:{},lin:W.lin,buf:()=>({quad:(...q)=>quads.push(q)}),
    solid(){},box(){},cyl(){},sign(){}},A);
  assert.ok(quads.length<180);
  const guide=W.lin('#daa847');
  let strip=0;
  for(const [a,b,c,d,,uv,tint] of quads){
    if(tint.every((v,i)=>v===guide[i]))strip+=(uv[1][1]-uv[0][1])/.62;
    if((uv[1][1]-uv[0][1])/.62<=1.2+1e-6)continue;
    for(const [p,q] of [[a,b],[d,c]]){
      const [,v]=coords(p[0],p[2]),[,V]=coords(q[0],q[2]);
      const n=Math.ceil((V-v)/1.2);
      for(let i=1;i<n;i++){
        const [x,y,z]=p.map((t,j)=>t+(q[j]-t)*i/n);
        assert.ok(Math.abs(y-W.ground(x,z)-.126)<1e-6);
      }
    }
  }
  assert.ok(Math.abs(strip-A.length-12.6)<1e-6);
});
