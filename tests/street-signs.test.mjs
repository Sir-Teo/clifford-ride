import {villaName} from '../villa-streets.js';
import {fuxiangName} from '../aqu-ride.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import * as W from '../world.js';
import {roadIndex,seg} from '../navigation.js';
import {bladeAxis,bladeGeometry,paintBlade,pinyin,signSites,streetSigns} from '../street-signs.js';
import {cuiyiSixteen} from '../cuiyi-sixteen.js';
import {cuiyiFifteen} from '../cuiyi-fifteen.js';

test('blades track either travel direction with east or south on the front right',()=>{
  for(const [x,z] of [[1,0],[-1,0],[0,1],[0,-1],[.8,.6],[-.6,-.8]]){
    const {angle,eastWest}=bladeAxis(x,z);
    const dx=Math.cos(angle),dz=-Math.sin(angle);
    assert(Math.abs(dx*z-dz*x)<1e-8,'blade parallel to street');
    assert((eastWest?dx:dz)>.7);
    assert.equal(eastWest,Math.abs(x)>Math.abs(z));
  }
});

test('both faces cover every pixel once, with upright names and opposite compass labels',()=>{
  const {normal,uv,position}=bladeGeometry().attributes;
  for(const face of [1,-1]){
    const pixels=new Uint8Array(336*104);
    for(let i=0;i<uv.count;i+=4){
      if(normal.getZ(i)!==face)continue;
      const x=j=>Math.round(336*(.5+face*position.getX(j)/1.75));
      const y=j=>Math.round(104*(.5+position.getY(j)/.54));
      const shift=Math.round(336*uv.getX(i))-x(i);
      for(let j=i;j<i+4;j++){
        assert.ok(Math.abs(336*uv.getX(j)-x(j)-shift)<.0001);
        assert.ok(Math.abs(104*uv.getY(j)-y(j))<.0001);
      }
      for(let t=y(i);t<y(i+2);t++)for(let u=x(i);u<x(i+2);u++){
        const compass=face<0&&t>=16&&t<88;
        const dx=compass&&u>=8&&u<38?290:compass&&u>=298&&u<328?-290:0;
        assert.equal(shift,dx);
        pixels[t*336+u]++;
      }
    }
    assert.ok(pixels.every(n=>n===1));
  }
});

test('each name and its pinyin are painted once on a single full-resolution face',t=>{
  const saved=globalThis.document,words=[];
  t.after(()=>{if(saved===undefined)delete globalThis.document;else globalThis.document=saved});
  const noop=()=>{},ctx=new Proxy({createLinearGradient:()=>({addColorStop:noop}),
    fillText:(s,x,y)=>words.push([s,x,y])},{get:(v,k)=>v[k]??noop});
  globalThis.document={createElement:()=>({getContext:()=>ctx})};
  for(const east of [true,false]){
    words.length=0;
    const c=paintBlade('青怡路',east);
    assert.deepEqual([c.width,c.height],[336,104]);
    assert.deepEqual(words.slice(0,4),[[east?'西':'北',23,37],[east?'W':'N',23,73],
      [east?'东':'南',313,37],[east?'E':'S',313,73]]);
    assert.deepEqual(words.slice(4).map(w=>w[0]),['青','怡','路','QINGYI LU']);
  }
});

test('street labels use full pinyin, numbered rows and a safe map-only fallback',()=>{
  assert.equal(pinyin('湖景路'),'HUJING LU');
  assert.equal(pinyin('祈福大道'),'QIFU DADAO');
  assert.equal(pinyin('学院路'),'XUEYUAN LU');
  assert.equal(pinyin('鸿福路'),'HONGFU LU');
  assert.equal(pinyin('绿怡花园十九街'),'LÜYIHUAYUAN 19 JIE');
  assert.equal(pinyin('翠湖二十六路'),'CUIHU 26 LU');
  assert.equal(pinyin('福祥八街'),'FUXIANG 8 JIE');
  assert.equal(pinyin('福临十一街'),'FULIN 11 JIE');
  assert.equal(pinyin('福华十街'),'FUHUA 10 JIE');
  assert.equal(pinyin('Y872（旧市广路）'),'');
  assert.equal(pinyin('未知路'),'');
});

