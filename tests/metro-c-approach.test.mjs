import test from 'node:test';
import assert from 'node:assert/strict';
import data from '../data/world.json' with {type:'json'};
import * as W from '../world.js';
import {roadIndex} from '../navigation.js';
import {metroCApproach,metroCHeight} from '../metro-c-approach.js';

W.setData(data);
W.prepRoads();
const [A,B,C]=W.metroSite.portals,P=C.point;
const height=(u,v)=>metroCHeight(...P(u,v),W.ground,C);

function build(compact){
  const solids=[],quads=[],signs=[],parts=[];
  const collect=a=>(...q)=>a.push(q);
  metroCApproach({compact,ground:W.ground,solid:collect(solids),box:collect(parts),beam:collect(parts),
    sign:collect(signs),V:(...q)=>q,lin:c=>c,mats:{},buf:()=>({quad:collect(quads)})},C);
  return {solids,signs,quads,tris:parts.length*12+quads.length*2+signs.length*2};
}

test('Exit C paving meets footpath 561 and stays clear of 市广路',()=>{
  const {nearRoad}=roadIndex(W.roads);
  assert.equal(C.ref,'C');
  for(const portal of [A,B,{...C,way:1},null])
    assert.equal(metroCHeight(...P(0,1),W.ground,portal),undefined);
  for(let v=-19;v<=12;v++){
    const pt=P(8.62+.0255*v,v),{r,e}=nearRoad(...pt);
    assert.equal(r.i,561);
    assert.ok(e<0&&W.roadGap(...pt)>10);
    assert.ok(Number.isFinite(height(8.61+.0255*v,v)));
    assert.equal(height(9.2+.0255*v,v),undefined);
  }
});

test('walk from the guide up the ramp, across to the doors and down the steps',()=>{
  const {solids}=build(true),y=W.ground(...C.front);
  for(const [v,rise] of [[.93,.46],[1.88,.355],[2.24,.25],[2.61,.145]])
    assert.ok(Math.abs(height(0,v)-y-rise)<1e-6);
  const route=[[7,-18],[7,8.55],[3,8.55],[3,.94],[0,.94],[0,8.55],[7,8.55]];
  let last;
  for(let i=1;i<route.length;i++){
    const [a,b]=route[i-1],[c,d]=route[i],n=Math.ceil(Math.hypot(c-a,d-b)*15);
    for(let j=0;j<=n;j++){
      const u=a+(c-a)*j/n,v=b+(d-b)*j/n,H=height(u,v),[x,z]=P(u,v);
      assert.ok(Number.isFinite(H)&&(last==null||Math.abs(H-last)<.11));
      for(const [X,Z,w,l,yaw] of solids){
        const dx=(x-X)*Math.cos(yaw)-(z-Z)*Math.sin(yaw);
        const dz=(x-X)*Math.sin(yaw)+(z-Z)*Math.cos(yaw);
        assert.ok(Math.abs(dx)>w/2+.29||Math.abs(dz)>l/2+.29);
      }
      last=H;
    }
  }
});

test('C has the 267 plaque, textured guide and bounded geometry in both modes',()=>{
  for(const compact of [true,false]){
    const {quads,signs,tris}=build(compact),lettering=[];
    assert.equal(signs.length,1);
    const opts=signs[0].at(-1);
    opts.draw({fillText:t=>lettering.push(t)},60,44);
    assert.deepEqual(lettering,['市广路','267']);
    assert.ok(quads.some(q=>q.at(-1)==='#d9ab54'));
    assert.ok(tris<=(compact?2450:2750),String(tris));
  }
});
