import assert from 'node:assert/strict';
import test from 'node:test';
import * as W from '../world.js';
import raw from '../data/world.json' with {type:'json'};
import compact from '../data/compact.json' with {type:'json'};
import {estatesLift,estatesMap} from '../estates-school.js';
import {positionOnPath} from '../campus-life.js';
import {trackPaths} from '../track-life.js';
import {trackRooms} from '../estate-annexes.js';

W.setData(raw);W.prepRoads();
const paths=trackPaths();
const radius=(x,z)=>Math.hypot(x+551,Math.max(0,Math.abs(z+25)-39));

test('track walkers keep to the painted lanes and stay grounded when dodging',()=>{
  const roofs=compact.filter(({p})=>p.some(([x,z])=>x>=-605&&x<=-497&&z>=-118&&z<=68));
  const trees=estatesMap.trees.filter(t=>t.x>-602);
  for(const path of paths){
    assert.ok(!path.deck);
    const end=2*path.half/path.speed,swerve=path.dodge;
    assert.ok(swerve>=.52);
    for(let t=0;t<=end;t+=.25){
      const {x,z,h}=positionOnPath(path,t,{}),b=positionOnPath(path,t+.01,{});
      const y=W.ground(x,z);
      assert.ok(Math.abs(Math.hypot(x-b.x,z-b.z)-path.speed*.01)<1e-5);
      assert.ok(Math.abs(radius(x,z)-path.r)<1e-6);
      for(const d of [-swerve,0,swerve]){
        const X=x+d*Math.cos(h),Z=z-d*Math.sin(h);
        // A 29 cm grate sits on the infield edge. Allow another 14 cm
        // for the shoe and lateral separation from the body centre.
        assert.ok(radius(X,Z)>38.04+.145+.14);
        assert.equal(estatesLift(X,Z,W.ground),path.lift);
        assert.ok(Math.abs(W.ground(X,Z)-y)<.006);
        assert.ok(!trackRooms.some(p=>W.inside(p,X,Z)));
        assert.ok(!roofs.some(({p})=>W.inside(p,X,Z)));
        assert.ok(!trees.some(a=>Math.hypot(X-a.x,Z-a.z)<1));
        // The two goal frames and nets end inside this rectangle.
        assert.ok(Math.abs(X+551)>4.1||Z< -77||Z>36.1);
      }
    }
  }
});

test('laps preserve spacing even on a pass, leaving lane four for the player',()=>{
  assert.equal(paths.length,6);
  assert.deepEqual([...new Set(paths.map(p=>Math.round((p.r-38.04)/1.21+.5)))],[1,3,5]);
  for(const [i,a] of paths.entries())for(const b of paths.slice(i+1)){
    if(a.r===b.r)assert.equal(a.speed,b.speed);
    else assert.ok(Math.abs(a.r-b.r)>a.dodge+b.dodge+1);
  }
  for(let t=0;t<720;t+=.5){
    const poses=paths.map(p=>positionOnPath(p,t,{dodge:p.dodge}));
    for(const [i,a] of poses.entries())for(const b of poses.slice(i+1)){
      assert.ok(Math.hypot(a.x-b.x,a.z-b.z)>a.dodge+b.dodge+1);
    }
  }
});
