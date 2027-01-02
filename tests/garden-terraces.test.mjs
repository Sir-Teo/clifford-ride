import test from 'node:test';
import assert from 'node:assert/strict';
import * as W from '../world.js';
import data from '../data/world.json' with {type:'json'};
import {villas} from '../garden-lane.js';
import {gardenVilla} from '../garden-villa.js';

W.setData(data);
W.prepRoads();
const homes=villas.filter(v=>v.rowPlan&&!v.quarters);
const near=(a,b)=>Math.abs(a-b)<.001;
function build(v){
  const boxes=[],cells={};
  const base=Math.max(...v.p.map(p=>W.ground(...p)))+.19;
  function box(m,x,y,z,w,h,d,c,ry,rx,rz){
    boxes.push({m,u:v.x-x,h:y-base,v:(z-v.z)*v.front,w,H:h,d,ry,rx,rz});
  }
  gardenVilla({...v,base,lo:base-1,box,buf:m=>cells[m]??=new W.Buf(),lin:W.lin,rng:W.rng});
  function verts(mat){
    const b=cells[mat],points=[];
    if(b)for(let k=0;k<b.nv;k++){
      const [x,y,z]=b.P.subarray(k*3,k*3+3);
      points.push([v.x-x,y-base,(z-v.z)*v.front]);
    }
    return points;
  }
  return {boxes,cells,verts};
}

test('east terraces remain within both orientations of the L and below the main eaves',()=>{
  assert.equal(homes.length,96);
  assert.ok(homes.every(v=>![1,2].includes(v.row)));
  for(const side of [1,-1]){
    const covers=new Set();
    for(const v of homes.filter(v=>v.front===side)){
      const p=v.rowPlan,{boxes,cells,verts}=build(v);
      covers.add(p.cover);
      assert.equal(cells.tile.nv,22);
      assert.equal(Boolean(cells.solarium),p.cover==='glass');
      for(const [u,h,d] of verts('solarium')){
        assert.ok(u>-4.68&&u<p.jamb&&h>8.6&&h<9.48&&d>.4&&d<5.2,v.seed);
      }
      const braces=boxes.filter(b=>b.m==='metal'&&near(b.w,.081)&&b.h>6);
      const enclosed=p.rail==='closed';
      assert.equal(braces.length,p.cover==='open'||enclosed?0:2);
      if(enclosed){
        assert.equal(p.cover,'white');
        const upper=verts('dquPane').filter(([u,h,d])=>u<p.jamb&&h>6.42&&d>.6);
        assert.ok(upper.some(([u,,d])=>u<-4.44&&d>4.5));
        assert.ok(upper.some(([u,,d])=>u>-.12&&d>5.9));
        const cap=boxes.find(b=>b.m==='white'&&near(b.H,.109)&&b.h>8);
        assert.ok(cap&&cap.h+cap.H<9.48&&cap.v+cap.d/2>6.2);
      }
      const surface=verts('pave');
      assert.equal(surface.length,4);
      assert.ok(surface.every(([u,h,d])=>near(h,6.342)&&u>-4.68&&u<p.jamb+.001&&d>.399&&d<6.1));
      if(p.plants)assert.ok(cells.dquFoliage.nv>0);

      for(const b of braces){
        assert.ok(b.v>2.6&&b.v<5&&b.u>-4.5&&b.u<p.jamb&&b.h+b.H<9.45);
      }
      for(const b of boxes){
        assert.ok([b.u,b.h,b.v,b.w,b.H,b.d,b.ry].every(Number.isFinite)&&b.w>0&&b.H>0&&b.d>0);
      }
      for(const m of Object.values(cells)){
        assert.ok(m.P.subarray(0,m.nv*3).every(Number.isFinite));
        assert.ok(m.I.subarray(0,m.ni).every(i=>i<m.nv));
      }
    }
    assert.deepEqual(covers,new Set(['open','glass','white','clay']));
  }
});

test('open iron spans the deck face and returns without blocking the recessed doors',()=>{
  let lower=0,upper=0;
  for(const v of homes){
    const {rowPlan:p}=v;
    assert.ok(!(p.lowerIron&&p.glazed));
    const {verts}=build(v);
    const metal=verts('metal');
    for(const [open,h,back] of [[p.lowerIron,3.16,4.18],[p.upperIron,6.32,.4]]){
      if(!open)continue;
      if(h===3.16)lower++;else upper++;
      const rail=metal.filter(([,y])=>y>h+.24&&y<h+1.09);
      assert.ok(rail.some(([u,,d])=>d>5.9&&u> -1.34));
      assert.ok(rail.some(([u,,d])=>u< -4.5&&d<back+.2));
      assert.ok(!rail.some(([u,,d])=>u> -4.4&&u< -1.18&&d<5.8));
    }
  }
  assert.ok(lower>0&&upper>0);
});

