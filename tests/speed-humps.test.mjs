import {eastArmLift} from '../qingyi-east.js';
import {qiNorthLift} from '../qingyi-north.js';
import {secondLift} from '../qingyi-second.js';
import {entryApron} from '../qingyi-entry.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import * as W from '../world.js';
import * as T from '../lib/three.module.min.js';
import {gatePaving} from '../gate-approach.js';
import {pourDrives} from '../garden-concrete.js';
import {gardenAprons,streetCars,fenceCars} from '../garden-lane.js';
import {roadIndex} from '../navigation.js';
import {zebraCrossings} from '../tactile.js';
import {freightLift,freightGate} from '../freight-gate.js';
import {yueStopCars,yueStopClear} from '../yue-stop.js';
import {speedHumps,drawHump,humpField,wheelResponse,steerBar} from '../speed-humps.js';

W.setData(JSON.parse(readFileSync(new URL('../data/world.json',import.meta.url))));
W.prepRoads();
const {roadH,nearRoad}=roadIndex(W.roads),crossings=[];
for(const [r,marks] of zebraCrossings(W.roads)){
  for(const d of marks)crossings.push([...W.at(r,d).slice(0,2),r.w/2]);
}
const every=speedHumps(W.roads,roadH,crossings),lift=humpField(every);
// The three tables that run on over the wider villa side of 学院路 have
// their own test at the end.
const strips=every.filter(s=>!s.slab);
const close=(a,b,e=1e-6)=>assert.ok(Math.abs(a-b)<e,a+' versus '+b);

test('all 115 rubber strips and 156 painted tables clear side streets, gutters and crossing paint',()=>{
  assert.equal(strips.length,271);
  const funing=strips.find(s=>s.r.i===705);
  close(funing.z,203.064,.002);
  assert.equal(funing.count,38);
  assert.equal(strips.filter(s=>s.table).length,156);
  const table=strips.find(s=>s.table&&s.r===W.roads[4]&&s.d===193.5);
  assert.equal(table.r,W.roads[4]);
  close(table.x,101.9,.002);
  close(table.z,89.2,.02);
  assert.equal(table.count,14);
  assert.ok(W.D.items.every(([x,z,k])=>k!==4||Math.abs(x/10-table.x)>3.9||Math.abs(z/10-table.z)>7.4));
  assert.ok(!speedHumps(W.roads,roadH,[[table.x,table.z,4]]).some(s=>s.table&&s.r===W.roads[4]&&s.d===193.5));
  const eighteen=strips.find(s=>s.r.n==='绿怡花园十八街');
  assert.equal(eighteen.count,32);
  assert.equal(eighteen.offset,1.25);
  assert.ok(eighteen.x>207&&eighteen.x<209);
  const eighth=strips.find(s=>s.r===W.roads[251]);
  assert.equal(eighth.count,8);
  assert.ok(Math.abs(eighth.x-870.5)<2);
  const corner=strips.find(s=>s.r===W.roads[261]);
  assert.equal(corner.count,8);
  assert.ok(Math.abs(corner.x-619)<2);
  for(const {x,z,r,point,half,table,offset,tx,tz,d} of strips){
    const yue=r.i===20&&(d===511.5||d===649.5||d===736.5||d===910.5||d===1033.5||d===1084.5||d<300);
    if(r.i===6&&(d===184.5||d===193.5)||r.i===649&&d===943.5||r.i===224&&(d===727.5||d===598.5||d===304.5||d===205.5)||table&&(yue||r.i===7||r.i===8||r.i===622||r.i===4||r.i===48||r.i===705||r.i===620||r.i===580&&d===250.2)){
      // Same lane. The width-based exclusion radius overlaps the
      // nearest zebra even when the painted rectangles are separate.
      for(const [X,Z,R] of crossings)if(Math.hypot(x-X,z-Z)<=half+R+2){
        close(Math.abs((Z-z)*tx-(X-x)*tz),0);
        close(R,r.w/2);
        assert.ok(Math.abs((X-x)*tx+(Z-z)*tz)>1.6+.94+1);
      }
    }else if(offset){
      // Compare the single approach lane with the crossing rectangle.
      assert.ok(crossings.every(([X,Z,R])=>Math.abs((X-x)*tx+(Z-z)*tz)>3||
        Math.abs((Z-z)*tx-(X-x)*tz)>R+half+2));
    }else assert.ok(crossings.every(([X,Z,R])=>Math.hypot(x-X,z-Z)>half+R+2));
    close(nearRoad(x,z).d,Math.abs(offset||0));
    const run=table?.94:.175;
    for(const u of [-run,run])for(let v=-half;v<=half;v+=.125){
      const p=point(u,v);
      const road=nearRoad(...p),other=nearRoad(...p,q=>q!==r && q.c<=8);
      assert.equal(road.r,r);
      if(r===eighteen.r&&road.e>-.6){
        // The dropped area at the gate carries the end of the strip.
        const [west,east,north,south]=gardenAprons[0];
        assert.ok(p[0]>west&&p[0]<east&&p[1]>north-.61&&p[1]<south-.47);
      }else if(r.i===78){
        assert.equal(eastArmLift(...p),.13);
        assert.ok(p[1]>=-254.8+.6&&p[1]<=-243.78-.6);
      }else if(r.i===573||r.i===77){
        assert.equal((r.i===77?qiNorthLift:secondLift)(...p),.13);
        assert.ok(Math.abs(v)<=3.82-.6);
      }else if(r.i===479){
        assert.ok(entryApron(...p));
        assert.ok(Math.abs(p[0]+313.5)<=6.5-.6);
      }else if(r.i===1064&&offset&&road.e>-.6){
        assert.ok(Math.abs(offset)===2.13&&road.e<1.8);
        assert.equal(freightLift(...p),.115);
      }else if(yue)close(road.e,Math.abs(v)-3.8);
      else assert.ok(road.e<=-.59999);
      assert.ok(!other||other.e>0);
    }
    close(lift(x,z),.05);
    close(lift(...point(0,half+.02)),0);
    close(lift(...point(-run-.095,0)),0);
  }
});

