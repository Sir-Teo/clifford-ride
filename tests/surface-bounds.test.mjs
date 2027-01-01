// The walking height skips paving outside a coarse box around the player.
// A box smaller than its paving lets feet sink through the finished surface.
import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import * as W from '../world.js';
import data from '../data/world.json' with {type:'json'};
import {fuhuaWalk} from '../fuhua-courts.js';
import {passageLift} from '../lakeview-passage.js';

W.setData(data);W.prepRoads();
const source=readFileSync(new URL('../app.js',import.meta.url),'utf8');
const surface=source.slice(source.indexOf('const surf=(x,z)=>{'),source.indexOf("performance.mark('I-surf')"));

// Collect the numeric limits on a call, e.g. x>500&&x<1200&&z<300, along
// with those of the blocks around it. An else block reverses its test.
const limits=text=>[...text.matchAll(/([xz])([<>])=? ?(-?\d+)/g)].map(([,axis,side,limit])=>({axis,side,limit:+limit}));
const reverse=list=>{
  assert.equal(list.length,1);
  return list.map(t=>({...t,side:t.side==='<'?'>':'<'}));
};
const lines=surface.split('\n'),depth=line=>line.search(/\S/);
function boxes(call){
  const rows=lines.flatMap((line,i)=>line.includes(call)?[i]:[]);
  assert.ok(rows.length,call);
  return rows.map(i=>{
    const box=limits(lines[i].slice(0,lines[i].indexOf(call)));
    let level=depth(lines[i]),other=false;
    for(let j=i-1;j>0&&level>2;j--){
      const at=depth(lines[j]);
      if(at>level||at===level&&!other||at<0)continue;
      if(lines[j].trim()==='}else{'){level=at;other=true;continue}
      if(!lines[j].trim().startsWith('if('))continue;
      const test=limits(lines[j]);
      box.push(...other?reverse(test):test);
      level=at;other=false;
    }
    return box;
  });
}
const covers=(box,x,z)=>box.every(({axis,side,limit})=>{
  const value=axis==='x'?x:z;
  return side==='<'?value<limit:value>limit;
});

for(const [name,call,lift,[x0,x1,z0,z1]] of [
  ['both Fuhua Road court walks','fuhuaLift(x,z)',fuhuaWalk(W),[590,615,-535,300]],
  ['all three Lake View garden walks','passageLift(x,z)',passageLift,[215,240,430,760]],
])test(name+' stay underfoot along their whole length',()=>{
  const regions=boxes(call),missed=[];
  let paved=0;
  for(let x=x0;x<=x1;x+=.25)for(let z=z0;z<=z1;z+=.5)if(lift(x,z)>0){
    paved++;
    // Zero belongs to neither half of the height lookup in this check.
    if(z&&!regions.some(box=>covers(box,x,z)))missed.push([x,z]);
  }
  assert.ok(paved>100,paved);
  assert.deepEqual(missed.slice(0,4),[],missed.length+' of '+paved+' paved samples fall through');
});
