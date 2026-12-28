import test from 'node:test';
import assert from 'node:assert/strict';
import data from '../data/world.json' with {type:'json'};
import roofs from '../data/compact.json' with {type:'json'};
import * as W from '../world.js';
import {luyiSiteIndex} from '../luyi-site.js';
import {compactLuyi,rowWall} from '../luyi-compact.js';
import {tenthBay,tenthDigits} from '../luyi-ten-frame.js';
import {galleryRooms,galleryCanopy} from '../luyi-ten-middle.js';
import {tenthCourt} from '../luyi-courts.js';
import {qingluPlan} from '../qinglu-elevation.js';

W.setData(data);W.prepRoads();
const {ground,D}=W,rows=luyiSiteIndex(D,W),compact=compactLuyi(roofs,W);
const estate=W.pts(data.estate[0]),district=W.pts(data.zones.find(d=>d[0]==='祈福新邨绿怡居')[3]);
const homes=Array.from(rows).filter(([,l])=>tenthBay(l,l.door.edge)?.gallery);
const gates=homes.map(([,l])=>tenthCourt(l,ground)).filter(g=>!g.partner);
function here([x,y,z]){
  assert.ok(Number.isFinite(y)&&W.inside(estate,x,z)&&W.inside(district,x,z));
  assert.ok(W.roadGap(x,z)>.62,[x,z].join());
}
function orientation(A,B,C,n){
  const [x,y,z]=B.map((v,i)=>v-A[i]),[u,v,w]=C.map((v,i)=>v-A[i]);
  assert.ok((y*w-z*v)*n[0]+(z*u-x*w)*n[1]+(x*v-y*u)*n[2]>0);
}

test('six middle pairs use one replacement front per wing, with all twelve door positions intact',()=>{
  assert.deepEqual(homes.map(([b])=>D.buildings.indexOf(b)),[751,754,755,756,757,762,798,799,800,801,802,803]);
  const actual=[];
  for(const [t,l] of compact.houses){
    for(let i=0;i<t.p.length;i++){
      const bay=tenthBay(l,i);
      if(!bay?.gallery)continue;
      actual.push(bay);
      assert.equal(rowWall(l,i,71),null);
      const plan=qingluPlan(t.p,{luyi:l});
      assert.ok(plan[i].tenFront);
      assert.equal(plan.filter(q=>q.tenFront).length,1);
      assert.deepEqual(plan[i].cells,['solid','stair','solid']);
      assert.ok(!tenthBay({...l,span:11.24},i));
      assert.ok(!tenthBay({...l,roadIndex:592},i));
      assert.ok(t.top-bay.base>13.15);
      for(const [x,z] of t.p)here([x,t.lo,z]);
    }
  }
  assert.equal(actual.length,12);
  for(const [,l] of homes){
    const bay=tenthBay(l,l.door.edge);
    assert.deepEqual(actual.find(b=>b.x===bay.x&&b.side===bay.side),bay);
  }
});

test('all gallery rails face outwards, condenser stacks follow their own floor and no fittings close the stair',()=>{
  let boxes=0,quads=0,guards=0,clothes=0,quilt=0;
  const keys=new Set();
  for(const [,l] of homes){
    const bay=tenthBay(l,l.door.edge),{x,e,base}=bay,fits=[];
    const check=p=>{
      here(p);
      const [X,Y,Z]=p;
      assert.ok(Math.abs(X-x)>1.028&&Math.abs(X-x)<10.04);
      assert.ok(Y-base<13.15);
      if(Y-base<2.49){
        const red=x===-23.6&&Math.abs(X-e.x)<.8;
        if(red)assert.ok(Y>base+1.425&&Y<base+1.8&&Math.abs(Z-e.z)<.205);
        else assert.ok(Math.abs(X-e.x)>1.65&&Math.abs(Z-e.z)<.209,p.join());
      }
    };
    galleryRooms({fits,box(m,X,Y,Z,w,h,d,col,a){
      boxes++;
      assert.ok(w>0&&h>0&&d>0&&Y-base>2.73);
      for(const u of [-w/2,w/2])for(const v of [-d/2,d/2])for(const H of [Y,Y+h])
        check([X+u*Math.cos(a)+v*Math.sin(a),H,Z+v*Math.cos(a)-u*Math.sin(a)]);
      if(col==='#ca8d9a'||col==='#cf949f'){
        quilt++;
        assert.ok(x===-.7&&X>x+3.75&&Y>base+6.29&&Y<base+7.1);
      }
    },buf:m=>({quad(a,b,c,d,n,uv,col,id){
      quads++;
      for(const p of [a,b,c,d])check(p);
      orientation(a,b,c,n);orientation(a,c,d,n);
      if(m==='courtScreen'){
        guards++;
        assert.ok(n[2]*e.nz>.99&&Math.abs(c[1]-b[1]-.323)<.001);
      }
      if(m==='cloth')clothes++;
      if(m==='dquPane'){
        assert.ok(Number.isInteger(id)&&!keys.has(id));
        keys.add(id);
      }
    }})},bay);
    assert.equal(fits.length,3);
    for(const [i,[kind,X,Y,Z]] of fits.entries()){
      check([X,Y,Z]);
      assert.ok(kind===3&&Math.abs(Math.abs(X-x)-1.599)<.02);
      assert.ok(Math.abs(Y-base-(i+1)*3.1-2.195)<.001);
    }
  }
  assert.deepEqual([keys.size,guards,quilt,clothes],[168,36,5,31]);
  assert.ok(boxes*24+quads*4<18500);
});

test('the five visible numbers face the road while canopies and clothes rails stay behind the gates',()=>{
  let panels=0,braces=0,cloth=0;
  const numbers=[];
  for(const g of gates){
    const sides=new Set();
    tenthDigits({buf:()=>({quad(a,b,c,d,n){
      for(const p of [a,b,c,d]){
        here(p);
        assert.ok(g.north&&Math.abs(p[0]-g.x)>.96&&Math.abs(p[0]-g.x)<1.18);
        sides.add(Math.sign(p[0]-g.x));
      }
      orientation(a,b,c,n);
    }})},g);
    for(const s of sides)numbers.push([g.x,s]);
    galleryCanopy({ground,box(m,x,y,z,w,h,d,c,a=0,pitch=0){
      assert.ok(Math.abs(Math.sin(a))<1e-10);
      assert.ok(y-g.y>2.3);
      for(const X of [x-w/2,x+w/2])for(const Z of [z-d/2,z+d/2]){
        here([X,y,Z]);
        assert.ok(Math.abs(X-g.x)>1.49&&Math.abs(X-g.x)<10.63);
        assert.ok(g.north?Z<g.z:Z>g.z);
      }
      if(d===.534){
        braces++;
        assert.ok(z+d/2>g.e.z+.05);
      }
      if(pitch)assert.ok(pitch<0);
    },buf:m=>({quad(a,b,c,d,n){
      for(const p of [a,b,c,d]){
        here(p);
        assert.ok(Math.abs(p[0]-g.x)>1.56&&Math.abs(p[0]-g.x)<10.58);
        assert.ok(g.north?p[2]<g.z:p[2]>g.z);
      }
      orientation(a,b,c,n);
      if(m==='cloth')cloth++;
      if(m==='courtScreen')panels++;
    }})},g);
  }
  assert.deepEqual(numbers.sort((a,b)=>a[0]-b[0]),[[-23.6,1],[-1.4,-1],[-1.4,1],[20.8,-1],[20.8,1]]);
  assert.deepEqual([panels,braces,cloth],[18,20,20]);
});
