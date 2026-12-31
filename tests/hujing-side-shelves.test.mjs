import test from 'node:test';
import assert from 'node:assert/strict';
import * as W from '../world.js';
import raw from '../data/world.json' with {type:'json'};
import {hujingBlock} from '../hujing-block.js';

W.setData(raw);
test('gable drain loops face out and turn clear of the two shelf edges',()=>{
  let shelves=0,loops=0;
  const mats={hujingTile:true};
  for(const s of W.D.hujing.sites){
    const fits=[],wing=.46*s.width;
    const local=([x,y,z])=>[Math.abs(x-s.x)-wing,y-s.base,(z-s.z-s.slope*(x-s.x))*s.side];
    let bends=0;
    const buf=m=>({quad(a,b,c,d,n){
      const p=[a,b,c,d].map(local);
      if(m==='plain'&&p.every(([u,,v])=>Math.abs(u-.565)<.0001&&v>5.52&&v<6.69)){
        shelves++;
        assert.ok(n[0]*(a[0]-s.x)>0);
      }
      if(m!=='metal'||!p.every(([u])=>Math.abs(u-.119)<.0001))return;
      assert.ok(n[0]*(a[0]-s.x)>0);
      const heights=p.map(([,y])=>y%3-1.44);
      if(Math.min(...heights)<0&&Math.max(...heights)>0)assert.ok(p.every(([,,v])=>v>6.685));
      bends++;
    }});
    hujingBlock({fits,buf,box(){},mats,ground:W.ground,rng:W.rng,lin:W.lin},s);
    const units=fits.filter(f=>Math.abs(local(f.slice(1))[2]-6.105)<.001).length;
    assert.equal(bends,units*6);
    loops+=units;
  }
  assert.equal(shelves,340*8);
  assert.ok(loops>600);
});
