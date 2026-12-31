import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from '../lib/three.module.min.js';
import * as W from '../world.js';
import raw from '../data/world.json' with {type:'json'};
import compact from '../data/compact.json' with {type:'json'};
import {shoreEntries,onShoreWalk} from '../shore-towers.js';
import {lobbyIndex} from '../tower-entry.js';
import {returnFace,gardenReturn} from '../horizon-returns.js';
import {fiveGarden} from '../horizon-five.js';
import {fiveCenter as mid,fiveHalf as half,fiveEnd as end,toe,fiveLift,fiveCut} from '../horizon-five-plan.js';
import {brickPoint as pt,brickLocal} from '../horizon-brick.js';
import {southLift} from '../horizon-south.js';
import {parkLift,parkCut,parkStation} from '../horizon-parking.js';
import {poseParkedCars} from '../parking-pose.js';
import {segmentDistance} from '../navigation.js';

W.setData(raw);W.prepRoads();
const {D,ground,lin}=W,estate=W.pts(D.estate[0]),zone=W.pts(D.zones[14][3]);
const p=W.pts(D.buildings[1153][4]);
const t=shoreEntries({...W,compact:true,tops:[],towerTops:structuredClone(compact)})
  .find(t=>t.name==='5座'&&t.lobby.south===5);
const near=(pt,r)=>Math.min(...r.map((a,i)=>segmentDistance(...pt,a,r[(i+1)%r.length])));
function inside(x,z){
  assert.ok(W.inside(estate,x,z)&&W.inside(zone,x,z));
  assert.ok(W.roadGap(x,z)>-.045,[x,z].join());
}
test('the three west garden faces stay on the internal 17-storey 5座, keeping the porch in place',()=>{
  assert.deepEqual(p,t.p);
  assert.equal(19.19,t.lo);
  assert.equal(t.top,73.29);
  const full=lobbyIndex(D,W.roads,W)(1153,p,t.lo);
  assert.ok(full.horizon&&full.edge===6&&full.south===5&&t.lobby.edge===6);
  const sides=p=>p.map((_,i)=>returnFace(t.name,p,i)).slice(3,6).filter(Boolean);
  assert.deepEqual(sides(p),['slit','screen','arcade']);
  for(let i=3;i<=7;i++){
    const changed=structuredClone(p);
    changed[i][0]+=.1;
    assert.deepEqual(sides(changed),[]);
  }
  assert.deepEqual(sides(p.toReversed()),[]);
  assert.equal(returnFace('6座',p,5),undefined);
  for(const [i,a] of p.entries())for(let j=0;j<=90;j++){
    const q=a.map((v,k)=>v+(p[(i+1)%p.length][k]-v)*j/90);
    inside(...q);
    assert.ok(near(q,estate)>30.37&&near(q,zone)>13.16);
  }
});
for(const mobile of [true,false])test('one narrow window stack above the projecting white band, compact='+mobile,()=>{
  let end=0,open=0;
  for(let j=3;j<=5;j++){
    const buf=m=>({quad(a,b,c,d,n,uv){
      for(const [x,y,z]of [a,b,c,d]){
        inside(x,z);
        assert.ok(y<=t.top&&Number.isFinite(y));
      }
      if(j===5&&m==='plain'&&a[1]<t.lo+1){
        assert.ok(Math.hypot(a[0]-p[j+1][0],a[2]-p[j+1][1])>7.6);
        open++;
      }
      if(j===3&&(m==='compactTower'||m==='foyer')){
        assert.ok(Math.hypot(a[0]-b[0],a[2]-b[2])<.45);
        end+=mobile?uv[2][1]-uv[0][1]:1;
      }
    }});
    assert.ok(gardenReturn({ground,buf,lin},t.name,p,j,t.lo,t.top,mobile));
  }
  assert.equal(end,10);
  assert.equal(open,1);
});

function capture(){
  const items=[],fits=[],walls=[],panels=[],slats=[],grille=[],tiles=[];
  let tris=0;
  fiveGarden({...W,fits,walls,V:(...v)=>new T.Vector3(...v),
    box(m,x,y,z,w,h,l,c,a=0){
      assert.ok(y+h<t.top&&w>0&&h>0&&l>0);
      for(const i of [-1,1])for(const j of [-1,1])
        inside(x+i*w*.5*Math.cos(a)+j*l*.5*Math.sin(a),z+j*l*.5*Math.cos(a)-i*w*.5*Math.sin(a));
      if(m==='shoreStone')panels.push([x,y,z]);
      if(c==='#262626')assert.ok(Math.abs(brickLocal(x,z)[0]-mid)<.0001);
      tris+=12;
    },
    beam(m,a,b,w,h,c){
      for(const q of [a,b])inside(q.x,q.z);
      if(c==='#fff6e3')grille.push([a,b]);
      tris+=12;
    },
    cyl(m,x,y,z,r,h,c,n){inside(x,z);tris+=4*n},
    solid(x,z,w,l){walls.push([x-w*.5,z-l*.5,x+w*.5,z+l*.5])},
    buf:m=>({quad(a,b,c,d,n){
      const pts=[a,b,c,d],v=q=>new T.Vector3(...q);
      for(const [x,y,z]of pts){inside(x,z);assert.ok(Number.isFinite(y)&&y<t.top)}
      for(const [q,r]of [[b,c],[c,d]])assert.ok(v(q).sub(v(a)).cross(v(r).sub(v(a))).dot(v(n))>1e-10,[a,n].join());
      if(Math.abs(a[1]-b[1])<1e-8&&Math.abs(brickLocal(a[0],a[2])[0]+15.254)<1e-6)slats.push({a,b,c,d,n});
      if(n[1]===1&&pts.every(([x,y,z])=>y-ground(x,z)<.16)){
        for(const [x,,z]of pts)assert.ok(!W.inside(p,x,z));
        tiles.push(...a,...b,...c,...c,...d,...a);
      }
      tris+=2;
    }})
  },items);
  assert.ok(tris<3000,String(tris));
  return {items,fits,walls,panels,slats,grille,tiles};
}