test('the diagonal strip on 十五街 clears both bends, including its mounting cell',()=>{
  const s=strips.find(t=>t.r.i===597),ring=W.pts(W.D.estate[0]);
  assert.ok(s.diagonal&&!s.table);
  close(s.x,85.69,.02);
  close(s.z,-431.8);
  assert.ok(s.r.L[4]<213&&s.r.L[5]>216&&s.d-.175>213&&s.d+.175<216);
  for(const u of [-.175,.175])for(const v of [-s.half,s.half]){
    assert.ok(W.inside(ring,...s.point(u,v)));
    close(lift(...s.point(0,v*.99)),.05);
  }
});

test('the 月明轩 table spans both lanes and ends 5.26 m clear of the zebra',()=>{
  const r=W.roads[20],s=strips.find(t=>t.r===r&&t.d===511.5),ring=W.pts(W.D.estate[0]);
  assert.ok(s.table&&s.centred&&s.count===12);
  close(r.w/2-s.half,.26);
  const d=zebraCrossings(W.roads).get(r).find(d=>Math.abs(s.d-d)<10);
  close(s.d-.94-d-1.6,5.26);
  for(const dir of [-1,1]){
    for(const edge of [-.94,.94])assert.ok(W.inside(ring,...s.point(edge,s.half*dir)));
    close(lift(...s.point(0,3.52*dir)),.05);
    close(lift(...s.point(0,3.57*dir)),0);
    close(lift(...s.point(-7.8,1.9*dir)),0);
  }
  const stale={...r,p:r.p.with(15,[-996,692])};
  const other=speedHumps(W.roads.with(20,stale),roadH,crossings).filter(t=>t.r===stale);
  assert.deepEqual(other.map(t=>t.d),[910.5,1033.5,1084.5,1414.5,1573.5,1798.5,1843.5]);
});

test('the main gate strip follows the incoming road only and leaves the zebra clear',()=>{
  const r=W.roads[7],s=strips.find(s=>s.apron);
  assert.equal(s.r,r);
  assert.equal(s.count,12);
  close(s.z,-535.2,.001);
  close(lift(-154.4,s.z),.05,.0001);
  close(lift(-130.6,s.z),0);
  const enabled=(road,marks)=>speedHumps(W.roads.with(7,road),roadH,marks).some(s=>s.apron);
  assert.ok(!enabled(r,[[s.x,s.z,5]]));
  assert.ok(!enabled({...r,one:0},crossings));
  assert.ok(!enabled({...r,p:[[0,0],...r.p.slice(1)]},crossings));
});

