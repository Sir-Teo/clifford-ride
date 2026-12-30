import test from 'node:test';
import assert from 'node:assert/strict';
import {mkdtempSync,writeFileSync,rmSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import review from '../tools/parking-review.cjs';

test('outside review joins browser rounding noise and keeps adjacent bays separate',t=>{
  const dir=mkdtempSync(join(tmpdir(),'ride-review-'));
  t.after(()=>rmSync(dir,{recursive:true,force:true}));
  for(const [i,quality] of ['full','compact'].entries()){
    const missed=[0,1].map(x=>({x,z:-255.05013041042216+i*3e-14,inside:false,road:null}));
    writeFileSync(join(dir,'exits'+i+'.json'),JSON.stringify({quality,inspected:2,rows:[],missed}));
    writeFileSync(join(dir,quality+'-checked.json'),JSON.stringify([[1,-255.05013041042216]]));
  }
  assert.throws(()=>review(dir),/BAY_OUTSIDE/);
  const result=review(dir,true);
  assert.equal(result.pending.length,1);
  assert.deepEqual(result.pending[0].profiles,['full','compact']);
  assert.equal(result.pending[0].x,0);
  assert.equal(result.compact.districtOnly,1);
});
