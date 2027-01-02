import test from 'node:test';
import assert from 'node:assert/strict';
import * as W from '../world.js';
import {Vector3,MeshStandardMaterial,FrontSide,RedFormat} from '../lib/three.module.min.js';
import data from '../data/world.json' with {type:'json'};
import {dockRows,dockFingers,pierStation,pierPoint,onPier,pierTip,pierAxis,pierHeight,dockHalfWidth} from '../lake-pier.js';
import {berths,hull} from '../lake-marina.js';
import {lakeRecreation,promenadeRail,beachWidth} from '../lake-recreation.js';
import {grid} from '../road-surface.js';

W.setData(data);W.prepRoads();
const [height,ring,holes]=W.D.water.find(q=>q[3]==='祈福湖');
const level=height/100,lake=W.pts(ring),island=W.pts(holes[0]);
const boats=berths(W.rng);

test('the two docks and three occupied berths clear the bank and each other',()=>{
  assert.equal(boats.length,3);
  assert.deepEqual(dockRows,[16.45,36.66]);
  assert.equal(dockFingers.length,6);
  for(const s of dockRows)for(const t of dockFingers)for(const sign of [-1,1]){
    const [x,z]=pierPoint(s+sign*4.6,t);
    assert.ok(W.inside(lake,x,z)&&!W.inside(island,x,z));
    assert.ok(W.ground(x,z)<level-.07);
    assert.ok(!onPier(x,z));
  }
  for(const [i,b] of boats.entries()){
    const {s,t,point,finger}=b;
    assert.ok(dockFingers.includes(finger));
    assert.ok(Math.abs(t-pierAxis)>2.5+.8);
    assert.ok(dockRows.every(q=>Math.abs(s-q)>.9+1.49));
    assert.ok(dockFingers.every(q=>Math.abs(t-q)>.32+.8));
    for(const [u,v] of hull){
      const [x,z]=point(u,v);
      assert.ok(W.inside(lake,x,z)&&!W.inside(island,x,z));
      assert.ok(W.ground(x,z)<level-.24);
    }
    for(const q of boats.slice(i+1))assert.ok(Math.abs(q.s-s)>2.98||Math.abs(q.t-t)>1.6);
  }
});

function draw(compact){
  const buffers={},houses=[],poles=[],posts=[],walls=[],feet=[];
  const noop=()=>{},pen=new Proxy({},{get:()=>noop});
  let pixels=0;
  const site={...W,compact,night:[],mats:{white:new MeshStandardMaterial({vertexColors:true})},walls,V:(...args)=>new Vector3(...args),
    buf:m=>buffers[m]??=new W.Buf(),water:noop,put:noop,at:noop,pool:noop,
    inBld:()=>false,
    // The upper rail starts on every bollard of the east promenade.
    beam:(m,a,b,w,h)=>{if(m==='metal'&&w===.044&&h===.05)posts.push([a.x,a.y-.885,a.z])},speck:noop,solid:noop,
    box:(m,x,y,z,w,h,d)=>{
      assert.ok([x,y,z,w,h,d].every(Number.isFinite)&&Math.min(w,h,d)>0);
    },
    patch:(x,z,X,Z,d,paint)=>{pixels+=Math.round((X-x)*d)*Math.round((Z-z)*d);paint(pen,X-x,Z-z)},
    hip:(...a)=>houses.push(a),
    cyl:(m,x,y,z,r,h)=>{
      assert.ok(h>0);
      if(m==='white'&&r===.049)poles.push([x,y,z]);
      if(m==='plain'&&(r===.107||r===.083))feet.push([x,y,z]);
    }};
  lakeRecreation(site,level);
  for(const [i,a] of lake.entries())if(a[0]>536&&a[1]>700&&a[1]<790)
    promenadeRail(site,a,lake[i+1],level,lake);
  return {buffers,houses,poles,posts,feet,walls,pixels,night:site.night};
}
test('both settings keep the same waterline, shelters, dock piles and crossings',()=>{
  const full=draw(false),compact=draw(true);
  for(const k of ['houses','poles','posts','feet','walls'])assert.deepEqual(compact[k],full[k]);
  assert.ok(compact.pixels<64000&&compact.pixels<full.pixels*.42);
  // Four buildings keep a hipped roof; the hut by the court has a gable. The two open shelters by the south
  // court have their own pitched tile meshes with a clear path below.
  assert.equal(full.houses.length,4);
  for(const {buffers:{tile}} of [compact,full]){
    for(const [x,z] of [[329.9,818.3],[336.95,835.55]]){
      assert.ok(tile.P.slice(0,tile.nv*3).some((v,j)=>j%3===0&&Math.abs(v-x)<.01&&
        Math.abs(tile.P[j+2]-z)<4&&tile.P[j+1]>W.ground(x,z)+5));
    }
  }
  assert.equal(full.feet.length,72);
  for(const s of dockRows)for(const t of dockFingers)for(const sign of [-1,1]){
    const [x,z]=pierPoint(s+sign*4.44,t);
    assert.ok(full.feet.some(([a,,b])=>Math.hypot(a-x,b-z)<.01));
  }
  for(const q of Object.values(full.buffers)){
    assert.ok(q.P.subarray(0,q.nv*3).every(Number.isFinite));
    assert.ok(q.I.subarray(0,q.ni).every(v=>v<q.nv));
  }
  const fleet=full.buffers.lakeFleet;
  assert.ok(fleet.nv<6000);
  for(const {point} of boats){
    const [x,z]=point(0,0);
    let high=-Infinity,low=Infinity;
    for(let i=0;i<fleet.nv*3;i+=3){
      if(Math.hypot(fleet.P[i]-x,fleet.P[i+2]-z)>1.65)continue;
      const h=fleet.P[i+1]-level;
      high=Math.max(high,h);low=Math.min(low,h);
    }
    assert.ok(high>.36&&low<-.22);
  }
  assert.ok(full.posts.length>40);
  for(const [x,y,z] of full.posts){
    assert.ok(y>W.ground(x,z)&&Math.hypot(x-562,z-795)>6.42);
  }
});

