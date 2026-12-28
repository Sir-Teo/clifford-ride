import test from 'node:test';
import assert from 'node:assert/strict';
import * as W from '../world.js';
import data from '../data/world.json' with {type:'json'};
import {parkingGrade} from '../parking-grade.js';
import {haiqingGrade} from '../haiqing-grade.js';
import {haiqingBank,haiqingCanopy,haiqingEnds} from '../haiqing-bank.js';
import {haiqingBlocked} from '../haiqing-site.js';
import {roadIndex} from '../navigation.js';

W.setData(data);
W.prepRoads();
const {D,roads}=W,ring=W.pts(D.estate[0]);
const {nearRoad}=roadIndex(roads);
const terrain={...data.terrain,H:Float32Array.from(data.terrain.h,h=>h/20)};
parkingGrade(D,terrain,D.box);
const before=terrain.H.slice();

test('the western slope stays inside Qifu and the school and parking row keep their surveyed positions',()=>{
  const H=before.slice(),other=before.slice();
  haiqingGrade({...D,roads:[]},{...terrain,H:other},D.box);
  haiqingGrade(D,{...terrain,H:other,step:6},D.box);
  assert.deepEqual(other,before);
  haiqingGrade(D,{...terrain,H},D.box);
  let changed=0;
  for(const [i,y] of H.entries()){
    if(y===before[i])continue;
    const x=i%terrain.nx*12+D.box[0],z=Math.floor(i/terrain.nx)*12+D.box[2];
    for(const u of [-12,12])for(const v of [-12,12])assert.ok(W.inside(ring,x+u,z+v));
    assert.ok(x>=-910&&x<=-826&&z>=68&&z<=260);
    assert.ok(y>before[i]&&y<before[i]+4.72);
    assert.equal(W.ground(x,z),y);
    changed++;
  }
  assert.equal(changed,91);
});

function steepest(road,H){
  const original=W.terr.H;
  try{
    W.terr.H=H;
    let peak=0;
    for(let d=0;d<=road.len-.3;d+=.25){
      const [x,z,u,v]=W.at(road,d);
      for(const t of [-road.w/2,0,road.w/2]){
        const h=a=>W.ground(x-t*v+u*a,z+t*u+v*a);
        peak=Math.max(peak,Math.abs(h(.3)-h(0))/.3);
      }
    }
    return peak;
  }finally{W.terr.H=original}
}
test('four drives climb continuously with no 40% step at the terrace',()=>{
  for(const i of [478,470,471,472]){
    assert.ok(steepest(roads[i],before)>.41);
    assert.ok(steepest(roads[i],W.terr.H)<.15);
  }
  assert.ok(steepest(roads[473],W.terr.H)<.15);
});

test('rounded kerbs sit beyond the final station and each drive stays open',()=>{
  const mesh=new W.Buf(),ends=haiqingEnds(roads);
  haiqingBank({...W,buf:()=>mesh});
  assert.ok(mesh.nv>1000);
  for(let i=0;i<mesh.nv;i++){
    const [x,y,z]=mesh.P.slice(i*3,i*3+3);
    assert.ok(W.inside(ring,x,z));
    assert.ok(Math.abs(y-W.ground(x,z))<.3);
    const [d,lane]=ends.map(t=>[Math.hypot(t.x-x,t.z-z),t.i]).sort((a,b)=>a[0]-b[0])[0];
    // The ends of 470–473 meet the narrower garden walks under the trees.
    assert.ok(d>(lane===471||lane===473?1.15:lane===472||lane===470?1.35:2.6)&&d<3.71);
    if(d<3.44)assert.ok(d<roads[lane].w/2);
  }
});

test('the western canopy clears parked cars, mown road edges and every approach',()=>{
  const items=D.items.map(([x,z,k,s])=>({x:x/10,z:z/10,k,s:s/100})).filter(t=>!haiqingBlocked(t));
  const trees=haiqingCanopy(items,roads,D.haiqing.sites);
  assert.ok(trees.filter(t=>!t.k).length>=10);
  assert.deepEqual(haiqingCanopy(items,roads,D.haiqing.sites),trees);
  for(const {x,z} of trees){
    assert.ok(W.inside(ring,x,z)&&nearRoad(x,z).e>.85);
    for(const s of D.haiqing.sites){
      assert.ok(!W.inside(s.p,x,z));
      const u=(x-s.x)*s.fz-(z-s.z)*s.fx,v=(x-s.x)*s.fx+(z-s.z)*s.fz;
      assert.ok(Math.abs(u)>1.98||v<0||v>s.reach);
    }
    for(const t of items)if(t.k===4)assert.ok(Math.hypot(x-t.x,z-t.z)>3.5);
  }
});
