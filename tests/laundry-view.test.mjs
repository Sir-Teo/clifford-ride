import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from '../lib/three.module.min.js';
import * as W from '../world.js';
import data from '../data/world.json' with {type:'json'};
import tops from '../data/compact.json' with {type:'json'};
import {laundryLook,laundryFront} from '../laundry-view.js';
import {laundrySkyline} from '../laundry-skyline.js';
import {compactHuoli} from '../huoli-fronts.js';

W.setData(data);
W.prepRoads();
const V=(...args)=>new T.Vector3(...args);
const items=[],boxes=[],bars=[],mesh=new W.Buf(),foliage=new W.Buf(),skyline=new W.Buf();
laundryFront({tops,items,V,lin:W.lin,buf:name=>name==='gardenSpray'?foliage:name==='plain'?skyline:mesh,
  box:(...a)=>boxes.push(a),beam:(...a)=>bars.push(a)});

function portrait(){
  const {x,z,d,p,yaw,focus,fov}=laundryLook('#laundry',W.ground);
  const c=new T.PerspectiveCamera(fov,959/1280,.1,9000),y=W.ground(x,z)+focus;
  c.position.set(x+d*Math.cos(p)*Math.sin(yaw),y+d*Math.sin(p),z+d*Math.cos(p)*Math.cos(yaw));
  c.lookAt(x,y,z);c.updateMatrixWorld();
  return c;
}

test('the roof and four visible condenser positions follow the portrait reference',()=>{
  assert.equal(laundryLook('#lakeview',W.ground),undefined);
  const c=portrait();
  assert.ok(!tops.some(t=>W.inside(t.p,c.position.x,c.position.z)));
  const project=([,x,y,z,,h,d])=>{
    const v=V(x,y+h/2,z+d/2).project(c);
    assert.ok(v.z>0&&v.z<1);
    return [(1+v.x)*959/2,(1-v.y)*640];
  };
  const condensers=boxes.filter(b=>b[4]===.827).map(project);
  assert.equal(condensers.length,5);
  for(const [u,v] of [[171,716],[428,728],[603,717],[168,855]])
    assert.ok(condensers.some(([X,Y])=>Math.abs(X-u)<20&&Math.abs(Y-v)<12));
  const [,top]=project(boxes.find(b=>b[4]===23.31));
  assert.ok(Math.abs(top-641)<10);
  const [a,b]=project(boxes.find(q=>q[4]===4.786));
  assert.ok(Math.abs(a-419)<23&&Math.abs(b-682)<9);
});

test('eleven hanging shirts have solid folds and separate hooks on two rods',()=>{
  const hooks=bars.filter(([,a,b,w])=>w===.014&&a.distanceTo(b)<.12);
  assert.equal(hooks.length,11);
  assert.equal(new Set(hooks.map(([,a])=>a.y)).size,2);
  assert.ok(mesh.nv>4000&&mesh.nv<5500);
  for(const [,a,b] of bars)assert.ok(a.distanceTo(b)>.01);
  for(const [,x,y,z,w,h,d] of boxes)
    assert.ok([x,y,z,w,h,d].every(Number.isFinite)&&w>0&&h>0&&d>0&&y>35);
  for(let k=0;k<mesh.nv;k++){
    const i=3*k,j=4*k;
    assert.ok(Math.hypot(mesh.N[j],mesh.N[j+1],mesh.N[j+2])>125);
    assert.ok(Number.isFinite(mesh.P[i]+mesh.P[i+1]+mesh.P[i+2]));
  }
});

test('the courtyard trees stay clear of mapped lanes and other buildings',()=>{
  assert.equal(items.filter(t=>t.z> -480).length,5);
  assert.equal(items.filter(t=>t.z< -480).length,2);
  for(const {x,z} of items){
    assert.ok(W.roadGap(x,z)>1);
    assert.ok(!tops.some(t=>W.inside(t.p,x,z)));
  }
  // No geometry should attach to a partially matched or altered row.
  laundryFront({tops:tops.filter(t=>t.p[0][0]!==-33.8)});
});

