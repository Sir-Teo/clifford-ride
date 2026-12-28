import {test} from 'node:test';
import assert from 'node:assert/strict';
import {execFileSync} from 'node:child_process';
import {fileURLToPath} from 'node:url';
import {streetSky} from '../street-sky.js';

const {roofs}=JSON.parse(execFileSync(process.execPath,[
  fileURLToPath(new URL('../tools/survey-records.mjs',import.meta.url))
],{maxBuffer:4*1024*1024}));

function pixel({data,width,height},x,z){
  const u=Math.floor((.5+x/4920)*width),v=Math.floor((.5+z/3960)*height);
  assert.ok(u>=0&&v>=0&&u<width&&v<height);
  const i=2*(v*width+u);
  return [data[i],data[i]?224*data[i+1]/data[i]:0];
}

for(const compact of [true,false]){
  const profile=compact?'compact':'full';
  test(profile+' covers every assembled wall including the last 30 site roofs',()=>{
    assert.equal(roofs.length,5389);
    const field=streetSky(compact);
    field.add(roofs.slice(0,roofs.length-30));
    field.add(roofs,roofs.length-30);
    const image=field.finish();
    assert.ok(image.data.byteLength<=(compact?1.5:4.2)*1024**2);
    for(const {p,top,lo} of roofs){
      assert.ok(0<=lo&&lo<top&&top<=224);
      for(const [x,z] of p){
        const [density,altitude]=pixel(image,x,z);
        assert.ok(density>0&&altitude>0,`Missing wall at ${x},${z}`);
      }
    }
    // A two-stage build in app.js may have a different array offset.
    const single=streetSky(compact);
    single.add(roofs);
    assert.deepEqual(image.data,single.finish().data);
  });
  test(profile+' responds to wall length, road width and absolute height',()=>{
    const field=streetSky(compact);
    const wall=(x,z,top)=>({lo:top-12,top,p:[[x,z-30],[x+24,z-30],[x+24,z+30],[x,z+30]]});
    field.add([wall(5,0,23),wall(5,140,48),wall(-29,140,48),wall(5,300,23)]);
    const image=field.finish();
    const [single,h]=pixel(image,1,1),[pair,H]=pixel(image,1,141);
    assert.ok(pair>single&&single>0);
    assert.ok(Math.abs(h-23)<2&&Math.abs(H-48)<2);
    assert.equal(pixel(image,-40,1)[0],0);
    assert.equal(pixel(image,1,301)[0],single);
  });
}
