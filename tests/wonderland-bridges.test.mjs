import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import * as W from '../world.js';
import {shoppingCentre} from '../architecture.js';
import {bridgePlans,buildWonderlandBridges,clearBridgeApproaches,schoolBridgeWalk,bridgeApproach} from '../wonderland-bridges.js';

W.setData(JSON.parse(readFileSync(new URL('../data/world.json',import.meta.url))));
W.prepRoads();
const tops=W.D.buildings.map(([st,,,name,ring])=>({st,name,p:W.pts(ring)}));
tops[925].top=30.079342+shoppingCentre.height; // highest sampled perimeter point + .25 m
const {ground,inside,roadGap}=W;
const bridges=bridgePlans(tops,ground);
const boxes=[],beams=[],solids=[],signs=[],blobs=[];
buildWonderlandBridges(tops,{
  ground,box:(...a)=>boxes.push(a),beam:(...a)=>beams.push(a),blob:(...a)=>blobs.push(a),
  V:(x,y,z)=>[x,y,z],solid:(...a)=>solids.push(a),
  sign:(...a)=>{
    const mesh={material:{emissiveIntensity:0}};
    signs.push([...a,mesh]);
    return mesh;
  },
});

test('bridge decks end on mapped faces with clearance over the road',()=>{
  assert.equal(bridges.length,2);
  assert.deepEqual(bridgePlans([],ground),[]);
  const [east,south]=bridges;
  assert.ok(Math.abs(east.y-37.2875)<.001);
  assert.ok(Math.abs(south.y-31.7792)<.001);
  assert.equal(east.point(0,0)[1],-832);
  assert.equal(south.point(0,0)[0],353);
  assert.ok(inside(tops[923].p,...east.point(east.length+.01,0)));
  for(const {east:isEast,point,roof,length,y,top} of bridges){
    assert.ok(inside(tops[925].p,...point(-.01,0)));
    assert.ok(roof-top>3);
    let overRoad=0;
    for(let s=.05;s<length-.03;s+=.2)for(const offset of [-2.1,0,2.1]){
      const p=point(s,offset);
      assert.ok(!inside(tops[925].p,...p)&&!inside(tops[923].p,...p));
      if(roadGap(...p)<0){
        overRoad++;
        assert.ok(y-.37-ground(...p)>(isEast?6:5));
      }
    }
    assert.ok(overRoad>0);
  }
});

test('bridge meshes have finite dimensions and all nine collision rectangles clear the streets',()=>{
  assert.ok(beams.filter(([,a,b])=>Math.abs(a[1]-b[1])>3).length>=90);
  for(const [,a,b,w,h] of beams)assert.ok(a.concat(b).every(Number.isFinite)&&w>0&&h>0);
  for(const [,x,y,z,w,h,d,,angle=0] of boxes){
    assert.ok([x,y,z,w,h,d,angle].every(Number.isFinite));
    assert.ok(w>0&&h>0&&d>0);
  }
  assert.equal(solids.length,9);
  for(const [x,z,w,d,angle] of solids){
    for(let i=-w/2;i<=w/2+.001;i+=w/8)for(let j=-d/2;j<=d/2+.001;j+=d/16){
      const u=x+i*Math.cos(angle)+j*Math.sin(angle),v=z-i*Math.sin(angle)+j*Math.cos(angle);
      assert.ok(roadGap(u,v)>.9);
      assert.ok(!tops.some(t=>inside(t.p,u,v)));
    }
  }
});

