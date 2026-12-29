import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import * as W from '../world.js';
import {roadIndex,seg} from '../navigation.js';
import {signSites} from '../street-signs.js';
import {hujingShelter} from '../hujing-shelter.js';

W.setData(JSON.parse(readFileSync(new URL('../data/world.json',import.meta.url))));
W.prepRoads();
const r=W.roads[652],{roadH}=roadIndex(W.roads);
const signs=[],solids=[],boxes=[],lane=new W.Buf(),metal=new W.Buf(),paper=new W.Buf();
hujingShelter({...W,buf:(m,x,z)=>m==='metal'?metal:z<120?lane:paper,sign:(...p)=>signs.push(p),
  solid:(...p)=>solids.push(p),box:(...p)=>boxes.push(p)});

test('the turquoise 26 plate replaces only the standard west blade',()=>{
  const sites=signSites([r],roadH);
  assert.equal(sites.length,2);
  assert.ok(sites[1].x>100&&!sites[1].meadows);
  assert.ok(sites[0].meadows&&sites[0].x<0);
  assert.ok(solids.some(([x,z])=>x===sites[0].x&&z===sites[0].z));
  assert.equal(signs.length,1);
  const words=[];
  signs[0][7].draw({scale(){},fillRect(){},fillText:s=>words.push(s)},240,160);
  assert.deepEqual(words,['湖景','26','LAKE VIEW','STREET','街']);
  assert.ok(signSites([{...r,i:654}],roadH).every(s=>!s.meadows));
});

test('rubber blocks crest 3 cm above 652 and stay within both kerbs',()=>{
  assert.equal(lane.ni/3,80);
  let peak=0;
  for(let i=0;i<lane.nv;i++){
    const [x,y,z]=lane.P.slice(i*3,i*3+3);
    assert.ok(Math.abs(x+77)<.25);
    assert.ok(seg(x,z,...r.p)[0]<r.w/2-.1);
    peak=Math.max(peak,y-W.ground(x,z)-W.roadY(r.c));
  }
  assert.ok(Math.abs(peak-.03)<.0001);
});

test('two pairs of posts leave a clear path between cars and shop',()=>{
  assert.equal(solids.filter(([x])=>Math.abs(x+79)<.45).length,4);
  for(const [x,z,w,d] of solids){
    assert.ok(Math.abs(z-127)-d/2>1.28);
    assert.ok(seg(x,z,...r.p)[0]-Math.hypot(w,d)/2>r.w/2+.8);
  }
  const top=W.ground(-79,127)+.14;
  const canopy=[];
  for(let i=0;i<metal.nv;i++){
    const [x,y,z]=metal.P.slice(3*i,3*i+3);
    if(Math.abs(x+79)<1&&Math.abs(z-127)<2)canopy.push(y-top);
  }
  assert.ok(Math.min(...canopy)>2.18&&Math.max(...canopy)>2.63);
  assert.ok((metal.ni+lane.ni+paper.ni)/3+12*boxes.length+signs.length*2<=510);
});