test('posts include both ends of 湖景路 and stay off the carriageway',()=>{
  W.setData(JSON.parse(readFileSync(new URL('../data/world.json',import.meta.url))));
  W.prepRoads();
  const {roadH}=roadIndex(W.roads);
  const sites=signSites(W.roads,roadH);
  // The C区 mouths have green estate plates instead. See cqu-corners.js.
  assert.equal(sites.length,399);
  assert.equal(sites.filter(s=>s.name==='湖景路').length,2);
  const names=new Set(signSites(W.roads,roadH,fuxiangName).map(s=>s.name));
  for(const n of ['福祥八街','福祥十街'])assert.ok(names.has(n),n);
  assert.equal(sites.filter(s=>pinyin(s.name)).length,369);
  for(const {x,z,name} of sites){
    assert(W.roads.some(r=>r.n===name));
    for(const [a,b,q] of roadH.get(x,z))if(q.c<8)assert(seg(x,z,a,b)[0]>=q.w/2+.5);
  }
});

test('十五街 keeps one east name plate and shows the red disc to traffic from 祈福大道',()=>{
  W.setData(JSON.parse(readFileSync(new URL('../data/world.json',import.meta.url))));
  W.prepRoads();
  const {roadH}=roadIndex(W.roads),r=W.roads[597],ring=W.pts(W.D.estate[0]);
  const sites=signSites([r],roadH);
  assert.equal(sites.length,1);
  assert.ok(sites[0].x>90&&!sites[0].meadows);
  assert.equal(signSites([{...r,p:r.p.with(4,[0,-432])}],roadH).length,2);
  for(const compact of [true,false]){
    const metal=new W.Buf(),posts=[],bars=[];
    cuiyiFifteen({...W,tops:[],cyl(){},drawDrain(){},buf:()=>metal,
      solid(x,z){if(x< -119)posts.push([x,z])},
      box(m,x,y,z,w,h,d,c,a){if(c==='#fffaf1')bars.push({x,y,z,w,h,a})}},compact);
    assert.deepEqual(posts,[[-120,-427.9]]);
    const [[x,z]]=posts;
    assert.ok(W.inside(ring,x,z)&&W.roadGap(x,z)>.65);
    assert.equal(bars.length,1);
    const bar=bars[0];
    assert.ok(bar.x<x&&bar.z===z&&bar.w>.6&&bar.h>.12&&Math.sin(bar.a)===-1);
    assert.ok(bar.y-W.ground(x,z)>2.25);
    let red=0;
    for(let i=0;i<metal.nv;i++){
      if(metal.C[4*i]<4*metal.C[4*i+1]||metal.P[3*i]>-120)continue;
      assert.equal(metal.N[4*i],-127);
      assert.ok(metal.P[3*i]>bar.x&&metal.P[3*i+1]>W.ground(x,z)+1.98);
      red++;
    }
    assert.ok(red>=32);
  }
});

