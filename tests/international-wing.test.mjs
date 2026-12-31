import test from 'node:test';
import assert from 'node:assert/strict';
import * as W from '../world.js';
import {Vector3} from '../lib/three.module.min.js';
import data from '../data/world.json' with {type:'json'};
import {makeInternationalWing,makeTeachingWing} from '../international-wing.js';

W.setData(data);
W.prepRoads();
function build(academy,make){
  const [,floors,,,raw]=W.D.buildings[academy];
  const p=Array.from({length:raw.length/2},(_,i)=>[raw[2*i]/10,raw[2*i+1]/10]);
  const lo=Math.max(...p.map(([x,z])=>W.ground(x,z)))+.25;
  const t={p,lo,top:lo+floors*3.6+1,academy,floors};
  const canopyLamps=[],boxes=[],signs=[],collisions=[],cells={},patches=[],pots=[],crowns=[];
  const buf=m=>cells[m]??=new W.Buf();
  function footprint(x,z,w,d,yaw=0){
    const a=Math.abs(Math.cos(yaw)),b=Math.abs(Math.sin(yaw));
    return {x,z,w:w*a+d*b,d:d*a+w*b};
  }
  make({buf,canopyLamps,ground:W.ground,lin:W.lin,V:(...p)=>new Vector3(...p),
    box(m,x,y,z,w,h,d,col,yaw=0){
      assert.ok([x,y,z,w,h,d,yaw].every(Number.isFinite)&&w>0&&h>0&&d>0);
      boxes.push({...footprint(x,z,w,d,yaw),y,h,col});
    },
    sign(text,x,y,z,ry,w,h,o){signs.push({text,x,y,z,ry,w,h,o})},
    patch(x,z,X,Z,scale,draw,height){patches.push({x,z,X,Z,height,draw})},
    cyl(m,x,y,z,r,h,col,n,top=r){pots.push({x,y,z,r,h,n,top})},
    ball(m,x,y,z,r,col,sy){crowns.push({x,y,z,r,sy})},
    solid(...args){collisions.push(footprint(...args))}
  },t);
  return {t,canopyLamps,boxes,signs,collisions,cells,patches,pots,crowns};
}
const teaching=build(5775,makeTeachingWing);
const international=build(5774,makeInternationalWing);

test('the low clipped crowns cover the pot rims and both inner bases fit on the lower tread',()=>{
  const {boxes,pots,crowns,collisions}=international;
  const tread=boxes.find(b=>b.w===9.81&&b.h===.042);
  assert.equal(crowns.length,10);
  assert.equal(crowns.filter(c=>Math.abs(c.x-tread.x)<tread.w/2).length,2);
  assert.ok(pots.reduce((sum,p)=>sum+4*p.n,0)<=440);
  for(const {x,z,y,r,sy} of crowns){
    const parts=pots.filter(p=>p.x===x&&p.z===z);
    const base=parts[0],rim=parts.at(-1);
    assert.ok(collisions.some(c=>c.x===x&&c.z===z));
    assert.ok(sy<1&&Math.hypot(rim.top,(y-rim.y-rim.h)/sy)<r);
    if(Math.abs(x-tread.x)>tread.w/2)continue;
    assert.equal(parts.length,x>tread.x?2:1);
    assert.ok(Math.abs(base.y-tread.y-tread.h)<1e-6);
    assert.ok(Math.abs(z-tread.z)+base.r<tread.d/2);
  }
});
// The court sits below the pool apron used by the other three elevations.
const courtFloor=W.ground(368,-336.6)+.085;
const courtStep=(teaching.t.top-courtFloor-1.21)/6;

test('the teaching block retains four corner caps and a clear open court by the pool',()=>{
  const {t,boxes,signs,collisions}=teaching;
  assert.equal(t.floors,6);
  assert.ok(!signs.some(o=>o.text.includes('INTERNATIONAL')));
  const caps=boxes.filter(b=>b.y>t.top+2&&b.w>10&&b.d>10);
  assert.equal(caps.length,4);
  for(const b of caps)assert.ok(W.inside(t.p,b.x,b.z));
  for(const {x,z,w,d} of [...boxes,...collisions]){
    assert.ok(x-w/2>335&&x+w/2<398.5,'within the school fence and west apron');
    assert.ok(z-d/2> -337.5&&z+d/2< -277,'outside the tracks and pool');
    assert.ok(x+w/2<=353||x-w/2>=379||z+d/2<=-322||z-d/2>=-293,'court clear');
  }
});

test('six floors of glazing line all four teaching faces and the International south front',()=>{
  for(const {cells,t} of [teaching,international]){
    const {P,N,nv}=cells.foyer;
    const levels=Array.from({length:4},()=>new Set());
    for(let i=0;i<nv;i++){
      if(t.academy===5774&&(P[i*3+2]< -327||P[i*3+1]>t.top))continue;
      const nx=N[i*4],nz=N[i*4+2];
      const north=t.academy===5775&&nz<0;
      const floor=north?courtFloor:t.lo,step=north?courtStep:3.6;
      levels[nz>0?0:nx<0?1:nz<0?2:3].add(Math.floor((P[i*3+1]-floor)/step));
    }
    for(const row of t.academy===5774?[levels[0]]:levels)
      assert.deepEqual([...row].sort(),[0,1,2,3,4,5]);
    for(const {P,U,nv} of Object.values(cells)){
      assert.ok(P.subarray(0,nv*3).every(Number.isFinite));
      assert.ok(U.subarray(0,nv*2).every(Number.isFinite));
    }
  }
});