test('the school stair doubles back while both clubhouse rails reach the wall',()=>{
  assert.deepEqual(bridges.map(b=>b.flights),[0,2]);
  const [east]=bridges;
  for(const z of [-832-1.76,-832+1.76]){
    const rails=boxes.filter(([,x,,v,w,h])=>v===z&&w===east.length&&h===.066);
    assert.equal(rails.length,3);
  }
  for(const {east,risers,tread,foot,top} of bridges.slice(1)){
    assert.ok((top-foot)/risers<=.165);
    assert.ok(tread>=.26);
    const steps=boxes.filter(([m,,,,,,d])=>m==='plain'&&d>tread&&d<tread+.006)
      .sort((a,b)=>b[2]-a[2]);
    assert.equal(steps.length,risers);
    for(let i=0;i<risers;i++){
      const [,,y,,,h]=steps[i];
      assert.ok(Math.abs(y+h-(top-(i+1)*(top-foot)/risers))<.001);
    }
    if(!east){
      assert.ok(steps.every(([,x,,z])=>x>355&&x<361&&z>-586&&z<-582));
      assert.ok(steps[0][1]<steps[1][1]&&steps.at(-1)[1]<steps.at(-2)[1]);
    }
  }
  // White columns and ribbed panels replaced the glass shaft by 2022.
  assert.ok(!boxes.some(([m,x,,z])=>m==='foyer'&&x>360&&x<366&&z>-588&&z<-580));
  assert.equal(boxes.filter(([m,x,,z,w,h])=>m==='plain'&&w===.5&&h>8&&x>361&&x<366&&z>-588&&z<-580).length,4);
});

test('the prawn relief sits over the red parapet, clear of the unlettered school bridge',()=>{
  assert.ok(blobs.length>0);
  for(const [x,y,z,[w,h,d],,angle,tilt] of blobs){
    assert.ok([x,y,z,w,h,d,angle,tilt].every(Number.isFinite));
    assert.ok(w>0&&h>0&&d>0);
    assert.ok(x-w>363&&x+w<374&&y-h>38&&y+h<43.3&&z-d>=-621.35&&z+d<-620);
  }
  assert.ok(signs.every(([,x,,z])=>x>570&&z<-829));
});

test('east bridge has two coloured signs and a night-only light display on its north face',()=>{
  const [east]=bridges;
  const check=(...args)=>assert.ok(args.every(Number.isFinite));
  const colors=new Set();
  const g={
    clearRect:check,save:check,restore:check,scale:check,translate:check,fillRect:check,
    beginPath:check,closePath:check,moveTo:check,lineTo:check,
    quadraticCurveTo:check,bezierCurveTo:check,fill(){colors.add(this.fillStyle)},
    stroke(){colors.add(this.strokeStyle);assert.ok(this.lineWidth>0&&this.globalAlpha>0)},
  };
  assert.equal(signs.length,3);
  const words=signs.filter(([text])=>text);
  assert.deepEqual(words.map(s=>s[4]).sort((a,b)=>a-b),[0,Math.PI]);
  for(const [text,,,z,,w,h,options] of words){
    assert.equal(text,'CLIFFORD WONDERLAND');
    assert.ok(z>-834.02&&z<-833.5);
    assert.equal(options.fg.length,text.length);
    assert.equal(new Set(options.fg).size,6);
    colors.clear();
    options.draw(g,2000,Math.round(2000*h/w));
    assert.deepEqual(colors,new Set(options.fg));
  }
  assert.ok(words.every(([,,y,,,,h])=>y-h/2>east.roof-.1));
  const [,,,z,angle,w,h,opt,mesh]=signs.find(([text])=>!text);
  assert.ok(z<-834&&angle===Math.PI&&w>east.length-1&&h>4);
  colors.clear();
  opt.draw(g,2000,Math.round(2000*h/w));
  assert.ok(colors.size>=6);
  assert.equal(mesh.material.depthWrite,false);
  for(const fraction of [0,.35,1,0]){
    mesh.material.emissiveIntensity=opt.day+(opt.glow-opt.day)*fraction;
    mesh.onBeforeRender();
    const alpha=mesh.material.opacity;
    if(fraction===0||fraction===1)assert.equal(alpha,fraction);
    else assert.ok(alpha>0&&alpha<1);
  }
});

test('trees, lamps and shrubs clear both bridges without removing parked vehicles',()=>{
  const items=W.D.items.map(([x,z,k])=>({x:x/10,z:z/10,k}));
  const previous=items.slice();
  clearBridgeApproaches(tops,items,ground);
  const keep=new Set(items),removed=previous.filter(i=>!keep.has(i));
  assert.equal(removed.length,18);
  assert.ok(removed.every(i=>i.k<4));
  assert.ok(removed.some(i=>i.x===585&&i.z===-831.2));
  assert.ok(removed.some(i=>i.x===355.1&&i.z===-614.7));
  assert.ok(removed.some(i=>i.x===359.9&&i.z===-586.5));
  assert.ok(removed.some(i=>i.x===363.4&&i.z===-585.5));
  assert.ok(items.some(i=>i.x===345.4&&i.z===-584.8));
});

