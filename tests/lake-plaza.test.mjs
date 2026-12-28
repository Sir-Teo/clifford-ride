import test from 'node:test';
import assert from 'node:assert/strict';
import * as W from '../world.js';
import {seg} from '../navigation.js';
import {Vector3} from '../lib/three.module.min.js';
import data from '../data/world.json' with {type:'json'};
import {lakePlaza,onLakePlaza,plazaPoint,lakePlazaLift} from '../lake-plaza.js';
import {lakePromenade} from '../lake-view.js';
import {onPier,pierTop,pierStation} from '../lake-pier.js';

W.setData(data);
W.prepRoads();
const [h,edge]=data.water.find(w=>w[3]==='祈福湖'),level=h/100;
function draw(compact){
  const batches={},items=[],walls=[],noop=()=>{};
  const site={...W,compact,walls,items,mats:{},V:(...p)=>new Vector3(...p),
    // Match the 500 m batch boundary between the twin sails walk
    // and the landing plaza. Both share the same paving material.
    buf:(m,x)=>batches[m==='pave'&&x<500?'sailWalk':m]??=new W.Buf(),
    box:noop,cyl:noop,beam:noop,solid:noop};
  lakePromenade(site,level);
  lakePlaza(site,level);
  return {batches,items,walls};
}
const models=[draw(false),draw(true)];
const road=W.roads[5].p;
const streetDistance=(x,z)=>Math.min(...road.slice(1).map(([a,b],i)=>
  seg(x,z,[a,b],road[i])[0]))-4.5;

test('the pale fan reaches the ring road pavement and the entire square landing threshold',()=>{
  const sill=14-11*Math.SQRT1_2;
  for(let u=-6.26;u<6.08;u+=.056){
    const [x,z]=plazaPoint(sill,u);
    const [s,t]=pierStation(x,z);
    assert.ok(Math.abs(s+14)<1e-6&&Math.abs(t+.8)<6.175);
    assert.ok(onLakePlaza(...plazaPoint(sill+.001,u)));
    assert.ok(onPier(...plazaPoint(sill-.001,u)));
    assert.ok(Math.abs(W.ground(x,z)+lakePlazaLift(x,z,W.ground,level)-level-pierTop)<.0001);
  }
  const lake=W.pts(edge);
  for(const {batches:{pave}} of models){
    assert.ok(pave.nv>0&&pave.nv<7000);
    let nearest=Infinity;
    for(let i=0;i<pave.nv;i++){
      const [x,y,z]=pave.P.subarray(i*3,i*3+3);
      assert.ok(!W.inside(lake,x,z));
      assert.ok(Math.abs(y-W.ground(x,z)-lakePlazaLift(x,z,W.ground,level))<.0001);
      nearest=Math.min(nearest,streetDistance(x,z));
      for(const [u,v,w,d,a] of [[555,824,9.5,13,.1],[588,790,12,11,-.25]]){
        const X=x-u,Z=z-v,c=Math.cos(a),s=Math.sin(a);
        assert.ok(Math.abs(X*c-Z*s)>=w/2||Math.abs(X*s+Z*c)>=d/2);
      }
    }
    assert.ok(nearest>1&&nearest<2.1);
  }
});

test('the reflecting pool is level and both cycle routes clear the coping and trees',()=>{
  for(const {batches:{lakeInset},items,walls} of models){
    assert.equal(walls.length,6);
    for(let i=0;i<lakeInset.nv;i++){
      const [x,y,z]=lakeInset.P.subarray(i*3,i*3+3);
      assert.ok(onLakePlaza(x,z)&&Math.abs(y-level-.46)<.001);
      assert.ok(y>W.ground(x,z)+lakePlazaLift(x,z,W.ground,level));
    }
    const trees=items.filter(t=>t.k<2);
    assert.ok(trees.every(t=>!onLakePlaza(t.x,t.z,.3)&&!onPier(t.x,t.z,.3)));
    for(const side of [-1,1]){
      let last;
      for(let i=0;i<300;i++){
        const d=36-i*.1,u=4*side*Math.min(1,Math.max(0,(d-6.3)/4.6));
        const [x,z]=plazaPoint(d,u);
        assert.ok(onLakePlaza(x,z)||onPier(x,z));
        const h=onPier(x,z)?level+pierTop:W.ground(x,z)+lakePlazaLift(x,z,W.ground,level);
        if(last!=null)assert.ok(Math.abs(h-last)<.015);
        last=h;
        for(const w of walls)assert.ok(seg(x,z,w,w.slice(2))[0]>1.2);
        for(const t of trees)assert.ok(Math.hypot(t.x-x,t.z-z)>1.2);
      }
    }
  }
});
