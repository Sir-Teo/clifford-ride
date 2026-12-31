import test from 'node:test';
import assert from 'node:assert/strict';
import * as W from '../world.js';
import raw from '../data/world.json' with {type:'json'};
import compact from '../data/compact.json' with {type:'json'};
import {shoreEntries} from '../shore-towers.js';
import {southCourt} from '../horizon-south.js';

W.setData(raw);W.prepRoads();
test('each south entrance has a blue plate between the number and the intercom',()=>{
  const towers=shoreEntries({...W,compact:true,tops:[],towerTops:structuredClone(compact)});
  let samples=0,plates=0;
  for(const {lobby:e} of towers.filter(t=>t.lobby.south)){
    const buf=m=>({quad(a,b,c,d,n,uv,col){
      if(m!=='metal'||col[2]<col[0]*2)return;
      const project=([x,y,z])=>[(x-e.x)*e.dx+(z-e.z)*e.dz,
        y-e.y-.327,(z-e.z)*e.dx-(x-e.x)*e.dz];
      const [u,y,depth]=project(a),[v,h]=project(c);
      assert.ok(u<0&&v>0&&Math.abs(u+v)<1e-6);
      assert.ok(y>1.338&&h<2.014&&depth>0&&depth<.09);
      assert.ok(n[2]*e.dx-n[0]*e.dz>.999);
      plates++;
    }});
    southCourt({...W,ground(x,z){samples++;return W.ground(x,z)},
      buf,box(){},cyl(){},walls:[]},e,[],[]);
  }
  assert.equal(plates,3);
  assert.ok(samples<700);
});
