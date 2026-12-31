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
    if(Math.abs(x+79)<1&&Math.abs(z-127)<2&&Math.abs(z-127)>1.7)canopy.push(y-top);
  }
  assert.ok(Math.min(...canopy)>2.18&&Math.max(...canopy)>2.63);
  assert.ok((metal.ni+lane.ni+paper.ni)/3+12*boxes.length+signs.length*2<=494);
});

test('the rolled cover has separated skins, two silver seams and a clear walk beneath',()=>{
  const base=W.ground(-79,127)+.14;
  const points=Array.from({length:metal.nv},(_,i)=>metal.P.slice(i*3,i*3+3));
  const has=(u,h,v)=>points.some(([x,y,z])=>Math.hypot(x+79-u,y-base-h,z-127-v)<.00002);
  for(let i=-3;i<=3;i++){
    const u=.97*i/3,h=2.65-.35*(i/3)**2;
    for(const s of [-1,1]){
      assert.ok(has(u,h,s*1.72)&&has(u,h-.045,s*1.72));
      assert.ok(has(u,h+.01,s*.539)&&has(u,h+.01,s*.581));
    }
  }
  for(const side of [-1,1])for(const end of [-1,1]){
    assert.ok(has(.4*side+.0325,-.1,1.53*end+.0325));
    assert.ok(has(.4*side+.0325,2.55,1.53*end+.0325));
  }
});

test('the capped west notice case clears the reader and the metal backing',()=>{
  const base=W.ground(-79,127)+.14;
  assert.equal(paper.ni/3,60);
  const depths=new Set();
  for(let i=0;i<paper.nv;i++){
    const [x,y,z]=paper.P.slice(3*i,3*i+3);
    assert.ok(x< -79.77&&x> -79.805&&Math.abs(z-125)<.671&&y-base>.62&&y-base<1.57);
    if(y-base<1.5)assert.ok(Math.abs(z-125)<.655);
    depths.add(Math.round(x*1000));
  }
  assert.equal(depths.size,6);
});

test('both end ties meet the posts and the centre sheet overlaps the blue backing',()=>{
  const base=W.ground(-79,127)+.14;
  const has=(b,u,h,v)=>{
    for(let i=0;i<b.nv;i++){
      const [x,y,z]=b.P.subarray(i*3,i*3+3);
      if(Math.hypot(x+79-u,y-base-h,z-127-v)<.00002)return true;
    }
    return false;
  };
  for(const end of [-1,1])for(const side of [-1,1]){
    assert.ok(has(metal,side*.4,1.94,end*1.53)&&has(metal,side*.4,2.01,end*1.53));
  }
  assert.ok(has(paper,-.791,.919,-2.161)&&has(paper,-.791,1.445,-1.696));
  for(const s of [-1,1])assert.ok(has(paper,-.786,1.567,-2+s*.67));
});

test('the rolled canopy shares its crown and every frame face winds outward',()=>{
  const {P,N,I,nv,ni}=metal,base=W.ground(-79,127)+.14;
  const crown=[];
  for(let i=0;i<nv;i++){
    const [x,y,z]=P.slice(i*3,i*3+3);
    if(Math.abs(x+79)<1&&Math.abs(z-127)<1.73&&y-base>2.17&&N[4*i+1]){
      crown.push(i);
      const slope=.7*(x+79)/.97**2;
      assert.ok(Math.abs(N[4*i]-slope*N[4*i+1])<1);
    }
  }
  assert.equal(crown.length,4*7*2); // Two skins and two seams.
  for(let j=0;j<ni;j+=3){
    const [a,b,c]=I.slice(j,j+3);
    if(Math.abs(P[3*a]+79)>1)continue;
    const delta=k=>[0,1,2].map(i=>P[3*k+i]-P[3*a+i]);
    const [x,y,z]=delta(b),[u,v,w]=delta(c);
    assert.ok((y*w-z*v)*N[4*a]+(z*u-x*w)*N[4*a+1]+(x*v-y*u)*N[4*a+2]>0);
  }
});
