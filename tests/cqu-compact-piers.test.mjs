import test from 'node:test';
import assert from 'node:assert/strict';
import * as W from '../world.js';
import data from '../data/world.json' with {type:'json'};
import {photographedStreet} from '../cqu-compact.js';
import {cquGate,cquStreetDetails,makeCquGardens} from '../cqu-gardens.js';

W.setData(data);
W.prepRoads();
const close=(a,b)=>Math.abs(a-b)<.0001;

test('compact blue plaques match the full stair piers and the back faces close the gate returns',()=>{
  const sites=W.D.cqu.sites.filter(photographedStreet);
  assert.equal(sites.length,74);
  for(const s of sites){
    const {v}=cquGate(s),full=[],compact=[],backs=[],tops=[];
    const buf=m=>({quad(a,b,c,d,n,uv,col){
      const p=[a,b,c,d].map(([x,y,z])=>[x-s.x,y,s.side*(z-s.z-s.slope*(x-s.x))]);
      if(m==='cquPlate')full.push(...p);
      if(col==='#174977')compact.push(...p);
      if(m!=='plain'||col!=='#e2e1d9'&&col!=='#ccc9bd')return;
      if(p.every(([u,,t])=>close(t,v-.48))&&n[2]*s.side<-.99)backs.push(...p);
      if(n[1]>.99&&p.some(([,,t])=>close(t,v-.48)))tops.push(...p);
    }});
    const env={...W,buf,lin:c=>c,walls:[],mats:{cquPlate:true,cquIron:true,bquTile:true}};
    makeCquGardens(env,[s]);
    cquStreetDetails(env,[s]);
    for(const points of [backs,tops,full,compact])assert.equal(points.length,8,s.index);
    for(const [x,y,z] of compact)
      assert.ok(full.some(([u,h,t])=>close(u,x)&&close(h,y)&&close(t+.012,z)));
    for(const [x] of [...backs,...tops])assert.ok(close(Math.abs(x),.96)||close(Math.abs(x),1.56));
  }
});
