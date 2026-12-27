import test from 'node:test';
import assert from 'node:assert/strict';
import * as W from '../world.js';
import data from '../data/world.json' with {type:'json'};
import {terminalTop,terminalBuses} from '../transport-site.js';
import {makeTransportSouth} from '../transport-south.js';

W.setData(data);
W.prepRoads();
const p=W.pts(data.buildings[38][4]),[x,z]=p[2],[X,Z]=p[3];
const L=Math.hypot(X-x,Z-z),c=(X-x)/L,s=(Z-z)/L;
const u=(a,b)=>c*(a-x)+s*(b-z),v=(a,b)=>c*(b-z)-s*(a-x);
const panels={},signs=[],boxes=[],cylinders=[];
const env={ground:W.ground,lin:W.lin,buf:k=>panels[k]??=new W.Buf(),
  mats:{courtGlow:{},clubGlass:{}},cyl:(...q)=>cylinders.push(q),
  sign:(...q)=>signs.push(q),box:(...q)=>boxes.push(q)};
makeTransportSouth(env,{p,lo:30.895,top:terminalTop});

test('the mirrored portal on the east side of gallery 6-4 has both inscriptions and a clear upper storey',()=>{
  const [txt,a,h,b,yaw,width,height,o]=signs.find(q=>q[7].draw&&q[5]>14);
  assert.equal(txt,'');
  assert.ok(Math.abs(u(a,b)-35.5)<.01&&v(a,b)>.28&&h>35&&h<38);
  assert.ok(Math.abs(Math.sin(yaw)+s)<1e-6&&Math.cos(yaw)>.9);
  const glyphs=new Set(),noop=()=>{};
  o.draw({save:noop,restore:noop,scale:noop,fillText:t=>glyphs.add(t)},width*110,height*110);
  assert.equal([...glyphs].join(''),'祈福交通中心CLIFFORD TRAFFIC CENTER');
  const hubs=cylinders.filter(([m,a,y,b,r])=>r>.16&&y>40&&v(a,b)<-1.5);
  assert.equal(hubs.length,2);
  assert.ok(u(hubs[1][1],hubs[1][3])-u(hubs[0][1],hubs[0][3])>10);
  assert.equal(panels.courtGlow.ni,24*6*3); // six triangles per octagonal lens
  // The pedestrian gallery enters between two side walls at a height
  // of 38.5 m. Allow for the upper and lower fascia beyond this opening.
  for(const [m,a,y,b,w,h,d] of boxes){
    if(y>=41.50||y+h<=38.51||v(a,b)+d/2< -5.6)continue;
    assert.ok(Math.abs(u(a,b)-18.5)-w/2>2.9);
  }
});

test('sloping boarding strip follows the street and supports both shuttle axles',()=>{
  const pad=boxes.filter(q=>q[6]===6.844);
  assert.equal(pad.length,9);
  let prev;
  const track=[];
  for(const [,a,y,b,w,h,d,,yaw,,tilt] of pad){
    const start=u(a,b)-w*Math.cos(tilt)/2,end=u(a,b)+w*Math.cos(tilt)/2;
    if(prev!==undefined)assert.ok(Math.abs(start-prev)<.001);
    assert.ok(Math.abs(v(a,b)+1.85)<d/2-1.4);
    assert.ok(tilt<0&&tilt>-.11);
    for(const pos of [start,end]){
      const Y=y+h+(pos-u(a,b))*Math.tan(tilt);
      assert.ok(Math.abs(Y-W.ground(x+c*pos,z+s*pos)-.18)<.001);
      track.push(pos);
    }
    prev=end;
  }
  const waiting=terminalBuses(p,W.ground).flat().filter(bus=>u(bus.x,bus.z)>46);
  assert.equal(waiting.length,2);
  for(const bus of waiting)for(const dir of [-1,1]){
    const ax=u(bus.x,bus.z)+dir*3.05;
    assert.ok(track.some(q=>Math.abs(q-ax)<.001));
    const road=W.ground(x+c*ax,z+s*ax)+.18;
    assert.ok(Math.abs(bus.y-dir*3.05*Math.tan(bus.pitch)-road)<.001);
  }
});

