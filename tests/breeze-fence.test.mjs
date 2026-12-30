import test from 'node:test';
import assert from 'node:assert/strict';
import {breezePanel,breezePier,breezeHedge} from '../breeze-fence.js';

function sample(width=3.6){
  const caps=[],lines=[],boxes=[],solids=[];
  const W={lin:c=>c,buf:m=>({quad:(...q)=>(m==='metal'?lines:caps).push(q)})};
  const site={a:0,at:(u,v,h)=>[u,h,v],floor:()=>0,
    block:(...q)=>boxes.push(q),solid:(...q)=>solids.push(q)};
  breezePanel(W,site,width);
  breezePier(W,site);
  return {caps,lines,boxes,solids};
}

test('the fixed grille leaves the gilt profile open and visible from either side',()=>{
  for(const w of [3.6,(11.2-.46)/2-.56]){
    for(const q of sample(w).lines)for(const [,y] of q.slice(0,4))
      assert.ok(Math.abs(y-1.295)<=.91+.022,'diagonal extends beyond the rail');
  }
  const {lines,solids}=sample();
  assert.deepEqual(solids,[[0,0,3.6,.132],[0,0,.73,.73]]);
  assert.equal(lines.length,144);
  const gold=lines.filter(q=>q[6]==='#ffcd57');
  assert.equal(gold.length,64);
  let first=8;
  for(const count of [7,10,11]){
    for(let i=first+2;i<first+2*count;i+=2){
      assert.deepEqual(gold[i][0],gold[i-2][1]);
      assert.deepEqual(gold[i][3],gold[i-2][2]);
    }
    first+=2*count;
  }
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
  const sloped=caps.filter(q=>q[4][1]<0);
  assert.equal(sloped.length,4);
  assert.equal(caps.filter(q=>q[6]==='#ad9284').length,12);
  assert.equal(caps.filter(q=>q[6]==='#866f61').length,4);
  assert.equal(caps.length*2+boxes.filter(q=>q[7]==='plain').length*12,100);
  for(const [a,b,c,d,n] of sloped){
    assert.ok(Math.abs(a[0])<Math.abs(d[0])&&a[1]<d[1]&&n[1]<0);
    assert.ok((b[2]-a[2])*(c[0]-b[0])-(b[0]-a[0])*(c[2]-b[2])<0);
  }
  assert.ok(boxes.at(-1)[3]>1);
});

test('the planted runs fit the original width and stay within the three-box budget',()=>{
  let triangles=0;
  for(const n of [2,6,12,5]){
    const layers=[],floor=(u,t)=>.036*u+.021*t+6;
    const site={at:(u,t,h)=>[u,h,t],a:0,floor};
    const w=4.3;
    breezeHedge({buf:m=>{
      assert.equal(m,'hedge');
      return {quad:(...q)=>layers.push(q)};
    }},site,n,w);
    triangles+=layers.length*2;
    const runs=layers.filter(q=>q[4][1]>0);
    assert.equal(runs.length,n*13);
    for(const [a,b,c,d,N,uv] of runs){
      assert.ok(a[2]<b[2]&&a[0]<d[0]&&Math.abs(Math.hypot(...N)-1)<.001);
      assert.ok(uv[3][0]-uv[0][0]>w);
      for(const [u,y,t] of [a,b,c,d]){
        assert.ok(t>=-1.442&&t<=.522);
        assert.ok(u>=0&&u<=w*n);
        assert.ok(y-floor(u,t)<.78);
      }
    }
    for(let i=13;i<runs.length;i++){
      assert.deepEqual(runs[i-13][3],runs[i][0]);
      assert.deepEqual(runs[i-13][2],runs[i][1]);
    }
  }
  assert.ok(triangles<=25*36);
});
