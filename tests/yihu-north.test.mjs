import test from 'node:test';
import assert from 'node:assert/strict';
import {Mesh,Scene} from '../lib/three.module.min.js';
import {parkingHeights} from '../parking-pose.js';
import * as W from '../world.js';
import raw from '../data/world.json' with {type:'json'};
import roofs from '../data/compact.json' with {type:'json'};
import map from '../data/map.json' with {type:'json'};
import {shoreEntries} from '../shore-towers.js';
import {clearLobbyApproaches} from '../tower-entry.js';
import {yihuOneWall} from '../yihu-one-plan.js';
import {oneTower} from '../yihu-one.js';
import {northFrame,bayPitch,bayCounts,mews,northTower,northPlan,northRing,northRoof,northLift,northCut,northPoint,northClear} from '../yihu-north-plan.js';
import {northGrade} from '../yihu-north-grade.js';
import {yihuNorth} from '../yihu-north.js';
import {roadIndex,blocksTravelLane,segmentDistance} from '../navigation.js';
import {obstructedParking} from '../parking-clearance.js';
import {lakesideBlocked,teachingWing,lakesideMap} from '../lakeside-site.js';

W.setData(raw);W.prepRoads();
const {D,roads,ground}=W,estate=W.pts(raw.estate[0]),{roadH}=roadIndex(roads);
const entries=shoreEntries({...W,compact:true,towerTops:structuredClone(roofs)});
const towers=entries.filter(t=>northTower(t.lobby.yihuDrive));
const zone=W.pts(raw.zones.find(t=>t[0]==='祈福新邨倚湖湾')[3]);
const inside=(x,z)=>assert.ok(W.inside(estate,x,z),[x,z].join());
const cars=D.yihuNorth.cars.map(([x,z,k,a])=>({x:x/10,z:z/10,k,s:a/100}));
const obstacles=[...entries.map(t=>t.p),northRing,teachingWing,...lakesideMap.decks];
const point=(x,z,s,u,v)=>[x+u*Math.cos(s)+v*Math.sin(s),z-u*Math.sin(s)+v*Math.cos(s)];
function clear(x,z,w,except){
  inside(x,z);
  assert.ok(W.roadGap(x,z)>.01&&!obstacles.some(p=>W.inside(p,x,z)),[x,z].join());
  for(const q of cars)if(q!==except){
    const u=x-q.x,v=z-q.z,c=Math.cos(q.s),s=Math.sin(q.s);
    assert.ok(Math.abs(u*c-v*s)>1.2+w||Math.abs(u*s+v*c)>2.6+w,[x,z,q.x,q.z].join());
  }
}

test('13, 15 and 16 face the bend. Only the service roof extends across the district line',()=>{
  assert.equal(northPlan(D),D);
  const stale={...D,yihuNorth:null};
  assert.equal(northPlan(stale),stale);
  assert.deepEqual(towers.map(t=>t.name),['16座','15座','13座']);
  for(const {p,lobby:e,floors} of towers){
    assert.equal(e.edge,e.yihuDrive===1129?13:0);
    assert.deepEqual(p.flatMap((_,i)=>yihuOneWall(i,e.yihuDrive)?[i]:[]),[e.edge]);
    assert.equal(floors,30);
  }
  const chart=map.footprints.findIndex(r=>r.flat().join()===northRing.flat().join());
  assert.equal(map.D.floorsByRoof[chart],2);
  const roof=northRoof(ground);
  assert.deepEqual(northRing.map(q=>W.inside(zone,...q)),[true,true,true,false]);
  for(const {p} of [...towers,roof])for(const [i,[x,z]] of p.entries()){
    const [X,Z]=p[(i+1)%p.length];
    for(let j=0;j<=32;j++){
      const a=x+(X-x)*j/32,b=z+(Z-z)*j/32;
      inside(a,b);
      for(let k=0;k<estate.length;k++)
        assert.ok(segmentDistance(a,b,estate[k],estate[(k+1)%estate.length])>(p===northRing?25:39));
      if(p===northRing){
        assert.ok(ground(a,b)>roof.lo&&ground(a,b)<roof.top-7);
        assert.ok(W.roadGap(a,b)>2.65&&northClear({k:0,x:a,z:b}));
      }else assert.ok(W.inside(zone,a,b));
    }
  }
});

