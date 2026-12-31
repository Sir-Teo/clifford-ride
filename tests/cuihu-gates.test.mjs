import test from 'node:test';
import assert from 'node:assert/strict';
import * as W from '../world.js';
import data from '../data/world.json' with {type:'json'};
import fleet from '../models/cars.json' with {type:'json'};
import {roadIndex,seg} from '../navigation.js';
import {equPaths} from '../equ-paths.js';
import {equCars,equBlocked} from '../equ-parking.js';
import {cuihuGates,cuihuTraffic,cuihuFit,cuihuVerge} from '../cuihu-gates.js';
import {speedHumps,humpField} from '../speed-humps.js';
import {clearTableParking} from '../luyi-tables.js';
import {zebraCrossings} from '../tactile.js';

W.setData(data);W.prepRoads();
const {D,roads,ground}=W,axis=roads[192],bounds=W.pts(D.estate[0]),zone=W.pts(D.zones[36][3]);
const paths=equPaths(D.equ.sites,ground,roads),{roadH}=roadIndex(roads);
const noop=()=>{},solids=[],labels=[],Q=new W.Buf(),tyres=[];
const items=cuihuGates({...W,buf:()=>Q,box:noop,cyl:noop,
  solid:(...p)=>solids.push(p),at:(...p)=>p,sign:(...p)=>labels.push(p),
  put:(m,g,p)=>{if(g.parameters.radiusTop===.371)tyres.push(p)}});
const old=D.items.map(([x,z,k])=>({x:x/10,z:z/10,k})).filter(t=>!equBlocked(t)&&!cuihuVerge(t));
old.forEach(clearTableParking);
const cars=items.filter(t=>t.k===4);
const row=old.filter(t=>t.k===4&&t.x>232&&t.x<245&&t.z>104&&t.z<285);
const truck=solids.find(([x,z])=>x===243.08&&z===204.98);
test('four iron entrances fit the E区 perimeter, keep their leaves open and clear the pedestrian paths',()=>{
  assert.ok(cuihuFit(roads));
  for(const i of [192,676,680,679,675])assert.deepEqual(cuihuGates({D,roads:roads.with(i,roads[i+1])}),[]);
  assert.deepEqual(cuihuGates({roads,D:{}}),[]);
  assert.ok(Q.nv>500&&Q.P.slice(0,Q.nv*3).every(Number.isFinite));
  assert.equal(labels.filter(([text])=>!text).length,10);
  for(const [x,z,w,d,a=0] of solids){
    for(const v of [-.5,.5])for(let j=0;j<=8;j++){
      const u=j/8-.5,X=x+w*u*Math.cos(a)+d*v*Math.sin(a),Z=z-w*u*Math.sin(a)+d*v*Math.cos(a);
      assert.ok(W.inside(bounds,X,Z)&&W.inside(zone,X,Z));
      assert.ok(Math.min(...bounds.map((p,i)=>seg(X,Z,p,bounds[(i+1)%bounds.length])[0]))>300);
      assert.ok(paths.clear(X,Z,.01),X+' '+Z);
      for(const road of [675,676,679,680])assert.ok(Math.abs(Z-roads[road].p[1][1])>2.5);
    }
  }
  for(const i of [675,676,679,680]){
    const z=roads[i].p[1][1];
    const piers=solids.filter(([x,v,w])=>x===248.56&&w===.75&&Math.abs(z-v)<4);
    assert.equal(piers.length,2);
    assert.ok(Math.abs(piers[0][1]-piers[1][1])-.75>5.5);
  }
  for(const {x,z,k,s} of items){
    assert.ok(W.inside(zone,x,z));
    for(let i=-3;i<=3;i++){
      const v=k===5?i/3:0;
      assert.ok(paths.clear(x+Math.sin(s)*v,z+Math.cos(s)*v,.28));
    }
  }
});

test('side-road strips lift both tracks and clear the fitted cars, including those parked across the court',()=>{
  const cross=[];
  for(const [r,ds] of zebraCrossings(roads))for(const d of ds)cross.push([...W.at(r,d).slice(0,2),r.w/2]);
  const all=speedHumps(roads,roadH,cross),lift=humpField(all);
  const strips=all.filter(t=>[675,676,679,680].includes(t.r.i));
  assert.deepEqual(strips.map(t=>[t.r.i,t.d]),[[676,170.5],[680,170.5],[675,170.5],[675,146.5]]);
  const local=equCars(D.equ.sites,ground,roads,paths);
  for(const t of strips){
    assert.ok(t.diagonal&&!t.table);
    for(const v of [-1.35,-.69,0,.69,1.35]){
      assert.ok(lift(...t.point(0,v))>.049);
      for(const u of [-.31,.31])assert.equal(lift(...t.point(u,v)),0);
    }
    for(const p of [...local,...cars,...row])assert.ok(Math.abs(p.x-t.x)>3.65||Math.abs(p.z-t.z)>3.25);
  }
});

