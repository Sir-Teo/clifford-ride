import test from 'node:test';
import assert from 'node:assert/strict';
import {readHeader,groupOf,weightRow,levelAt,PAGE} from '../neural-pages.js';
import {readPages} from '../page-feedback.js';

function file(size=4096){
  const levels=Math.log2(size/PAGE)+1,json=JSON.stringify({size,levels,coarse:size>4096?2:1,weights:9504});
  const text=new TextEncoder().encode(json+' '.repeat((4-json.length%4)%4));
  const b=new ArrayBuffer(8+text.length+9504),v=new DataView(b);
  v.setUint32(0,0x4e544332);v.setUint32(4,text.length,true);
  new Uint8Array(b,8).set(text);
  return [b,v,8+text.length];
}
test('every page of every level has its own bytes, without gaps',()=>{
  const [b]=file(),h=readHeader(b),seen=new Set();
  let bytes=0;
  h.table.forEach(({pages},m)=>{
    for(let y=0;y<pages;y++)for(let x=0;x<pages;x++){
      const g=groupOf(h,m,x,y),at=g.at+g.inside;
      assert.ok(g.inside<g.size);
      const size=m?10240:2560;
      assert.ok(at>=h.start&&at+size<=h.bytes);
      assert.ok(!seen.has(at));
      seen.add(at);bytes+=size;
    }
  });
  assert.equal(seen.size,1365);
  assert.equal(h.bytes-h.start,bytes);
});
test('an 8K surface asks for a group at a time, not for the file',()=>{
  const [b]=file(8192),h=readHeader(b);
  assert.equal(h.levels,7);
  assert.equal(groupOf(h,0,63,63).size,16*2560);
  assert.ok(groupOf(h,0,0,0).size*300<h.bytes);
  assert.equal(groupOf(h,2,0,0).size,4*10240);
  assert.equal(groupOf(h,6,0,0).size,10240);
});
test('levels never overlap in the page table',()=>{
  const used=new Set();
  for(const [n,[x,y]] of Object.entries(levelAt))for(let j=0;j<n;j++)for(let i=0;i<n;i++){
    const k=(y+j)*96+x+i;
    assert.ok(x+i<96&&y+j<64&&!used.has(k));
    used.add(k);
  }
});
test('half floats unpack into column order for the shader',()=>{
  const [b,v,at]=file();
  // Output 5 of the first matrix, input 2, is 1.5. Its bias is -2.
  v.setUint16(at+2*(5*32+2),0x3e00,true);
  v.setUint16(at+2*(1024+5),0xc000,true);
  const row=weightRow(b,readHeader(b));
  assert.equal(row[(1*32+2)*4+1],1.5);
  assert.equal(row[(256+1)*4+1],-2);
  assert.equal(row.filter(Boolean).length,2);
});
test('the visibility buffer counts each page and skips empty pixels',()=>{
  const px=(x,y,l,m,a=255)=>[x,y,l*8+m,a],key=(l,m,x,y)=>l*2**20+m*2**16+y*256+x;
  const d=new Uint8Array([...px(3,4,6,1),...px(3,4,6,1),...px(0,0,0,0,0),...px(63,63,2,0)]);
  const r=readPages(d,key);
  assert.equal(r.size,2);
  assert.equal(r.get(key(6,1,3,4)),2);
  assert.equal(r.get(key(2,0,63,63)),1);
});

test('a reading which names no page is left out',()=>{
  const data=new Uint8Array([1,2,9,255,200,0,9,255]);
  assert.deepEqual([...readPages(data,(l,m,x,y)=>x<16?l*1000+m*100+y*10+x:-1)],[[1121,1]]);
});

test('the surface request pass sees exactly the layers of the main camera',async()=>{
  const {asked}=await import('../page-feedback.js'),{FEEDBACK}=await import('../scan-shading.js');
  const eye=mask=>asked(mask)&~63,sees=(camera,object)=>(eye(camera)&asked(object))!==0;
  for(const camera of [1,2,4,8,16,32,1|16,2|16])for(const object of [1,2,1|2,1|32,4])
    assert.equal(sees(camera,object),(camera&object)!==0,camera+' '+object);
  assert.equal(asked(asked(3)),asked(3));
  assert.ok(FEEDBACK+6<=31);
});
