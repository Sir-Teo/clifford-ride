import test from 'node:test';
import assert from 'node:assert/strict';
import {entryHood,compactLoggias,streetRelief} from '../cqu-compact.js';
import {cquSites} from '../cqu-site.js';

test('clay hoods have a continuous front band and every edge joins two faces',()=>{
  const edges=new Set();
  let faces=0;
  entryHood(cquSites[0],(m,p)=>{
    faces++;
    if(m==='bquTile')assert.deepEqual(p.map(([,h])=>h),[2.91,2.5,2.5,2.91]);
    for(let i=0;i<4;i++){
      const a=p[i],b=p[(i+1)%4];
      assert.ok(a[1]>=2.4);
      assert.notDeepEqual(a,b);
      if(!edges.delete(b+'|'+a))edges.add(a+'|'+b);
    }
  });
  assert.equal(faces,6);
  assert.equal(edges.size,0);
});

test('compact hoods on both sides of the street put the same tile courses facing up',()=>{
  let count=0;
  for(const s of cquSites.filter(streetRelief)){
    compactLoggias({s:{...s,base:0,foundation:-1},gate:13,at:()=>0,quad(m,p,c,uv){
      if(m!=='bquTile'||Math.max(...p.map(q=>q[1]))!==2.91)return;
      count++;
      const [a,b,,d]=p;
      assert.ok(s.side*((b[2]-a[2])*(d[0]-a[0])-(b[0]-a[0])*(d[2]-a[2]))>0);
      for(const [i,[x,y]] of p.entries())assert.deepEqual(uv[i],[x<0?0:.189,y===2.5?0:.0615]);
    }});
  }
  assert.equal(count,320);
});
