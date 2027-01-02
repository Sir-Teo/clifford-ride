import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync,existsSync} from 'node:fs';
import * as T from '../lib/three.module.min.js';
import {crowd} from './folk-kit.mjs';
import {activities,actFrame,gaitOf,habit,habits,regard,wardrobe} from '../folk-acts.js';
import {walkFrame} from '../walk.js';
import {dropPicture,loadPicture} from '../texture-copies.js';

const {folk,scene,asked,restore}=await crowd();
restore();
const {image}=folk.who[0].lod[0].m.customDepthMaterial.userData.bones,half=T.DataUtils.fromHalfFloat;
// The same weighted transform as the vertex shader, for one vertex and row.
function posed(w,a,i,row,out){
  const column=w.f?66:0,x=a.position.getX(i),y=a.position.getY(i),z=a.position.getZ(i);
  out[0]=out[1]=out[2]=0;
  for(let k=0;k<4;k++){
    const weight=a.sw.array[4*i+k]/255;
    if(weight<.004)continue;
    for(let r=0;r<3;r++){
      const o=(row*image.width+column+a.sj.array[4*i+k]*3+r)*4,d=image.data;
      out[r]+=weight*(half(d[o])*x+half(d[o+1])*y+half(d[o+2])*z+half(d[o+3]));
    }
  }
  return out;
}

test('twenty figures load with two levels, and the large pictures wait',()=>{
  assert.equal(folk.who.length,20);
  assert.equal(scene.children.length,40);
  assert.ok(!asked.some(p=>/_near|folk\/(?!folk)\w+\.bin/.test(p)));
  for(const w of folk.who){
    for(const end of ['.bin','_near.webp','_near_n.jpg','.webp','_n.jpg'])
      assert.ok(existsSync(new URL('../models/folk/'+w.id+end,import.meta.url)),w.id+end);
    const [mid,far]=w.lod.map(l=>l.m.geometry.index.count/3);
    assert.ok(mid<5300&&far<1500,w.id+' '+mid+' '+far);
    assert.ok(Object.keys(w.lod[0].m.geometry.attributes).length+4<=16,'vertex attributes');
  }
  // The mix leans to older residents and the pupils are plainly dressed.
  assert.ok(folk.who.filter(w=>w.age>60).length>=4);
  assert.equal(folk.who.filter(w=>w.pupil).length,3);
});

test('the figure on foot shares its pictures with the same figure in the crowd',async()=>{
  const w=folk.who.find(w=>w.id==='dad');
  assert.equal(w.lod[0].m.material.map.source,await loadPicture('./models/folk/dad.webp'));
});

test('a lost picture costs one person, a lost group keeps the plain crowd',async()=>{
  // Shared pictures are kept. Let go of them, or none would be missing.
  const forget=()=>{for(const w of folk.who)for(const end of ['.webp','_n.jpg'])for(let i=0;i<4;i++)dropPicture('./models/folk/'+w.id+end);};
  forget();
  const one=await crowd({missing:/granny_n|teen\.webp/});one.restore();
  assert.equal(one.folk.who.length,18);
  assert.equal(one.scene.children.length,36);
  forget();
  const empty=new T.Scene();
  await assert.rejects(crowd({missing:/folk\/(teashop|jogger|teacher|mum|dance|auntie|granny|nainai|cleaner)/,scene:empty}));
  assert.equal(empty.children.length,0);
});

test('the closest level arrives on demand, and only three are held',async()=>{
  const near=await crowd();
  for(const w of near.folk.who.slice(0,7)){
    near.folk.time.value++;
    near.folk.level(w,16);
    for(let i=0;i<200&&w.near==='coming';i++)await new Promise(r=>setTimeout(r,5));
    assert.ok(w.near.m,w.id);
    assert.equal(near.folk.level(w,16),w.near);
    assert.equal(near.folk.level(w,100),w.lod[0]);
    assert.equal(near.folk.level(w,900),w.lod[1]);
    const {count}=w.near.m.geometry.index;
    assert.ok(count/3>6000&&count/3<15000,w.id+' '+count/3);
  }
  near.restore();
  assert.equal(near.folk.who.filter(w=>w.near).length,3);
});

test('every activity has its clips in both builds and takes up no more rows than it says',()=>{
  for(const w of folk.who)for(const [name,a] of Object.entries(activities)){
    for(const c of [...a.still,...(a.move?[a.move,'slow'+a.move]:[])].filter(c=>!/^slowwalk(text|call)$/.test(c)))
      assert.ok(w.clips[c],name+' '+c);
    for(const [start,n] of Object.values(w.clips))assert.ok(start+n<image.height);
  }
});