test('the approach table lifts northbound traffic only and stops short of the divider',()=>{
  const r=W.roads[192],s=strips.find(t=>t.r===r&&t.table&&t.offset===-2.75);
  assert.equal(s.count,7);
  const [x,z,tx,tz]=W.at(r,s.d);
  for(let d=-.95;d<1;d+=.1){
    for(const v of [-2.53,-2.2,0])close(lift(x+tx*d+tz*v,z+tz*d-tx*v),0);
  }
  for(const v of [2.53,2.2])close(lift(x+tz*v,z-tx*v),.05);
  assert.ok(!speedHumps(W.roads,roadH,[[x,z,5.5]]).some(t=>t.r===r&&t.table&&t.offset===-2.75));
});

test('the 福怡路 table lies between the hospital drives and only lifts the shop-side carriageway',()=>{
  const r=W.roads[649],table=strips.find(s=>s.r===r&&s.table);
  assert.equal(table.count,13);
  close(table.x,-495.04,.01);
  close(table.z,-691.54,.01);
  close(table.half,4.1);
  assert.ok(W.roads[613].p[0][1]<table.z-10&&W.roads[609].p[0][1]>table.z+10);
  for(const side of [-1,1])close(lift(...table.point(0,side*3.8)),.05);
  close(lift(-479.05,table.z),0);
  assert.ok(W.D.items.every(([x,z,k])=>k!==4||Math.abs(x/10-table.x)>6||Math.abs(z/10-table.z)>4));
  const hasTable=(roads,marks)=>speedHumps(roads,roadH,marks).some(s=>s.r===roads[649]&&s.table&&s.d===table.d);
  assert.ok(!hasTable(W.roads,[[table.x,table.z,4]]));
  for(const i of [609,613])assert.ok(!hasTable(W.roads.with(i,undefined),crossings));
  assert.ok(!hasTable(W.roads.with(649,{...r,one:0}),crossings));
  assert.ok(!hasTable(W.roads.with(649,{...r,p:r.p.with(9,[-495,-707])}),crossings));
});

function checkLaneDashes(s,paint,start){
  let before=-Infinity,after=Infinity;
  for(let i=start;i<paint.ni;i+=3){
    const u=Array.from(paint.I.subarray(i,i+3),j=>
      (paint.P[j*3]-s.x)*s.tx+(paint.P[j*3+2]-s.z)*s.tz);
    const lo=Math.min(...u),hi=Math.max(...u);
    assert.ok(hi<-.94||lo>.94,'a lane dash cuts into the painted slope');
    if(hi<0)before=Math.max(before,hi);
    if(lo>0)after=Math.min(after,lo);
  }
  close(before,-1.5,.001);
  close(after,4.5,.001);
}

for(const compact of [false,true])test('rubber crowns and both painted slopes follow the '+(compact?'compact':'full')+' road triangles',()=>{
  const all=W.roads.slice();
  let modules=0;
  try{
    for(const r of new Set(strips.map(s=>s.r))){
      W.roads.length=0;
      W.roads.push(r);
      const road=W.buf(r.c<5||/大道/.test(r.n)?'road':'lane',...r.p[0]),start=road.ni;
      const table=strips.find(s=>s.r===r&&r.i===649&&s.table);
      const paint=table&&W.buf('paint',table.x,table.z),paintStart=paint?.ni;
      W.makeRoads([],compact);
      if(table)checkLaneDashes(table,paint,paintStart);
      if(r.i===1064){
        const noop=()=>{};
        freightGate({...W,roads:all,buf:m=>m==='lane'?road:new W.Buf(),V:noop,box:noop,solid:noop,sign:noop,beam:noop,cyl:noop,walls:[]},compact);
      }
      if(r.i===628)pourDrives(road,W.ground,W.rng(182),gardenAprons,streetCars.at(-1),fenceCars);
      for(const s of strips.filter(s=>s.r===r)){
        const base=s.apron?new W.Buf():road;
        if(s.apron)gatePaving({ground:W.ground,buf:()=>base});
        const batch=new W.Buf();
        drawHump(s,batch,compact);
        if(!s.table){
          modules+=s.count;
          assert.equal(batch.ni,s.count*40*3);
        }
        // Sample all painted vertices and the inner crown of each module.
        for(let i=0;i<(s.table?batch.nv:s.count);i++){
          if(s.table&&batch.N[4*i+1]===0)continue; // side panels
          const offset=(s.table?i:i*80+2*12+2)*3;
          const [x,y,z]=batch.P.subarray(offset,offset+3);
          let height;
          for(let j=s.apron?0:start;j<base.ni;j+=3){
            const a=base.I[j]*3,b=base.I[j+1]*3,c=base.I[j+2]*3,p=base.P;
            const u=p[b]-p[a],v=p[b+2]-p[a+2],l=p[c]-p[a],m=p[c+2]-p[a+2];
            const det=u*m-v*l,dx=x-p[a],dz=z-p[a+2];
            if(Math.abs(det)<1e-6)continue;
            const A=(dx*m-dz*l)/det,B=(u*dz-v*dx)/det;
            if(A>=0 && B>=0 && A+B<=1){
              height=p[a+1]*(1-A-B)+p[b+1]*A+p[c+1]*B;
              break;
            }
          }
          // Float32 storage can round a gutter-edge vertex a few microns
          // off the table. Read the profile at the same station in the lane.
          const u=(x-s.x)*s.tx+(z-s.z)*s.tz;
          close(y-height,s.table?lift(...s.point(u,0))+.002:.05,.0001);
        }
      }
    }
  }finally{W.roads.length=0;W.roads.push(...all)}
  console.log({modules,triangles:modules*40});
});

