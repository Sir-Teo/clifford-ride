import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from '../lib/three.module.min.js';
import * as W from '../world.js';
import raw from '../data/world.json' with {type:'json'};
import {recessArcades,recessFace} from '../horizon-recess.js';
import {segmentDistance} from '../navigation.js';

W.setData(raw);W.prepRoads();
const {D,pts}=W,zone=pts(D.zones[14][3]),estate=pts(D.estate[0]);
const [two,three]=[1150,1149].map(i=>pts(D.buildings[i][4]));
const inside=(x,z)=>assert.ok(W.inside(estate,x,z)&&W.inside(zone,x,z),[x,z].join());
const vector=q=>new T.Vector3(...q);

test('the court returns occupy only the two inner faces of each matched west tower',()=>{
  for(const [p,n,wing,vent,end]of [[two,'2座',10,11,0],[three,'3座',8,7,7]]){
    for(const [i,[x,z]]of p.entries()){
      assert.equal(recessFace(n,p,i),i===wing?'wing':i===vent?'vent':undefined);
      assert.equal(recessFace('1座',p,i),undefined);
      assert.equal(recessFace(n,p.with(end,[0,0]),i),undefined);
      const [X,Z]=p[(i+1)%p.length];
      for(let k=0;k<=99;k++)inside(x+(X-x)*k/99,z+(Z-z)*k/99);
    }
  }
  for(let s=150;s<=179;s+=.0625){
    const [x,z,a,b]=W.at(W.roads[241],s);
    for(const v of [-2.3,2.3])inside(x-b*v,z+a*v);
  }
});

function measure(buildings){
  let triangles=0,slots=0,vents=0,piers=0;
  const walls=[],fits=[],caps=[];
  const buf=m=>({quad(a,b,c,d,n){
    for(const [x,y,z]of [a,b,c,d]){
      inside(x,z);
      assert.ok(y>19.64&&(z<280?y<74.1&&W.roadGap(x,z)>3.29:y<71&&W.roadGap(x,z)>4));
    }
    for(const [r,s]of [[b,c],[c,d]])
      assert.ok(vector(r).sub(vector(a)).cross(vector(s).sub(vector(a))).dot(vector(n))>1e-8);
    triangles+=2;
    if(n[1]===.582)vents++;
    if(m==='foyer'&&Math.abs(c[1]-a[1]-1.534)<1e-6){
      slots++;
      assert.ok(c[1]<69.45);
    }
  }});
  function box(m,x,y,z,w,h,d,c,a){
    triangles+=12;
    if(m==='shoreStone')piers++;
    if(h>40)caps.push(y+h);
    for(const u of [-w/2,w/2])for(const v of [-d/2,d/2])
      inside(x+u*Math.cos(a)+v*Math.sin(a),z-u*Math.sin(a)+v*Math.cos(a));
  }
  recessArcades({...W,D:{buildings},walls,fits,buf,box});
  return {walls,fits,caps,triangles,slots,vents,piers};
}
test('the head wall closes the visible slit below two distinct crowns, only with both wings',()=>{
  const {walls,fits,caps,triangles,slots,vents,piers}=measure(D.buildings);
  assert.ok(triangles<4600,String(triangles));
  assert.deepEqual([fits.length,slots,vents,piers],[9,28,249,6]);
  assert.deepEqual(walls,[[...two[0],...three[7]]]);
  assert.equal(caps.length,3);
  assert.ok(caps.every(y=>y>69.19&&y<69.45));
  for(let j=0;j<=80;j++){
    const [x,z]=two[0].map((q,i)=>q+(three[7][i]-q)*j/80);
    inside(x,z);
    assert.ok(segmentDistance(x,z,two[0],three[7])<1e-6);
  }
  for(const [k,x,y,z]of fits){
    inside(x,z);
    assert.ok(k===3&&y-W.ground(x,z)>6.2);
  }
  for(const i of [1149,1150]){
    const part=measure(D.buildings.with(i,null));
    assert.deepEqual([part.walls.length,part.piers,part.slots,part.vents],[0,4,0,166]);
  }
});
