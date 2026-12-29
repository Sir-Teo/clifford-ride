import test from 'node:test';
import assert from 'node:assert/strict';
import * as W from '../world.js';
import raw from '../data/world.json' with {type:'json'};
import roofs from '../data/compact.json' with {type:'json'};
import {shoreEntries} from '../shore-towers.js';
import {clearLobbyApproaches} from '../tower-entry.js';
import {yihuOneWall} from '../yihu-one-plan.js';
import {oneTower} from '../yihu-one.js';
import {riseTower,riseLift,risePoint,risePlan,riseClear,riseCut} from '../yihu-rise-plan.js';
import {yihuRise} from '../yihu-rise.js';
import {roadIndex,blocksTravelLane,segmentDistance} from '../navigation.js';
import {obstructedParking} from '../parking-clearance.js';

W.setData(raw);W.prepRoads();
const {D,roads}=W;
const entries=shoreEntries({...W,compact:true,towerTops:structuredClone(roofs)});
const towers=entries.filter(t=>riseTower(t.lobby.yihuDrive));
const estate=W.pts(raw.estate[0]),zone=W.pts(raw.zones.find(b=>b[0]==='祈福新邨倚湖湾')[3]);
const inside=(x,z)=>assert.ok(W.inside(estate,x,z)&&W.inside(zone,x,z),[x,z].join());
const {roadH}=roadIndex(roads);
const cars=D.yihuRise.cars.map(([x,z,k,a])=>({x:x/10,z:z/10,k,s:a/100}));
function clear(x,z,w,except){
  for(const q of cars)if(q!==except){
    const u=x-q.x,v=z-q.z,c=Math.cos(q.s),s=Math.sin(q.s);
    assert.ok(Math.abs(u*c-v*s)>1.2+w||Math.abs(u*s+v*c)>2.6+w,[x,z,q.x,q.z].join());
  }
}
test('only the matching 10 to 12 rings replace one street face apiece',()=>{
  assert.equal(risePlan(D),D);
  const stale={...D,yihuRise:null};
  assert.equal(risePlan(stale),stale);
  assert.deepEqual(towers.map(t=>t.name),['12座','11座','10座']);
  for(const t of towers){
    const e=t.lobby,i=e.yihuDrive;
    assert.equal(e.edge,i===1132?0:13);
    assert.deepEqual(t.p.flatMap((_,j)=>yihuOneWall(j,i)?[j]:[]),[e.edge]);
    assert.equal(t.floors,30);
    assert.ok(e.y<t.lo&&e.y>W.ground(e.x,e.z));
    for(const [j,[x,z]] of t.p.entries()){
      const [X,Z]=t.p[(j+1)%t.p.length];
      for(let k=0;k<32;k++){
        const u=x+(X-x)*k/32,v=z+(Z-z)*k/32;
        inside(u,v);
        for(const p of [estate,zone])for(let m=0;m<p.length;m++)
          assert.ok(segmentDistance(u,v,p[m],p[(m+1)%p.length])>(p===estate?33.8:24.8));
      }
    }
  }
});

test('all 26 cars survive post and lobby clearance and fit the court paving on the rising bend',()=>{
  const parked=cars.slice(),blocked=obstructedParking(D.items);
  clearLobbyApproaches(entries,parked);
  assert.equal(cars.length,26);
  const blue=cars.find(t=>t.x===718.7&&t.z===869.1);
  assert.ok(Math.sin(blue.s)<-.59&&Math.cos(blue.s)>.75,'the blue sedan points downhill');
  assert.deepEqual(parked,cars);
  assert.ok(!D.bays.some(([x,z])=>x>=5642&&x<=7220&&z>8650&&z<9180));
  assert.equal(D.items.some(([x,z,k])=>k<2&&riseClear({x:x/10,z:z/10,k})),false);
  for(const [i,t] of cars.entries()){
    const row=D.yihuRise.cars[i];
    assert.ok(D.items.includes(row)&&D.yihuDrive.paint.has(row)&&!blocked(row[0],row[1]));
    const {x,z,s}=t;
    assert.ok(!blocksTravelLane(x,z,roadH,s));
    for(const u of [-1.2,0,1.2])for(const v of [-2.6,0,2.6]){
      const X=x+u*Math.cos(s)+v*Math.sin(s),Z=z-u*Math.sin(s)+v*Math.cos(s);
      inside(X,Z);clear(X,Z,.075,t);
      assert.ok(W.roadGap(X,Z)>.01&&riseLift(X,Z)===.12);
      assert.ok(!entries.some(b=>W.inside(b.p,X,Z)));
    }
  }
  const cut=W.kerbCuts(D.bays);
  for(const s of [31,43,84,106,132,149,165,190,215]){
    const p=risePoint(s,2.75);
    assert.ok(riseCut(...p,19)&&cut(...p,roads[19],.1));
    assert.ok(!riseCut(...p,5)&&!riseCut(...risePoint(s,-2.75),19));
  }
  for(const s of [143,147,151,157])for(const d of [-2.6,0,2.6]){
    const p=risePoint(s,d);inside(...p);
    assert.equal(riseLift(...p),.164);
  }
});