test('the pale shutter folds meet continuously behind the side guides',()=>{
  const {slats}=capture();
  assert.equal(slats.length,46);
  slats.sort((l,r)=>l.a[1]-r.a[1]);
  for(const [i,{a,b,c,d,n}] of slats.entries()){
    assert.ok(Math.abs(Math.hypot(...n)-1)<1e-7);
    assert.ok(i%2?n[1]>0:n[1]<0);
    for(const point of [a,b,c,d]){
      const [u,v]=brickLocal(point[0],point[2]);
      assert.ok(u< -12.41&&u> -15.26&&v>11.06&&v<11.12);
    }
    if(i)assert.ok(a.every((x,j)=>Math.abs(slats[i-1].d[j]-x)<1e-7));
  }
});

test('the diagonal grille sits between the porch piers above the scooter deck',()=>{
  const {items,fits,grille,panels}=capture();
  assert.equal(panels.length,2);
  assert.equal(fits.length,6);
  assert.ok(fits.every(([k,x,y,z])=>k===3&&y-ground(x,z)>5));
  assert.ok(grille.length>=30);
  let diagonals=0;
  for(const [a,b]of grille){
    if(Math.abs(a.x-b.x)>.1)diagonals++;
    for(const {x,y,z}of [a,b]){
      const [u,d]=brickLocal(x,z);
      assert.ok(d>2.32&&d<2.34&&u< -8.29&&u> -9.11);
      assert.ok(y>20.09&&y<21.5);
    }
  }
  assert.ok(diagonals>=13);
  const parked=items.filter(t=>t.k===5);
  assert.equal(parked.length,1);
  const [{x,z,s,deckY}]=parked;
  assert.ok(W.inside(p,x,z)&&deckY-ground(x,z)>.6);
  const matrix=new T.Matrix4().makeRotationY(s).setPosition(x,deckY,z);
  const group={a:parked,m:matrix.toArray()};
  poseParkedCars({a:[],m:[]},[],new T.Scene(),{},ground,group);
  matrix.fromArray(group.m);
  for(const [y,d]of [[0,.662],[.027075,-.57]]){
    const hit=new T.Vector3(0,y,d).applyMatrix4(matrix);
    assert.ok(Math.abs(hit.y-deckY)<.0001&&W.inside(p,hit.x,hit.z));
  }
});

test('the pale walk descends to a closed sill with two edge walls, separate from the red path',()=>{
  const {tiles,items,walls}=capture(),g=new T.BufferGeometry();
  assert.equal(tiles.length,75*18);
  g.setAttribute('position',new T.Float32BufferAttribute(tiles,3));
  const mesh=new T.Mesh(g),ray=new T.Raycaster(new T.Vector3(),new T.Vector3(0,-1,0));
  const cut=W.kerbCuts([]),road=W.roads[241];
  for(const off of [-.918,-.174,0,.174,.918]){
    const u=mid+off,a=toe(u),start=pt(u,a),[s]=parkStation(...start);
    assert.ok(s>251.7&&s<254.5);
    assert.ok(parkCut(...start,241)&&!parkCut(...start,240));
    assert.ok(cut(...start,road,-.05));
    assert.equal(fiveLift(...pt(u,a-.02)),0);
    const delta=ground(...start)-ground(...pt(u,end));
    assert.ok(delta>.24&&delta<.38);
    for(let d=a+.003;d<end;d+=.047){
      const [x,z]=pt(u,d),h=ground(x,z)+parkLift(x,z,ground);
      assert.ok(onShoreWalk(x,z)&&fiveLift(x,z)>0,[x,z,u,d].join());
      ray.ray.origin.set(x,24,z);
      const y=ray.intersectObject(mesh)[0]?.point.y;
      assert.ok(Math.abs(y-h)<.012,[u,d,h,y].join());
      if(Math.abs(off)>.18||d>end-.91)continue;
      assert.ok(items.every(v=>Math.hypot(v.x-x,v.z-z)>.76));
      assert.ok(walls.every(w=>segmentDistance(x,z,w.slice(0,2),w.slice(2))>.65));
    }
    assert.equal(fiveLift(...pt(u,end+.017)),0);
    assert.ok(walls.some(w=>segmentDistance(...pt(u,end),w.slice(0,2),w.slice(2))<.0001));
  }
  for(const d of [-1.75,-.21,1.137,4.546,7.929,8.669]){
    const q=pt(-13.59,d);
    assert.equal(fiveLift(...q),0);
    assert.equal(southLift(t.lobby,...q),.067);
  }
  // Outside the concrete threshold the brick walk now carries its own kerb.
  const side=pt(mid-half-.45,toe(mid-half-.45));
  assert.ok(!fiveCut(...side)&&parkCut(...side,241));
  assert.ok(parkLift(...side)>.138);
  g.dispose();
});
