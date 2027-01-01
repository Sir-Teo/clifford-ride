import test from 'node:test';
import assert from 'node:assert/strict';
import * as W from '../world.js';
import * as T from '../lib/three.module.min.js';
import {hospitalRings} from '../hospital-compact.js';
import {compactSite} from '../landmarks.js';
import {compactGrounds,remainingBlocks} from '../compact-grounds.js';
import {makeSchoolSports} from '../school-sports.js';
import data from '../data/world.json' with {type:'json'};
import roofs from '../data/compact.json' with {type:'json'};

test('compact shell matching tolerates rounding but keeps a changed outline',()=>{
  const p=[[0,1],[1,3],[3,0]],changed={p:[[0,1],[1,3.01],[3,0]]};
  assert.deepEqual(remainingBlocks([{p},changed],[{p:[[0,1],[1,3.004],[3,0]]}]),[changed]);
});

test('compact wards, hall and roof garden require all six profiled rings',()=>{
  W.setData(data);
  const site={D:W.D,tops:roofs};
  const rings=hospitalRings(site);
  assert.equal(rings.length,6);
  assert.deepEqual(rings.map(t=>t.hospitalCourt).filter(Boolean).sort(),['court','east','hall']);
  for(const {p} of rings){
    const other=roofs.map(t=>t.p===p?{...t,p:t.p.slice().reverse()}:t);
    assert.deepEqual(hospitalRings({...site,tops:other}),[]);
  }
});