test('the single-channel grain covers upward-facing boards on both floating crossings',()=>{
  const {night,buffers:{jettyDeck:deck}}=draw(true);
  const [material]=night[1],{map}=material;
  assert.equal(material.side,FrontSide);
  assert.equal(map.format,RedFormat);
  assert.equal(map.image.data.byteLength,512*256);
  const shader={fragmentShader:'#include <map_fragment>\n#include <emissivemap_fragment>'};
  material.onBeforeCompile(shader);
  assert.match(shader.fragmentShader,/\.rrr/);
  assert.match(shader.fragmentShader,/vColor\.a/);
  const {P,I,N,ni}=deck;
  const ramps=new Set();
  for(let j=0;j<ni;j+=3){
    const [a,b,c]=Array.from(I.subarray(j,j+3),i=>new Vector3().fromArray(P,3*i));
    const normal=b.sub(a).cross(c.sub(a)).normalize();
    assert.ok(normal.y>.98);
    assert.ok(normal.dot(new Vector3().fromArray(N,4*I[j]).normalize())>.9999);
    if(normal.y<.999){
      const [s,t]=pierStation(a.x,a.z);
      ramps.add([s>25,t>pierAxis].join());
    }
  }
  assert.equal(ramps.size,4);
});

test('the eight side panels under the sloping boards face the water',()=>{
  const {P,N,nv}=draw(true).buffers.plain;
  let panels=0;
  for(let i=0;i<nv;i+=4){
    const p=j=>new Vector3().fromArray(P,3*(i+j));
    const a=p(0),b=p(1),c=p(2),d=p(3);
    const [s,t]=pierStation(a.x,a.z);
    const row=dockRows.find(r=>Math.abs(Math.abs(s-r)-dockHalfWidth)<.001);
    if(!row||Math.abs(Math.abs(t-pierAxis)-2.5)>.001)continue;
    if(Math.abs(a.distanceTo(d)-.42)>.001)continue;
    const normal=b.sub(a).cross(c.sub(a)).normalize();
    assert.ok(normal.dot(new Vector3().fromArray(N,4*i).normalize())>.999);
    assert.equal(Math.sign(normal.x),Math.sign(row-s));
    panels++;
  }
  assert.equal(panels,8);
});

