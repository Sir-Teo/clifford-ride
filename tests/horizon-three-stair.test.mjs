import test from 'node:test';
import assert from 'node:assert/strict';
import * as W from '../world.js';
import data from '../data/world.json' with {type:'json'};
import {threeGarden} from '../horizon-three.js';
import {upper} from '../horizon-three-plan.js';

W.setData(data);
W.prepRoads();

test('3座 tread edges meet every riser and the arcade without gaps or buried stair blocks',()=>{
  const {to,mid,half,stop}=upper;
  const steps=[],joints=[],lips=[];
  let triangles=0,samples=0;
  const buf=()=>({quad(a,b,c,d,n,uv,tint){
    triangles+=2;
    if(tint[0]!==.08)return;
    const [l,r]=[a,b].map(([x,,z])=>to(x,z));
    if(Math.abs((l[0]+r[0])/2-mid)>.001)return;
    (l[0]-r[0]>1?lips:joints).push([l[1],a[1],c[1]]);
  }});
  threeGarden({...W,walls:[],fits:[],V(){},solid(){},buf,
    ground(x,z){samples++;return W.ground(x,z)},
    box(m,x,y,z,w,h,d,c){
      triangles+=12;
      if(c==='#d1c0a7'){
        const [u,s]=to(x,z);
        assert.ok(Math.abs(u-mid)<.001&&w>2*half);
        steps.push([s-d/2,s+d/2,y+h]);
      }
    },
    beam(){triangles+=12},cyl(m,x,y,z,r,h,c,n){triangles+=4*n}
  },[]);
  assert.deepEqual([steps.length,lips.length,joints.length],[6,6,6]);
  for(const [i,[back,front,top]] of steps.entries()){
    assert.ok(Math.abs(front-(i?steps[i-1][0]:stop))<1e-6);
    assert.ok(Math.abs(lips[i][1]-top)<1e-6&&lips[i][0]>front);
    assert.ok(joints[i][0]>front&&joints[i][0]<lips[i][0]);
    assert.ok(joints[i][1]>=lips[i][2]);
    if(i)assert.ok(Math.abs(joints[i][2]-steps[i-1][2])<1e-6);
    if(i===5)assert.ok(back<=0&&back>-.05);
  }
  assert.ok(triangles<=3418&&samples<=701);
});
