import test from 'node:test';
import assert from 'node:assert/strict';
import * as W from '../world.js';
import data from '../data/world.json' with {type:'json'};
import {cquSites,fitCqu} from '../cqu-site.js';
import {cquGate,cquStreetDetails,makeCquGardens} from '../cqu-gardens.js';

W.setData(data);
W.prepRoads();
const sites=fitCqu(cquSites,W.ground);

for(const compact of [false,true])test('closed rail pots face out on both rows in '+(compact?'compact':'full'),()=>{
  let bottoms=0,tops=0,sides=0;
  const rows=new Set();
  for(const s of sites){
    const rail=cquGate(s).v-(compact?0:.12);
    const buf=m=>({quad(a,b,c,d,n,uv,col){
      if(m!=='plain'||!['#493328','#4f4031','#a86549','#605b49'].includes(col))return;
      rows.add(s.side);
      for(const [x,,z] of [a,b,c,d]){
        const v=(z-s.z-(x-s.x)*s.slope)*s.side;
        assert.ok(v>rail&&v<rail+.22);
      }
      if(col==='#493328'){bottoms++;assert.ok(n[1]<-.999)}
      else if(col==='#4f4031'){tops++;assert.ok(n[1]>.999)}
      else{sides++;assert.ok(n[1]<0&&n[1]>-.3)}
    }});
    const build=compact?cquStreetDetails:makeCquGardens;
    build({...W,mats:{cquPlate:true,cquIron:true},walls:[],buf,lin:x=>x},[s]);
  }
  assert.equal(rows.size,2);
  assert.equal(tops,compact?448:1192);
  assert.equal(bottoms,tops);
  assert.equal(sides,tops*3);
});
