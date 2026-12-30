import test from 'node:test';
import assert from 'node:assert/strict';
import data from '../data/world.json' with {type:'json'};
import * as W from '../world.js';
import {fitYue,yuePoint,yueApproach} from '../yue-site.js';
import {yueWalk} from '../yue.js';
import {shanApproachLift} from '../shan-approach.js';
import {shanLift} from '../shan-gardens.js';

W.setData(data);
W.prepRoads();
const {sites}=W.D.shan;
const at=(s,u,v)=>yuePoint(s,u*s.entry,v*s.entry);
const lift=(x,z)=>shanApproachLift(x,z,sites,W.ground);
const height=(x,z)=>lift(x,z)+W.ground(x,z);
const close=(a,b,site,eps=1e-6)=>assert.ok(Math.abs(a-b)<eps,'#'+site.index+' '+a+' vs '+b);

test('the bicycle follows every hillside approach, including stair flights and landings',()=>{
  let steps=0,highest=0;
  for(const site of sites){
    const s=fitYue(site,W.ground),{flights,width}=yueApproach(s,W.ground);
    for(const f of flights){
      for(const u of [-width,0,width])for(const t of [0,.25,.5,.75,1]){
        const p=at(s,u,f.v+t*f.run);
        close(height(...p),s.base+f.h+t*f.dy,s);
        close(shanLift(...p,sites,W.ground),lift(...p),s);
        highest=Math.max(highest,lift(...p));
      }
      if(f.steps){
        steps+=f.steps;
        for(let i=0;i<f.steps;i++){
          const tread=f.h+f.dy*(i+(f.dy>0?1:0))/f.steps;
          const mid=at(s,0,f.v+f.run*(i+.5)/f.steps);
          close(height(...mid),s.base+tread,s,.0851);
        }
      }
    }
  }
  assert.ok(steps>0&&highest>.75);
});

test('both triangles in every entrance join support their rendered paving',()=>{
  for(const site of sites){
    const s=fitYue(site,W.ground);
    const {end}=yueApproach(s,W.ground);
    const faces=[];
    yueWalk({ground:W.ground,block(){},windowBay(){},quad(material,p){
      if(material==='pave'&&p[0][2]*s.entry===end)faces.push(p);
    }},s);
    assert.equal(faces.length,4);
    for(const face of faces)for(const ids of [[0,1,2],[0,2,3]]){
      const [u,y,v]=[0,1,2].map(i=>ids.reduce((sum,k)=>sum+face[k][i],0)/3);
      close(height(...yuePoint(s,u,v)),s.base+y,s);
    }
  }
});

test('no lift leaks beyond approach sides, thresholds, public paths or carriageways',()=>{
  assert.equal(shanApproachLift(0,0,[],W.ground),0);
  for(const site of sites){
    const s=fitYue(site,W.ground),{width,edge}=yueApproach(s,W.ground);
    for(const side of [-1,1]){
      const u=side*(width+.01);
      for(const t of [.05,.5,.95])
        assert.equal(lift(...at(s,u,s.sill+t*(s.reach-s.sill))),0);
    }
    for(const u of [-width,0,width]){
      assert.equal(lift(...at(s,u,s.sill-.01)),0);
      assert.equal(lift(...at(s,u,edge(u)+.01)),0);
    }
  }
  for(const i of [12,13,15,22]){
    const r=W.roads[i];
    for(let d=0;d<r.len;d+=.5){
      const [x,z]=W.at(r,d);
      assert.equal(lift(x,z),0);
    }
  }
});

test('a new terrain fit using the same site table replaces cached elevations',()=>{
  const s=sites[33],p=at(s,0,s.sill+1);
  const before=lift(...p);
  assert.ok(before>.75);
  const level=()=>23;
  close(shanApproachLift(...p,sites,level),shanApproachLift(...p,[s],level),s);
  close(lift(...p),before,s);
});

test('the side of each handrail is solid and the entrance centre stays open',()=>{
  let total=0;
  for(const home of [...sites,...W.D.yue.sites]){
    const s=fitYue(home,W.ground),{width,flights}=yueApproach(s,W.ground);
    const walls=[];
    yueWalk({ground:W.ground,walls,block(){},windowBay(){},quad(){}},s);
    let pairs=0;
    for(const [i,f] of flights.entries()){
      if(f.steps&&!flights[i-1]?.steps)pairs++;
      function held(u){
        const [x,z]=at(s,u,(f.v+f.V)/2);
        return walls.some(([a,b,c,d])=>{
          const k=((x-a)*(c-a)+(z-b)*(d-b))/((c-a)**2+(d-b)**2);
          return k>=0&&k<=1&&Math.hypot(x-a-k*(c-a),z-b-k*(d-b))<1e-6;
        });
      }
      assert.equal(held(0),false);
      for(const u of [-width,width])assert.equal(held(u),!!f.steps);
    }
    assert.equal(walls.length,2*pairs);
    total+=walls.length;
  }
  assert.ok(total>0);
});
