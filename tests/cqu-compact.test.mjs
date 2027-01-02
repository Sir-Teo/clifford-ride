import test from 'node:test';
import {plainFrom} from '../cqu-gables.js';
import assert from 'node:assert/strict';
import * as W from '../world.js';
import data from '../data/world.json' with {type:'json'};
import roofs from '../data/compact.json' with {type:'json'};
import {frontageIndex} from '../compact-frontages.js';
import {compactBayGlass,photographedStreet} from '../cqu-compact.js';
import {cquStreetDetails} from '../cqu-gardens.js';

W.setData(data);
W.prepRoads();
const sites=W.D.cqu.sites;

test('the 92 low terraces share their eaves and number of storeys with the exported roofs',()=>{
  const lookup=frontageIndex(W.D,roofs);
  let count=0;
  for(const t of roofs){
    const row=lookup(t);
    if(row?.kind!=='cqu')continue;
    const {s}=row;
    assert.equal(t.floors,s.floors);
    assert.ok(Math.abs(t.top-s.base-(s.pitched?7.98:11.33))<.0051);
    if(s.pitched)count++;
  }
  assert.equal(count,92);
});

test('free ends have one casement per storey and slotted stairs keep their barred light',()=>{
  let ends=0,slots=0,count=0;
  for(const s of sites){
    const cells={};
    cquStreetDetails({...W,buf:m=>cells[m]??=new W.Buf()},[s]);
    const slot=!s.pitched&&s.n>=3&&s.n<=8;
    const visible=new Set(),doors=[];
    for(const [m,b] of Object.entries(cells)){
      if(!photographedStreet(s))count+=b.nv;
      for(let i=0;i<b.nv;i+=4){
        const p=Array.from({length:4},(_,j)=>{
          const [x,y,z]=b.P.slice(3*(i+j),3*(i+j)+3),u=x-s.x;
          return [u,y-s.base,(z-s.z-s.slope*u)*s.side];
        });
        assert.ok(p.flat().every(Number.isFinite));
        if(s.pitched)assert.ok(p.every(([,h])=>h<6.54));
        if(m==='rail'&&p.every(([u])=>Math.abs(u)<.225))doors.push(p);
        if(m==='compactHome'&&p.every(([u])=>Math.abs(u)>s.width/2)){
          assert.ok(p.every(([,h,v])=>v>3.16&&v<4.3&&h<3.12*s.floors));
          visible.add([Math.sign(p[0][0]),Math.floor(p[0][1]/3.12)].join());
        }
      }
    }
    ends+=s.first+s.last;
    // Eight gables on 福华路 have fittings of their own at street level.
    assert.equal(visible.size,(s.first+s.last)*s.floors-(s.last?plainFrom(s,1):0));
    assert.equal(doors.length,slot?1:0);
    if(slot){
      const levels=doors[0].map(p=>p[1]);
      assert.ok(Math.min(...levels)<2.92&&Math.max(...levels)>9.7);
      slots++;
    }
  }
  assert.deepEqual([ends,slots],[272,154]);
  assert.ok(count<107000,count+' compact street detail vertices');
});

test('the compact openings keep the photographed floor and a recessed room behind each',()=>{
  let homes=0;
  for(const s of sites){
    const b=new W.Buf(),applies=s.road===261||s.road===686||s.road===4||s.pitched||s.n>=3&&s.n<=8;
    assert.equal(compactBayGlass(s,b,[0,0,s.side]),applies);
    if(!applies){assert.equal(b.nv,0);continue}
    homes++;
    assert.equal(b.nv,8);
    for(let i=0;i<8;i++){
      const [x,y,z]=b.P.slice(i*3,i*3+3);
      const depth=(z-s.z-(x-s.x)*s.slope)*s.side;
      assert.ok(depth>10.4&&depth<11.16);
      assert.equal(Math.floor((y-s.base)/3.12),s.road===686||s.road===4&&s.side<0||s.pitched?1:2);
      assert.ok((x-s.x)*(i<4?-1:1)>1.04);
    }
  }
  assert.equal(homes,48+26+92+154);
});

test('projecting hoods, low clipping and hanging baskets fit the compact street budget',()=>{
  let count=0,avenue=0;
  for(const s of sites.filter(photographedStreet)){
    const cells={};
    cquStreetDetails({...W,buf:m=>cells[m]??=new W.Buf()},[s]);
    // The faded door awning is laid in square tiles from the mosaic sheet.
    assert.equal(cells.tile?.nv??0,s.road===686||s.road===4&&s.side<0?4:0);
    assert.ok(cells.bquTile.nv>=4);
    assert.ok(cells.compactHome.nv>=24&&cells.hedge.nv>24);
    const edges=[0,0];
    for(const [m,b] of Object.entries(cells)){
      if(s.road===4)avenue+=b.nv;
      else count+=b.nv;
      for(let i=0;i<b.nv;i++){
        const [x,y,z]=b.P.slice(i*3,i*3+3),u=x-s.x;
        assert.ok([x,y,z,...b.U.slice(i*2,i*2+2)].every(Number.isFinite));
        const v=(z-s.z-s.slope*u)*s.side;
        if(m==='hedge'||m==='dquFoliage'){
          assert.ok(v>12.4&&v<(s.road===4?13.04:13.8)&&Math.abs(u)>(s.road===4?1.56:1.33));
        }
        if(m==='plain'&&v>11.735&&Math.abs(u)>1.35&&y-s.base>2.8&&y-s.base<3.2)
          edges[Number(u>0)]++;
      }
    }
    assert.ok(edges.every(n=>n>=4),s.index);
  }
  assert.ok(count<49000,count+' vertices');
  assert.ok(avenue>18000&&avenue<28000,avenue+' vertices along Nineteenth');
});