test('six banks face the lower court, with top-hung opening lights and seven runs of louvres',()=>{
  const close=(a,b)=>Math.abs(a-b)<.001;
  function northPanels({P,N,nv}){
    const panels=[];
    for(let i=0;i<nv;i+=4){
      const k=3*i;
      if(N[4*i+2]>=0||P[k+2]>=-336)continue;
      panels.push({x:(P[k]+P[k+3])/2,y:P[k+1]-courtFloor,
        w:Math.abs(P[k]-P[k+3]),h:P[k+7]-P[k+1],tilt:P[k+8]-P[k+2]});
    }
    return panels;
  }
  const glass=northPanels(teaching.cells.foyer),metal=northPanels(teaching.cells.metal);
  const panes=glass.filter(q=>close(q.w,5.9));
  assert.equal(panes.length,36);
  for(let bank=0;bank<6;bank++){
    const x=367.5+(bank-2.5)*8.52;
    const rows=panes.filter(q=>close(q.x,x)).sort((a,b)=>a.y-b.y);
    assert.equal(rows.length,6);
    rows.forEach(({y,h},i)=>{
      assert.ok(close(y,1.01+courtStep*i));
      assert.ok(close(h,2.162));
    });
  }
  const open=glass.filter(q=>Math.abs(q.tilt)>.01);
  assert.ok(open.some(q=>q.y<courtStep)&&open.some(q=>q.y>courtStep));
  for(const {x,y,w,h,tilt} of open){
    assert.ok(close(tilt,.151)&&close(w,.662)&&close(h,.578));
    assert.ok(panes.some(p=>Math.abs(p.x-x)+w/2<p.w/2&&y>p.y&&y+h<p.y+p.h));
  }
  for(let i=-3;i<=3;i++){
    const fins=metal.filter(q=>close(q.x,367.5+8.52*i)).sort((a,b)=>a.y-b.y);
    assert.equal(fins.length,101);
    assert.ok(fins.every((q,j)=>close(q.w,1.34)&&close(q.h,.058)&&
      close(q.y,.575+j*courtStep*5/101)));
  }
});

test('two International roof towers and the condenser banks leave the rectangular lightwell open',()=>{
  const {t,boxes,collisions}=international;
  const roof=boxes.filter(o=>o.y+o.h>t.top);
  const towers=roof.filter(b=>b.y>t.top+3&&b.w>10&&b.d>10);
  assert.equal(towers.length,2);
  assert.ok(towers[0].x<290.6&&towers[1].x>318.4);
  assert.ok(towers.every(b=>W.inside(t.p,b.x,b.z)));
  assert.ok(!W.inside(t.p,303,-345));
  for(const {x,z,w,d} of roof){
    assert.ok(x+w/2<=290.7||x-w/2>=318.3||z+d/2<=-349||z-d/2>=-341.1,
      'blocked lightwell at '+[x,z,w,d]);
  }
  const units=roof.filter(o=>o.w>.35&&o.w<.4&&o.h>.6&&o.h<.8&&o.d>.9&&o.d<1);
  for(const s of [-1,1]){
    assert.ok(units.filter(o=>(o.x-304.5)*s>0).length>=8);
    const bench=collisions.find(o=>(o.x-304.5)*s>12&&o.w>1.8&&o.w<2.2&&o.d>.45&&o.z> -327);
    assert.ok(bench);
    assert.ok(boxes.filter(o=>o.x===bench.x&&o.w===bench.w&&Math.abs(o.z-bench.z)<.25).length>=4);
  }
});

