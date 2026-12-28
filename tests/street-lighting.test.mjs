import {vergeBay} from '../qingyi-verge.js';
import {courtLift} from '../fuyi-court.js';
import {schoolLift} from '../fuyi-school.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import * as W from '../world.js';
import {roadIndex} from '../navigation.js';
import {clearMedianLamps} from '../gate-median.js';
import {lampModel} from '../models.js';
import {lensPosition,bakeStreetLights,localLights} from '../street-lighting.js';

test('every bracket points over the road, including both sides of Clifford Avenue',()=>{
  const data=JSON.parse(readFileSync(new URL('../data/world.json',import.meta.url)));
  W.setData(data);
  W.prepRoads();
  const {nearRoad}=roadIndex(W.roads);
  const lenses=[];
  const {k}=lampModel();
  k.computeBoundingBox();
  const {min,max}=k.boundingBox;
  const offset=(min.x+max.x)/2;
  assert(Math.abs(offset-1.5)<.01);
  assert(Math.abs(min.z+max.z)<.001);
  let before=0,avenue=0;
  const shoulder=[];
  // Mapped roads and lamp bases both use the prepared street layout.
  const items=W.D.items.map(([X,Z,k,S])=>({x:X/10,z:Z/10,k,s:S/100}));
  clearMedianLamps(items);
  for(const {x,z,k:kind,s} of items){
    if(kind!==3)continue;
    const lens=lensPosition({x,z,s});
    const pavement=(x,z)=>nearRoad(x,z,r=>r.c<=7);
    const reversed=pavement(2*x-lens.x,2*z-lens.z);
    if(reversed.e<0)before++;
    const over=pavement(lens.x,lens.z);
    // The revised 19th Street now lies under the opposite end of this
    // lamp. Keep the actual arm facing Hongfu Road across the narrow verge.
    if(x===211.7 && z===-585.3){
      assert.equal(over.r.n,'鸿福路');
      assert.equal(reversed.r.n,'绿怡花园十九街');
      assert(reversed.e<0 && pavement(x,z).e>0);
    }
    assert(over.e<pavement(x,z).e-.2);
    const X=x+offset*Math.cos(s),Z=z-offset*Math.sin(s);
    if(over.r.n==='福怡路'&&courtLift(x,z)===.26){
      assert.equal(courtLift(lens.x,lens.z),.148);
      assert.equal(courtLift(X,Z),.148);
    }else if(x===-510&&z===76.8){
      assert.equal(schoolLift(x,z),.26);
      assert.equal(schoolLift(lens.x,lens.z),.147);
      assert.equal(schoolLift(X,Z),.147);
    }else if(over.r.i===6&&vergeBay(lens.x,lens.z)){
      // The two lamp bases stand in the planting behind the new bays.
      // Both the baked light and model lens must overhang the parking.
      assert(!vergeBay(x,z)&&vergeBay(X,Z));
      shoulder.push(x);
    }else{
      assert(over.e<0);
      assert(pavement(X,Z).e<0);
    }
    if(pavement(x,z).r.n==='祈福大道')avenue++;
    lenses.push(lens);
  }
  assert.deepEqual(shoulder,[-448.6,-403.4]);
  assert.equal(lenses.length,3656);
  assert.equal(before,45);
  assert.equal(avenue,61);
  const {width,rows,data:field}=bakeStreetLights(lenses,data.box);
  assert.equal(width,2048);
  assert.equal(rows,1639);
  for(const {x,z} of lenses){
    const i=Math.floor((x-data.box[0])*width/(data.box[1]-data.box[0]));
    const j=Math.floor((z-data.box[2])*rows/(data.box[3]-data.box[2]));
    assert(field[j*width+i]>150);
  }
});

test('street pools decay from the lamp centre and respect map edges',()=>{
  const box=[-15.5,15.5,-15.5,15.5];
  const bake=lenses=>bakeStreetLights(lenses,box,31).data;
  const lamp={x:0,z:0},field=bake([lamp]),centre=15*31+15;
  assert.equal(field[centre],180);
  assert.equal(field[centre+4],field[centre-4*31]);
  for(let d=1;d<=9;d++)assert(field[centre+d]<=field[centre+d-1]);
  assert.equal(field[centre+10],0);
  assert.equal(bake([lamp,lamp])[centre],255);
  assert.equal(bake([{x:-15,z:0}])[15*31+30],0);
});

test('the fifth lamp fades the fourth before it changes slots',()=>{
  const lenses=[0,1,2,9,-9].map(x=>({x,z:0}));
  const update=localLights(lenses,()=>2);
  const lights=lenses.slice(0,4).map(()=>({position:{set(x,y,z){Object.assign(this,{x,y,z})}}}));
  for(const x of [-.01,.01]){
    update(x,0,lights);
    assert.equal(lights[0].intensity,32);
    assert.equal(lights[0].position.y,8.4);
    assert.equal(lights[3].position.x,Math.sign(x)*9);
    assert(lights[3].intensity<.01);
  }
  update(100,0,lights);
  assert(lights.every(l=>l.intensity===0));
});

test('shelter downlights keep their mounting height and narrower footprint',()=>{
  const box=[-15.5,15.5,-15.5,15.5],lamp={x:0,z:0,h:3};
  const field=bakeStreetLights([lamp],box,31).data,centre=15*31+15;
  assert.equal(field[centre],180);
  assert.ok(field[centre+2]>0);
  assert.equal(field[centre+5],0);
  const light={position:{set(x,y,z){Object.assign(this,{x,y,z})}}};
  localLights([lamp],()=>26)(0,0,[light]);
  assert.equal(light.position.y,29);
  assert.ok(light.intensity>6&&light.intensity<8);
});
