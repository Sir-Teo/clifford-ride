import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from '../lib/three.module.min.js';
import * as W from '../world.js';
import raw from '../data/world.json' with {type:'json'};
import compact from '../data/compact.json' with {type:'json'};
import {shoreEntries,onShoreWalk} from '../shore-towers.js';
import {lobbyIndex} from '../tower-entry.js';
import {returnFace,gardenReturn} from '../horizon-returns.js';
import {sevenGarden} from '../horizon-seven-garden.js';
import {sevenDatum} from '../horizon-seven.js';
import {exitPlan,southCut,walk} from '../horizon-south-drive.js';
import {onDrive} from '../horizon-drive.js';
import {parkLift} from '../horizon-parking.js';
import {segmentDistance} from '../navigation.js';

W.setData(raw);W.prepRoads();
const {D,ground,lin}=W,estate=W.pts(D.estate[0]),zone=W.pts(D.zones[14][3]);
const p=W.pts(D.buildings[1152][4]),east=W.pts(D.buildings[1143][4]);
const t=shoreEntries({...W,compact:true,tops:[],towerTops:structuredClone(compact)})
  .find(t=>t.name==='7座'&&t.lobby.south===7);
const near=(pt,r)=>Math.min(...r.map((a,i)=>segmentDistance(...pt,a,r[(i+1)%r.length])));
function inside(x,z){
  assert.ok(W.inside(estate,x,z)&&W.inside(zone,x,z)&&!W.inside(east,x,z));
  assert.ok(!W.inside(southCut,x,z)&&W.roadGap(x,z)>.6,[x,z].join());
}
test('the three garage-side faces stay on the internal 17-storey 7座, keeping the porch in place',()=>{
  assert.deepEqual(p,t.p);
  assert.equal(sevenDatum,t.lo);
  assert.equal(t.top,73.15);
  const full=lobbyIndex(D,W.roads,W)(1152,p,t.lo);
  assert.ok(full.horizon&&full.edge===6&&full.south===7&&t.lobby.edge===6);
  const sides=p=>p.map((_,i)=>returnFace(t.name,p,i)).slice(7).filter(Boolean);
  assert.deepEqual(sides(p),['arcade','screen','slit']);
  for(let i=6;i<=10;i++){
    const changed=structuredClone(p);
    changed[i][0]+=.1;
    assert.deepEqual(sides(changed),[]);
  }
  assert.deepEqual(sides(p.toReversed()),[]);
  assert.equal(returnFace('6座',p,8),undefined);
  for(const [i,a] of p.entries())for(let j=0;j<=90;j++){
    const q=a.map((v,k)=>v+(p[(i+1)%p.length][k]-v)*j/90);
    inside(...q);
    assert.ok(near(q,estate)>28.9&&near(q,zone)>17.02);
  }
});
for(const mobile of [true,false])test('one narrow window stack above the projecting white band, compact='+mobile,()=>{
  let end=0,open=0;
  for(let j=7;j<=9;j++){
    const buf=m=>({quad(a,b,c,d,n,uv){
      for(const [x,y,z]of [a,b,c,d]){
        inside(x,z);
        assert.ok(y<=t.top&&Number.isFinite(y));
      }
      if(j===7&&m==='plain'&&a[1]<t.lo+1){
        assert.ok(Math.hypot(a[0]-p[j][0],a[2]-p[j][1])>7.6);
        open++;
      }
      if(j===9&&(m==='compactTower'||m==='foyer')){
        assert.ok(Math.hypot(a[0]-b[0],a[2]-b[2])<.45);
        end+=mobile?uv[2][1]-uv[0][1]:1;
      }
    }});
    assert.ok(gardenReturn({ground,buf,lin},t.name,p,j,t.lo,t.top,mobile));
  }
  assert.equal(end,10);
  assert.equal(open,1);
});

test('two stone piers, six condensers, four screens and both beds keep the courts accessible',()=>{
  const items=[],fits=[],props=[];
  let stone=0,vanes=0,faces=0;
  sevenGarden({...W,fits,box(m,x,y,z,w,h,l,c,a=0){
    assert.ok(y+h<t.top&&w>0&&h>0&&l>0);
    for(const i of [-1,1])for(const j of [-1,1])inside(x+i*w*.5*Math.cos(a)+j*l*.5*Math.sin(a),
      z+j*l*.5*Math.cos(a)-i*w*.5*Math.sin(a));
    if(m==='shoreStone')stone++;
    faces+=12;
  },buf:m=>({quad(a,b,c,d,n,uv){
    for(const [x,y,z]of [a,b,c,d]){
      inside(x,z);
      assert.ok(Number.isFinite(y)&&y<t.top);
    }
    const v=pt=>new T.Vector3(...pt);
    for(const [q,r] of [[b,c],[c,d]])assert.ok(v(q).sub(v(a)).cross(v(r).sub(v(a))).dot(v(n))>1e-9,[a,n].join());
    if(n[1]===.552)vanes++;
    faces+=2;
  }}),solid(x,z,w,d){props.push([x,z,w,d])},cyl(m,x,y,z,r,h,c,n){inside(x,z);faces+=4*n}},items);
  assert.equal(faces<1900,true,String(faces));
  assert.equal(stone,2);assert.equal(vanes,56);
  assert.equal(props.length,2);
  assert.deepEqual(fits.map(v=>v[0]),[3,3,3,3,3,3]);
  for(const [,x,y,z] of fits){
    inside(x,z);
    assert.ok(y-ground(x,z)>5);
  }
  assert.equal(items.filter(t=>t.k===1).length,2);
  for(const [x,z] of [...props,...items.map(t=>[t.x,t.z])]){
    inside(x,z);
    assert.ok(!W.inside(p,x,z)&&!onShoreWalk(x,z)&&!onDrive(x,z,.97)&&!parkLift(x,z,ground),[x,z].join());
  }
  for(const [x,z] of [...props,...items.filter(t=>t.k<2).map(t=>[t.x,t.z])]){
    for(const {1:a,2:b}of walk)assert.ok(segmentDistance(x,z,a,b)>1.15);
    for(let d=-1.5;d<=exitPlan.L;d+=.4)assert.ok(Math.hypot(...exitPlan.p(0,d).map((v,k)=>v-[x,z][k]))>4.6);
  }
});