test('all 47 parking envelopes fit the kerbs, including two on the verge outside the school',()=>{
  const parked=cars.slice(),blocked=obstructedParking(D.items);
  clearLobbyApproaches(entries,parked);
  assert.equal(cars.length,47);assert.deepEqual(parked,cars);
  assert.equal(D.items.some(([x,z,k])=>k<=2&&northClear({x:x/10,z:z/10,k})),false);
  let verge=0;
  for(const [i,t] of cars.entries()){
    const row=D.yihuNorth.cars[i],paint=D.yihuDrive.paint.get(row);
    assert.ok(D.items.includes(row)&&paint&&!blocked(row[0],row[1]));
    if(paint.schoolVerge){assert.ok(lakesideBlocked(t));verge++}
    assert.ok(!lakesideBlocked({...t,...paint}));
    const {x,z,s}=t;
    assert.ok(!blocksTravelLane(x,z,roadH,s));
    for(const u of [-1.2,0,1.2])for(const v of [-2.6,0,2.6]){
      const [a,b]=point(x,z,s,u,v);
      clear(a,b,.075,t);
      assert.equal(northLift(a,b),.12);
    }
  }
  assert.equal(verge,2);
  const cut=W.kerbCuts(D.bays);
  for(const s of [20,52,77,105,185]){
    const p=northPoint(s,2.75);
    assert.ok(northCut(...p,19)&&cut(...p,roads[19],.1)&&!northCut(...p,5));
  }
  for(const s of [5,9,13])for(const d of [-2.5,0,2.5])assert.equal(northLift(...northPoint(s,d)),.164);
});

test('the parking bank at 16 is constrained to twelve interior terrain samples and preserves the tower datum',()=>{
  const {H,nx,step}=W.terr,copy={...W.terr,H:H.slice()};
  for(const [z,x,...row] of [[668,638,33.6704,34.1156,34.2052],[680,626,28.8,29.6,30.55,31.7,33.05],
    [692,638,27.75,28.7,29.9,31.3]])for(const [j,h] of row.entries()){
    const X=x+j*step;
    for(const u of [-step,step])for(const v of [-step,step])inside(X+u,z+v);
    copy.H[(z-W.box[2])/step*nx+(X-W.box[0])/step]=h;
  }
  const old=copy.H.slice();
  northGrade({},copy,W.box);
  assert.deepEqual(copy.H,old);
  northGrade(D,copy,W.box);
  assert.deepEqual(copy.H,H);
  assert.equal(H.filter((h,k)=>h!==old[k]).length,12);
  assert.ok(Math.abs(Math.max(...towers[0].p.map(p=>ground(...p)))-29.592)<.001);
  for(let t=10;t<60;t+=.15){
    const [x,z,u,v]=W.at(roads[19],t),h=d=>ground(x+d*v,z-d*u);
    assert.ok(Math.abs(h(2.75)-h(-2.75))/5.5<.034);
  }
  for(const {x,z,s} of cars)if(x<680){
    const h=(a,b)=>ground(...point(x,z,s,a,b));
    assert.ok(Math.hypot((h(0,1.35)-h(0,-1.35))/2.7,(h(.82,0)-h(-.82,0))/1.64)<.123);
  }
});