test('the smoothed bus lines clear the parked vehicles and the delivery van mirrors both ways',()=>{
  assert.equal(cars.length,19);assert.equal(row.length,7);assert.ok(truck);
  assert.equal(tyres.length,4);
  for(const [x,y,z] of tyres)assert.ok(Math.abs(y-.371-ground(x,z)-W.roadY(axis.c))<.001);
  const usual=axis.w*.23;
  for(const z of [-528,30,90,304,411])assert.equal(cuihuTraffic(z,usual),usual);
  const parked=[...cars,...row,{x:truck[0],z:truck[1]}].map(p=>{
    const s=p.parkModel==null?null:fleet.head.cars[p.parkModel].geo;
    const w=s?Math.max(-s.mn[0],s.mn[0]+s.s[0])+.008:1.025;
    const len=p.z===204.98?3.07:2.6;
    const offset=p.x-W.at(axis,590.3+p.z)[0];
    assert.ok(Math.abs(offset)+w<5.62);
    return {z:p.z,edge:Math.abs(offset)-w,len};
  });
  for(const dir of [-1,1])for(const speed of [1,7,12])for(const fps of [15,60]){
    let z=dir>0?88:304,u=usual;
    const k=1-Math.exp(-5/fps);
    for(let s=z;s>=88&&s<=304;s+=dir*speed/fps){
      z+=(s-z)*k;u+=(cuihuTraffic(s,usual)-u)*k;
      assert.ok(u>=1.65);
      for(const p of parked)if(Math.abs(z-p.z)<p.len+5.3)assert.ok(p.edge-u-1.5>.05);
    }
  }
});

test('eight pier lanterns share a closed foot and pointed hood around open panes',()=>{
  const lamps=new Map();
  cuihuGates({...W,buf:()=>new W.Buf(),solid:noop,sign:noop,box:noop,cyl:noop,at:(...p)=>p,
    put:(m,g,[x,y,z],color,small)=>{
      if(Math.abs(x-248.116)>.001)return;
      assert.ok(small&&m==='metal');
      if(!lamps.has(z))lamps.set(z,[]);
      const h=g.parameters.height/2;
      lamps.get(z).push({g,bottom:y-h,top:y+h});
    }});
  assert.equal(lamps.size,8);
  assert.equal(new Set([...lamps.values()].flat().map(s=>s.g)).size,4);
  for(const [z,parts] of lamps){
    const [foot,glass,roof,tip]=parts;
    assert.ok(solids.some(([x,Z,w,d])=>x===248.56&&Z===z&&w===.75&&d===.75));
    assert.ok(glass.g.parameters.openEnded);
    assert.equal(glass.g.parameters.radiusBottom,foot.g.parameters.radiusTop);
    assert.ok(roof.g.parameters.radiusBottom>glass.g.parameters.radiusTop);
    assert.ok(Math.abs(foot.top-glass.bottom)<1e-6&&Math.abs(glass.top-roof.bottom)<1e-6);
    assert.ok(tip.bottom<roof.top&&tip.top>roof.top);
    assert.ok(parts.reduce((sum,{g})=>sum+g.index.count/3,0)<=40);
  }
});

test('the six portable gate posts use contiguous open bands and one closed top',()=>{
  const bands=[],weights=[],caps=[];
  cuihuGates({...W,buf:()=>new W.Buf(),solid:noop,sign:noop,at:(...p)=>p,
    box:(m,x,y,z,w)=>{if(x===245.76)weights.push([z,w])},
    cyl:(m,x,y,z)=>{if(x===245.76)caps.push([z,y])},
    put:(m,g,[x,y,z],color,small)=>{
      if(x!==245.76)return;
      assert.ok(small&&g.parameters.openEnded);
      assert.equal(g.index.count,48);
      bands.push([z,y,g.parameters.height,color]);
    }});
  assert.equal(caps.length,6);
  assert.equal(bands.length,22);
  for(const [z,top] of caps){
    const rods=bands.filter(b=>b[0]===z);
    assert.equal(rods.length,z>250?3:4);
    assert.deepEqual(weights.filter(b=>b[0]===z).map(b=>b[1]),z<200?[.327]:[.327,.329]);
    let y=ground(245.76,z)+.13+.109;
    for(const [i,[,mid,h,color]] of rods.entries()){
      assert.ok(Math.abs(mid-h/2-y)<1e-6);
      assert.equal(color,i%2?'#252826':'#e2ae39');
      y+=h;
    }
    assert.ok(Math.abs(top-y)<1e-6);
    assert.ok(solids.some(([x,Z,w,d])=>x===245.76&&Z===z&&w===.33&&d===.33));
  }
});
