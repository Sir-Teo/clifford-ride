import test from 'node:test';
import assert from 'node:assert/strict';
import {breezePanel,breezePier} from '../breeze-fence.js';

function sample(){
  const caps=[],lines=[],boxes=[],solids=[];
  const W={lin:c=>c,buf:m=>({quad:(...q)=>(m==='metal'?lines:caps).push(q)})};
  const site={a:0,at:(u,v,h)=>[u,h,v],floor:()=>0,
    block:(...q)=>boxes.push(q),solid:(...q)=>solids.push(q)};
  breezePanel(W,site,3.6);
  breezePier(W,site);
  return {caps,lines,boxes,solids};
}

test('the fixed grille leaves the gilt profile open and visible from either side',()=>{
  const {lines,solids}=sample();
  assert.deepEqual(solids,[[0,0,3.6,.132],[0,0,.73,.73]]);
  assert.equal(lines.length,144);
  const gold=lines.filter(q=>q[6]==='#ffcd57');
  assert.equal(gold.length,64);
  for(let i=0;i<lines.length;i+=2){
    const q=lines[i],r=lines[i+1];
    assert.deepEqual(q.slice(0,4),r.slice(0,4).reverse());
    assert.equal(q[4][2],-1);
    assert.equal(r[4][2],1);
    assert.ok(q.slice(0,4).flat().every(Number.isFinite));
    if(q[6]==='#ffcd57')for(const [x,y,z] of q.slice(0,4))
      assert.ok(Math.abs(x)+Math.abs(y-1.295)<.69&&z<0);
  }
});

test('the pale cap flares beyond both bands but adds no projecting collision box',()=>{
  const {caps,boxes}=sample();
  assert.equal(caps.length,4);
  for(const [a,b,c,d,n] of caps){
    assert.ok(Math.abs(a[0])<Math.abs(d[0])&&a[1]<d[1]&&n[1]<0);
    assert.ok((b[2]-a[2])*(c[0]-b[0])-(b[0]-a[0])*(c[2]-b[2])<0);
  }
  assert.ok(boxes.at(-1)[3]>1);
});
