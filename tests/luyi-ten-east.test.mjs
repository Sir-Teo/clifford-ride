import test from 'node:test';
import assert from 'node:assert/strict';
import * as W from '../world.js';
import data from '../data/world.json' with {type:'json'};
import roofs from '../data/compact.json' with {type:'json'};
import {luyiSiteIndex} from '../luyi-site.js';
import {compactLuyi,rowWall} from '../luyi-compact.js';
import {eastBay,tenthBay,tenthDigits} from '../luyi-ten-frame.js';
import {eastRooms} from '../luyi-ten-east.js';
import {tenthCourt,tenthTrees,tenthLane} from '../luyi-courts.js';
import {tenthLift,tenth} from '../luyi-streets.js';
import {qingluPlan} from '../qinglu-elevation.js';

W.setData(data);W.prepRoads();
const {D,ground}=W,rows=luyiSiteIndex(D,W),compact=compactLuyi(roofs,W);
const polygons=[data.estate[0],data.zones.find(r=>r[0]==='祈福新邨绿怡居')[3]].map(r=>W.pts(r));
const homes=Array.from(rows).filter(([,t])=>eastBay(t));
function here(x,y,z){
  assert.ok(Number.isFinite(y)&&x<=94.4&&W.roadGap(x,z)>.72,[x,y,z].join());
  for(const p of polygons)assert.ok(W.inside(p,x,z));
}

test('eight matching entrances with eight projecting outer rooms clear of the realigned avenue',()=>{
  assert.deepEqual(homes.map(([b])=>D.buildings.indexOf(b)),[745,749,752,758,804,805,806,807]);
  let count=0,edges=0;
  for(const [t,l] of compact.houses){
    const bay=eastBay(l);
    if(!bay)continue;
    count++;
    const [b,site]=homes.find(([,q])=>q.cx===l.cx&&q.cz===l.cz);
    const i=D.buildings.indexOf(b);
    assert.deepEqual(bay,eastBay(site));
    assert.equal(bay.keep,false);
    assert.equal(eastBay({...l,eastEnd:null}).keep,i===752||i===806);
    assert.ok(t.top-bay.base>13.25);
    const plan=qingluPlan(t.p,{luyi:l});
    for(const [j,[x,z]] of t.p.entries()){
      for(const p of polygons)assert.ok(W.inside(p,x,z));
      const selected=j===bay.inner||j===bay.outer&&!bay.keep;
      assert.equal(plan[j].tenFront,selected);
      assert.equal(!!tenthBay(l,j),selected);
      if(!selected)continue;
      edges++;
      const e=j===bay.inner?bay.e:bay.wing;
      assert.ok([t.p[j],t.p[(j+1)%t.p.length]].some(([X,Z])=>Math.hypot(e.x-X,e.z-Z)<.001));
      assert.equal(rowWall(l,j,13),null);
      assert.ok(plan[j].cells.every(c=>c==='solid'||c==='stair'));
    }
    assert.ok(!eastBay({...l,span:15})&&!eastBay({...l,roadIndex:580}));
  }
  assert.deepEqual([count,edges],[8,16]);
});

