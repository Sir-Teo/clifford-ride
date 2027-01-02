import test from 'node:test';
import assert from 'node:assert/strict';
import {entryHood,compactLoggias,streetRelief} from '../cqu-compact.js';
import {cquSites} from '../cqu-site.js';

test('clay hoods have a continuous front band and every edge joins two faces',()=>{
  const edges=new Set();
  let faces=0;
  entryHood(cquSites.find(s=>s.pitched),(m,p)=>{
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

test('the flats have a tiled portal as deep as the garden piers',()=>{
  const faces=[];
  entryHood(cquSites.find(s=>!s.pitched),(m,p)=>faces.push([m,p]));
  const all=faces.flatMap(([,p])=>p);
  assert.equal(faces.length,6);
  assert.ok(Math.min(...all.map(p=>p[1]))>2.4&&Math.max(...all.map(p=>p[1]))===3.72);
  assert.ok(Math.max(...all.map(p=>p[2]))<12.5&&Math.max(...all.map(p=>p[0]))===1.34);
  assert.equal(faces.filter(([m])=>m==='bquTile').length,4);
});

test('compact hoods on both sides of the street put the same tile courses facing up',()=>{
  let count=0;
  for(const s of cquSites.filter(streetRelief)){
    compactLoggias({s:{...s,base:0,foundation:-1},gate:13,at:()=>0,quad(m,p,c,uv){
      const ys=p.map(q=>q[1]),top=s.pitched?2.91:3.72,low=s.pitched?2.5:2.86;
      if(m!=='bquTile'||Math.max(...ys)!==top||ys.filter(y=>y===top).length!==2||ys.filter(y=>y===low).length!==2)return;
      count++;
      const [a,b,,d]=p;
      assert.ok(s.side*((b[2]-a[2])*(d[0]-a[0])-(b[0]-a[0])*(d[2]-a[2]))>0);
      for(const [i,[x,y]] of p.entries())assert.deepEqual(uv[i],[x<0?0:s.pitched?.189:.209,y===low?0:s.pitched?.0615:.109]);
    }});
  }
  assert.equal(count,320);
});
