import test from 'node:test';
import assert from 'node:assert/strict';
import {makeMingduGate} from '../mingdu-gate.js';

test('Mingdu gate slats have two outward faces each and floodlights clear the lintels',()=>{
  const faces=[],fixtures=[];
  makeMingduGate({
    ground:()=>0,lin:c=>c,solid(){},sign(){},cyl(){},
    box(m,x,y,z,w,h,d,c){
      if(c==='#d4d4bc')fixtures.push({x,y,z,w,h,d});
    },
    buf:m=>({quad(a,b,c,d,n){
      if(m==='metal'&&Math.abs(a[0]+612.4)<1.32&&Math.abs(a[2]+170)<1.5)faces.push({a,b,c,d,n});
    }})
  });
  assert.equal(fixtures.length,10);
  for(const {x,y,z,w,h} of fixtures){
    assert.ok(w>h&&w<1.2*h);
    const top=(x< -612.4?7.8:9.25)+.115;
    assert.ok(y>top-1.5&&y+h<top-.34&&z> -169.41);
  }
  assert.equal(faces.length,2*(18+10)*2);
  for(const {a,b,c,n} of faces){
    const u=b[0]-a[0];
    assert.ok(u*((c[1]-a[1])*n[2]-(c[2]-a[2])*n[1])>0);
  }
});
