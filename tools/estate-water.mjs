// Isolate static water containment on the same centreline samples as
// estate-driving.cjs. No model, physics, or rendering cost is timed.
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {resolve} from 'node:path';
import * as W from '../world.js';
import data from '../data/world.json' with {type:'json'};
import {waterIndex} from '../navigation.js';
import {drivingStreet} from '../player-drive.js';

const html=readFileSync(resolve(process.env.ESTATE_DIR||'dist/estate','index.html'),'utf8');
const {r}=JSON.parse(html.split('const site=')[1].split(';\nconst $=')[0]);
W.setData(data);
W.prepRoads();
const waters=data.water.map(([y,p,holes])=>{
  const o=W.pts(p),xs=o.map(a=>a[0]),zs=o.map(a=>a[1]);
  return {o,y:y/100,h:holes.map(W.pts),b:[Math.min(...xs),Math.max(...xs),Math.min(...zs),Math.max(...zs)]};
});
const samples=[];
for(const road of W.roads)if(r[road.i].inside&&drivingStreet(road)){
  for(let d=2;d<road.len-2;d+=.75)samples.push(W.at(road,d));
}
const direct=(x,z)=>waters.some(w=>x>w.b[0]&&x<w.b[1]&&z>w.b[2]&&z<w.b[3]&&
  W.inside(w.o,x,z)&&!w.h.some(h=>W.inside(h,x,z)));
const lookup=waterIndex(waters,W.inside),indexed=(x,z)=>!!lookup(x,z);
function measure(f){
  const start=performance.now();
  let count=0;
  for(const p of samples)if(f(p[0],p[1]))count++;
  return [performance.now()-start,count];
}
const a=[],b=[];
for(const [x,z] of samples)assert.equal(indexed(x,z),direct(x,z));
for(let i=0;i<19;i++){
  const x=measure(i%2?direct:indexed),y=measure(i%2?indexed:direct);
  assert.equal(x[1],y[1]);
  if(i>3){
    a.push(i%2?x[0]:y[0]);
    b.push(i%2?y[0]:x[0]);
  }
}
const median=times=>times.sort((a,b)=>a-b)[times.length>>1];
console.log({size:samples.length,directMs:median(a),indexedMs:median(b),hits:measure(indexed)[1]});