for(const table of strips.filter(s=>s.table))test(table.r.n+' has two rows of teeth without holes or overlaid faces',()=>{
  const batch=new W.Buf();
  drawHump(table,batch);
  let gold=0,grey=0;
  for(let i=0;i<batch.ni;i+=3){
    const [a,b,c]=batch.I.subarray(i,i+3);
    if(batch.N[4*a+1]===0)continue;
    const p=batch.P;
    const area=((p[3*b+2]-p[3*a+2])*(p[3*c]-p[3*a])-
      (p[3*c+2]-p[3*a+2])*(p[3*b]-p[3*a]))/2;
    assert.ok(area>0);
    if(batch.C[4*a]>batch.C[4*a+2]*2)gold+=area;
    else grey+=area;
  }
  close(gold,.94*2*table.half,.0004);
  close(grey,gold,.0006);
  let previous=.05;
  for(let i=0;i<=100;i++){
    const h=lift(...table.point(i/100,0));
    // The fountain exit and the last row E drive have narrower
    // painted spans. Sample 10 cm inside both of those edges.
    const lateral=table.r.i===618?1.5:table.r.i===1101?1.34:2;
    close(lift(...table.point(-i/100,lateral)),h);
    close(lift(...table.point(i/100,-lateral)),h);
    assert.ok(h<=previous+1e-12&&previous-h<.001);
    previous=h;
  }
  assert.ok(lift(...table.point(.48,0))>.024);
  close(previous,0);
});

test('two impacts even at sprint speed, oblique angles, in reverse and at 20 Hz',()=>{
  for(const s of [strips.find(s=>s.r.i===192&&s.d===184.5),...strips.filter(s=>s.table||s.apron||[585,586,588,593,595,597].includes(s.r.i))])
  for(const dt of [.05,.016])for(const speed of [1.2,5.6,11.5,-1.2])for(const angle of [0,.41]){
    const h=Math.atan2(s.tx,-s.tz)+angle;
    const hits=[],response=wheelResponse(lift,()=>hits.push(distance));
    let min=0,max=0,distance=-3;
    for(;distance<=4;distance+=dt*Math.abs(speed)){
      const d=distance*Math.sign(speed);
      const bike=Object.freeze({h,x:s.x+d*Math.sin(h),z:s.z-d*Math.cos(h)});
      const {rise,pitch}=response(bike,dt);
      assert.ok(rise>=0 && rise<.05);
      min=Math.min(min,pitch);max=Math.max(max,pitch);
    }
    assert.equal(hits.length,2);
    close(hits[1]-hits[0],1.49,Math.abs(speed)*dt+.0001);
    assert.ok(min<-.002 && max>.002);
  }
});

test('steering fixes the head tube, contact follows the tyre, and a stationary or relocated rider stays quiet',()=>{
  const bar=new T.Group(),stem=new T.Vector3(0,0,-.84),s=strips[2];
  const response=wheelResponse(lift,()=>assert.fail('unexpected impact'));
  for(const a of [-.65,0,.65]){
    bar.rotation.y=a;steerBar(bar);
    close(bar.localToWorld(stem.clone()).distanceTo(stem),0);
    const p=bar.localToWorld(new T.Vector3(0,.34,-1.07));
    const bike={x:s.x-p.x,z:s.z-p.z,h:0};
    const rest=response(bike,0,a);
    close(rest.pitch,Math.atan2(.05,1.49));
    for(let i=0;i<30;i++)assert.deepEqual(response(bike,.05,a),rest);
    assert.deepEqual(response({x:0,z:0,h:0},.05,a),{rise:0,pitch:0});
  }
});

