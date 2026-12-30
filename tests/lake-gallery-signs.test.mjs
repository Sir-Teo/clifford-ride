import assert from 'node:assert/strict';
import test from 'node:test';
import {galleryFront} from '../lake-gallery.js';

test('the west lake shop keeps its four marks inside one round panel at both resolutions',()=>{
  for(const size of [25,196]){
    const arcs=[],labels=[],panels=[];
    galleryFront(()=>{},true,16,(...args)=>panels.push(args),534,18,833,.18);
    assert.equal(panels.length,1);
    panels[0].at(-1).draw({
      beginPath(){},arc(...args){arcs.push(args)},stroke(){},fill(){},
      fillText(...args){labels.push(args)}
    },size,size);
    assert.deepEqual(labels.map(a=>a[0]),['你','我','他','24']);
    assert.equal(labels[0][2],labels[2][2]);
    assert.ok(labels[1][2]<labels[0][2]&&labels[3][2]>labels[0][2]);
    for(const [x,y,r] of arcs)assert.ok(x-r>0&&x+r<size&&y-r>0&&y+r<size);
    assert.equal(arcs.length,3);
  }
});
