import test from 'node:test';
import assert from 'node:assert/strict';
import {classUV,sportsPanels,westField} from '../school-sports-panels.js';

test('the six event designs leave the shared class strip intact',()=>{
  const text=[],prints=[],canvases=[],mats={white:{clone:()=>({})}};
  const g=new Proxy({
    createLinearGradient:()=>({addColorStop(){}}),
    fillText:t=>text.push(t.replaceAll(/\s/g,''))
  },{get:(o,k)=>o[k]??(()=>{})});
  sportsPanels({mats,beam(){},tx:()=>({}),cv:(w,h)=>{canvases.push([w,h]);return [{},g]},
    buf:m=>({quad(a,b,c,d,n,uv){if(m==='sportsBoards')prints.push(uv)}})},0);
  assert.deepEqual(canvases,[[520,750]]);
  assert.deepEqual(text.filter(t=>/^[\u4e00-\u9fff]{2}/.test(t)),
    ['同心协力','运动健康团结向上','团结协作自信自强','挑战运动极限','我运动我快乐']);
  assert.ok(text.includes('Ihavesports,Ihavefun!'));
  assert.deepEqual(text.slice(-5),['B','贰','11B1','11B2','11B2']);
  assert.deepEqual(classUV(0,0),[0,120/750]);
  assert.deepEqual(classUV(520,120),[1,0]);
  assert.equal(new Set(prints.map(uv=>uv[0][1])).size,6);
  assert.ok(prints.every(uv=>uv.every(([,v])=>v>classUV(0,0)[1])));
});

test('each portable board has three inset rear ribs and two rectangular feet',()=>{
  const bars=[],fronts=[];
  sportsPanels({mats:{sportsBoards:{}},beam:(m,a,b)=>bars.push([a,b]),
    buf:m=>({quad(a,b){if(m==='sportsBoards')fronts.push([a[0],(a[2]+b[2])/2])}})},0);
  assert.equal(fronts.length,8);
  for(const [x,z] of fronts){
    const frame=bars.filter(([p])=>Math.abs(p.x-x)<.41&&Math.abs(p.z-z)<1.42);
    const backs=frame.filter(([a,b])=>Math.abs(a.z-z)<1&&b.y-a.y>.65);
    assert.deepEqual(backs.map(([a])=>Math.round((a.z-z)*1000)),[-705,0,705]);
    assert.ok(backs.every(([a])=>a.x>x+.02));
    assert.equal(frame.filter(([a,b])=>a.x===b.x&&b.y-a.y>.31).length,2);
  }
  assert.ok(bars.length*12+fronts.length*4<=3764);
});

test('the marker line repeats two striped cones and a pale cone without redundant bands',()=>{
  const feet=[],bands=[];
  westField({buf:()=>({quad(){}}),beam(){},lin:c=>c,
    box:(m,x,y,z,w,h,d,c)=>{if(w===.31)feet.push(c)},
    cyl:(m,x,y,z,r,h,c,n)=>{if(x>267){assert.ok(n<=8);if(h>.04&&h<.1)bands.push(z)}}},0);
  assert.equal(feet.length,12);
  assert.equal(bands.length,8);
  assert.notEqual(feet[0],feet[2]);
  for(let i=0;i<12;i++)assert.equal(feet[i],feet[i%3===2?2:0]);
});
