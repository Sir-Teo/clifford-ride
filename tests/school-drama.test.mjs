import test from 'node:test';
import assert from 'node:assert/strict';
import {makeSchoolRoom} from '../school-room.js';
import {makeDrama} from '../school-drama.js';

for(const compact of [true,false])test('Fringe counter shares the display sheet and clears the aisle, compact='+compact,()=>{
  const old=globalThis.document,grad={addColorStop(){}};
  const g=new Proxy({createLinearGradient:()=>grad},{get:(o,k)=>o[k]??(()=>{})});
  globalThis.document={createElement:()=>({getContext:()=>g})};
  let room;
  try{
    const prints=[],pulls=[],rims=[];
    room=makeSchoolRoom(W=>makeDrama({...W,
      panel(...a){
        if(a[0]==='canada')prints.push(a);
        if(a[7]==='#565251')pulls.push(a);
        W.panel(...a);
      },
      box(...a){
        if(a[1]===-4.473&&a[3]===5.48)rims.push(a);
        W.box(...a);
      }
    }),compact);
    const [board,...basket]=prints;
    assert.equal(basket.length,3);
    const bottom=Math.min(...board[8].map(([u,v])=>v));
    for(const p of basket)for(const [u,v] of p[8])assert.ok(v<bottom&&v>0&&u>0&&u<.224);
    const [,green,red]=rims;
    assert.ok(green[4]>red[4]&&green[6]>red[6]);
    assert.ok(Math.abs(green[2]+green[5]-red[2])<1e-6);
    assert.equal(pulls.length,9);
    for(const p of pulls)assert.ok(room.floors[0].safe(-3.77,p[3]));
    const meshes=room.scene.children.filter(m=>m.isMesh);
    assert.equal(meshes.length,13);
    assert.ok(meshes.reduce((n,m)=>n+m.geometry.index.count/3,0)<12900);
  }finally{
    room?.dispose();
    if(old)globalThis.document=old;else delete globalThis.document;
  }
});