test('end service doors occupy the side returns, arches keep headroom above the path',()=>{
  let arch=0,service=0;
  for(const v of homes){
    const {boxes,verts}=build(v);
    if(v.rowPlan.arch){
      arch++;
      const opening=verts('white').filter(([u,h,d])=>near(d,5.95)&&u> -1.02&&u<.52&&h<3);
      assert.ok(opening.length&&opening.every(([,h])=>h>2.25));
    }
    if(!v.rowPlan.service&&!v.rowPlan.loggia)continue;
    service++;
    assert.ok(v.x>207);
    const entry=boxes.find(b=>near(b.H,2.18)&&b.u< -4.68);
    assert.ok(entry&&entry.v< -4);
    const light=verts('dquPane').filter(([u,,d])=>u< -4.5&&d<.4);
    // villa-gables.js lights the ends over 学院路 instead.
    assert.equal(light.length,v.road?0:4);
    assert.ok(light.every(([,h])=>h>4.5&&h<5.5));
    for(const [u,,d] of verts('white').filter(([u])=>u< -4.68)){
      assert.ok(u> -5.31&&W.roadGap(v.x-u,v.z+d*v.front)>2);
    }
  }
  assert.ok(arch>0&&service>0);
});

test('pale upper additions and dark recesses retain their order across the middle rows',()=>{
  const row=i=>homes.filter(v=>v.row===i).sort((a,b)=>a.x-b.x).map(v=>v.rowPlan);
  assert.deepEqual(row(3).map(p=>p.rail==='closed'),[true,false,false,false,false,true]);
  assert.equal(row(3)[3].cover,'glass');
  assert.deepEqual(row(11).map(p=>p.rail==='closed'),[false,true,true,false,false,false]);
  assert.equal(row(12)[1].rail,'closed');
  for(const j of new Set(homes.map(v=>v.row))){
    assert.ok(new Set(row(j).map(p=>p.rear)).size>=3);
    assert.ok(row(j).every(p=>p.cover==='open'||p.shade));
  }
});

test('the two collectors on the detached roofs face south above the actual hip slopes',()=>{
  const panels=[];
  for(const v of homes){
    const {boxes}=build(v);
    // Collector geometry uses the world axes, independent of the villa's front.
    const absorber=boxes.filter(b=>near(b.w,2.14)&&b.rx>0);
    if(!v.rowPlan.collector){ assert.equal(absorber.length,0);continue; }
    panels.push([v.row,Math.floor((v.x-147)/12)]);
    assert.equal(absorber.length,1);
    const run=(6.856+.77)/2,center=.77-run,pitch=v.rowPlan.rise/run;
    const ridge=9.577+v.rowPlan.rise;
    const panel=absorber[0],feet=boxes.filter(b=>near(b.w,.073)&&near(b.d,.071));
    assert.equal(feet.length,4);
    for(const leg of feet){
      const roof=ridge-Math.abs(leg.v-center)*pitch;
      assert.ok(Math.abs(leg.u)<5.156-run);
      assert.ok(leg.h<roof&&leg.h+leg.H>roof);
      assert.ok(near(leg.h+leg.H,panel.h+.029-(leg.v-panel.v)*v.front*Math.tan(panel.rx)));
    }
    for(const sign of [-1,1]){
      const d=panel.v+sign*v.front*panel.d/2*Math.cos(panel.rx);
      const low=panel.h-sign*panel.d/2*Math.sin(panel.rx);
      assert.ok(low>ridge-Math.abs(d-center)*pitch+.09);
    }
  }
  assert.deepEqual(panels,[[7,0],[8,1]]);
});

test('the lower end balcony returns along the recessed east room with a continuous usable floor',()=>{
  const ends=homes.filter(v=>v.rowPlan.loggia);
  assert.deepEqual(new Set(ends.map(v=>v.front)),new Set([-1,1]));
  for(const v of ends){
    const {boxes,verts}=build(v);
    const rail=verts('metal').filter(([u,h,d])=>u<-4.7&&h>3.4&&h<4.25&&d<4.18);
    assert.ok(rail.some(([,,d])=>d<.6)&&rail.some(([,,d])=>d>3.7));
    const floor=boxes.find(b=>near(b.h,3.16-.186)&&near(b.d,4.18-.4)&&b.u<-4);
    assert.ok(floor&&floor.w>1.12&&near(floor.v-floor.d/2,.4)&&near(floor.v+floor.d/2,4.18));
    const door=verts('dquPane').filter(([u,h,d])=>h>3.21&&h<5.8&&d>1&&d<3.94&&u<-3.4);
    assert.equal(door.length,4);
    assert.ok(door.every(([u])=>u>floor.u+floor.w/2));
  }
});
