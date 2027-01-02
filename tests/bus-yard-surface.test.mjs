import test from 'node:test';
import assert from 'node:assert/strict';
import {patchGeometry} from '../landmarks-core.js';
import data from '../data/world.json' with {type:'json'};
import tops from '../data/compact.json' with {type:'json'};
import {academyWest} from '../academy-west.js';
import {upperWestY,lowerWestY} from '../academy-site.js';
import {busContact} from '../school-buses.js';
import {yardShade} from '../school-bus-shade.js';
import {yardBox,classWalkY,steps} from '../school-yard-plan.js';
import * as W from '../world.js';

W.setData(data);
W.prepRoads();

test('the short turquoise canopy stands on the paved strip, clear of the lanes',()=>{
  const parts=[],hits=[];
  yardShade({ground:W.ground,box:(m,x,y,z,w,h,d)=>parts.push({x,y,z,w,h,d}),solid:(...p)=>hits.push(p)},upperWestY);
  assert.ok(parts.length*12<=150);
  const posts=parts.filter(p=>p.h>2),roof=parts.find(p=>p.w>2&&p.d>4);
  assert.ok(roof&&roof.x>254.5&&roof.x<256&&roof.z>-253&&roof.z<-251);
  assert.equal(posts.length,4);
  assert.deepEqual(hits,posts.map(p=>[p.x,p.z,p.w,p.d]));
  for(const {x,y,z,w,h,d} of parts){
    assert.ok(x-w/2>yardBox.x&&x+w/2<257.5);
    if(h>2)assert.ok(y<upperWestY&&Math.abs(roof.y-(y+h))<.1);
    else assert.ok(y-upperWestY>2.1);
  }
});

for(const compact of [true,false])test('bus pavement, paint and retaining wall, compact='+compact,()=>{
  const paint=[],wall=[],strip=[];
  let yard;
  academyWest({...W,tops,compact,box(){},solid(){},cyl(){},speck(){},
    patch(x,z,X,Z,res,draw,yo,rough,grass,level){
      const w=X-x,d=Z-z;
      const geometry=patchGeometry(x,z,X,Z,yo,level);
      assert.equal(geometry.attributes.position.count,4);
      assert.equal(geometry.index.count,6);
      const y=Math.fround(x===257.5?upperWestY:lowerWestY);
      assert.deepEqual(geometry.boundingBox.min.toArray(),[x,y,z]);
      assert.deepEqual(geometry.boundingBox.max.toArray(),[X,y,Z]);
      assert.deepEqual([...geometry.attributes.uv.array],[0,1,1,1,0,0,1,0]);
      const material={polygonOffset:true};
      if(x===257.5&&z===-286){
        yard={geometry,material};
        assert.ok(w*d*res**2<=1260*(compact?36:64));
        draw(new Proxy({},{get:()=>()=>{}}),w,d);
      }
      return {geometry,material};
    },
    buf:m=>({quad(a,b,c,d,n){
      if(m==='pave'&&n[1]===1&&a[0]===yardBox.x)strip.push([a,b,c,d]);
      if(m!=='plain')return;
      if(n[0]===-1&&a[0]===272.5)wall.push([a,b,c,d]);
      if(n[1]===1&&a[1]>upperWestY&&a[1]<upperWestY+.02&&a[2]>-286&&a[2]<-202&&a[0]<272.5)
        paint.push([a,b,c,d]);
    }})});
  assert.equal(yard.material.polygonOffset,false);
  const {index,attributes:{position:p}}=yard.geometry;
  assert.equal(index.count,6);
  let area=0;
  for(let i=0;i<6;i+=3){
    const [a,b,c]=index.array.slice(i,i+3);
    for(const v of [a,b,c])assert.ok(Math.abs(p.getY(v)-upperWestY)<.00001);
    area+=((p.getZ(b)-p.getZ(a))*(p.getX(c)-p.getX(a))-(p.getX(b)-p.getX(a))*(p.getZ(c)-p.getZ(a)))/2;
  }
  assert.equal(area,15*84);
  // The wall rises two metres to the walk and opens for each flight.
  assert.equal(wall.length,3);
  for(const [a,b,c] of wall)assert.ok(a[1]<upperWestY&&c[1]>classWalkY-.2&&b[2]>a[2]);
  for(const z of steps.at)assert.ok(wall.every(([a,b])=>b[2]<=z-steps.half||a[2]>=z+steps.half));
  // Pavement closes the strip between the lanes and the school fence.
  assert.ok(Math.abs(strip.reduce((s,[a,b,c])=>s+(b[2]-a[2])*(c[0]-b[0]),0)-(257.5-yardBox.x)*84)<1e-6);
  assert.equal(paint.filter(([a,b])=>b[2]-a[2]>80).length,3);
  const rungs=paint.filter(([a,,c])=>a[0]<259&&c[0]-a[0]>1);
  assert.ok(rungs.length>=10&&rungs.every(([a,,c])=>c[0]<260&&a[2]>-285&&c[2]<-267));
  for(const [a,,c] of paint){
    assert.ok(a[0]>=257.5&&c[0]<=272.5&&a[2]>-285&&c[2]<-203);
    for(let x=a[0];x<c[0];x+=.1)for(let z=a[2];z<c[2];z+=.1){
      assert.ok(!busContact(x,z,.15,true)&&!busContact(x,z,.15,false),'stripe crosses coach body');
    }
  }
});
