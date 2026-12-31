import test from 'node:test';
import assert from 'node:assert/strict';
import {Vector3} from '../lib/three.module.min.js';
import data from '../data/world.json' with {type:'json'};
import * as W from '../world.js';
import {shadeGarden} from '../horizon-shade.js';

W.setData(data);
W.prepRoads();

test('both parking faces have a swept field with the pale marks clear of the paint',()=>{
  const faces=[[],[]];
  let tris=0,samples=0;
  shadeGarden({...W,walls:[],solid(){},V:(...p)=>new Vector3(...p),
    ground(x,z){samples++;return W.ground(x,z)},
    beam(){tris+=12},box(){tris+=12},cyl(m,x,y,z,r,h,c,n){tris+=4*n},
    buf:m=>({quad(a,b,c,d,n,uv,rgb){
      tris+=2;
      if(m==='metal')faces[+(n[2]>0)].push({a,b,c,d,n,rgb});
    }})
  },[],()=>{});
  for(const face of faces){
    const bottom=Math.min(...face.map(t=>t.a[1]));
    const band=face.filter(t=>t.a[1]===bottom),marks=face.filter(t=>t.rgb[0]>.5);
    assert.equal(band.length,5);
    assert.equal(marks.length,4);
    for(let i=1;i<band.length;i++)assert.deepEqual(band[i-1].c,band[i].d);
    const rise=band.map(t=>t.c[1]-t.d[1]);
    assert.ok(rise[0]<rise[2]&&rise[2]>rise[4]&&rise.every(h=>h>0));
    const {n,a}=band[0];
    for(const mark of marks){
      const gap=new Vector3(...mark.a).sub(new Vector3(...a)).dot(new Vector3(...n));
      assert.ok(gap>.003&&gap<.005);
    }
  }
  assert.ok(samples<=1055);
  // Keep the intermediate crossfall row to preserve the pavement batch bounds.
  assert.ok(tris<=2472);
});