test('planted shoes travel with the ground in every walk and the clips stay above it',()=>{
  const p=[0,0,0],q=[0,0,0];
  let worst=0,far=0,sunk=0;
  for(const w of folk.who)for(const l of w.lod){
    const {attributes:a,index}=l.m.geometry,shoe=[...new Set(index.array)].filter(i=>a.position.getY(i)<.05);
    for(const name of Object.keys(w.gaits)){
      const g=gaitOf(w,name),[start,n]=w.clips[name];
      let slip=0;
      for(let f=0;f<n;f++){
        // The sole of the lower shoe, all of it within 12 mm of the ground.
        const all=shoe.map(i=>{posed(w,a,i,start+f,p);posed(w,a,i,start+f+1,q);return [a.sj.array[4*i]<18,(p[1]+q[1])/2,p[2]-q[2],p[1]]});
        const lows=[true,false].map(s=>Math.min(...all.filter(v=>v[0]===s).map(v=>v[1]))),go=k=>{const q=all.filter(v=>v[0]===k&&v[1]<lows[k?0:1]+.012);return q.reduce((t,v)=>t+v[2],0)/q.length};
        // Feet that hardly leave the ground: the one going back carries the weight.
        const side=name==='old'?go(true)>go(false):lows[0]<lows[1];
        const on=all.filter(v=>v[0]===side&&v[1]<lows[side?0:1]+.012),low=Math.min(...all.map(v=>v[3]));
        const travel=on.reduce((t,v)=>t+v[2],0)/on.length;
        slip+=Math.abs(travel*1000-(g.distance[f+1]-g.distance[f]));
        sunk=Math.max(sunk,Math.abs(low*1000-g.height[f]));
      }
      // One interval of double support may pick the lifting shoe.
      if(l===w.lod[0])worst=Math.max(worst,slip/(g.stride*1000));else far=Math.max(far,slip/(g.stride*1000));
    }
  }
  console.log('Worst slip, share of the stride',worst.toFixed(3),'beyond 18 m',far.toFixed(3),'worst sole error (mm)',sunk.toFixed(1));
  // The shuffle of the very old has a stride so short that a centimetre of
  // the distant, simplified shoe counts for much.
  assert.ok(worst<.06&&far<.4);
  assert.ok(sunk<32);
});

test('riders keep their hands on the grips, each in a row of their own',()=>{
  const rows=new Set(),p=[0,0,0];
  for(const w of folk.who){
    assert.equal(!!w.fit,!w.pupil&&w.age<=60,w.id);
    if(!w.fit)continue;
    const row=w.clips.ride[0],a=w.lod[0].m.geometry.attributes,sum=[new T.Vector3(),new T.Vector3()],n=[0,0];
    rows.add(row);
    for(let i=0;i<a.position.count;i++){
      const b=a.sj.array[4*i];
      if(b!==9&&b!==13)continue;
      posed(w,a,i,row,p);
      const s=b===9?0:1;sum[s].x+=p[0]*w.fit.scale;sum[s].y+=p[1]*w.fit.scale+w.fit.y;sum[s].z+=p[2]*w.fit.scale+w.fit.z;n[s]++;
    }
    for(const s of [0,1])assert.ok(sum[s].divideScalar(n[s]).distanceTo(new T.Vector3(s?-.274:.274,1.094,.226))<.004,w.id);
  }
  assert.equal(rows.size,13);
});

test('the dog and the carried things stay small, and load on first use',()=>{
  const {props}=folk;
  assert.equal(props.meshes.size,0);
  props.begin();
  const one=new T.Matrix4().elements;
  for(const f of [false,true])for(const kind of ['umbrella','phone','bag','paper','pram'])props.add(kind,f,one,[40,41,.5,0],[1,0,0]);
  assert.equal(props.meshes.size,9); // One pushchair serves both builds.
  for(const m of props.meshes.values()){
    assert.ok(m.geometry.attributes.position.count/3<1100,m.name);
    assert.ok(m.geometry.attributes.position.array.every(Number.isFinite),m.name);
  }
  props.end(()=>{});
  assert.ok(readFileSync(new URL('../models/folk/dog.bin',import.meta.url)).length<24000);
});

test('a change of activity fades from the pose they were in',()=>{
  const w=folk.who[2],sky={rain:0,sun:0,beat:0},o={i:3,h:0,gone:0};
  let f=actFrame(o,w,10,0,sky);
  const before=o.row;
  o.act='taichi';
  f=actFrame(o,w,10.02,0,sky);
  assert.equal(f[0],before);
  assert.ok(f[2]<.02);
  const [start,n]=w.clips.taichi;
  assert.ok(f[1]>=start&&f[1]<=start+n);
  for(let t=10.04;t<10.6;t+=.02)f=actFrame(o,w,t,0,sky);
  assert.ok(f[0]>=start&&f[0]<=start+n);
});

test('dancers keep time together, others do not',()=>{
  const w=folk.who[0],sky={rain:0,sun:0,beat:0},row=(i,act)=>{const f=actFrame({i,act},w,33.3,0,sky);return f[0]+f[2]};
  assert.equal(row(1,'dance'),row(8,'dance'));
  assert.notEqual(row(1,'taichi'),row(8,'taichi'));
});

test('umbrellas come out in the rain at the assumed share, and clothes stay the same',()=>{
  const w=folk.who[1],people=Array.from({length:600},(_,i)=>({i}));
  const wet=people.filter(o=>habit(o,w,{rain:1,sun:0},true)==='umbrella').length/600;
  const dry=people.filter(o=>habit(o,w,{rain:0,sun:.2},true)==='umbrella').length;
  assert.ok(Math.abs(wet-habits.rain)<.07,String(wet));
  assert.equal(dry,0);
  const o={i:12},first=structuredClone({...wardrobe(o,w),who:0});
  assert.deepEqual({...wardrobe(o,w),who:0},first);
  const looks=new Set(people.slice(0,60).map(p=>JSON.stringify(wardrobe(p,w).top.slice(0,3))));
  assert.ok(looks.size>=8);
});

test('people glance at somebody standing close, in front of them only',()=>{
  const o={i:2,h:0,look:0};
  let most=0;
  for(let t=0;t<10;t+=.05)most=Math.max(most,Math.abs(regard(o,1.2,1.6,t,false)));
  assert.ok(most>.4&&most<1.01);
  const back={i:2,h:0,look:0};
  for(let t=0;t<10;t+=.05)assert.ok(Math.abs(regard(back,0,-2,t,false))<1e-9);
});