test('the bilingual pediment, open leaves and two low stone nosings face 小广场',()=>{
  const {t,boxes,signs,cells,collisions,patches}=international;
  assert.equal(t.floors,6);
  assert.deepEqual(t.p.slice(0,2),[[274,-327],[334.6,-327]]);
  const label=signs.find(o=>o.text.includes('INTERNATIONAL'));
  assert.ok(label.x===304.5&&label.z> -325&&Math.cos(label.ry)>.99);
  assert.ok(label.text.join('').replaceAll(' ','').includes('国际楼'));
  assert.ok(signs.some(o=>o.x===label.x&&o.y>label.y&&o.o?.draw));
  const steps=boxes.filter(b=>b.x===304.5&&b.z> -327&&b.z< -324.6&&
    b.y<t.lo+.1&&b.h<.1&&b.w>9).sort((a,b)=>b.z-a.z);
  assert.equal(steps.length,2);
  assert.ok(Math.abs(steps[0].y+steps[0].h-W.ground(304.5,steps[0].z)-.045)<.1);
  assert.ok(steps[1].y>steps[0].y&&steps[1].y-steps[0].y<.19);
  assert.ok(Math.abs(steps[1].y+steps[1].h-t.lo-.09)<.01);
  for(const b of steps)assert.ok(collisions.some(c=>Math.abs(c.z-b.z)<=c.d/2&&c.w>9));
  const apron=patches.find(p=>p.z===-327&&p.Z===-309&&p.x<304.5&&p.X>304.5&&p.height===.045);
  assert.ok(apron);
  const strips=[];
  apron.draw({fillRect:(...p)=>strips.push(p)},apron.X-apron.x,apron.Z-apron.z);
  assert.ok(strips.some(([x,z,w,d])=>x===0&&w>53&&z>6&&z<7&&d>.25&&d<.4));
  assert.ok(strips.filter(([,z,w])=>z>6&&z<7&&w<.1).length>300);

  // The wing's walking mask takes over on the steps. Check the apron
  // before it, plus the actual rendered geometry across the threshold.
  for(const {x,z,w,d} of collisions)
    assert.ok(Math.abs(x-304.5)>w/2+.4||z+d/2< -323.6||z-d/2> -309);
  const crosses=(x,X,y,Y,z,Z)=>x<305.3&&X>303.7&&y<t.lo+2.25&&Y>t.lo+.12&&z< -324&&Z>=-327;
  for(const {x,z,w,d,y,h} of boxes)
    assert.ok(!crosses(x-w/2,x+w/2,y,y+h,z-d/2,z+d/2),'entrance blocked by trim');
  for(const {P,I,ni} of Object.values(cells)){
    for(let i=0;i<ni;i+=3){
      const p=I.subarray(i,i+3);
      const bounds=j=>{
        const values=Array.from(p,k=>P[k*3+j]);
        return [Math.min(...values),Math.max(...values)];
      };
      assert.ok(!crosses(...bounds(0),...bounds(1),...bounds(2)),'panel in the doorway');
    }
  }
});

test('the four International canopy grilles share two night lights',()=>{
  const {cells,t,canopyLamps}=international;
  const {P,N,nv}=cells.white;
  const strips=[];
  for(let i=0;i<nv;i+=4){
    const k=i*3;
    if(Math.abs(P[k+1]-t.lo-3.01)>.001)continue;
    assert.ok(N[i*4+1]<0);
    strips.push([(P[k]+P[k+6])/2,(P[k+2]+P[k+8])/2]);
  }
  assert.equal(strips.length,12);
  assert.equal(canopyLamps.length,2);
  for(const {x,z} of canopyLamps){
    assert.ok(Math.abs(x-304.5)>2);
    for(const sign of [-1,1])
      assert.equal(strips.filter(([u,v])=>Math.abs(u-x)<.01&&Math.abs(v-z-sign*.54)<.16).length,3);
  }
});

test('the recessed International inscription clears both ledges between the canopy returns',()=>{
  const {boxes,signs,t}=international;
  const label=signs.find(o=>o.text.includes('INTERNATIONAL'));
  const ledges=boxes.filter(b=>b.x===label.x&&b.z+b.d/2>label.z&&b.y>=t.lo+3&&b.y<label.y);
  assert.equal(ledges.length,2);
  assert.ok(ledges[0].y+ledges[0].h<ledges[1].y);
  for(const b of ledges){
    assert.ok(b.y+b.h<label.y-label.h/2&&b.w>label.w);
    for(const side of [-1,1]){
      const end=label.x+side*b.w/2;
      assert.ok(boxes.some(r=>Math.abs(r.x-side*r.w/2-end)<.001&&r.y<=b.y&&
        r.y+r.h>label.y&&r.z+r.d/2>b.z+b.d/2&&r.z-r.d/2<b.z));
    }
  }
});

test('condenser feet meet the roof and entrance canopy, with the narrow vents facing the plaza',()=>{
  const {t,boxes,cells:{metal:{P,N,nv}}}=international;
  const cabinets=boxes.filter(b=>b.w===.374&&b.d===.93&&b.h===.69);
  const feet=boxes.filter(b=>b.w===.41&&b.d===.149&&b.h===.11);
  assert.equal(cabinets.length,28);
  assert.equal(feet.length,56);
  for(const {x,y,z} of cabinets){
    const supports=feet.filter(b=>b.x===x&&Math.abs(b.z-z)<.4);
    assert.equal(supports.length,2);
    for(const b of supports){
      assert.ok(Math.abs(b.y+b.h-y)<1e-6);
      assert.ok(Math.abs(b.y-(z> -327?t.lo+4.7:t.top+.063))<1e-6);
    }
    let front=0;
    for(let i=0;i<nv;i+=4){
      const k=i*3;
      if(Math.abs(P[k]+.139-x)<.0001&&Math.abs(P[k+2]-z-.469)<.0001){
        assert.ok(N[4*i+2]>0&&Math.abs(P[k+3]-x-.139)<.0001);
        front++;
      }
    }
    assert.equal(front,1);
  }
});
