import test from 'node:test';
import assert from 'node:assert/strict';
import * as W from '../world.js';
import data from '../data/world.json' with {type:'json'};
import roofs from '../data/compact.json' with {type:'json'};
import {luyiSiteIndex} from '../luyi-site.js';
import {tenthCourt,canopy} from '../luyi-courts.js';
import {tenthBay,tenthDigits} from '../luyi-ten-frame.js';
import {westLine,westRooms} from '../luyi-ten-west.js';
import {compactLuyi,rowWall} from '../luyi-compact.js';
import {qingluPlan} from '../qinglu-elevation.js';

W.setData(data);W.prepRoads();
const estate=W.pts(data.estate[0]),district=W.pts(data.zones.find(d=>d[0]==='祈福新邨绿怡居')[3]);
const sites=luyiSiteIndex(W.D,W),compact=compactLuyi(roofs,W);
const homes=Array.from(sites).filter(([b,t])=>t.cx< -40&&tenthBay(t,t.door.edge));
function here(x,z){
  assert.ok(W.inside(estate,x,z)&&W.inside(district,x,z),[x,z].join());
  assert.ok(W.roadGap(x,z)>.72,[x,z].join());
}

test('only the twenty narrow 十街 fronts replace the generic windows in both modes',()=>{
  assert.deepEqual(homes.map(([b])=>W.D.buildings.indexOf(b)),[
    741,742,744,746,747,750,753,759,760,763,788,789,790,791,792,793,794,795,796,797
  ]);
  const actual=[];
  for(const [roof,t] of compact.houses){
    for(const [i,e] of t.edges.entries()){
      const bay=tenthBay(t,i);
      if(!bay||bay.gallery||bay.corner)continue;
      actual.push(bay);
      assert.equal(rowWall(t,i,61),null);
      assert.equal(e.kind,'front');
      const q=qingluPlan(roof.p,{luyi:t})[i];
      assert.ok(q.tenFront);
      assert.equal(q.cells[t.door.bay],'stair');
      assert.equal(q.cells[1-t.door.bay],'solid');
      assert.ok(!tenthBay({...t,span:7.1},i)&&!tenthBay({...t,roadIndex:594},i));
    }
  }
  assert.equal(actual.length,20);
  for(const [b,t] of homes){
    for(const p of W.pts(b[4]))here(...p);
    const bay=tenthBay(t,t.door.edge);
    assert.deepEqual(actual.find(u=>u.x===bay.x&&u.side===bay.side),bay);
  }
});

test('recessed services, curtains and sills clear the stairs, doors and paired walks',()=>{
  const ids=new Set(),fits=[];
  let panels=0,boxes=0;
  for(const [,t] of homes){
    const bay=tenthBay(t,t.door.edge),{x,e,base}=bay;
    const check=([X,Y,Z])=>{
      here(X,Z);
      assert.ok(Math.abs(X-x)>1.001);
      if(Y<base+2.62){
        // At the threshold only the window beside the real door.
        assert.ok(Math.abs(X-e.x)>.919);
        assert.ok(Math.abs(X-e.x)*Math.abs(e.dz)+.17>Math.abs(Z-e.z));
      }
    };
    westRooms({fits,box(m,X,Y,Z,w,h,d,c,a){
      boxes++;
      for(const u of [-w/2,w/2])for(const v of [-d/2,d/2])
        check([X+u*Math.cos(a)+v*Math.sin(a),Y,Z+v*Math.cos(a)-u*Math.sin(a)]);
      assert.ok(Y>base+2.81&&Y+h<base+13.26);
    },buf:m=>({quad(A,B,C,D,n,uv,color,id){
      panels++;
      for(const p of [A,B,C,D])check(p);
      assert.ok((B[0]-A[0])*n[2]-(B[2]-A[2])*n[0]>0&&C[1]>A[1]);
      if(m==='dquPane'){
        assert.ok(Number.isInteger(id)&&!ids.has(id));
        ids.add(id);
        assert.ok(uv.flat().every(v=>v>.001&&v<.249));
      }
    }})},bay);
    for(const [kind,X,Y,Z] of fits.slice(-3)){
      assert.equal(kind,3);
      assert.ok(Math.abs(X-x)>4.95&&Math.abs(X-x)<6.5);
      check([X,Y,Z]);
    }
  }
  assert.equal(ids.size,140);
  assert.equal(fits.length,60);
  assert.ok(24*boxes+4*panels<15000);
});

test('six readable entrance numbers and the one hanging rail stay over the right courts',()=>{
  const numbered=[],drying=[];
  for(const t of sites.values()){
    const g=tenthCourt(t,W.ground);
    if(!g||g.partner||g.x> -40)continue;
    const sides=new Set(),sheets=[];
    if(g.x===-46)canopy({ground:W.ground,lin:W.lin,box(){},
      buf:()=>({quad:(...args)=>sheets.push(args.slice(0,4))})
    },g,g.left+.192,g.x-1.092*g.scale-.13,false,true);
    const env={box(m,x,y,z,w,h,d){
      here(x,z);
      assert.ok(x<g.x-1.58&&z<g.z&&z>g.z-.32&&y>g.y+2.5);
      if(h>.18){
        const [a,,b]=sheets.find(([p,q])=>x>=p[0]&&x<q[0]);
        const roof=a[1]+(b[1]-a[1])*(z-a[2])/(b[2]-a[2]);
        assert.ok(Math.abs(y+h-roof)<.005);
      }
    },buf:m=>({quad(a,b,c,d){
      for(const [x,y,z] of [a,b,c,d]){
        here(x,z);
        if(m==='cloth'){
          assert.ok(x<g.x-1.7&&z<g.z-.25&&y>g.y+1.6);
        }else{
          assert.ok(Math.abs(x-g.x)>.99&&Math.abs(x-g.x)<1.17&&y>g.y+2.31&&y<g.y+2.43);
          sides.add(Math.sign(x-g.x));
        }
      }
      if(m==='cloth')drying.push(g.x);
    }})};
    tenthDigits(env,g);
    westLine(env,g);
    if(sides.size){
      assert.equal(sides.size,2);
      numbered.push(g.x);
    }
  }
  assert.deepEqual(numbered.sort((a,b)=>a-b),[-103.6,-89.2,-46]);
  assert.deepEqual(drying,[-46,-46,-46,-46]);
});
