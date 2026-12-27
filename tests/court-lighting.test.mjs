import test from 'node:test';
import assert from 'node:assert/strict';
import {PlaneGeometry,MeshStandardMaterial} from '../lib/three.module.min.js';
import {lightCourt,courtLevel} from '../court-lighting.js';

test('the bank of fixtures overlaps in midfield, falls off out of range and stays bounded',()=>{
  const towers=[[-16,0],[16,0]];
  const mid=courtLevel(0,0,towers,8);
  assert.ok(mid>courtLevel(0,0,towers.slice(0,1),8));
  assert.ok(mid>courtLevel(0,48,towers,8)*5);
  assert.ok(courtLevel(8,0,towers,8)<1);
  assert.equal(courtLevel(0,0,[],8),0);
});

test('court spill follows world coordinates, retains paint cutouts and starts dark',()=>{
  const geometry=new PlaneGeometry(30,24,10,8).rotateX(-Math.PI/2).translate(60,15,-40);
  const material=new MeshStandardMaterial(),night=[];
  material.onBeforeCompile=s=>{s.fragmentShader+='\n// Keep existing alpha';};
  material.customProgramCacheKey=()=>'lawn';
  const masts=[[60,-40],[60,-52]];
  lightCourt({geometry,material},night,masts,8,.58);
  const beam=geometry.attributes.courtBeam,p=geometry.attributes.position;
  for(let i=0;i<p.count;i++){
    assert.ok(Math.abs(beam.getX(i)-courtLevel(p.getX(i),p.getZ(i),masts,8))<.002);
  }
  assert.equal(material.emissiveIntensity,0);
  assert.deepEqual(night,[[material,.58]]);
  const shader={vertexShader:'#include <begin_vertex>',fragmentShader:'#include <emissivemap_fragment>'};
  material.onBeforeCompile(shader);
  assert.match(shader.fragmentShader,/Keep existing alpha/);
  assert.match(shader.fragmentShader,/vCourtBeam\*diffuseColor/);
  assert.equal(material.customProgramCacheKey(),'lawn-court-beam');
});