test('inset lights follow the evening cycle and fade across the plank vertices',()=>{
  for(const compact of [true,false]){
    const {night,buffers:{jettyDeck:deck}}=draw(compact);
    assert.deepEqual(night.slice(0,2).map(([m,strength])=>[m.emissiveIntensity,strength]),[[0,1.29],[0,.38]]);
    const light=deck.C.slice(0,4*deck.nv).filter((_,i)=>i%4===3);
    assert.ok(light.some(a=>a>12000));
    assert.ok(light.some(a=>a===0));
  }
});

test('the beach follows the traced island and the umbrellas meet the sand',()=>{
  assert.deepEqual(beachWidth(555),[330,354]);
  const {poles,buffers}=draw(true);
  assert.equal(poles.length,2);
  for(const [x,y,z] of poles){
    assert.ok(W.inside(island,x,z));
    assert.ok(y+.17>level&&y+.17>W.ground(x,z));
  }
  const {P,I,ni}=buffers.plain;
  let area=0;
  for(let i=0;i<ni;i+=3){
    const [a,b,c]=Array.from(I.subarray(i,i+3),j=>j*3);
    if(P[a]<325||P[a]>360||P[a+2]<526||P[a+2]>580)continue;
    const x=(P[a]+P[b]+P[c])/3,z=(P[a+2]+P[b+2]+P[c+2])/3;
    const [left,right]=beachWidth(z);
    if(x<=left||x>=right||z>=578)continue;
    const y=(P[a+1]+P[b+1]+P[c+1])/3;
    assert.ok(y>W.ground(x,z)+.078);
    area+=Math.abs((P[b]-P[a])*(P[c+2]-P[a+2])-(P[c]-P[a])*(P[b+2]-P[a+2]))/2;
  }
  assert.ok(area>785&&area<1000,area);
});

test('the upper deck and both floating crossings follow their boards down to the lower landing',()=>{
  const {buffers,walls}=draw(true);
  const {P,nv}=buffers.jettyDeck;
  let end=0;
  for(let j=0;j<nv;j++){
    const [x,y,z]=P.subarray(j*3,j*3+3);
    const [s,t]=pierStation(x,z);
    const surface=pierHeight(x,z,.001);
    // Only the narrow fingers extend off the pedestrian decks.
    if(surface==null){
      assert.ok(dockFingers.some(f=>Math.abs(t-f)<.321));
      assert.ok(Math.abs(y-level-.49)<.001);
    }else assert.ok(Math.abs(y-level-surface)<.001,[s,t,y,surface]);
    if(Math.abs(t-pierAxis)<2.51)end=Math.max(end,s);
  }
  assert.ok(Math.abs(end-pierTip)<.001);
  for(let s=4;s<=pierTip;s+=.2){
    const [x,z]=pierPoint(s,pierAxis);
    assert.ok(W.ground(x,z)<level-.15);
    assert.ok(onPier(x,z));
    for(const t of [-3,3])
      assert.equal(onPier(...pierPoint(s,pierAxis+t)),dockRows.some(row=>Math.abs(s-row)<dockHalfWidth));
  }
  assert.ok(walls.some(([a,b,c,d])=>[pierStation(a,b),pierStation(c,d)]
    .every(([s,t])=>Math.abs(s-(pierTip-.13))<.001&&Math.abs(t-pierAxis)>2)));
});

