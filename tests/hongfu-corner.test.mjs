import test from 'node:test';
import assert from 'node:assert/strict';
import * as W from '../world.js';
import data from '../data/world.json' with {type:'json'};
import {lane,island,turnLift,cornerLaneCut} from '../hongfu-corner-plan.js';
import {offDeck,cornerLine} from '../school-corner.js';
import {hongfuCorner} from '../hongfu-corner.js';

const seg=(x,z,[a,b],[c,d])=>{const u=c-a,v=d-b,t=Math.max(0,Math.min(1,((x-a)*u+(z-b)*v)/(u*u+v*v||1)));return Math.hypot(x-a-u*t,z-b-v*t)};
W.setData(data);W.prepRoads();
const build=()=>{
  const solids=[],walls=[],buffers={};
  const add=(x,z)=>assert.ok(Number.isFinite(x)&&Number.isFinite(z));
  const env={...W,mats:{},walls,canopyLamps:[],solid:(...p)=>solids.push(p),buf:k=>buffers[k]??=new W.Buf(),
    box:(m,x,y,z)=>add(x,z),cyl:(m,x,y,z)=>add(x,z),beam:(m,a,b)=>{add(a.x,a.z);add(b.x,b.z)}};
  return {items:hongfuCorner(env),solids,walls,buffers};
};

test('the turning lane stays wide enough and clear of everything solid',()=>{
  const {solids,walls}=build();
  const points=[];
  // Skip the two tapers where the lane meets the other streets.
  for(const [[a,b],[c,d]] of lane.slice(3,-1)){
    assert.ok(Math.hypot(c-a,d-b)>3.3,[a,b]);
    points.push([(a+c)/2,(b+d)/2]);
  }
  for(let i=1;i<points.length;i++)for(let k=0;k<=8;k++){
    const t=k/8,x=points[i-1][0]*(1-t)+points[i][0]*t,z=points[i-1][1]*(1-t)+points[i][1]*t;
    for(const [u,v,w,d] of solids)assert.ok(Math.abs(x-u)>w/2+1||Math.abs(z-v)>d/2+1,`post ${[u,v]} at ${[x,z]}`);
    for(const s of walls)assert.ok(seg(x,z,[s[0],s[1]],[s[2],s[3]])>1.05,`rail ${s} at ${[x,z]}`);
    assert.ok(Math.abs(turnLift(x,z)-.165)<1e-9);
  }
});

test('kerbs rise once from the lane and nothing stands in 鸿福路 or 学院路',()=>{
  for(const [x,z] of [[248.5,-582],[250,-580],[252,-583]])assert.equal(turnLift(x,z),.275);
  for(const [x,z] of [[257,-572],[262,-577]])assert.equal(turnLift(x,z),.275);
  assert.equal(turnLift(240,-570),0);assert.equal(turnLift(255,-592),0);
  for(const [x,z] of island)assert.ok(cornerLaneCut(x,z));
  const {solids,items}=build();
  for(const [x,z,w,d] of solids)for(const i of [11,192]){
    const r=W.roads[i];
    let gap=Infinity;
    for(let j=1;j<r.p.length;j++)gap=Math.min(gap,seg(x,z,r.p[j-1],r.p[j]));
    assert.ok(gap-Math.min(w,d)/2>r.w/2-.05,`${[x,z]} on ${r.n}: ${gap}`);
  }
  assert.ok(items.length>1&&items.every(t=>t.s>0&&Number.isFinite(t.x+t.z)));
});

test('the playing field deck ends at the curved wall',()=>{
  for(const [x,z] of cornerLine.slice(1,-1)){
    assert.ok(offDeck(x-.6,z-.6));
    assert.ok(!offDeck(x+1.2,z+1.2));
  }
});