for(const compact of [true,false])test('visors, planted islands, covered carts and service doors, compact='+compact,()=>{
  let visors=0,plates=0,carts=0,curbs=0,lenses=0,bars=0;
  const walls=[],tops=[],shafts=[],panes=[];
  const part=(m,x,y,z)=>{inside(x,z);assert.ok(Number.isFinite(y))};
  const site={...W,compact,tops,walls,cyl:part,ball:part,solid:(x,z,w,d,a=0)=>{
    if(w===1.257)carts++;
    for(const u of [-w/2,w/2])for(const v of [-d/2,d/2])clear(...point(x,z,a,u,v),.02);
  },box:(m,x,y,z,w,h,d,c,a=0)=>{
    assert.ok(w>0&&h>0&&d>0&&Number.isFinite(y));
    if(c==='#e4a220')plates++;
    if(w===.094&&h===.222)visors++;
    for(const u of [-w/2,w/2])for(const v of [-d/2,d/2])inside(...point(x,z,a,u,v));
  },buf:m=>({quad(a,b,c,d,n,uv,rgb){
    if(m==='plain'&&rgb?.[0]===.195&&rgb[1]===.181)curbs++;
    if(m==='shoreLens'&&rgb?.[0]===1&&rgb[1]===.716){
      lenses++;
      panes.push([a,b]);
    }
    if(m==='metal'&&Math.abs(c[1]-a[1]-.324)<1e-8)shafts.push([d,c]);
    if(m==='metal'&&rgb?.[0]===.022&&rgb[1]===.021&&Math.abs(c[1]-a[1]-.134)<1e-8)bars++;
    assert.ok(uv.flat().every(Number.isFinite));
    for(const [x,y,z] of [a,b,c,d])part(m,x,y,z);
    const u=b.map((v,i)=>v-a[i]),v=c.map((w,i)=>w-a[i]);
    const normal=u.map((_,i)=>u[(i+1)%3]*v[(i+2)%3]-u[(i+2)%3]*v[(i+1)%3]);
    assert.ok(n.reduce((sum,x,i)=>sum+x*normal[i],0)>0,m+' '+a.join());
  }})};
  const items=yihuNorth(site,compact);
  assert.deepEqual(tops,[northRoof(ground)]);
  assert.equal(walls.length,148);
  // Two curved sides and two end faces per bed. Each of six lights
  // has an eight-pane lens with four dark vertical strips.
  assert.deepEqual([curbs,lenses,bars],[3*(24*2+2),6*8,6*4]);
  assert.deepEqual(shafts,panes,'lamp body and lens share every edge');
  const plants=items.filter(t=>t.k===2&&t.lift===.213&&t.z<710);
  assert.equal(plants.length,11);
  const shrubs=plants.filter(t=>t.s>1);
  assert.equal(shrubs.length,2);
  for(const [i,{x,z}] of shrubs.entries()){
    const [s,d]=northFrame.station(x,z,3,5);
    assert.ok(i?s>190&&s<190.8:s>180.7&&s<181.6);
    assert.ok(d>4.1&&d<4.5);
  }
  assert.equal(plates,2);assert.equal(carts,2);
  assert.equal(items.filter(t=>t.k===5).length,7);
  assert.equal(items.filter(t=>t.k===1).length,6);
  for(const {x,z,k,s} of items){
    clear(x,z,k===5?.34:.18);
    if(k===5)for(const u of [-.34,.34])for(const v of [-.96,.96])clear(...point(x,z,s,u,v),.02);
  }
  for(const t of towers)oneTower({...site,buf:()=>({quad(){}})},t,[]);
  assert.equal(visors,33);
});

test('seven grass courts carry the tyres between red strips, with the west end open',()=>{
  const cells=new W.Buf(),mats={},bins=[],edges=new Map();
  const strips=new Set();
  yihuNorth({...W,mats,walls:[],tops:[],cyl(){},box(){},ball(){},
    solid(x,z,w,d){
      if(w===.539&&d===.572)bins.push([x,z]);
    },
    buf:m=>({quad(a,b,c,d,n,uv,col){
      if(m!=='shanPaver')return;
      if(col[1]===.276){
        const [t]=northFrame.station(a[0],a[2],-12,20);
        strips.add(Math.round(t*1000+1e-6));
      }
      for(const [i,p] of [a,b,c,d].entries()){
        const [u,v]=uv[i];
        assert.ok(u>.1&&u<.9&&v>0&&v<1);
        const key=p.join();
        edges.set(key,(edges.get(key)||0)+1);
      }
      cells.quad(a,b,c,d,n,uv,col);
    }})},false);
  assert.equal(strips.size,32);
  assert.ok(cells.ni/3<3200);
  assert.equal([...edges.values()].filter(v=>v===1).length,4*mews.length);
  assert.equal(bins.length,7);
  for(const [x,z] of bins)assert.equal(northLift(x,z),.12);
  const X=[],Z=[],scene=new Scene();
  scene.add(new Mesh(cells.geo(),mats.shanPaver));
  const occupied=mews.map(()=>new Set());
  for(const {x,z,s} of cars.slice(0,37)){
    const [station,d]=northFrame.station(x,z,-12,20);
    const lot=mews.findIndex(([a,b,h])=>station>=a&&station<=b&&d*h>0);
    assert.ok(lot>=0);
    const i=Math.floor((station-mews[lot][0])/bayPitch(lot));
    assert.ok(i>=0&&i<bayCounts[lot]&&!occupied[lot].has(i));
    occupied[lot].add(i);
    for(const u of [-.82,.82])for(const v of [-1.35,1.35]){
      const [A,B]=point(x,z,s,u,v);
      X.push(A);Z.push(B);
      const [t]=northFrame.station(A,B,-12,20);
      assert.ok(Math.abs(t-(mews[lot][0]+(i+.5)*bayPitch(lot)))<bayPitch(lot)/2-.06);
    }
  }
  assert.deepEqual([...occupied[5]],[0,1]);
  // Include the steep terrain seams between wheels and the vacant bay.
  for(const [a,b,d] of mews)for(let s=a+.1;s<b-.1;s+=.17)for(let v=2.85;v<8.4;v+=.16){
    const [x,z]=northPoint(s,v*Math.sign(d));
    X.push(x);Z.push(z);
  }
  const heights=parkingHeights(X,Z,scene,mats,ground);
  for(const [i,y] of heights.entries()){
    const diff=y-ground(X[i],Z[i])-.12;
    assert.ok(Math.abs(diff)<.025,[i,diff].join());
  }
});