for(const compact of [true,false])test('angled visors, palms, guard 57 and the open garden turn, compact='+compact,()=>{
  const walls=[],visor=[],bands=new Map(),models=[];
  let turn=false,letters=0,gold=0,e;
  const site={...W,compact,walls,cyl(){},ball(){},solid:(x,z,w,d)=>{
    inside(x,z);clear(x,z,Math.max(w,d)/2);
    assert.ok(W.roadGap(x,z)>.21);
  },box:(m,x,y,z,w,h,d,c,a=0)=>{
    assert.ok(Number.isFinite(x+y+z+w+h+d)&&w>0&&h>0&&d>0);
    if(w===.094&&h===.222)visor.push([x+Math.sin(a)*d/2,z+Math.cos(a)*d/2]);
    if(w===1.52&&h===2.35)models.push([x,z]);
    for(const u of [-w/2,w/2])for(const v of [-d/2,d/2])
      inside(x+Math.cos(a)*u+Math.sin(a)*v,z-Math.sin(a)*u+Math.cos(a)*v);
  },buf:m=>({quad(a,b,c,d,n,uv,col){
    assert.ok(uv.flat().every(Number.isFinite));
    for(const [x,y,z] of [a,b,c,d]){inside(x,z);assert.ok(Number.isFinite(y))}
    if(turn){
      if(col[0]===.428)letters++;
      if(col[0]===.965)gold++;
      const u=b.map((v,i)=>v-a[i]),v=c.map((w,i)=>w-a[i]);
      const norm=u.map((_,i)=>u[(i+1)%3]*v[(i+2)%3]-u[(i+2)%3]*v[(i+1)%3]);
      assert.ok(n.reduce((sum,x,i)=>sum+x*norm[i],0)>0,m+' '+a.join());
    }
    if(!turn&&m==='foyer'&&(b[0]-a[0])*e.dx+(b[2]-a[2])*e.dz>1.3&&c[1]-a[1]<1){
      bands.set(a[1],(bands.get(a[1])||0)+1);
    }
  }})};
  for(const t of towers){
    e=t.lobby;bands.clear();
    oneTower(site,t,[]);
    assert.equal(bands.size,28);
    assert.ok([...bands.values()].every(n=>n===8));
  }
  turn=true;
  const items=yihuRise(site);
  assert.ok(letters>12&&gold>30);
  assert.equal(models.length,1);
  assert.equal(visor.length,33);
  assert.equal(items.filter(t=>t.k===1).length,6);
  assert.equal(items.filter(t=>t.k===5).length,9);
  for(const {x,z,k,s} of items){
    inside(x,z);
    clear(x,z,k===5?.374:.19);
    assert.ok(W.roadGap(x,z)>.42);
    if(k===1)for(const [X,Z] of visor)assert.ok(Math.hypot(x-X,z-Z)>.47);
    if(k===5)for(const u of [-.34,.34])for(const v of [-.96,.96]){
      const X=x+u*Math.cos(s)+v*Math.sin(s),Z=z-u*Math.sin(s)+v*Math.cos(s);
      assert.ok(!entries.some(b=>W.inside(b.p,X,Z)));
      clear(X,Z,.02);
    }
  }
  for(const [x,z,X,Z] of walls)for(const u of [0,.5,1]){
    const a=x+u*(X-x),b=z+u*(Z-z);
    clear(a,b,.042);
    assert.ok(W.roadGap(a,b)>.25);
  }
});