test('the 18th Street bands run diagonally between square ends without changing the ride height',()=>{
  const s=strips.find(strip=>strip.r.n==='绿怡花园十八街');
  const mesh=new W.Buf();
  drawHump(s,mesh);
  const across=i=>(mesh.P[3*i+2]-s.z)*s.tx-(mesh.P[3*i]-s.x)*s.tz;
  const last=(s.count-1)*80;
  close(across(0),across(63),.0001);
  close(across(last+1),across(last+62),.0001);
  for(let i=0;i<s.count-1;i++){
    const a=i*80;
    close(across(a+1)-across(a+62),.35*.61,.0001);
    // No inverted modules at the square end caps.
    assert.ok(across(a+1)>across(a)&&across(a+62)>across(a+63));
    close(across(a+80)-across(a+1),.006,.0001);
    close(across(a+143)-across(a+62),.006,.0001);
  }
});

test('Lake View and station tables land between centre dashes in their surveyed streets',async()=>{
  const {laneMarks}=await import('../road-markings.js');
  for(const id of [647,622]){
    const t=strips.find(a=>a.r.i===id&&a.table);
    assert.ok(t);
    for(const [a,b] of laneMarks(t.r))assert.ok(a>t.d+.94||b<t.d-.94);
    assert.ok(!speedHumps(W.roads,roadH,[[t.x,t.z,4]]).some(s=>s.r.i===id&&s.d===t.d));
  }
});

test('all four approaches to the palm island have tables clear of stripes and lane dashes',async()=>{
  const {laneMarks}=await import('../road-markings.js');
  for(const [id,z] of [[7,-562.2],[8,-560.07],[318,-660.4],[327,-659.41]]){
    const t=strips.find(s=>s.r.i===id&&s.table);
    close(t.z,z,.025);
    for(const [a,b] of laneMarks(t.r,zebraCrossings(W.roads).get(t.r)))assert.ok(a>t.d+.94||b<t.d-.94);
    const enabled=(r,marks)=>speedHumps(W.roads.with(id,r),roadH,marks).some(s=>s.table&&s.r.i===id&&s.d===t.d);
    assert.ok(!enabled({...t.r,one:0},crossings));
    assert.ok(!enabled(t.r,[[...t.point(3.4,0),t.r.w/2]]));
    assert.ok(!enabled(t.r,[[...t.point(0,2),4]]));
  }
});

