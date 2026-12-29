import test from 'node:test';
import assert from 'node:assert/strict';
import {junctions,tryTurn} from '../tools/turn-path.js';

const road=(a,b)=>({p:[a,b],one:true,w:7,c:7,len:25,L:[0,25]});
const west=road([-25,0],[0,0]),south=road([0,0],[0,25]);

test('turn candidates honour one-way legs, short spurs and one-way boundaries',()=>{
  const roads=[west,south,{...south,len:8,L:[0,8],p:[[0,0],[8,0]]}];
  const turns=junctions(roads,[0,1,2]);
  assert.equal(turns.length,1);
  assert.equal(turns[0].theta,Math.PI/2);
  const split={...south,one:false,inboundEnd:3};
  assert.equal(junctions([{...west,one:false},split],[0,1]).length,1);
  assert.equal(junctions([{...west,one:false},{...split,inboundEnd:0}],[0,1]).length,2);
});

test('the audit checks the whole driven arc, retries a blocked line and reports a closure',()=>{
  const [turn]=junctions([west,south],[0,1]);
  let probes=0;
  const row=tryTurn(turn,()=>{probes++;return true},1.41);
  assert.deepEqual([row.inDir,row.outDir],[1,1]);
  assert.equal(probes,1+(row.frames+50)*6);
  assert.ok(Math.abs(row.end[2]-Math.PI)<1e-5);
  assert.ok(Math.abs(row.end[0]+row.offset[1])<1e-5);
  const retry=tryTurn(turn,(x,z)=>Math.hypot(x-row.start[0],z-row.start[1])>.2,1.41);
  assert.ok(retry.start&&retry.attempts>1);
  const blocked=tryTurn(turn,(x,z)=>z<3,1.41);
  assert.ok(!blocked.start&&blocked.attempts>retry.attempts);
});
