import test from 'node:test';
import assert from 'node:assert/strict';
import {Mesh,MeshBasicMaterial,DoubleSide,BoxGeometry,Raycaster,Vector3} from '../lib/three.module.min.js';
import * as W from '../world.js';
import data from '../data/world.json' with {type:'json'};
import outlines from '../data/compact.json' with {type:'json'};
import {makeAcademyPlaza} from '../academy-plaza.js';
import {compactBlocks} from '../compact-blocks.js';

W.setData(data);
W.prepRoads();
const X=307.65,floor=W.ground(X,-132.36)+.13+.334;
const mat=new MeshBasicMaterial({side:DoubleSide});
function exterior(compact){
  const meshes=[],batches={},solids=[],buf=m=>batches[m]??=new W.Buf(),noop=()=>{};
  const tops=outlines.filter(t=>[767,5776,5777].includes(t.academy));
  if(compact){
    const before=globalThis.document;
    const g=new Proxy({createLinearGradient:()=>({addColorStop:noop})},{get:(o,k)=>o[k]??noop});
    try{
      globalThis.document={createElement:()=>({getContext:()=>g})};
      compactBlocks(tops,{buf,mats:{},night:[],lin:W.lin,D:W.D,ground:W.ground});
    }finally{
      if(before)globalThis.document=before;
      else delete globalThis.document;
    }
  }else{
    // Preserve the real building index, skipping unrelated blocks with a
    // footprint already handled separately by the world renderer.
    const {buildings}=W.D,nt=W.tops.length,nw=W.walls.length;
    try{
      W.D.buildings=Array(767).fill(W.D.waterClub).concat([buildings[767]]);
      W.makeBuildings();
      const {p,academy}=W.tops.at(-1);
      assert.equal(academy,767);
      assert.equal(W.walls.length-nw,p.length);
      const centre=i=>p.reduce((a,v)=>a+v[i],0)/p.length;
      batches.full=W.buf('plain',centre(0),centre(1));
    }finally{
      W.D.buildings=buildings;
      W.tops.length=nt;
      W.walls.length=nw;
    }
  }
  makeAcademyPlaza({...W,compact,tops,buf,mats:undefined,patch:noop,cyl:noop,ball:noop,sign:noop,
    solid:(x,z,w,d)=>solids.push([x,z,w,d]),
    box(m,x,y,z,w,h,d,c,ry=0){
      if(z<-139||z>-111||y>floor+3.5)return;
      meshes.push(new Mesh(new BoxGeometry(w,h,d).rotateY(ry).translate(x,y+h/2,z),mat));
    }});
  for(const b of Object.values(batches))if(b.nv)meshes.push(new Mesh(b.geo(false),mat));
  return {meshes,solids};
}

for(const compact of [true,false])test('Open lower school entrance and retained bicycle stop in '+(compact?'compact':'full'),()=>{
  const {meshes,solids}=exterior(compact);
  const through=(x,h)=>new Raycaster(new Vector3(x,floor+h,-126.3),new Vector3(0,0,1),0,1.5).intersectObjects(meshes,false);
  for(const dx of [-.645,-.3,0,.3,.645])for(const h of [.002,.1,.85,1.6,2.396]){
    assert.equal(through(X+dx,h).length,0,'obstruction at '+[dx,h]);
  }
  for(const dx of [-.7,.7])assert.ok(through(X+dx,1).length);
  assert.ok(through(X,2.44).length);
  for(const z of [-126.04,-125.94,-125.8,-125.64,-125.5,-125.28,-125.11]){
    const down=new Raycaster(new Vector3(X,floor+1,z),new Vector3(0,-1,0),0,1.7);
    const hit=down.intersectObjects(meshes,false)[0];
    assert.ok(Math.abs(hit?.point.y-(z< -125.855?floor-.164:floor))<1e-4,'tread or landing at z='+z);
  }
  assert.ok(solids.some(([x,z,w])=>Math.abs(x-X)<1e-5&&Math.abs(z+126.076)<1e-5&&w>3));
});
