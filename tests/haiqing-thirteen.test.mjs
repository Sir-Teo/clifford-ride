import test from 'node:test';
import assert from 'node:assert/strict';
import * as W from '../world.js';
import {fitHaiqing} from '../haiqing-site.js';
import {hupanEnv} from '../hupan-kit.js';
import {gardenFront} from '../haiqing-south-front.js';
import {entryLevels} from '../haiqing-south-entry.js';
import data from '../data/world.json' with {type:'json'};

W.setData(data);
W.prepRoads();
function front(index){
  const s=fitHaiqing(W.D.haiqing.sites[index],W.ground);
  const quads=[],boxes=[],fits=[],walls=[],batch=new W.Buf();
  const local=hupanEnv({...W,buf:()=>batch,box(){},fits,walls},s);
  gardenFront({...local,quad:(m,p,c)=>quads.push([m,p,c]),block:(...a)=>boxes.push(a)},s);
  return {s,quads,boxes,fits,walls};
}
const {s,quads,boxes,fits,walls}=front(6),b=s.depth/2;
const {gate,terrace}=entryLevels(s,W.ground);

test('the No. 13 condenser shelves fit between the paired canted bays on every upper level',()=>{
  assert.equal(s.lane.i,457);
  assert.equal(fits.length,10);
  const panes=quads.filter(([m])=>m==='dquPane').flatMap(([,ps])=>ps);
  const shelves=boxes.filter(([,,,,h,d])=>h===.083&&d===.45);
  assert.equal(shelves.length,10);
  for(const side of [-1,1])for(let f=1;f<=5;f++){
    const h=f*2.95;
    const support=shelves.find(([u,y])=>side*u>0&&y>h&&y<h+2);
    assert.ok(support);
    const [u,y,v,w,H,d]=support;
    assert.ok(v-d/2<=b&&v+d/2>b+.41);
    const [x,Y,z]=[s.x+s.fz*u+s.fx*(b+.011),s.base+y+H+.35,s.z-s.fx*u+s.fz*(b+.011)];
    assert.ok(fits.some(([k,X,T,Z])=>k===3&&Math.hypot(x-X,Y-T,z-Z)<.001));
    const bent=panes.filter(([p,t])=>p*side>0&&t>h&&t<h+2.95);
    assert.equal(bent.length,24);
    assert.ok(bent.every(([p])=>Math.abs(p-u)>w/2+.05));
    assert.ok(bent.some(([p])=>p>u)&&bent.some(([p])=>p<u));
  }
  const leaves=quads.filter(([m,p])=>m==='metal'&&p.every(([u,,v])=>Math.abs(u)>6.9&&v>b+.5)
    &&Math.abs(p[0][2]-p[1][2])>.19);
  assert.ok(leaves.some(([,p])=>p[0][0]<0)&&leaves.some(([,p])=>p[0][0]>0));
});

test('No. 13 has a west patio frame and two levels of rail covers, clear of the gate and the return',()=>{
  const stand=boxes.filter(([u,y,v,w,h,d])=>u<0&&y===terrace&&w===.059&&d===.053);
  assert.equal(stand.length,2);
  assert.ok(stand.every(([u,,v])=>v<gate-.21&&u< -3.1&&u> -s.width/2));
  const linen=quads.filter(([m])=>m==='cloth').flatMap(([,p])=>p);
  assert.ok(linen.every(([u,,v])=>Math.abs(u)>s.half&&v>b&&v<gate));
  assert.ok(linen.some(([u,h])=>u< -9&&h<2.5));
  for(const side of [1,-1])assert.ok(linen.some(([u,h])=>side*u>0&&h>11.8));
  const covers=quads.filter(([m,p])=>m==='white'&&p.every(([u,,v])=>u< -3.2&&v>b+1.552));
  for(const y of [3.71,5.58,6.91])assert.ok(covers.some(([,p])=>p.some(([,h])=>Math.abs(y-h)<.13)));
  assert.equal(walls.length,6);
  const neighbour=front(8);
  assert.equal(neighbour.fits.length,0);
  assert.ok(!neighbour.quads.some(([m])=>m==='cloth'));
});