test('surveyed campuses register real apertures and reuse the compact roof table',()=>{
  const previous=globalThis.document;
  const noop=()=>{},pixels=()=>({data:new Uint8ClampedArray(0)});
  const gradient=()=>({addColorStop:noop});
  globalThis.document={createElement(){
    const canvas={getContext:()=>pen};
    const pen=new Proxy({canvas,getImageData:pixels,createImageData:pixels,createLinearGradient:gradient,
      createRadialGradient:gradient,measureText:text=>({width:text.length*16})},
      {get:(o,k)=>o[k]??noop});
    return canvas;
  }};
  try{
    for(const key of ['road','worn','tile','pave','bark','grass','plaster'])W.IM[key]={n:1,image:{width:1,height:1}};
    W.setData(data);
    W.prepRoads();
    const scene=new T.Scene();
    W.makeMaterials({compact:true});
    W.tops.push(...roofs);
    W.makeWater(scene);
    const site=compactSite(scene);
    const {blocks,items,hillPlants}=compactGrounds(site);
    assert.equal(W.tops.length,roofs.length);
    // Replace five inward faces on each of the three northern 599
    // projections. Keep all back walls and the compact floor exports.
    const north=blocks.filter(t=>t.north17);
    assert.deepEqual(north.map(t=>t.p[0][0]).sort((a,b)=>a-b),[19.5,51.6,84]);
    assert.ok(!W.tops.some(t=>t.north17));
    for(const home of north){
      assert.deepEqual([...home.north17].sort((a,b)=>a-b),[0,1,13,14,15]);
      assert.ok(W.tops.some(t=>t.p===home.p&&t.lo===home.lo&&t.top===home.top));
    }
    const lobbies=blocks.filter(t=>t.clubLobby);
    assert.equal(lobbies.length,1);
    assert.ok(!W.tops.some(t=>t.clubLobby));
    assert.ok(W.tops.some(t=>t.p===lobbies[0].p));
    const glow=W.mats.clubLobbyGlass;
    assert.ok(glow!==W.mats.foyer&&W.night.some(([m,a])=>m===glow&&a>0));
    assert.equal(glow.emissiveMap.image.width,64);
    // 90 Kangyi walk-ups, 66 Diewu walk-ups, four plain end buildings, 159 Qingyi and three low blocks, 74 Haiqing, 24 Cuiyi and 79 D区 buildings
    // share their site-specific models between graphics modes.
    // The uphill court now includes the entrance and the two school wings.
    // Both 祈福半山幼儿园 wings have real windows and an entrance.
    // Both low western buildings in 山泉居 also replace generic shells.
    // The four Mingjia outlines retain navigation and lose only the stock shell.
    const hall=W.pts(W.D.serviceHall[4]);
    assert.equal(roofs.length-blocks.length,888);
    assert.equal(roofs.find(t=>t.p.join()===hall.join()).floors,4);
    assert.ok(!blocks.some(t=>t.p.join()===hall.join()));
    assert.equal(W.D.mingjia.plan.length,4);
    for(const b of W.D.mingjia.plan){
      const ring=W.pts(b[4]);
      assert.equal(roofs.filter(t=>t.p.join()===ring.join()).length,1);
      assert.ok(!blocks.some(t=>t.p.join()===ring.join()));
    }
    assert.ok(W.walls.some(w=>w.join()==='1206,240.07,1214,240.07'));
    assert.ok(hillPlants.some(t=>t.x===1178.5&&t.z===237&&t.k===0&&Number.isFinite(t.azimuth)));
    assert.ok(roofs.some(t=>t.academy===5779)&&!blocks.some(t=>t.academy===5779));
    assert.equal(W.mats.academyPane.map.image.width,96);
    assert.equal(W.mats.academyQuiet.map,W.mats.academyPane.map);
    assert.ok(W.mats.lapWater&&W.mats.swimNumber);
    assert.equal(W.mats.lapWater.map.image.width,128);
    assert.equal(W.mats.lapWater.normalMap,W.waterMat.normalMap);
    for(const b of W.D.hilltop.plan){
      const ring=W.pts(b[4]);
      assert.equal(roofs.filter(t=>t.p.join()===ring.join()).length,1);
      assert.ok(!blocks.some(t=>t.p.join()===ring.join()));
    }
    assert.ok(!blocks.some(t=>t.p.join()===W.pts(W.D.eastCourt.plan[0][4]).join()));
    // The market deck keeps a map roof but has open parking below it.
    const garage=W.pts(W.D.zhongfu.garage[4]);
    assert.ok(roofs.some(t=>t.p.join()===garage.join()));
    assert.ok(!blocks.some(t=>t.p.join()===garage.join()));
    assert.ok(blocks.some(t=>t.p.join()===W.D.zhongfu.west.join()));
    const pit=W.pts(W.D.hongfu[4]);
    const pitRing=t=>JSON.stringify(t.p)===JSON.stringify(pit);
    assert.equal(W.tops.filter(pitRing).length,1);
    assert.equal(blocks.some(pitRing),false);
    for(let i=0;i<4;i++)assert.ok(W.walls.some(w=>w.join()===[...pit[i],...pit[(i+1)%4]].join()));
    for(const b of W.D.west.plan){
      const same=t=>JSON.stringify(t.p)===JSON.stringify(W.pts(b[4]));
      assert.equal(roofs.filter(same).length,1);
      assert.ok(!blocks.some(same));
    }
    assert.ok(W.mats.westMirror&&W.mats.estatesPane);
    assert.equal(items.filter(a=>a.k===4&&a.x===-807.97).length,7);
    assert.ok(!blocks.some(t=>t.name==='毓秀小学'||t.name==='祈福倚湖湾幼儿园'));
    assert.ok(items.length>5000&&items.every(p=>[p.x,p.z,p.k,p.s].every(Number.isFinite)));
    assert.ok(W.walls.every(w=>w.every(Number.isFinite)));
    assert.ok(!blocks.some(t=>t.name==='一号楼'||t.name==='二号楼'));
    assert.equal(W.mats.hosp.map.image.width,256);
    assert.ok(W.mats.cultureMesh&&W.mats.kyIron&&W.mats.shanWater);
    // The western sports courts share their cords with Clifford School.
    makeSchoolSports(site,W.D);
    W.flush(scene);
    for(const mesh of scene.children){
      const p=mesh.geometry.attributes.position;
      assert.ok(p.array.every(Number.isFinite));
      assert.ok(mesh.material);
    }
  }finally{
    if(previous)globalThis.document=previous;
    else delete globalThis.document;
  }
});
