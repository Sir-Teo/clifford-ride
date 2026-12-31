import test from 'node:test';
import assert from 'node:assert/strict';
import {endScreens} from '../cqu-end-screens.js';

test('the infill meets the level sill and inclined roof on 18 and 20, keeping the fans open on 19',()=>{
  for(const n of [18,19,20]){
    const faces=[],boxes=[],fits=[];
    const site={buf:m=>{assert.equal(m,'metal');return {quad:(...p)=>faces.push(p)}},
      lin:x=>x,box:(...p)=>boxes.push(p),fits};
    const row=z=>({p:[null,[595.9,z]],base:32});
    endScreens(site,{n,north:row(233.57),south:row(236.77)},()=>596.47);
    assert.equal(faces.length,n===20?26:n===18?1:0);
    assert.equal(fits.length,n===19?2:0);
    assert.equal(boxes.filter(([,x,,,w,h,d])=>w===.052&&h===.04&&d>3).length,n===19?1:0);
    if(n===19)continue;
    const panels=faces.filter(q=>q[6]===(n===20?'#a0aaa0':'#494345'));
    assert.equal(panels.length,n===20?2:1);
    for(const [a,b,c,d] of panels){
      assert.equal(a[1],b[1]);
      for(const [x,y,z] of [c,d]){
        assert.ok(Math.abs(y-35.004-1.016-(z-235.17)*.142)<.001);
        assert.ok(x<596.42);
      }
    }
    assert.ok(Math.abs(panels[0][0][1]-35.004)<.001);
    if(n!==20)continue;
    const opening=faces.find(q=>q[6]==='#454843');
    assert.ok(opening[0][0]<panels[0][0][0]-.1&&opening[0][2]>236.6);
    assert.equal(opening[3][1],panels[1][0][1]);
    assert.equal(opening[1][2],panels[0][0][2]);
    const leaves=faces.filter(q=>q[0][0]>596.47&&q[0][1]<35.65);
    assert.equal(leaves.length,20);
    const motifs=new Set();
    for(const [a,b,c,d,normal] of leaves){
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