test('each surveyed approach stays in its own clear cell, including the diagonal rubber strip on 十街',async()=>{
  const {luyiTables}=await import('../luyi-tables.js');
  const {laneMarks}=await import('../road-markings.js');
  const all=luyiTables(W.roads,crossings);
  assert.equal(all.length,158);
  assert.deepEqual(all.filter(t=>t.r.i===4&&t.x>350).map(t=>Math.round(t.x)),[402,423,588,612,843,867,1158,1182,1242,1308]);
  assert.deepEqual(all.filter(t=>t.r.i===698).map(t=>Math.round(t.z)),[70,-95,-344]);
  assert.deepEqual(all.filter(t=>t.r.i===48).map(t=>Math.round(t.x)),[1062,1100,1127,1128,1116,1112,1136,1170,1170]);
  assert.deepEqual(all.filter(t=>t.r.i===230).map(t=>Math.round(t.z)),[284,104,74,-175,-355,-385,-511]);
  const stations=(id,axis='z')=>all.filter(t=>t.r.i===id).map(t=>Math.round(t[axis]));
  assert.deepEqual(stations(8),[-392,-336,-200,-71,7]);
  assert.deepEqual(strips.filter(s=>s.r.i===8&&s.z>0).map(s=>[s.d,s.table]),[[34.5,true]]);
  assert.deepEqual(stations(585,'x'),[96]);
  assert.deepEqual(stations(586,'x'),[81]);
  assert.deepEqual(stations(588,'x'),[-115]);
  assert.deepEqual(stations(595,'x'),[82]);
  assert.deepEqual(stations(590,'x'),[81]);
  assert.deepEqual(stations(591,'x'),[80]);
  assert.deepEqual(stations(5,'x'),[150,210,261,396,450,623,619]);
  assert.deepEqual(stations(620,'x'),[269,389,473,599]);
  assert.deepEqual(stations(241),[280,447,353,223]);
  assert.deepEqual(stations(687),[77,30,-49]);
  assert.deepEqual(stations(258,'x'),[873,1158]);
  assert.deepEqual(stations(709,'x'),[852,867,1161,1188,1251]);
  assert.deepEqual(stations(691,'x'),[942]);
  assert.deepEqual(stations(690,'x'),[966]);
  assert.deepEqual(stations(707,'x'),[1301]);
  assert.deepEqual(stations(621),[599,668,758,848]);
  assert.deepEqual(stations(17),[167,287,365,506,728]);
  assert.deepEqual(stations(18),[246,327,465,669,819]);
  assert.deepEqual(stations(20,'x'),[-668,-706,-749,-977,-1056,-1091,-1117,-1118,-1118,-1001,-857,-642,-597]);
  assert.deepEqual(stations(85),[543]);
  assert.deepEqual(stations(253),[555]);
  assert.deepEqual(stations(618,'x'),[-290]);
  assert.deepEqual(stations(617),[]);
  assert.deepEqual(stations(457),[161,287]);
  assert.deepEqual(stations(597,'x'),[86]);
  assert.deepEqual(stations(598,'x'),[38]);
  assert.deepEqual(stations(599,'x'),[1,88]);
  assert.deepEqual(stations(647,'x'),[-187,-331]);
  assert.ok(strips.filter(s=>[17,18].includes(s.r.i)).every(s=>s.table));
  assert.deepEqual(all.filter(t=>!t.table).map(t=>t.count),[18,18,18,18,18,22,36,22,22,22,22,18,18,18,18,18,...Array(20).fill(22),34,34,34,18,18,18,18,38,38,38,38]);
  const band=all.find(t=>!t.table&&t.r.i===593);
  assert.equal(band.r.n,'绿怡十街');
  assert.deepEqual(stations(593,'x'),[80]);
  assert.equal(band.d,209.5);
  assert.equal(band.diagonal,true);
  assert.equal(band.count,22);
  assert.equal(all.filter(t=>t.r.n==='绿怡东路').length,4);
  for(const t of all){
    for(const [a,b] of laneMarks(t.r))assert.ok(a>t.d+.94||b<t.d-.94);
    const conflict=luyiTables(W.roads,[[t.x,t.z,t.r.w/2]]);
    assert.ok(!conflict.some(u=>u.r===t.r&&u.d===t.d));
    assert.equal(conflict.length,all.length-1);
    const pose=all.find(s=>s.r===t.r&&s!==t);
    if(pose)assert.ok(conflict.some(u=>u.r===pose.r&&u.d===pose.d));
  }
});

test('福荫路 changes from four narrow bands to two broad tables, with two wheel contacts in each lane',()=>{
  const row=strips.filter(s=>s.r.i===9).sort((a,b)=>a.z-b.z);
  assert.deepEqual(row.map(s=>[Math.round(s.z),s.count,s.table]),[
    [-564,38,false],[-399,38,false],[-129,38,false],[72,38,false],[102,12,true],[282,12,true]
  ]);
  const mart=row[3],south=row[4];
  const junction=W.at(W.roads[4],504)[1],edge=W.roads[4].w/2;
  assert.ok(mart.z>70&&mart.z<76.5&&mart.diagonal);
  assert.ok(mart.z+.175<junction-edge&&south.z-.94>junction+edge&&south.centred);
  for(const s of row)for(const dir of [-1,1]){
    const across=dir*1.7,h=Math.atan2(dir*s.tx,-dir*s.tz);
    close(lift(...s.point(.52,across)),s.table?.025:0);
    const hits=[],ride=wheelResponse(lift,()=>hits.push(d));
    let lo=0,hi=0,d=-3;
    for(;d<=4;d+=.25){
      const [x,z]=s.point(d*dir,across);
      const {pitch}=ride({x,z,h},.05);
      lo=Math.min(lo,pitch);
      hi=Math.max(hi,pitch);
    }
    assert.equal(hits.length,2);
    close(hits[1]-hits[0],1.49,.25);
    assert.ok(lo<-.002&&hi>.002);
  }
});

test('the two Tianhu entrances retain distinct profiles before the eastern junctions',()=>{
  const table=strips.find(s=>s.r.i===4&&s.x>1300);
  const band=strips.find(s=>s.r.i===707);
  assert.ok(table.centred&&table.table);
  assert.ok(band.diagonal&&!band.table);
  close(table.x,1307.82,.01);
  close(band.x,1300.7,.01);
  // The zebra starts 1.6 m before its centre along road 4.
  const [X,Z]=crossings.find(([x,z])=>Math.hypot(x-1312.8,z-81.04)<.01);
  assert.ok((X-table.x)*table.tx+(Z-table.z)*table.tz-.94-1.6>2.4);
  // This strip comes after the 21st Street junction, still inside the gate.
  assert.ok(band.d>band.r.L[2]+5.5&&band.d<band.r.len-20);
  for(const s of [table,band]){
    close(lift(...s.point(0,0)),.05);
    close(lift(...s.point(.52,0)),s===table ? .025 : 0);
    close(lift(...s.point(0,s.half+.01)),0);
  }
});

