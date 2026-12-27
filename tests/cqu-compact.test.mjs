import test from 'node:test';
import assert from 'node:assert/strict';
import * as W from '../world.js';
import data from '../data/world.json' with {type:'json'};
import {compactBayGlass,photographedStreet} from '../cqu-compact.js';
import {cquStreetDetails} from '../cqu-gardens.js';

W.setData(data);
W.prepRoads();
const sites=W.D.cqu.sites;

test('the compact arch openings keep the signed street floor and a recessed room behind each',()=>{
  let homes=0;
  for(const s of sites){
    const b=new W.Buf(),applies=s.road===261||s.road===686;
    assert.equal(compactBayGlass(s,b,[0,0,s.side]),applies);
    if(!applies){assert.equal(b.nv,0);continue}
    homes++;
    assert.equal(b.nv,8);
    for(let i=0;i<8;i++){
      const [x,y,z]=b.P.slice(i*3,i*3+3);
      const depth=(z-s.z-(x-s.x)*s.slope)*s.side;
      assert.ok(depth>10.4&&depth<11.16);
      assert.equal(Math.floor((y-s.base)/3.12),s.road===686?1:2);
      assert.ok((x-s.x)*(i<4?-1:1)>1.04);
    }
  }
  assert.equal(homes,48);
});

test('projecting hoods, low clipping and hanging baskets fit the compact street budget',()=>{
  let count=0;
  for(const s of sites.filter(photographedStreet)){
    const cells={};
    cquStreetDetails({...W,buf:m=>cells[m]??=new W.Buf()},[s]);
    assert.equal(cells.tile.nv,s.road===686?8:4);
    assert.ok(cells.compactHome.nv>=24&&cells.hedge.nv>24);
    const edges=[0,0];
    for(const [m,b] of Object.entries(cells)){
      count+=b.nv;
      for(let i=0;i<b.nv;i++){
        const [x,y,z]=b.P.slice(i*3,i*3+3),u=x-s.x;
        assert.ok([x,y,z,...b.U.slice(i*2,i*2+2)].every(Number.isFinite));
        const v=(z-s.z-s.slope*u)*s.side;
        if(m==='hedge'||m==='dquFoliage'){
          assert.ok(v>12.4&&v<13.04&&Math.abs(u)>1.56);
        }
        if(m==='plain'&&v>11.735&&Math.abs(u)>1.35&&y-s.base>2.8&&y-s.base<3.2)
          edges[Number(u>0)]++;
      }
    }
    assert.ok(edges.every(n=>n>=4),s.index);
  }
  assert.ok(count<49000,count+' vertices');
});
