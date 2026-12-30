import {test} from 'node:test';
import assert from 'node:assert/strict';
import * as W from '../world.js';
import data from '../data/world.json' with {type:'json'};
import {speed20} from '../aqu-corner.js';
import {nineteenthCorner} from '../east-nineteenth-corner.js';

test('第十九街 sign and hydrant stay behind the footway and the grate clears the teeth',()=>{
  W.setData(data);W.prepRoads();
  const geometry={},walls=[],signs=[],estate=W.pts(data.estate[0]);
  let triangles=0;
  nineteenthCorner({...W,solid:(...p)=>walls.push(p),sign:(...p)=>signs.push(p),
    box(){triangles+=12},cyl(m,x,y,z,r,h,c,n){triangles+=4*n},
    buf:m=>geometry[m]??=new W.Buf()});
  assert.equal(signs.length,1);
  const [,x,,z,angle,,,style]=signs[0];
  assert.equal(style.draw,speed20);
  assert.ok(Math.sin(angle)<-.8&&Math.cos(angle)<0);
  assert.equal(walls.length,2);
  for(const [a,b,w,d] of walls){
    assert.ok(W.inside(estate,a,b)&&W.roadGap(a,b)>2.1+d/2);
    assert.ok(a+w/2<1312.8-.5&&b-d/2>87.8+.32);
  }
  assert.ok(x<1309&&z>88.2);
  assert.equal(geometry.kerb.ni,6);
  for(const [name,{P,nv,ni}] of Object.entries(geometry)){
    triangles+=ni/3;
    for(let j=0;j<nv;j++){
      const [X,Y,Z]=P.subarray(j*3,j*3+3);
      if(name==='kerb'){
        assert.ok(X>1308.3&&X<1309.2&&Z>85.38&&Z<86.05);
        assert.ok(Math.abs(Y-W.ground(X,Z)-.163)<.001);
      }else assert.ok(Z>88.1&&X<1311);
    }
  }
  assert.ok(triangles+2<=500,triangles);
});
