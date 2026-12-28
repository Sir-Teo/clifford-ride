import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import * as W from '../world.js';
import {gardenCar,plateUV} from '../garden-cars.js';
import {gardenScooters,streetCars} from '../garden-lane.js';
import {scooterPad} from '../garden-concrete.js';
import {scooterWheel,carrier} from '../garden-scooter.js';
import {streetEnamel,trafficPole} from '../garden-traffic.js';
import {gardenPlateImage,paintPapers,setGardenPlates,setGardenPapers} from '../garden-no2-finish.js';

test('18th Street uploads its plate sheet directly and places the red papers independently',t=>{
  const image=name=>{
    const b=readFileSync(new URL('../tex/garden-'+name+'.png',import.meta.url));
    assert.equal(b.toString('ascii',12,16),'IHDR');
    return {width:b.readUInt32BE(16),height:b.readUInt32BE(20)};
  };
  const plates=image('plates'),papers=image('papers');
  assert.deepEqual(plates,{width:1024,height:1024});
  assert.deepEqual(papers,{width:688,height:504});
  t.after(()=>{setGardenPlates(null);setGardenPapers(null)});
  const text=[],copies=[];
  const g=new Proxy({fillText:s=>text.push(s),drawImage:(...p)=>copies.push(p)},
    {get:(a,k)=>k in a?a[k]:()=>{}});
  setGardenPlates(plates);
  assert.equal(gardenPlateImage(()=>assert.fail('redundant plate canvas')),plates);
  paintPapers(g);
  assert.ok(text.includes('福'));
  setGardenPlates(null);
  setGardenPapers(papers);
  paintPapers(g);
  assert.deepEqual(copies,[[papers,0,520]]);
  const fallback=gardenPlateImage((width,height)=>[{width,height},g]);
  assert.deepEqual(fallback,plates);
  assert.ok(text.includes('绿怡花园十八街')&&text.includes('20'));
});

test('the saloon and both G9 ends stay in fictional tiles and read left to right',()=>{
  for(const [model,green] of [['saloon',false],['green4x4',true]]){
    const body=gardenCar(model),key=green?'greenPlate':'plate';
    const pos=body.children.find(m=>m.material.name===key).geometry.attributes.position;
    const uv=plateUV(pos.array,green);
    assert.equal(uv.count,pos.count);
    const seen=new Set();
    for(let i=0;i<pos.count;i++){
      const z=pos.getZ(i),y=green?(z>0?.542:.463):.652;
      const u=uv.getX(i)*4,v=uv.getY(i)*16;
      assert.equal(Math.floor(u),green?3:1);
      assert.equal(Math.floor(v),green?11:3);
      assert.ok((u%1-.5)*pos.getX(i)*z>=0);
      assert.ok((v%1-.5)*(y-pos.getY(i))>=0);
      seen.add(Math.sign(z));
    }
    assert.equal(seen.size,green?2:1);
  }
});

const [a,b,c,d]=scooterPad;
const [delivery,bike,,other]=gardenScooters;
const at=({s,x,z},u,v)=>[x+u*Math.cos(s)+v*Math.sin(s),z-u*Math.sin(s)+v*Math.cos(s)];
test('both front and rear scooter contact points are on the pad and the disc stays clear of the pole',()=>{
  for(const v of [.62,.662,-.56,-.57]){
    const [x,z]=at(bike,0,v);
    assert.ok(x>a+.14&&x<b-.14&&z>c+.14&&z<d-.14);
  }
  for(const compact of [true,false]){
    const mesh=new W.Buf();
    scooterWheel({buf:()=>mesh,ground:()=>0,lin:W.lin,compact},bike);
    assert.ok(mesh.nv>700&&mesh.nv<2200);
    for(let i=0;i<mesh.nv;i++){
      const [x,y,z]=mesh.P.subarray(3*i,3*i+3);
      assert.ok(x>a&&x<b&&z>c&&z<d&&y>.13);
      assert.ok(Math.hypot(x-216.52,z+523.69)>.22);
    }
  }
});

test('the small carrier stays inside its scooter footprint ahead of the SUV',()=>{
  let n=0;
  carrier({ground:()=>0,box:(key,x,y,z,w,h,d,col,s)=>{
    assert.equal(s,delivery.s);
    for(const u of [-w/2,w/2])for(const v of [-d/2,d/2]){
      const [X,Z]=at({s,x,z},u,v);
      const U=(X-delivery.x)*Math.cos(s)-(Z-delivery.z)*Math.sin(s);
      const V=(Z-delivery.z)*Math.cos(s)+(X-delivery.x)*Math.sin(s);
      assert.ok(Math.abs(U)<.31&&Math.abs(V)<.895);
      assert.ok(X<streetCars[1].x-streetCars[1].halfLength);
      assert.ok(X>other.x+.31);
    }
    n++;
  }},delivery);
  assert.ok(n>=8);
});

test('the nameplate preserves all seven glyphs, pinyin and both traffic discs on one canvas',()=>{
  const copies=[],wipes=[];
  const g={canvas:{},fillRect(){},drawImage:(...p)=>copies.push(p),clearRect:(...p)=>wipes.push(p)};
  streetEnamel(g);
  const chars=copies.filter(r=>r[3]===112);
  assert.equal(chars.length,7);
  assert.equal(copies.length,9);
  for(const [i,row] of chars.entries()){
    assert.equal(row[1],120+112*i);
    if(i)assert.ok(row[5]>chars[i-1][5]+chars[i-1][7]);
  }
  assert.ok(copies.every(row=>row[0]===g.canvas));
  assert.deepEqual(wipes,[[0,512,1024,224]]);
  const pole=new W.Buf();
  trafficPole(()=>pole,W.lin,0,0,0,2.78,true);
  for(let i=0;i<pole.nv;i++){
    const [x,y,z]=pole.P.subarray(3*i,3*i+3);
    assert.ok(Math.hypot(x,z)<(y>.3?.04:.045));
  }
});
