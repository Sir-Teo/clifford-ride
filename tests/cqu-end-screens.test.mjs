import test from 'node:test';
import assert from 'node:assert/strict';
import {endScreens} from '../cqu-end-screens.js';

test('the two leaf outlines and recessed opening only face 福华路 at strip 20',()=>{
  for(const n of [18,19,20]){
    const faces=[],boxes=[],fits=[];
    const site={buf:m=>{assert.equal(m,'metal');return {quad:(...p)=>faces.push(p)}},
      lin:x=>x,box:(...p)=>boxes.push(p),fits};
    const row=z=>({p:[null,[595.9,z]],base:32});
    endScreens(site,{n,north:row(233.57),south:row(236.77)},()=>596.47);
    assert.equal(faces.length,n===20?21:0);
    assert.equal(fits.length,n===19?2:0);
    assert.equal(boxes.filter(([,x,,,w,h,d])=>w===.052&&h===.04&&d>3).length,n===19?1:0);
    if(n!==20)continue;
    const opening=faces.pop();
    assert.ok(opening[0][0]<596.4&&opening[0][2]>236.6);
    const motifs=new Set();
    for(const [a,b,c,d,normal] of faces){
      assert.deepEqual(normal,[1,0,0]);
      assert.ok((b[1]-a[1])*(c[2]-a[2])>(c[1]-a[1])*(b[2]-a[2]));
      for(const [x,y,z] of [a,b,c,d]){
        assert.ok(x>596.47&&x<596.49&&y>35.23&&y<35.65);
        const centre=z<235.3?234.85:235.81;
        assert.ok(Math.abs(z-centre)<.33);
        motifs.add(centre);
      }
    }
    assert.equal(motifs.size,2);
  }
});