test('both loggia returns, canopy, cage, relief numbers and lanterns stay clear of doors and road 580',()=>{
  const ids=new Set(),labels=[],reds=[],pendants=new Map();
  let boxes=0,faces=0,guards=0,fans=0,clothes=0;
  for(const [,l] of homes){
    const g=tenthCourt(l,ground),bay=eastBay(l),{door:e,base}=l,fits=[];
    const check=([x,y,z])=>{
      here(x,y,z);
      assert.ok(y<base+13.21&&Math.abs(x-bay.x)>1,[x,y,z].join());
      if(y<base+2.123)assert.ok(Math.abs(x-e.x)>1.03||Math.abs(z-e.z)>1.1);
    };
    const env={fits,box(m,x,y,z,w,h,d,tint,a=0,pitch=0){
      boxes++;
      for(const u of [-w/2,w/2])for(const v of [-d/2,d/2])for(const H of [-h/2,h/2]){
        const dz=v*Math.cos(pitch)+H*Math.sin(pitch);
        check([x+u*Math.cos(a)+dz*Math.sin(a),y+h/2+H*Math.cos(pitch)-v*Math.sin(pitch),
          z+dz*Math.cos(a)-u*Math.sin(a)]);
      }
    },cyl(m,x,y,z,r,h,c,n,R=r){
      if(!pendants.has(x))pendants.set(x,[]);
      pendants.get(x).push({y:y-base,r,h,c,n,R});
      for(const u of [-R,R])for(const v of [-R,R])check([x+u,y+h,z+v]);
      for(const u of [-r,r])for(const v of [-r,r])check([x+u,y,z+v]);
      if(c==='#98261a')reds.push([x,z]);
    },buf:m=>({quad(a,b,c,d,n,uv,tint,id){
      faces++;
      for(const p of [a,b,c,d])check(p);
      const [x,y,z]=b.map((v,i)=>v-a[i]),[X,Y,Z]=c.map((v,i)=>v-a[i]);
      assert.ok((y*Z-z*Y)*n[0]+(z*X-x*Z)*n[1]+(x*Y-y*X)*n[2]>0,[m,a,b,c].join());
      if(m==='courtScreen')guards++;
      if(m==='cloth')clothes++;
      if(m==='dquPane'){
        assert.ok(Number.isInteger(id)&&!ids.has(id));
        ids.add(id);
      }
    }})};
    eastRooms(env,bay);
    for(const [k,x,y,z] of fits){
      assert.equal(k,3);
      fans++;
      check([x,y,z]);
    }
    if(!g.partner)tenthDigits({buf:()=>({quad(a,b,c,d){
      for(const p of [a,b,c,d]){
        here(...p);
        labels.push(g.x);
        assert.ok(p[0]<g.x-1);
      }
    }})},g);
  }
  assert.deepEqual([...new Set(labels)],[79.4]);
  assert.equal(reds.length,2);
  assert.equal(pendants.size,2);
  for(const parts of pendants.values()){
    const [fringe,lower,body,upper,cap,wire]=parts.sort((a,b)=>a.y-b.y);
    assert.equal(fringe.c,'#eda73b');
    assert.ok(fringe.y>2.1&&fringe.h>.18&&wire.y+wire.h>=2.899);
    assert.ok(lower.r<lower.R&&lower.R===body.r&&upper.r===body.R&&upper.R===cap.r);
    for(let i=1;i<parts.length;i++)assert.ok(Math.abs(parts[i-1].y+parts[i-1].h-parts[i].y)<1e-6);
    assert.ok(parts.reduce((sum,p)=>sum+p.n,0)<=34);
  }
  assert.ok(reds.every(([x,z])=>x>73&&x<77&&z< -207&&z> -208));
  assert.deepEqual([ids.size,fans,guards,clothes],[192,72,32,49]);
  assert.ok(boxes*24+faces*4<15000,[boxes,faces,boxes*24+faces*4].join());
});

test('four photographed trunks stand outside the walls, off the apron and away from parked vehicles',()=>{
  const line=D.items.map(([x,z,k])=>({x:x/10,z:z/10,k}))
    .filter(t=>t.x>35&&t.x<91&&t.k===0&&t.z> -212&&t.z< -208);
  assert.equal(line.length,4);
  tenthTrees(line);
  for(const {x,z} of line){
    here(x,ground(x,z),z);
    const g=x<65?51.55:80.1;
    assert.ok(Math.abs(x-g)>2.6);
    assert.ok(tenth.axis(g)+6.44-z>.38);
    assert.equal(tenthLift(x,z),0);
    for(const car of tenthLane())if(car.k>=4){
      const u=x-car.x,v=z-car.z,c=Math.cos(car.s),s=Math.sin(car.s);
      assert.ok(Math.max(Math.abs(u*c-v*s)-(car.k===4?1.2:.42),
        Math.abs(u*s+v*c)-(car.k===4?2.6:1.16))>1.1);
    }
  }
});
