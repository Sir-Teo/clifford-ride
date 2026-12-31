import test from 'node:test';
import assert from 'node:assert/strict';
import * as W from '../world.js';
import {luyiSiteIndex} from '../luyi-site.js';
import {luyiDoors} from '../luyi-doors.js';
import {nineProfile} from '../luyi-nine.js';
import d from '../data/world.json' with {type:'json'};

W.setData(d);
W.prepRoads();
test('348 terrace doors have 322 gables, fanlights and terrain-following approaches',()=>{
  const tops=[...luyiSiteIndex(d,W).values()].map(luyi=>({luyi}));
  tops.push({}, {luyi:{type:'pair',door:{}}});
  const boxes=[],faces=[],vertices=[],triangles=[],panes=[];
  const buf=m=>({get nv(){return vertices.length},quad:(...args)=>faces.push([m,...args]),
    v:(...args)=>{
      if(m==='lobbyGlass')panes.push(args);
      vertices.push(args);
    },tri:(...args)=>triangles.push(args)});
  luyiDoors(tops,{ground:W.ground,box:(...args)=>boxes.push(args),buf});
  assert.equal(boxes.filter(([m])=>m==='lobbyGlass').length,348);
  assert.equal(faces.filter(([m])=>m==='tile').length,322*2);
  assert.equal(panes.length,322*9);
  assert.equal(triangles.length,322*(7+3)); // pane and pediment
  for(let i=0;i<panes.length;i+=9){
    const [right,left]=[panes[i],panes[i+8]],rise=panes[i+4][1]-right[1];
    const width=Math.hypot(right[0]-left[0],right[2]-left[2]);
    assert.ok(Math.abs(rise-.465*width)<1e-6);
    for(const [x,y,z,,,,u,v] of panes.slice(i,i+9)){
      // Continuous planar projection inside the wash above the lobby doors.
      const offset=Math.hypot(x-left[0],z-left[2])/width;
      assert.ok(Math.abs(u-(.2+.6*offset))<1e-6);
      assert.ok(Math.abs(v-(.85+.14*(y-right[1])/rise))<1e-6);
    }
  }
  for(const [,x,y,z,w,h,d,,angle] of boxes){
    assert.ok([x,y,z,w,h,d,angle].every(Number.isFinite)&&w>0&&h>0&&d>0);
    for(const s of [-w/2,w/2])for(const t of [-d/2,d/2])
      assert.ok(W.roadGap(x+s*Math.cos(angle)+t*Math.sin(angle),z-s*Math.sin(angle)+t*Math.cos(angle))>.2);
  }
  const check=(A,B,C,N)=>{
    const [x,y,z]=B.map((v,i)=>v-A[i]),[u,v,w]=C.map((v,i)=>v-A[i]);
    assert.ok((y*w-z*v)*N[0]+(z*u-x*w)*N[1]+(x*v-y*u)*N[2]>0);
  };
  const raised=new Set(),eighth=nineProfile(590);
  for(const [m,A,B,C,D,N] of faces){
    check(A,B,C,N);
    if(m!=='pave')continue;
    // Only the final edge of the 20 northern 八街 ramps meets the lane.
    const end=Math.abs(C[1]-W.ground(C[0],C[2])-.14)<1e-6;
    if(end){
      const x=(C[0]+D[0])/2,z=(C[2]+D[2])/2;
      const door=eighth.north.find(u=>Math.abs(u-x)<.36);
      assert.ok(door!==undefined&&W.roadGap(x,z)<0);
      assert.ok(!raised.has(door));
      raised.add(door);
    }
    for(const q of [A,B,C,D]){
      const [x,y,z]=q,lip=end&&(q===C||q===D),h=lip?.14:.055;
      if(lip)assert.ok(Math.abs(W.roadGap(x,z-.1))<.015,[x,z].join());
      assert.ok(Math.abs(y-W.ground(x,z)-h)<1e-6);
    }
  }
  assert.equal(raised.size,20);
  for(const [i,j,k] of triangles)check(vertices[i],vertices[j],vertices[k],vertices[i].slice(3,6));
  assert.ok(12*boxes.length+2*faces.length+triangles.length<70000);
});
