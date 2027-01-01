import test from 'node:test';
import assert from 'node:assert/strict';
import * as W from '../world.js';
import data from '../data/world.json' with {type:'json'};
import tops from '../data/compact.json' with {type:'json'};
import {fieldGalleryNorth,northGalleryLift} from '../field-gallery-north.js';
import {academyLift} from '../academy-site.js';
import {makeAcademyHall} from '../academy-hall.js';

W.setData(data);
W.prepRoads();

test('field gate, west turn and court canopy make one clear passage to International',()=>{
  const floors=[],roof=[],walls=[],gym=tops.filter(t=>t.academy===5773);
  const scene={...W,tops:gym,solid:(...wall)=>walls.push(wall),box(){},sign(){},patch(){},cyl(){}};
  makeAcademyHall({...scene,mats:{},buf:()=>({quad(){}})});
  const existing=walls.length;
  fieldGalleryNorth({...scene,buf:m=>({quad(a,b,c,d,n){
    if(m==='pave')floors.push([a,b,c,d]);
    else if(n[1]<0)roof.push([a,b,c,d]);
  }})});
  // Leave the older crossing from the field trees to the gate open.
  for(const [x,z,w,h] of walls.slice(existing))
    assert.ok(Math.max(337.55-x-w/2,x-352.5-w/2,Math.abs(z+396.8)-h/2)>.72);
  assert.equal(floors.length,2);
  for(const [a,b,c,d] of floors)for(const [u,v,w] of [[a,b,c],[a,c,d]]){
    const [x,y,z]=u.map((q,j)=>(q+v[j]+w[j])/3);
    assert.ok(Math.abs(y-W.ground(x,z)-northGalleryLift(x,z,W.ground))<1e-5);
  }
  const path=[[352.5,-404],[352.5,-392.2],[336.96,-392.2],[336.96,-327]];
  let last;
  for(let i=1;i<path.length;i++){
    const [a,b]=path[i-1],[c,d]=path[i],n=Math.ceil(Math.hypot(c-a,d-b)*10);
    for(let j=0;j<=n;j++){
      const x=a+(c-a)*j/n,z=b+(d-b)*j/n;
      for(const [u,v,w,h] of walls)
        assert.ok(Math.max(Math.abs(x-u)-w/2,Math.abs(z-v)-h/2)>.72,[x,z,u,v]);
      const y=W.ground(x,z)+(northGalleryLift(x,z,W.ground)||academyLift(x,z,W.ground));
      const run=roof.find(([p,q,r])=>x>=p[0]&&x<=q[0]&&z>=p[2]&&z<=r[2]);
      let head=gym[0].lo+3.373;
      if(run){
        const [p,,r]=run;
        head=p[1]+(r[1]-p[1])*(z-p[2])/(r[2]-p[2]);
      }else assert.ok(z>=-390.15&&z<=-337);
      assert.ok(head-y>3.1,[x,z,y,head]);
      if(last!=null)assert.ok(Math.abs(last-y)<.04,[x,z,last,y]);
      last=y;
    }
  }
  assert.equal(northGalleryLift(352.5,-401,W.ground),0);
  assert.equal(northGalleryLift(336.96,-339,W.ground),0);
});
