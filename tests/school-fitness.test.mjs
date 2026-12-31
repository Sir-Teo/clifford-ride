import test from 'node:test';
import assert from 'node:assert/strict';
import {Vector3,Raycaster} from '../lib/three.module.min.js';
import {compass} from '../school-inside.js';
import {makeFitness,fitnessViews} from '../school-fitness.js';
import {makeSchoolRoom} from '../school-room.js';

for(const compact of [true,false])test('pulley clearances and the walk to the trophy table, compact='+compact,()=>{
  const saved=globalThis.document,gradient={addColorStop(){}};
  const ctx=new Proxy({createLinearGradient:()=>gradient,createRadialGradient:()=>gradient},{get:(o,k)=>o[k]??(()=>{})});
  globalThis.document={createElement:()=>({getContext:()=>ctx})};
  try{
    const {scene,dispose,floors:[floor]}=makeSchoolRoom(makeFitness,compact);
    const meshes=scene.children.filter(o=>o.isMesh);
    const [x,,z]=fitnessViews[6];
    assert.ok(floor.safe(x,z));
    for(let t=.1;t<=4.5;t+=.08)assert.ok(floor.safe(-3.991,t));
    // A ray from the aisle must strike the near rim first, on either
    // flange. The cable groove sits 9 mm below the rim between them.
    const metal=meshes.find(m=>m.material.isMeshPhongMaterial);
    for(const [y,z] of [[1.983,3.44],[1.961,3.158],[1.742,3.081],[1.771,3.577]]){
      for(const dx of [-.023,0,.023]){
        const ray=new Raycaster(new Vector3(-2.66+dx,y,z-.11),new Vector3(0,0,1),0,.03);
        const hit=ray.intersectObject(metal)[0];
        assert.ok(Math.abs(hit?.distance-(dx ? .014 : .023))<.001);
      }
    }
    // Track the weight room and adjoining filmed sitting area separately.
    let gym=0,lounge=0;
    for(const {geometry:g} of meshes){
      const xyz=g.attributes.position;
      for(let i=0;i<g.index.count;i+=3){
        if(xyz.getX(g.index.getX(i))>4.65)lounge++;
        else gym++;
      }
    }
    assert.ok(gym<18200&&lounge>17000&&lounge<22000,[gym,lounge].join());
    assert.equal(fitnessViews.length,10);
    const cloth=meshes.find(m=>m.material.map?.image.width===256&&m.geometry.index.count>2000);
    assert.ok(cloth,'Both upholstered sofas and toy');
    assert.ok(floor.safe(4.546,3.17));
    for(const u of [1.78,4.39])assert.equal(floor.safe(4.546,u),false);
    assert.equal(floor.safe(8.49,0),false);
    // The clock sits just above the actor in the 852 by 480 frame.
    // Keep its projected position with the actor omitted.
    const clock=meshes.find(m=>m.material.map?.image.width===256&&m!==cloth);
    const corners=clock.geometry.attributes.position;
    const [X,Y,Z,,,fov]=fitnessViews[7],focal=240/Math.tan(fov*Math.PI/360);
    const u=426+focal*((corners.getX(4)+corners.getX(6))/2-X)/(Z-corners.getZ(4));
    const v=240-focal*((corners.getY(4)+corners.getY(6))/2-Y)/(Z-corners.getZ(4));
    assert.ok(Math.hypot(u-463,v-107)<8,[u,v]);
    const body={x:3,z:3.17,h:0,y:0};
    function to(u,v){
      const n=Math.ceil(Math.hypot(body.x-u,body.z-v)/.1);
      for(let j=n;j>0;j--)floor.move(body,(u-body.x)/j,(v-body.z)/j);
      assert.ok(Math.hypot(u-body.x,v-body.z)<.01,'Walk blocked at '+[body.x,body.z]);
    }
    to(8.52,3.17);to(8.52,2.93);to(10.317,1.792);
    to(10.317,-1.726);to(9.735,-1.726);
    let angle;
    const ctx=new Proxy({rotate:a=>angle=a},{get:(o,k)=>o[k]??(()=>{})});
    const exit={x:3,z:4.2};
    for(const [a,,c] of [...fitnessViews.slice(7),[8.49,0,-1.1],[6.17,0,-2.36]]){
      Object.assign(body,{x:a,z:c});
      for(let j=0;j<200&&Math.hypot(body.x-exit.x,body.z-exit.z)>.16;j++){
        compass(ctx,{id:'fitness',body,exit},false);
        floor.move(body,.093*Math.sin(angle),-.093*Math.cos(angle));
      }
      assert.ok(Math.hypot(body.x-exit.x,body.z-exit.z)<.17,'Follow exit arrow from '+[a,c]+' to '+[body.x,body.z]);
    }
    dispose();
  }finally{if(saved)globalThis.document=saved;else delete globalThis.document}
});