test('surveyed kerbside cars move off the painted ridges without changing lanes or overlapping other cars',async()=>{
  const {luyiTables,clearTableParking}=await import('../luyi-tables.js');
  const tables=luyiTables(W.roads,crossings);
  const raw=W.D.items.filter(([x,z,k])=>k===4).map(([x,z,k])=>({x:x/10,z:z/10,k}));
  // The old parallel car at the shuttle stop straddled the painted ridge.
  // Check all the new perpendicular spaces in its place, just as in app.js.
  assert.ok(raw.some(t=>t.x===-975.6&&t.z===709.7&&yueStopClear(t)));
  // The E区 overlay replaces three old parallel cars at the new gate
  // thresholds with its fitted parking rows. Test their actual footprints.
  const {equBlocked,equCars}=await import('../equ-parking.js');
  const old20=t=>t.x>225&&t.x<227&&t.z>130&&t.z<260&&equBlocked(t);
  assert.deepEqual(raw.filter(old20).map(t=>t.z).sort((a,b)=>a-b),[135.5,174,257.6]);
  const fitted=equCars(W.D.equ.sites,W.ground,W.roads);
  // 环湖北路 west of the bend has its own measured cars in place of these.
  const {driveClear,cars:lakeCars,centre}=await import('../lake-drive-plan.js');
  const cars=raw.filter(t=>!yueStopClear(t)&&!old20(t)&&!driveClear({...t,c:[1,1,1]})).concat(yueStopCars(),fitted,lakeCars.map(([x,o])=>({x,z:centre(x)+o,k:4})));
  const shifted=[];
  for(const car of cars){
    const {x,z}=car;
    clearTableParking(car);
    if(car.x!==x||car.z!==z){
      shifted.push(car);
      assert.equal(nearRoad(x,z).r,nearRoad(car.x,car.z).r);
    }
    for(const t of tables){
      const u=car.x-t.x,v=car.z-t.z;
      assert.ok(Math.abs(t.tx*u+t.tz*v)>3.65||Math.abs(t.tx*v-t.tz*u)>t.half+1.2);
    }
  }
  // The D区 plan moves one car together with its row, before
  // the loader applies the other local changes.
  const east=cars.find(t=>t.x===1233.7&&t.z===37.4);
  assert.ok(east&&!cars.some(t=>t.x===1184.6&&t.z===37.2));
  shifted.push(east);
  assert.ok(shifted.some(t=>t.x===271&&t.z===93)&&shifted.some(t=>t.x===234.5&&t.z===57.5));
  // Three of the old 28 stood on 环湖北路, where the measured cars replace them.
  assert.equal(shifted.length,25);
  for(const a of shifted)for(const b of cars)if(a!==b)
    assert.ok(Math.hypot(a.x-b.x,a.z-b.z)>5);
});

test('six hospital and Hongfu tables plus three control strips respect the photographed locations and lane markings',async()=>{
  const {hospitalTables}=await import('../hospital-tables.js');
  const {laneMarks}=await import('../road-markings.js');
  const {hospitalBlocked}=await import('../hospital-courts.js');
  const rows=hospitalTables(W.roads,crossings);
  assert.deepEqual(rows.map(({r})=>r.i),[67,67,67,318,327,612,613,613,609]);
  assert.ok(rows.slice(-3).every(s=>!s.table&&s.count===8&&s.half===2));
  for(const {x,z,d,r,half,point} of rows){
    assert.equal(lift(x,z),.05);
    assert.equal(lift(...point(0,half+.1)),0);
    assert.ok(laneMarks(r).every(([a,b])=>a>d+.94||b<d-.94));
    assert.equal(hospitalTables(W.roads,[[x,z,r.w/2]]).some(s=>s.r===r&&s.d===d),false);
    for(const [X,Z] of W.D.bays){
      if(Math.hypot(X/10-x,Z/10-z)>5)continue;
      assert.ok(hospitalBlocked({x:X/10,z:Z/10,k:4}));
    }
  }
});

