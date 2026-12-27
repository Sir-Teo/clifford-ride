import {rideStart} from '../ride-starts.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import data from '../data/world.json' with {type:'json'};
import * as W from '../world.js';
import {roadCell} from '../road-surface.js';
import {zebraCrossings} from '../tactile.js';
import {hospitalCrossing} from '../hospital-crossing.js';

W.setData(data);
W.prepRoads();
const r=W.roads[321],path=W.roads[801],d=28.06;
const [X,Z,tx,tz]=W.at(r,d),[a,b,u,v]=W.at(path,0);
const local=([x,h,z])=>[(x-X)*tx+(z-Z)*tz+d,(z-Z)*tx-(x-X)*tz,h];
const dist=(x,z)=>Math.abs((x-a)*v-(z-b)*u);

function build(compact,roads=W.roads){
  const walls=[],signs=[],posts=[],faces=[],boxes=[];
  hospitalCrossing({...W,walls,roads,
    sign:(...p)=>signs.push(p),box:(...p)=>boxes.push(p),cyl:(...p)=>posts.push(p),
    buf:material=>({quad(a,b,c,d,n,uv,tint){
      const points=[a,b,c,d];
      assert.ok([...points.flat(),...n,...uv.flat(),...tint].every(Number.isFinite));
      faces.push({material,points,tint});
    }})
  },compact);
  return {faces,posts,signs,walls,boxes};
}

test('the slip road and pedestrian link must both match before adding the crossing',()=>{
  assert.ok(!zebraCrossings(W.roads).has(r));
  assert.ok(dist(X,Z)<.01&&Math.abs(tx*u+tz*v)<.02);
  for(const road of [r,path]){
    const changed={...road,p:road.p.with(1,[0,0])};
    const scene=build(false,W.roads.with(road.i,changed));
    assert.ok(Object.values(scene).every(list=>list.length===0));
  }
});

for(const compact of [true,false])test('the nine bars and stop line clear both road triangles in '+(compact?'compact':'full'),()=>{
  const {faces}=build(compact);
  const cells=[25.5,28.5].map(mid=>roadCell((q,t)=>{
    const [x,z,U,V]=W.at(r,mid+q);
    return [x-V*t,z+U*t];
  },r.w,(x,z)=>W.ground(x,z)+W.roadY(r.c),compact));
  const check=([s,t,y])=>{
    assert.ok(s>24.9&&s<29.9&&Math.abs(t)<2.99);
    const gap=y-(s<27?cells[0](s-25.5,t,0):cells[1](s-28.5,t,0))[1];
    assert.ok(gap>.006&&gap<.021,'height over road '+gap);
  };
  let stop=0;
  const bars=new Set(),red=new Set();
  for(const {material,points,tint} of faces){
    if(material!=='plain')continue;
    const q=points.map(local);
    q.forEach(check);
    for(const [i,j] of [[1,2],[2,3]]){
      const [[s,t],[S,T],[A,B]]=[q[0],q[i],q[j]];
      assert.ok((T-t)*(A-s)>(S-s)*(B-t));
      check(q[0].map((n,k)=>(n+q[i][k]+q[j][k])/3));
    }
    if(q[0][0]<26)stop++;
    else (tint[0]>tint[1]*2?red:bars).add(q[0][1].toFixed(3));
  }
  assert.equal(stop,1);
  assert.equal(bars.size,9);
  assert.equal(red.size,10);
});

