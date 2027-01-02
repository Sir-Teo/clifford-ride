import assert from 'node:assert/strict';
import test from 'node:test';
import * as W from '../world.js';
import data from '../data/world.json' with {type:'json'};
import {lakeFootway} from '../lake-footways.js';
import {lakeDirections,northPaving} from '../lake-north.js';
import {kerbShift} from '../funing-walk.js';
import {inner} from '../lake-bend-plan.js';
import {segmentDistance} from '../navigation.js';
import {inOpening,walkAt} from '../lake-drive-plan.js';

W.setData(data);
W.prepRoads();
const estate=W.pts(data.estate[0]);

for(const i of [5,620,621,461])test('Both walks on '+i+' stay inside Clifford',()=>{
  const road=W.roads[i];
  for(const side of [-1,1]){
    let last;
    for(let d=5;d<=road.len-5;d+=.07){
      const [x,z,u,v]=W.at(road,d);
      const {offset,mix,turn}=lakeFootway(road,d,side,z);
      const t=5.75+(offset-5.75)*mix;
      // The park walk of the north leg passes behind the parking bay.
      assert.ok(t>=3.46&&t<=(i===620&&d>200&&side<0?12.2:10.5));
      if(i===620&&d>=268&&d<=620&&side<0){
        const k=kerbShift(road,d,t*side),X=x-v*t*side+u*k,Z=z+u*t*side+v*k;
        assert.ok(walkAt(X,Z,-.15)||inner.some((p,k)=>k&&segmentDistance(X,Z,inner[k-1],p)<.45),[d,X,Z].join());
      }
      if(last)assert.ok(Math.abs(last-t)<.09,[i,d,t,last].join());
      last=t;
      for(const k of [-1,1]){
        const X=x-v*(t*side+k*turn)+k*.42*u,Z=z+u*(t*side+k*turn)+k*.42*v;
        assert.ok(W.inside(estate,X,Z),[i,d,X,Z].join());
      }
    }
  }
});

test('North entrance mirror, direction board and two path notices stay west of the plan and off the paving',()=>{
  const buffers={},walls=[],mats={};
  lakeDirections({...W,walls,mats,box(){},buf:key=>buffers[key]??=new W.Buf()});
  assert.equal(walls.length,4);
  // The mirror and the board stand between the kerb and the worn walk.
  for(const [x,z] of walls)assert.ok((z<377?!walkAt(x,z,.3)&&!inOpening(x,z,.3):x<410&&!northPaving(x,z,.75))&&W.inside(estate,x,z));
  assert.equal(buffers.shadeMirror.ni/3,80);
  assert.ok(mats.shadeMirror.metalness>.9);
  const B=buffers.plain;
  assert.equal(B.ni/3,30+2*(10+2+13));
  // Sky, reflection, two banks and the pale feature use three depths.
  const layers=[];
  for(let i=0;i<B.nv;i+=4){
    const [x,y,z]=B.P.subarray(3*i,3*i+3);
    if(Math.abs(x-413.5)>.51||Math.abs(z-376.3)>.06||y-W.ground(413.5,376.3)<2.15)continue;
    layers.push(Math.round((376.3-z)*1000));
    for(let j=i;j<i+4;j++)assert.ok(B.P[3*j+1]<W.ground(413.5,376.3)+.15+2.43);
  }
  assert.deepEqual(layers,[42,46,50,50,50]);
  const notices=walls.filter(([x,z])=>z>380);
  assert.equal(notices.length,2);
  for(const [u,z,U] of notices){
    const x=(u+U)*.5,tall=x>408;
    const marks=[];
    for(let i=0;i<B.nv;i++){
      const X=B.P[i*3],Z=B.P[i*3+2];
      if(Math.abs(X-x)>.51||Math.abs(Z-z)>.05)continue;
      assert.ok(Z<z&&W.inside(estate,X,Z)&&!northPaving(X,Z,1));
      marks.push(B.P[i*3+1]-W.ground(x,z));
    }
    assert.equal(marks.length,tall?36:64);
    assert.ok(Math.min(...marks)>.9&&Math.max(...marks)<(tall?1.83:1.4));
  }
});
