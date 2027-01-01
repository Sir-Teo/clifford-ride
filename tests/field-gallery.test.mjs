import test from 'node:test';
import assert from 'node:assert/strict';
import * as W from '../world.js';
import data from '../data/world.json' with {type:'json'};
import tops from '../data/compact.json' with {type:'json'};
import {fieldWalk} from '../academy-entrance-plan.js';
import {fieldGallery} from '../field-gallery.js';
import {academyLift} from '../academy-site.js';

W.setData(data);
W.prepRoads();

test('gallery pillars clear the mapped walk and the pool, theatre and lawn crossings',()=>{
  const walls=[],batch=new W.Buf();
  let triangles=0;
  fieldGallery({...W,tops,solid:(...s)=>walls.push(s),buf:()=>batch,
    box:(m,x,y,z,w,h,d)=>{
      assert.ok(Number.isFinite(x+y+z+w+h+d)&&w>0&&h>0&&d>0);
      triangles+=12;
    },
    cyl:(m,x,y,z,r,h,c,n)=>{
      assert.ok(Number.isFinite(x+y+z+r+h)&&h>0);
      triangles+=4*n;
    }});
  triangles+=batch.ni/3;
  assert.ok(triangles<4500,triangles+' triangles');
  const check=(path,paved)=>{
    for(let i=1;i<path.length;i++){
      const [a,b]=path[i-1],[c,d]=path[i],n=Math.ceil(Math.hypot(a-c,b-d)*10);
      for(let j=0;j<=n;j++){
        const x=a+(c-a)*j/n,z=b+(d-b)*j/n;
        if(paved)assert.ok(academyLift(x,z,W.ground)>0,String([x,z]));
        for(const [u,v,w,h] of walls)
          assert.ok(Math.max(Math.abs(x-u)-w/2,Math.abs(z-v)-h/2)>.55,String([x,z,u,v]));
      }
    }
  };
  check(fieldWalk.slice(1),true);
  check([[339.2,-267.45],[346,-267.45]]);
  check([[328,-153.28],[340.65,-153.28]]);
  check([[335,-127.3],[340.4,-127.3]]);
});