test('water reaches each wall section on the bend and both sides share the same planted edge',()=>{
  const turf=new W.Buf(),walls=[];
  const site={...W,V:(...p)=>new Vector3(...p),buf:m=>m==='hedge'?turf:new W.Buf(),box:()=>{},
    beam:(m,a,b,width,h)=>{if(h===.95)walls.push([a,b,width])}};
  for(const [i,a] of lake.entries())if(a[0]>536&&a[1]>700&&a[1]<790)
    promenadeRail(site,a,lake[i+1],level,lake);
  assert.ok(walls.length>48&&walls.at(-1)[1].z>787);
  const point=i=>Array.from(turf.P.subarray(i*3,i*3+3));
  for(const [i,[a,b,width]] of walls.entries()){
    if(i){
      assert.ok(a.distanceTo(walls[i-1][1])<1e-8);
      for(const j of [0,4,8]){
        const k=12*i+j;
        assert.deepEqual(point(k+3),point(k-12));
        assert.deepEqual(point(k+2),point(k-11));
      }
    }
    const dx=b.x-a.x,dz=b.z-a.z,r=width*.5/Math.hypot(dx,dz);
    for(let j=0;j<=50;j++){
      const x=a.x+j*dx/50-r*dz,z=a.z+j*dz/50+r*dx;
      if(z>715)assert.ok(grid(x,z)<level,[x,z].join());
    }
  }
  for(let i=0;i<turf.ni;i+=3){
    const [a,b,c]=Array.from(turf.I.subarray(i,i+3),point);
    assert.ok((b[2]-a[2])*(c[0]-a[0])>(b[0]-a[0])*(c[2]-a[2]));
  }
});

test('the new pier bed stays below the landing without lowering the ride on 713',()=>{
  const walk=W.roads[713];
  for(const [x,z] of [[566,776],[566,788],[554,788],[554,800],[542,800]]){
    assert.ok(W.inside(lake,x,z)&&grid(x,z)<level);
  }
  let landing=0;
  for(let d=0;d<walk.len;d+=.1){
    const [x,z,u,v]=W.at(walk,d);
    for(const t of [-1,-.5,0,.5,1]){
      const X=x-v*t,Z=z+u*t,g=W.ground(X,Z);
      assert.ok(g>=18.4499,[d,t,g].join());
      if(X>551&&X<569&&Z>796&&Z<811){
        assert.ok(Math.abs(g-18.45)<.001);
        landing++;
      }
    }
  }
  assert.ok(landing>850);
});

test('the bank opposite the short pontoon meets the back of the wall and stays out of the lake',()=>{
  // The 70 cm wide perimeter beam runs from 23 cm below the water to 47 cm above.
  const start=lake.findIndex(([x,z])=>x===556&&z===801);
  assert.deepEqual(lake.slice(start,start+3),[[556,801],[540,806],[508,812]]);
  for(const i of [start,start+1]){
    const a=lake[i];
    const b=lake[i+1],dx=b[0]-a[0],dz=b[1]-a[1],r=.35/Math.hypot(dx,dz);
    for(let k=0;k<=640;k++){
      const x=a[0]+dx*k/640,z=a[1]+dz*k/640;
      if(x<518.1)continue;
      const shore=grid(x+r*dz,z-r*dx);
      assert.ok(shore>level-.23&&shore<level+.47,[x,z,shore].join());
      assert.ok(grid(x-r*dz,z+r*dx)<level-.01,[x,z].join());
    }
  }
  assert.ok(grid(535.5,806.5)<level);
});

test('four rail openings descend 30 cm and end at the measured deck edges',()=>{
  const {walls}=draw(false);
  for(const row of dockRows)for(const side of [-1,1]){
    const end=side===1?18.05:row===dockRows[0]?-24.25:-18.3;
    const rail=pierAxis+2.4*side;
    const sides=walls.map(([x,z,X,Z])=>[pierStation(x,z),pierStation(X,Z)])
      .filter(([[,t],[,u]])=>Math.abs(t-rail)<.001&&Math.abs(u-rail)<.001);
    assert.ok(sides.some(([, [s]])=>Math.abs(s-row+.9)<.001));
    assert.ok(sides.some(([[s]])=>Math.abs(s-row-.9)<.001));
    for(const t of [0,2.5,3.7,4.9,7]){
      const h=pierHeight(...pierPoint(row,pierAxis+side*t));
      assert.ok(Math.abs(h-(t<=2.5?.79:t>=4.9?.49:.64))<.0001);
    }
    assert.equal(pierHeight(...pierPoint(row,end-side*.01)),.49);
    assert.equal(pierHeight(...pierPoint(row,end+side*.01)),undefined);
    for(const dir of [-1,1]){
      assert.ok(onPier(...pierPoint(row+dir*.88,side*10)));
      assert.ok(!onPier(...pierPoint(row+dir*.92,side*10)));
    }
  }
  assert.ok(boats.every(b=>b.row===dockRows[0]&&b.t< -6));
});