test('only the middle pair of portable posts at 15 carry a chain beside the kerb',()=>{
  const chain=[],posts=[],caps=[],bands=[];
  yihuNorth({...W,mats:{},walls:[],tops:[],box(){},ball(){},cyl(){},
    solid(x,z,w){if(w===.202)posts.push([x,z]);},
    buf:m=>({quad(a,b,c,d,n){
      if(m!=='metal'||a[2]<748||a[2]>767)return;
      const [s,t]=northFrame.station(a[0],a[2],-12,20)??[];
      if(!(s>97&&s<116&&t>3&&t<3.3))return;
      if(n[1]===1)caps.push(a);
      else if(Math.abs(c[1]-b[1]-.022)<1e-7)chain.push([a,b]);
      else bands.push(a);
    }})},true);
  assert.equal(posts.length,4);
  assert.equal(caps.length,12);
  assert.equal(bands.length,(5+7+7+5)*8);
  assert.equal(chain.length,24);
  const [x,y,z]=chain[0][0],[X,Y,Z]=chain.at(-1)[1];
  assert.deepEqual([x,z],posts[1]);
  assert.deepEqual([X,Z],posts[2]);
  assert.ok(Math.abs((Y+y)/2-chain[12][0][1]-.155)<1e-6);
  for(const [a,b] of chain)for(const [u,h,v] of [a,b]){
    const [s,d]=northFrame.station(u,v,-12,20);
    assert.ok(s>108&&s<112&&d>3&&d<3.13);
    assert.ok(h-ground(u,v)>.59);
  }
});

test('the seven bins flare into inset lids and stand on the drive opposite 13',()=>{
  const groups=new Map(),bins=[];
  yihuNorth({...W,mats:{},walls:[],tops:[],box(){},ball(){},cyl(){},
    solid(x,z,w,d,a){if(w===.539&&d===.572)bins.push([x,z,a]);},
    buf:(m,x,z)=>({quad(...args){
      if(m!=='metal')return;
      const key=[x,z].join();
      if(!groups.has(key))groups.set(key,[]);
      groups.get(key).push(args);
    }})},true);
  assert.equal(bins.length,7);
  let black=0;
  for(const [x,z,a] of bins){
    const panels=groups.get([x,z].join());
    assert.equal(panels.length,13);
    if(panels[0][6].join()===W.lin('#212832').join())black++;
    else assert.deepEqual(panels[0][6],W.lin('#244786'));
    for(let k=0;k<4;k++){
      assert.deepEqual(panels[k][3],panels[k+4][0]);
      assert.deepEqual(panels[k+4][3],panels[k+8][0]);
      assert.deepEqual(panels[k+8][3],panels[12][k]);
      assert.ok(panels[k+4][4][1]<0&&panels[k+8][4][1]>0);
    }
    for(const q of panels)for(const [X,Y,Z] of q.slice(0,4)){
      assert.ok(Math.abs((X-x)*Math.cos(a)-(Z-z)*Math.sin(a))<.2695);
      assert.ok(Math.abs((X-x)*Math.sin(a)+(Z-z)*Math.cos(a))<.28601);
      assert.ok(Y>ground(x,z)+.12&&Y<ground(x,z)+1.022);
    }
  }
  assert.equal(black,1);
});