test('the green MEADOWS 16 sign and yield replace only the east blue marker',()=>{
  W.setData(JSON.parse(readFileSync(new URL('../data/world.json',import.meta.url))));
  W.prepRoads();
  const {roadH}=roadIndex(W.roads),r=W.roads[598],ring=W.pts(W.D.estate[0]);
  const sites=signSites([r],roadH),east=sites.find(s=>s.meadows);
  assert.equal(sites.length,2);
  assert.ok(east.x>90&&sites.some(s=>s.x< -100&&!s.meadows));
  assert.ok(!signSites([{...r,i:597}],roadH).some(s=>s.meadows));
  for(const compact of [true,false]){
    let group,poles;
    streetSigns({add(g,p){group=g;poles=p}},[r],roadH,undefined,compact)(east.x,east.z);
    assert.equal(group.children.length,0);
    assert.equal(poles.count,0);
    const metal=new W.Buf(),posts=[],drawings=[];
    cuiyiSixteen({...W,tops:[],box(){},cyl(){},drawDrain(){},buf:()=>metal,
      solid(x,z){if(x>90)posts.push([x,z])},
      sign(t,x,y,z,a,w,h,o){if(x>90)drawings.push({x,y,z,a,w,h,o})}},compact);
    assert.equal(posts.length,2);
    assert.deepEqual(posts[0],[east.x,east.z]);
    for(const [x,z] of posts)assert.ok(W.inside(ring,x,z)&&W.roadGap(x,z)>.65);
    assert.equal(drawings.length,2);
    const words=[],panels=[];
    const g=new Proxy({fillText(s){words.push(s)},fillRect(){panels.push(this.fillStyle)}},
      {get:(obj,k)=>obj[k]??(()=>{})});
    for(const {x,y,z,a,w,h,o} of drawings){
      assert.ok(Math.sin(a)<-.8&&y-h/2>W.ground(x,z)+1.9);
      o.draw(g,w*o.pixelsPerMetre,h*o.pixelsPerMetre);
    }
    assert.deepEqual(panels,['#185247','#185247']);
    assert.deepEqual(words,['绿怡','16','MEADOWS','STREET','街','让']);
  }
});

test('villa approaches follow the local rows and leave photographed corners clear',()=>{
  W.setData(JSON.parse(readFileSync(new URL('../data/world.json',import.meta.url))));
  W.prepRoads();
  const {roadH,nearRoad}=roadIndex(W.roads);
  const sites=signSites(W.roads,roadH,villaName),added=sites.filter(s=>s.corner);
  assert.equal(added.length,18);
  assert.equal(new Set(added.map(s=>s.name)).size,18);
  assert.equal(added.filter(s=>s.name.startsWith('福临')).length,10);
  for(const s of added){
    const {r,e}=nearRoad(s.x,s.z,r=>r.c<8);
    assert.ok(e>(r.i===251?.7:.95)&&e<1.4);
    assert.equal(s.name,villaName(r,s.x));
    assert.ok(s.eastWest&&pinyin(s.name));
  }
  for(const [x,z] of [[614.72,-203.12],[866.68,-326.62],[1118.43,-254.03]])
    assert.ok(!sites.some(s=>Math.hypot(s.x-x,s.z-z)<13));
});

for(const compact of [true,false])test((compact?'compact':'full')+' rides release distant signs and rebuild them on return',t=>{
  W.setData(JSON.parse(readFileSync(new URL('../data/world.json',import.meta.url))));
  W.prepRoads();
  const {roadH}=roadIndex(W.roads);
  const [{x,z}]=signSites(W.roads,roadH);
  const noop=()=>{};
  const ctx=new Proxy({createLinearGradient:()=>({addColorStop:noop})},{get:(v,k)=>v[k]??noop});
  const saved=globalThis.document;
  t.after(()=>{if(saved===undefined)delete globalThis.document;else globalThis.document=saved});
  globalThis.document={createElement:()=>({getContext:()=>ctx})};
  let signs,poles;
  const refresh=streetSigns({add(group,posts){signs=group;poles=posts}},W.roads,roadH,villaName,compact);
  assert.equal(poles.geometry.index.count/3,176);
  refresh(x,z);
  const {material}=signs.children[0];
  let released=0;
  material.map.addEventListener('dispose',()=>released++);
  refresh(x+25,z);
  assert.equal(released,0);
  refresh(x+150,z);
  assert.equal(released,compact?1:0);
  refresh(x+10000,z);
  assert.equal(released,1);
  assert.equal(material.map.image.width,1);
  refresh(x,z);
  assert.notEqual(signs.children[0].material,material);
  assert.equal(signs.children[0].material.map.image.width,336);
});
