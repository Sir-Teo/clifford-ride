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

test('the two pale transom strips sit between the glazing and grille of all four bays',()=>{
  const parts=[];
  galleryFront((x,z,y,w,d,h,c,m)=>parts.push({x,z,y,w,d,h,c,m}),true,16);
  const glass=parts.filter(q=>q.m==='foyer'&&q.w>3);
  const piers=parts.filter(q=>q.w===.35);
  const strips=parts.filter(q=>q.c==='#e0d19c');
  const rails=parts.filter(q=>q.m==='metal'&&q.w>16);
  assert.equal(glass.length,4);
  assert.equal(piers.length,4);
  assert.equal(strips.length,2);
  assert.equal(rails.length,4);
  assert.equal(parts.length,58);
  for(const [i,g] of glass.entries()){
    const p=piers[i];
    assert.ok(Math.abs(g.x+g.w/2-(p.x-p.w/2))<1e-6);
    for(const q of [...strips,...rails]){
      assert.ok(q.x-q.w/2<=g.x-g.w/2+1e-6&&q.x+q.w/2>=g.x+g.w/2-1e-6);
      assert.ok(q.z+q.d/2<p.z+p.d/2&&q.z+q.d/2>g.z+g.d/2);
    }
    const bars=parts.filter(q=>q.m==='metal'&&q.w<.1&&Math.abs(q.x-g.x)<g.w/2);
    assert.equal(bars.length,7);
    for(const [j,q] of strips.entries()){
      assert.ok(q.y>rails[j+1].y+rails[j+1].h&&q.y+q.h<rails[j+2].y);
      for(const b of bars)assert.ok(q.z+q.d/2<b.z+b.d/2);
    }
  }
});
