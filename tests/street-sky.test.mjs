import {test} from 'node:test';
import assert from 'node:assert/strict';
import {execFileSync} from 'node:child_process';
import {fileURLToPath} from 'node:url';
import base from '../data/compact.json' with {type:'json'};
import {streetSky} from '../street-sky.js';

const {roofs}=JSON.parse(execFileSync(process.execPath,[
  fileURLToPath(new URL('../tools/survey-records.mjs',import.meta.url))
],{maxBuffer:4*1024*1024}));

// Site roofs are appended after the compact buildings. Inserting a new
// building changes absolute indices without moving the site on the map.
const sites=roofs.slice(base.length);
function atSite(x,z){
  const hits=sites.filter(({p})=>Math.hypot((p[0][0]+p[2][0])/2-x,(p[0][1]+p[2][1])/2-z)<.001);
  assert.equal(hits.length,1,'Expected a unique site at '+[x,z]);
  return hits[0];
}

function pixel({data,width,height},x,z){
  const u=Math.floor((.5+x/4920)*width),v=Math.floor((.5+z/3960)*height);
  assert.ok(u>=0&&v>=0&&u<width&&v<height);
  const i=2*(v*width+u);
  return [data[i],data[i]?224*data[i+1]/data[i]:0];
}

test('the 学院路 louvred block uses the four wall corners in both lighting passes',()=>{
  const {p,lo,top}=atSite(221.073,282.4665);
  assert.deepEqual(p,[[215.736,271.02],[226.41,271.02],[226.41,293.913],[215.736,293.913]]);
  assert.ok(Math.abs(lo-26.865)<.001&&Math.abs(top-35.994)<.001);
});

test('the one-storey 湖景二十六街 shop casts its own low wall shadow',()=>{
  const {p,lo,top,floors}=atSite(-58.8,128.15);
  assert.deepEqual(p,[[-67.9,119.4],[-49.7,119.4],[-49.7,136.9],[-67.9,136.9]]);
  assert.equal(floors,1);
  assert.ok(Math.abs(top-lo-5.14)<.001);
});

test('the clinic, lake galleries, shelter, cabin, two WCs and road 14 building keep their surveyed centres',()=>{
  const expected=[[-463.7,-690.91,7.89],[534,833,8.87],[588,790,8.87],[555,824,8.87],
    [437.5,818.5,10.07],[554.7,480.3,4.1],[530,512.15,4.45],[530,521.75,4.45],[-953.8,234.6,11.48]];
  for(const [x,z,h] of expected){
    const {lo,top,floors}=atSite(x,z);
    assert.equal(floors,1);
    assert.ok(Math.abs(top-lo-h)<.001);
  }
});

for(const compact of [true,false]){
  const profile=compact?'compact':'full';
  test(profile+' covers every assembled wall including the last 49 site roofs',()=>{
    assert.equal(sites.length,49);
    const field=streetSky(compact);
    field.add(roofs.slice(0,base.length));
    field.add(roofs,base.length);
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