test('the canopy clears traffic and the upper glass panels form valid outward faces',()=>{
  let triangles=boxes.length*12+cylinders.length*40;
  for(const [,a,y,b,w,h,d,,yaw,tx,rz] of boxes){
    assert.ok([a,y,b,w,h,d,yaw,tx,rz].every(Number.isFinite)&&Math.min(w,h,d)>0);
    assert.ok(y+h<=terminalTop+.001);
    if(y<34.3)assert.ok(v(a,b)+d/2<.101);
    if(v(a,b)+d/2>.42)assert.ok(y-W.ground(a,b)>4.9);
  }
  for(const q of Object.values(panels)){
    assert.ok(q.P.subarray(0,q.nv*3).every(Number.isFinite));
    triangles+=q.ni/3;
    q.orient();
    for(let i=0;i<q.ni;i+=3){
      const [a,b,c]=q.I.subarray(i,i+3);
      const delta=k=>[0,1,2].map(j=>q.P[3*k+j]-q.P[3*a+j]);
      const [x,y,z]=delta(b),[u,v,w]=delta(c),[X,Y,Z]=q.N.subarray(4*a,4*a+3);
      assert.ok((y*w-z*v)*X+(z*u-x*w)*Y+(x*v-y*u)*Z>1e-5);
    }
  }
  assert.ok(triangles<11000);
});

test('the projecting visor has eight independently jointed panes in each row and round pendants under three rows',()=>{
  const {clubGlass:glass,courtGlow:lenses}=panels;
  const local=(mesh,i)=>{
    const [a,y,b]=mesh.P.subarray(3*i,3*i+3);
    return [u(a,b),y,v(a,b)];
  };
  const panes=[];
  for(let i=0;i<glass.nv;i+=4){
    const [a,y,b]=local(glass,i),[A,Y,B]=local(glass,i+2);
    if(y<43.9)continue;
    assert.ok(y===Y&&a>26&&A<45&&b>0&&B<5.63);
    panes.push([a,b,A,B]);
  }
  assert.equal(panes.length,32);
  const bolts=[];
  const {metal}=panels;
  for(let i=0;i<metal.nv;i++){
    const [a,y,b]=local(metal,i);
    if(Math.abs(y-43.971)<.0001)bolts.push([a,b]);
  }
  assert.equal(bolts.length,64*4);
  for(const [i,[a,b,A,B]] of panes.entries()){
    const row=i%4;
    if(row<3)assert.ok(panes[i+1][1]-B>.01);
    else assert.ok(B>5.58,'glass lip projects beyond the last beam');
    if(i>=4)assert.ok(a-panes[i-4][2]>.01);
    const lights=[];
    for(let j=0;j<lenses.nv;j++){
      const [l,y,h]=local(lenses,j);
      if(l>a&&l<A&&Math.abs(h-(row+1)*1.27)<.1){
        assert.ok(y>43.4&&y<43.45&&lenses.N[4*j+1]===-127);
        lights.push(l);
      }
    }
    assert.equal(lights.length,row<3?8:0);
    if(row<3)assert.ok(Math.abs((Math.min(...lights)+Math.max(...lights)-a-A)/2)<.001);
  }
});

test('upper green wall faces the opening, stays behind the mirrored rail and clears the eastern fan',()=>{
  const {hedge}=panels;
  const tints=new Set();
  let nearest=Infinity;
  for(let i=0;i<hedge.nv;i++){
    const [a,y,b]=hedge.P.subarray(i*3,i*3+3);
    assert.ok(hedge.N[4*i]*c+hedge.N[4*i+2]*s< -125);
    assert.ok(v(a,b)<-.4&&v(a,b)>-4.5&&y>37.9&&y<42.46);
    nearest=Math.min(nearest,u(a,b)-40.94);
    const [r,g]=hedge.C.subarray(i*4,i*4+2);
    tints.add(Math.round(10*r/g));
  }
  assert.ok(hedge.nv>100&&nearest>2.1&&tints.size>=3);
});