test('only the lower flight admits a walker, never the street or the tower',()=>{
  const [east,south]=bridges;
  assert.equal(schoolBridgeWalk(east),undefined);
  const walk=schoolBridgeWalk(south);
  for(const z of [-619,-609,-602,-592,-584.76]){
    assert.equal(walk.near(354.79,z),false);
    assert.equal(walk.move({x:354.76,z},354.79,z),undefined);
    assert.equal(walk.active,false);
  }
  assert.ok(walk.near(354.79,-582.76));
  const b={x:354.76,z:-582.76};
  function step(dx,dz,n){
    for(let i=0;i<n;i++)[b.x,b.z]=walk.move(b,b.x+dx,b.z+dz);
  }
  step(.02,0,130);
  assert.ok(walk.active);
  const lower=b.z;
  step(0,-.02,140);
  assert.ok(b.z>lower-.6);
  step(.02,0,320);
  assert.ok(b.x>361&&b.x<361.5);
  step(0,-.02,170);
  assert.ok(b.z> -585.38&&b.z< -585);
  step(-.02,0,500);
  assert.ok(b.x>351.35&&b.x<351.45);
  step(0,-.02,2100);
  assert.ok(b.z>south.point(0,0)[1]+.78&&b.z< -621.95);
  assert.equal(walk.height(b.x,b.z),south.top+.04);
  assert.ok(walk.camera(353,-602,south.top+1.7));
  assert.ok(!walk.camera(353,-602,south.roof));
  assert.ok(!walk.camera(353,-602,south.y));
});

test('both switchback runs meet the intermediate landing and the sidewalk turns clear of the pier',()=>{
  const [,south]=bridges,walk=schoolBridgeWalk(south);
  for(let i=0;i<=18;i++){
    const x=355.17+south.tread*i,h=walk.height(x,-582.76),H=walk.height(x,-584.76);
    assert.ok(Math.abs(h+H-south.top-south.foot)<.041);
    assert.ok(Math.abs(h-south.foot-(south.top-south.foot)*i/36)<1e-6);
    if(i===18)assert.ok(Math.abs(H-h)<1e-6);
  }
  assert.ok(walk.pitch(358,-582.76,Math.PI/2)>0);
  assert.ok(walk.pitch(358,-584.76,Math.PI/2)<0);
  assert.equal(bridgeApproach(353,-585.6),0);
  assert.equal(bridgeApproach(351.4,-586.91),.26);
  assert.equal(bridgeApproach(355.17,-582.76),.04);
  assert.equal(bridgeApproach(353,-602),0);
});

test('south bridge has a level gallery and the lip stops at the head of the flight',()=>{
  const [,south]=bridges,walk=schoolBridgeWalk(south),deck=south.top+.04;
  // Boxes run along Z at the school end. Probe both former kerb crossings,
  // including the point above the first descending tread.
  function floor(u,z){
    return Math.max(...boxes.filter(([,x,y,v,w,h,d,,angle])=>angle===-Math.PI/2&&
      Math.abs(x-u)<d/2&&Math.abs(v-z)<w/2&&y+h<deck+.4).map(([,,y,,,h])=>y+h));
  }
  for(let i=0;i<=150;i++){
    const x=354+i*.05,z=-586.58;
    assert.ok(Math.abs(floor(x,z)-walk.height(x,z))<1e-6,x);
  }
  assert.ok(Math.abs(floor(355.12,-584.76)-deck-.006)<1e-6);
  assert.ok(Math.abs(floor(355.24,-584.76)-(south.top-(south.top-south.foot)/south.risers))<1e-6);
  const doors=boxes.filter(([,x,y,z,,,d])=>x>361.7&&x<361.8&&Math.abs(y-deck)<1e-6&&
    Math.abs(z+586.58)<.49&&d===.052);
  assert.equal(doors.length,2);
});