test('a rectangular screened AC sits between both rails and the lower shelf has two pipe runs',()=>{
  const unit=boxes.find(b=>b[4]===.827&&b[3]>-471.1);
  assert.ok(unit);
  const slats=boxes.filter(b=>b[4]===.548);
  assert.equal(slats.length,15);
  for(const [,x,y,z] of slats){
    assert.ok(Math.abs(x-unit[1])<.1&&z>unit[3]+unit[6]/2);
    assert.ok(y>unit[2]&&y<unit[2]+unit[5]);
  }
  const shelf=boxes.find(b=>b[4]===.905),pipes=bars.filter(b=>b[3]===.027);
  assert.equal(pipes.length,12);
  for(const [,a,b] of pipes)for(const p of [a,b]){
    assert.ok(Math.abs(p.x-shelf[1])<shelf[4]/2);
    assert.ok(p.y>shelf[2]+shelf[5]&&p.y<shelf[2]+1);
  }
});

test('outer shoots occupy the narrow leaf cells and sit in front of the wall below the washing',()=>{
  assert.ok(foliage.nv>8000&&foliage.nv<14000);
  let middle=0,right=0;
  for(let k=0;k<foliage.nv;k++){
    const x=foliage.P[3*k]+45.35,y=foliage.P[3*k+1],d=foliage.P[3*k+2]+473.2;
    assert.ok(d>2.4&&d<11);
    assert.ok(foliage.U[2*k+1]>.5&&foliage.U[2*k+1]<1);
    if(x>-4&&x<0){
      assert.ok(y<41);
      if(y>39.2)middle++;
    }
    if(x>2&&y>41)right++;
  }
  assert.ok(middle>50&&right>100);
});

test('the portrait includes the second row through gaps in the nearer Huoli skyline',()=>{
  const c=portrait();
  function interval(n){
    const t=tops.find(t=>t.name===n+'座'&&compactHuoli(t,null,null,W.lin));
    const corners=t.p.map(([x,z])=>V(x,t.top,z).project(c));
    const u=corners.map(v=>(1+v.x)*959/2);
    return {l:Math.min(...u),r:Math.max(...u),y:Math.min(...corners.map(v=>(1-v.y)*640))};
  }
  const [a,b,d,e]=[11,12,13,1].map(interval);
  // Four separated near roofs occupy the middle three quarters of Photo 3.
  assert.ok(a.l>90&&a.l<170&&e.r>690&&e.r<790);
  for(const {l,r,y} of [a,b,d,e]){
    assert.ok(r-l>100&&r-l<150);
    assert.ok(y>500&&y<560);
  }
  // Each rear tower must clear the nearer silhouettes and the laundry roof.
  for(const [n,left,right] of [[9,a,b],[8,b,d],[6,d,e],[5,d,e]]){
    const {l,r,y}=interval(n);
    assert.ok(Math.min(r,right.l)-Math.max(l,left.r)>9);
    assert.ok(y>right.y+38&&y<618);
  }
});

test('the skyline follows mapped upper floors, with supported roof heads and no new storeys',()=>{
  for(const compact of [true,false]){
    const heights=[],c=portrait();
    let vertices=0;
    for(const t of tops){
      if(t.st!==2||t.floors!==18)continue;
      const out=new W.Buf();
      laundrySkyline({tops:[t],buf:()=>out,lin:W.lin,compact});
      if(!out.nv)continue;
      vertices+=out.nv;
      let top=Infinity;
      for(let j=0;j<out.nv;j++){
        const [x,y,z]=out.P.subarray(j*3,j*3+3);
        assert.ok(y>t.lo+12&&y<t.top+5);
        const normal=out.N.subarray(j*4,j*4+3);
        assert.ok(Math.hypot(...normal)>125);
        if(y<=t.top)continue;
        assert.ok(W.inside(t.p,x,z));
        top=Math.min(top,(1-V(x,y,z).project(c).y)*640);
      }
      heights.push([t.name,top]);
    }
    assert.equal(heights.length,6);
    assert.ok(vertices<4800);
    if(!compact)assert.equal(vertices,skyline.nv);
    const y=Object.fromEntries(heights);
    assert.ok(y['13座']<y['11座']-6&&y['13座']<y['1座']);
    assert.ok(y['13座']>485&&y['13座']<510);
  }
  const t=tops.find(t=>t.name==='13座'&&compactHuoli(t,null,null,W.lin));
  const p=t.p.slice();
  p[0]=[p[0][0]+.1,p[0][1]];
  laundrySkyline({tops:[{...t,p}],buf:()=>assert.fail('altered footprint')});
});
