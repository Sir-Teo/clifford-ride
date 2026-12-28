import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {diewuSite,isDiewuBlock,louvredEnd} from '../diewu-site.js';
import {pts,inside} from '../world.js';

const read=path=>JSON.parse(readFileSync(new URL(path,import.meta.url)));
const {buildings,zones,roads}=read('../data/world.json');
const {osm}=read('../docs/footprint-sources.json');
const district=pts(zones.find(([name])=>name==='祈福新邨康怡居')[3]);
const matched=buildings.flatMap((b,i)=>isDiewuBlock(b)?[i]:[]);

test('all and only the 160 mapped zone 7 blocks match across the full export',()=>{
  const source=osm.filter(row=>row[6]===7);
  assert.equal(source.length,160);
  const ends=buildings.flatMap((b,i)=>louvredEnd(b)?[i]:[]);
  assert.deepEqual(ends,[966,993,1062,1063]);
  const all=[...matched,...ends].sort((a,b)=>a-b);
  assert.deepEqual(all,source.map(row=>row[0]));
  assert.ok(source.every(row=>row[7]===6&&row[8]==='4'&&row[9]==='differ'));
  const inZone=buildings.flatMap((b,i)=>{
    const p=pts(b[4]);
    const mean=k=>p.reduce((sum,v)=>sum+v[k],0)/p.length;
    return b[0]===1&&inside(district,mean(0),mean(1))?[i]:[];
  });
  assert.deepEqual(all,inZone);
  const sites=matched.map(i=>diewuSite(buildings[i]));
  assert.equal(sites.filter(s=>s.side==='north'&&s.group==='diewu').length,66);
  assert.equal(sites.filter(s=>s.side==='south'&&s.group==='kangyi').length,90);
  assert.equal(sites.filter(s=>s.cz<130&&s.group==='diewu').length,8);
  for(const [key,n] of Object.entries({rect:0,twin:45,notched:43,deep:41,wide:27}))
    assert.equal(sites.filter(s=>s.shape===key).length,n);
  assert.equal(sites.filter(s=>s.frontEdges.length===2&&s.shape==='twin').length,14);
});

test('each frontage faces its mapped lane, including curved and unnamed approaches',()=>{
  const counts=new Map();
  const rings=buildings.map(b=>pts(b[4])).filter(p=>p.some(([x,z])=>x>-500&&x<-130&&z>60&&z<880));
  const seventh=pts(roads.find(r=>r[4]==='蝶舞七街')[5]).map(p=>p[1]);
  for(const index of matched){
    const b=buildings[index],p=pts(b[4]);
    if(p.reduce((sum,[x,z],i)=>{
      const [u,v]=p[(i+1)%p.length];
      return sum+x*v-u*z;
    },0)>0)p.reverse();
    const site=diewuSite(b);
    assert.ok(p.every(([,z])=>site.side==='north'?z<Math.min(...seventh):z>Math.max(...seventh)));
    const {frontEdges,frontEdge,street,roadIndex}=site;
    assert.equal(frontEdge,frontEdges[0]);
    const r=roads[roadIndex],path=pts(r[5]);
    assert.equal(street,r[4]||null);
    counts.set(street,(counts.get(street)||0)+1);
    for(const i of frontEdges){
      const [x,z]=p[i],[u,v]=p[(i+1)%p.length],w=Math.hypot(u-x,v-z);
      const dx=(u-x)/w,dz=(v-z)/w;
      if(i===frontEdge){
        assert.equal(site.width,w);
        assert.equal(site.dx,dx);
        assert.equal(site.dz,dz);
      }
      if(site.inset&&(i===23||i===0||index===1029&&i===22))assert.ok(w>2.19&&w<2.31);
      else assert.ok(w>=6-1e-8&&w<29);
      // Cast a perpendicular ray towards the selected lane. Verify that
      // the wall centre actually faces it within the width of one street row.
      const rayHit=path.some(([a,b],k)=>{
        if(!k)return false;
        const [c,d]=path[k-1],X=c-a,Z=d-b;
        const s=(dx*((x+u)/2-a)+dz*((z+v)/2-b))/(dx*X+dz*Z);
        const depth=(a+X*s-x)*(-dz)+(b+Z*s-z)*dx;
        if(!(s>=0&&s<=1&&depth>4&&depth<(index===976?24.36:24)))return false;
        for(let step=.1;step<depth;step+=.5){
          const X=(x+u)/2-step*dz,Z=(z+v)/2+step*dx;
          if(rings.some(ring=>inside(ring,X,Z)))return false;
        }
        return true;
      });
      assert.ok(rayHit,`block ${index}, wall ${i}, lane ${roadIndex}`);
    }
  }
  assert.equal(counts.get(null),51);
  assert.equal(counts.get('康怡径'),4);
  assert.equal(counts.get('蝶舞七街'),8);
  assert.equal(counts.get('蝶舞十街'),18);
});

test('a relocated footprint, incompatible use or ambiguous side receives no profile',()=>{
  const b=buildings[950];
  for(const [field,value] of [[0,0],[1,4],[2,0],[3,'9A'],[5,1],
    [4,b[4].map((v,i)=>i%2?v:v+3000)],
    [4,b[4].map((v,i)=>i===1?4024:v)]]){
    const other=b.slice();other[field]=value;
    assert.equal(isDiewuBlock(other),false);
    assert.equal(diewuSite(other),null);
  }
});
