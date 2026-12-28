import assert from 'node:assert/strict';
import test from 'node:test';
import {ShaderChunk,ShaderLib} from '../lib/three.module.min.js';
import {casement,sill,condenserFace,paneSeal,sealedGlass} from '../facade-detail.js';
import {compactRooms} from '../compact-towers.js';

function recording(){
  const rects=[],stops=[];
  let depth=0;
  return {rects,stops,get depth(){return depth},
    createLinearGradient(){
      const strip=[];stops.push(strip);
      return {addColorStop(t,c){strip.push([t,c])}};
    },
    fillRect(...args){rects.push(args)},
    save(){depth++},restore(){depth--},translate(){},scale(){},
    beginPath(){},arc(){},moveTo(){},fill(){}};
}

test('sliding leaves stay inside the frame and runoff stops before the next storey',()=>{
  for(const [x,y,w,h,n,scale,limit] of [[5,22,118,79,4,1,125],[36,27,56,68,2,1,122],
    [22,36,22,50,2,1,125],[24,40,208,212,4,2,256],[176,60,50,130,1,2,256]]){
    const g=recording();
    casement(g,x,y,w,h,n,3,scale);
    assert.ok(g.rects.length>n*3);
    for(const [a,b,width,height] of g.rects){
      assert.ok(a>=x&&b>=y&&width>0&&height>0);
      assert.ok(a+width<=x+w+.0001&&b+height<=y+h+.0001);
    }
    g.rects.length=0;
    sill(g,x,y+h+5*scale,w,limit,3,scale);
    assert.ok(g.rects.every(([a,b,W,H])=>a>=x&&a+W<=x+w&&b+H<=limit));
    if(y+h+5*scale>=limit)assert.equal(g.rects.length,0);
    condenserFace(g,x,y,w,h);
    assert.equal(g.depth,0);
  }
});

test('all sixteen full glass cells retain a clear centre and a bright lower track',()=>{
  const g=recording();
  paneSeal(g);
  const cells=new Set();
  for(const [x,y,w,h] of g.rects){
    assert.equal(w,64);assert.equal(h,64);
    assert.ok(x>=0&&x+w<=256&&y>=0&&y+h<=256);
    cells.add(x+','+y);
  }
  assert.equal(cells.size,16);
  assert.equal(g.stops.length,32);
  for(const [i,stops] of g.stops.entries()){
    assert.equal(stops[0][0],0);assert.equal(stops.at(-1)[0],1);
    assert.ok(stops.some(([t,c])=>t<.5&&c.endsWith('0')));
    if(i%2===0)assert.ok(stops.some(([t,c])=>t>.95&&c.startsWith('#fff')));
  }
});

test('pane and lamp lookups are reused and the gate fixtures stay separate',()=>{
  const glass=sealedGlass({onBeforeCompile(s){s.uniforms.roomL={value:1}}});
  const mat={fragmentShader:ShaderLib.standard.fragmentShader,uniforms:{}};
  glass.onBeforeCompile(mat);
  assert.equal(mat.uniforms.roomL.value,1);
  assert.ok(ShaderChunk.map_fragment.includes('sampledDiffuseColor'));
  assert.ok(mat.fragmentShader.includes('totalEmissiveRadiance*=sampledDiffuseColor.g'));
  assert.match(mat.fragmentShader,/if\(emissive\.r>0\.\)\{\s*float transmission/);
  assert.ok(!mat.fragmentShader.includes('textureGrad('));
  for(const high of [true,false]){
    const facade={},m={fragmentShader:ShaderLib.lambert.fragmentShader};
    compactRooms(facade,high);
    facade.onBeforeCompile(m);
    assert.ok(m.fragmentShader.includes('diffuseColor.rgb=mix(diffuseColor.rgb,cloth'));
    const source=m.fragmentShader.replace('#include <emissivemap_fragment>',ShaderChunk.emissivemap_fragment);
    assert.equal(source.match(/texture(?:2D|Grad)\(\s*emissiveMap/g)?.length,1);
    if(!high){
      const gate=source.indexOf('if(gate||porch)');
      const other=source.indexOf('else',gate);
      assert.ok(gate>0&&other>gate&&other<source.indexOf('float drop='));
    }
  }
});
