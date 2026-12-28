import test from 'node:test';
import assert from 'node:assert/strict';
import {Buf,lin,rng} from '../world.js';
import {villas} from '../garden-lane.js';
import {gardenVilla} from '../garden-villa.js';
import {compactGardenVilla} from '../garden-compact.js';
import {frontageIndex} from '../compact-frontages.js';
import {scrollGate} from '../garden-iron.js';
import roofs from '../data/compact.json' with {type:'json'};

const vertices=b=>Array.from({length:b?.nv??0},(_,i)=>Array.from(b.P.subarray(i*3,i*3+3)));

test('casement glass stays between its jambs on both hands, with vents high on the east wall',()=>{
  let bays=0,vents=0;
  const hands=new Set();
  for(const v of villas.filter(v=>!v.feature&&!v.quarters)){
    const cells={};
    gardenVilla({...v,x:0,z:0,lo:-1,base:0,buf:m=>cells[m]??=new Buf(),box(){},lin,rng,compact:!!v.plan});
    const pts=vertices(cells.foyer);
    for(let i=0;i<pts.length;i+=4){
      const q=pts.slice(i,i+4);
      if(q[0][1]<3.16)continue; // Entrance canopy.
      if(q[0][0]>4.6){
        vents++;
        assert.ok(v.rowPlan.loggia||v.rowPlan.service);
        assert.ok(q[0][0]>q[3][0]+.17&&q.every(([x,y])=>x<5&&y>4.5&&y<5.3));
      }else{
        bays++;
        const k=(v.plan??v.rowPlan).jamb;
        hands.add(v.front+','+Math.sign(q[1][0]-q[0][0]));
        assert.ok(q.every(([x,y,z])=>-x>k+.31&&-x<4.68&&y>3.5&&v.front*z>6.29));
        assert.ok((q[1][2]-q[0][2])*v.front>.2);
      }
    }
  }
  assert.deepEqual([bays,vents,hands.size],[63,12,4]);
});

test('compact roof slopes stop at all 96 eastern recesses and share the surveyed ridge height',()=>{
  let houses=0,covers=0;
  const lookup=frontageIndex({},roofs);
  for(const t of roofs){
    const v=lookup(t)?.s;
    if(!v||v.quarters)continue;
    houses++;
    const home=new Buf(),roof=new Buf();
    compactGardenVilla(v,t,home,roof,{ground:()=>t.lo,lin});
    const points=vertices(roof),tiles=points.slice(0,22);
    assert.ok(Math.abs(Math.max(...tiles.map(p=>p[1]))-t.top)<.0001);
    assert.ok(tiles.every(([x,,z])=>x<=v.x-v.rowPlan.jamb+.371||v.front*(z-v.z)<.771));
    assert.ok(vertices(home).some(([x,h,z])=>x>v.x+4.7&&h>t.lo+9&&Math.abs(z-v.z-.4*v.front)<.001));
    assert.equal(home.nv,32);
    assert.ok(roof.I.subarray(0,roof.ni).every(i=>i<roof.nv));
    if(v.rowPlan.cover!=='open'){
      covers++;
      assert.ok(points.slice(-2).every(([,h,z])=>h<t.top-v.rowPlan.rise&&v.front*(z-v.z)>2.8));
    }
    assert.equal(roof.nv,v.rowPlan.cover==='open'?32:34);
  }
  assert.deepEqual([houses,covers],[96,59]);
});

test('the scrolls mirror around the latch without projecting into the street',()=>{
  for(const front of [-1,1]){
    const leaves=[];
    for(const side of [-1,1]){
      const iron=new Buf();
      scrollGate({buf:()=>iron,metal(){},front,side,gate:0,edge:0,y:0,half:1.24,body:1.3,gilt:front===1});
      const points=vertices(iron);
      assert.ok(points.every(([x,h,z])=>side*x>0&&Math.abs(x)<1.24&&h>.16&&h<2&&Math.abs(z)<.04));
      assert.ok(points.some(([,h])=>h>1.85));
      leaves.push(points.map(([x,h,z])=>[x*side,h,z]));
    }
    assert.deepEqual(...leaves);
  }
});