test('the five posts clear the road and the complete two-metre footpath',()=>{
  const {posts,walls,boxes,signs}=build(false);
  assert.equal(walls.length,5);
  for(const [x,z,X,Z] of walls)for(const [a,b] of [[x,z],[X,Z]]){
    assert.ok(W.roadGap(a,b)>.52&&dist(a,b)>1);
  }
  for(const [,x,,z,r] of posts){
    assert.ok(W.roadGap(x,z)>r+.45&&dist(x,z)>1+r);
  }
  for(const [,x,,z,w,,depth] of boxes)assert.ok(W.roadGap(x,z)>Math.hypot(w,depth)/2);
  assert.equal(posts.filter(([m])=>m==='white').length,6);
  assert.ok(signs.some(([text])=>text[1]==='Clifford Hospital'));
  const labels=[];
  const pen={save(){},restore(){},beginPath(){},roundRect(){},arc(){},fill(){},stroke(){},
    scale(){},fillRect(){},moveTo(){},lineTo(){},fillText(t){labels.push(t)}};
  for(const [,x,y,z,yaw,w,h,options] of signs){
    assert.ok(W.roadGap(x,z)>w/2&&y-h/2>W.ground(x,z)+2.2);
    if(options.glow)assert.ok(tx*Math.sin(yaw)+tz*Math.cos(yaw)<-.99);
    options.draw?.(pen,250*w,250*h);
  }
  assert.deepEqual(labels,['无障碍通道']);
});

test('the guidance tiles sit on the hospital pavement and turn to the red crossing',()=>{
  for(const compact of [true,false]){
    const {faces}=build(compact);
    const paving=faces.filter(f=>f.material==='pave').map(f=>f.points.map(local));
    const guides=faces.filter(f=>f.material==='kerb');
    assert.ok(guides.length>30);
    const closeToKerb=[];
    for(const {points} of guides)for(const p of points){
      const [s,t,y]=local(p);
      assert.ok(t>3.17&&t<5);
      if(t<4.18-.01)closeToKerb.push(s);
      const [a,b,c,e]=paving.find(([a,,c])=>s>=a[0]-1e-6&&s<=c[0]+1e-6&&
        t>a[1]&&t<c[1]&&c[0]-a[0]>.1);
      const u=(s-a[0])/(c[0]-a[0]),v=(t-a[1])/(c[1]-a[1]);
      const h=a[2]*(1-Math.max(u,v))+c[2]*Math.min(u,v)+
        b[2]*Math.max(0,v-u)+e[2]*Math.max(0,u-v);
      assert.ok(y-h>.005&&y-h<.02,'guide offset '+(y-h));
    }
    assert.ok(closeToKerb.length&&closeToKerb.every(s=>Math.abs(s-d)<.28));
  }
});

test('the crossing ride starts upstream and can coast straight through the nine bars',()=>{
  const {x,z,h}=rideStart('#hospitalcrossing');
  const {walls}=build(true);
  for(let i=0;i<=18;i+=.25){
    const px=x+Math.sin(h)*i,pz=z-Math.cos(h)*i;
    const [s,e]=local([px,0,pz]);
    assert.ok(Math.abs(e)<1.4);
    if(i===0)assert.ok(s<15);
    if(i===18)assert.ok(s>30);
    for(const [a,b,c,d] of walls)assert.ok(Math.hypot((a+c)*.5-px,(b+d)*.5-pz)>2);
  }
});

test('the brick walk follows both turns, clears the kerb and tapers into the verge',()=>{
  for(const compact of [true,false]){
    const paving=build(compact).faces.filter(f=>f.material==='pave');
    for(const {points} of paving){
      const centre=[0,1,2].map(i=>points.reduce((s,p)=>s+p[i],0)/4);
      for(const [x,,z] of [...points,centre])assert.ok(W.roadGap(x,z)>=(compact?.014:.109));
    }
    for(const d of [8,15,24,37,52]){
      const [x,z,tx,tz]=W.at(r,d);
      const heights=paving.flatMap(q=>q.points)
        .filter(([a,,b])=>Math.abs((a-x)*tx+(b-z)*tz)<.00001&&(b-z)*tx-(a-x)*tz>3)
        .map(([a,y,b])=>y-W.ground(a,b));
      assert.ok(heights.length>0);
      assert.ok(Math.abs(Math.max(...heights)-(d===8||d===52?.024:W.roadY(r.c)+.108))<1e-5);
    }
  }
});