test('the five 福怡路 control points rise on their photographed side of the median',async()=>{
  const {fuyiTables}=await import('../fuyi-tables.js');
  const {laneMarks}=await import('../road-markings.js');
  const newTables=fuyiTables(W.roads,crossings);
  assert.deepEqual(newTables.map(t=>[t.r.i,Math.round(t.z)]),
    [[224,-674],[224,-563],[224,-392],[224,-254],[649,-629]]);
  for(const {r,d,x,z,half,point} of newTables){
    assert.ok(strips.some(t=>t.r===r&&t.table&&t.d===d));
    assert.ok(laneMarks(r).every(([a,b])=>b<d-.94||a>d+.94));
    const has=(roads,marks)=>fuyiTables(roads,marks).some(t=>t.r.i===r.i&&t.d===d);
    assert.ok(!has(W.roads,[[x,z,r.w/2]]));
    assert.ok(!has(W.roads.with(r.i,{...r,one:0}),crossings));
    assert.ok(W.D.items.every(([X,Z,k])=>k!==4||Math.abs(X/10-x)>half+1.14||Math.abs(Z/10-z)>3.87));
    for(const side of [-1,1])close(lift(...point(0,side*(half-.03))),.05);
    close(lift(x+(r.i===224?-16:16),z),0);
  }
});

test('on 福怡路 and the 2017 garden approaches every painted arrowhead meets at the centre of its own repeat',()=>{
  const rows=strips.filter(s=>s.centred&&!s.teeth);
  assert.equal(rows.length,123);
  for(const s of rows){
    const b=new W.Buf();
    drawHump(s,b);
    const ends=new Set();
    for(let i=0;i<b.nv;i++){
      if(b.C[i*4]<2*b.C[i*4+2])continue;
      const dx=b.P[3*i]-s.x,dz=b.P[3*i+2]-s.z,u=dx*s.tx+dz*s.tz;
      if(Math.abs(u)<.939)continue;
      const j=(dz*s.tx-dx*s.tz+s.half)/(2*s.half)*s.count;
      // 环湖北路 has every yellow tip towards the east or south.
      if(s.r.i===620){
        assert.ok(Math.abs(2*j-Math.round(2*j))<.01);
        if(u>0)assert.equal(Math.abs(Math.round(2*j)%2),1);
        ends.add([Math.round(2*j),Math.sign(u)].join());
        continue;
      }
      // Above 1024 m a Float32 position is spaced at 1/8192 m.
      // Compare to the encoded world-space tip even for sub-60 cm cells.
      const v=(Math.floor(j)+.5)*2*s.half/s.count-s.half;
      const [x,z]=s.point(Math.sign(u)*.94,v);
      assert.equal(b.P[3*i],Math.fround(x));
      assert.equal(b.P[3*i+2],Math.fround(z));
      ends.add([Math.floor(j),Math.sign(u)].join());
    }
    assert.equal(ends.size,s.r.i===620?3*s.count+1:2*s.count);
  }
});

for(const compact of [false,true])test('the 学院路 tables reach the villa kerb on the wider slabs, compact='+compact,()=>{
  const wide=every.filter(s=>s.slab&&s.r.i===192&&s.d<600),road=W.buf('lane',...W.roads[192].p[0]);
  assert.deepEqual(wide.map(s=>s.d),[184.5,433.5,481.5]);
  const start=road.ni;
  W.makeRoads([],compact);
  for(const s of wide){
    const batch=new W.Buf();
    drawHump(s,batch,compact);
    close(lift(s.x,s.z),.05);
    let checked=0;
    for(let i=0;i<batch.nv;i++){
      if(batch.N[4*i+1]===0)continue;
      const [x,y,z]=batch.P.subarray(3*i,3*i+3),p=road.P;
      let top=-1e9;
      for(let j=start;j<road.ni;j+=3){
        const a=road.I[j]*3,b=road.I[j+1]*3,c=road.I[j+2]*3;
        const u=p[b]-p[a],v=p[b+2]-p[a+2],l=p[c]-p[a],m=p[c+2]-p[a+2],det=u*m-v*l,dx=x-p[a],dz=z-p[a+2];
        if(Math.abs(det)<1e-6)continue;
        const A=(dx*m-dz*l)/det,B=(u*dz-v*dx)/det;
        if(A>=0&&B>=0&&A+B<=1)top=Math.max(top,p[a+1]*(1-A-B)+p[b+1]*A+p[c+1]*B);
      }
      if(top<-1e8)continue;
      checked++;
      const h=lift(...s.point((x-s.x)*s.tx+(z-s.z)*s.tz,0));
      assert.ok(y-top-h>-.001&&y-top-h<.03,[s.d,y-top-h].join());
    }
    assert.ok(checked>20);
  }
});
