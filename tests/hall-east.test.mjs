import test from 'node:test';
import assert from 'node:assert/strict';
import data from '../data/world.json' with {type:'json'};
import tops from '../data/compact.json' with {type:'json'};
import * as W from '../world.js';
import {makeAcademyHall} from '../academy-hall.js';

W.setData(data);
W.prepRoads();

for(const compact of [true,false])test(`the east court portico meets the gallery at grade (${compact?'compact':'full'})`,()=>{
  const boxes=[],solids=[],faces=[];
  makeAcademyHall({
    compact,D:W.D,tops:tops.filter(t=>t.academy===5773),
    lin:W.lin,rng:W.rng,ground:W.ground,mats:{hallSpray:{},white:{},vergeSprays:{}},
    box:(...b)=>boxes.push(b),solid:(...s)=>solids.push(s),
    buf:m=>({quad:(...q)=>faces.push([m,...q])}),
    cyl(){},sign(){},patch(){}
  });
  // Westward from the sideline, through the last two canopy columns.
  const cut=(x,z,w,d)=>x+w>334.6&&x-w<338.75&&z+d>-340.8&&z-d< -337.9;
  for(const [x,z,w,d] of solids)assert.ok(!cut(x,z,w/2,d/2),[x,z,w,d]);
  for(const [m,x,y,z,w,h,d,,angle=0] of boxes){
    const c=Math.abs(Math.cos(angle)),s=Math.abs(Math.sin(angle));
    if(cut(x,z,(w*c+d*s)/2,(w*s+d*c)/2))
      assert.ok(y>W.ground(334.6,-337.9)+2.85||y+h<30.25,[m,x,y,z]);
  }
  const panes=faces.filter(([m,a,b,,,n])=>m==='foyer'&&n[0]>.99&&Math.abs(b[2]-a[2])>5);
  assert.equal(panes.length,24);
  for(const i of [6,7])assert.equal(new Set(panes.map(q=>q[i].join())).size,24);
  // A vertex-only check misses grass poking through the middle of the bend.
  let area=0;
  for(const [m,a,b,c,d,n] of faces){
    if(m!=='pave'||n[1]!==1||a[0]<334.7||a[0]>338.75||a[2]<-341.34||a[2]>-337)continue;
    for(const [u,v,w] of [[a,b,c],[a,c,d]]){
      area+=Math.abs((v[0]-u[0])*(w[2]-u[2])-(w[0]-u[0])*(v[2]-u[2]))/2;
      const [x,y,z]=u.map((val,i)=>(val+v[i]+w[i])/3);
      assert.ok(Math.abs(y-W.ground(x,z)-.044)<1e-5,[x,y,z]);
    }
  }
  assert.ok(Math.abs(area-4.02*4.34)<1e-5);
});
