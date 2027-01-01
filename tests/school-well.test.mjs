import test from 'node:test';
import assert from 'node:assert/strict';
import {Scene,Group,Raycaster,Vector3} from '../lib/three.module.min.js';
import {internationalWalk,teachingLayer} from '../school-international.js';
import {roomFilms} from '../school-film-links.js';
import {wellViews} from '../school-well.js';

for(const compact of [true,false])test('International lightwell, lift round trip and balcony clearance, compact='+compact,()=>{
  const doc=globalThis.document,gradient={addColorStop(){}};
  globalThis.document={createElement:()=>{
    const labels=[];
    const g=new Proxy({createLinearGradient:()=>gradient,createRadialGradient:()=>gradient,
      fillText:t=>labels.push(t)},{get:(o,k)=>o[k]??(()=>{})});
    return {getContext:()=>g,labels};
  }};
  const scene=new Scene(),avatar=new Group();
  scene.add(avatar);
  const wing=internationalWalk(scene,()=>31,compact),base=wing.height(0);
  const b={x:304.5,y:base,z:-329.26,h:0,dx:0,dz:0};
  const update=(time=0,rain=0)=>wing.update(b.x,b.z,time,rain,b.y+1.62,b);
  try{
    update();
    const court=scene.getObjectByName('International atrium · 国际楼中庭');
    assert.ok(court&&court.layers.isEnabled(teachingLayer));
    const meshes=court.children.filter(o=>o.isMesh);
    const art=(w,h)=>meshes.find(m=>m.material.map?.image.width===w&&m.material.map.image.height===h);
    // Six storeys of five windows plus five panes at the lobby return.
    // Both sets of lift doors have the same material.
    const windows=meshes.find(m=>m.material.isMeshBasicMaterial&&m.material.map?.image.width===512);
    assert.equal(windows.geometry.index.count,(6*5+5)*6);
    const lifts=art(320,512);
    assert.equal(lifts.geometry.index.count,2*2*6);
    assert.ok(art(768,768).material.map.image.labels.some(t=>t.includes('class of 2019')));
    assert.equal(wellViews.length,6);
    assert.deepEqual(Object.values(roomFilms.well).map(v=>v[1]),[206,207,213,212,214,755]);
    scene.updateMatrixWorld();
    const at=(x,y,z)=>court.localToWorld(new Vector3(x,y,z));
    for(const [i,[x,y,z]] of wing.branches.well.slice(0,2).entries()){
      const eye=new Vector3(x,y,z),delta=at(0,i?15.7:1,i?-10:-6).sub(eye);
      assert.ok(eye.distanceTo(at(...wellViews[i]))<1e-5);
      const hits=new Raycaster(eye,delta.clone().normalize(),0,delta.length()-.1).intersectObjects(meshes,false);
      assert.equal(hits.length,0,i?'Across to the gallery':'Down to the hedges');
    }
    const lamps=scene.getObjectByName('International · 国际楼').children.filter(m=>m.isPointLight);
    assert.equal(lamps.length,2);
    function lighting(){
      update(2,.7);
      // Classrooms across the court use the night shader.
      assert.equal(windows.material.userData.outlook.y,1);
      assert.equal(lifts.material.color.r,1);
      for(const lamp of lamps){
        assert.ok(lamp.visible&&lamp.layers.isEnabled(teachingLayer));
        assert.ok(Math.abs(lamp.getWorldPosition(new Vector3()).y-b.y-2.76)<.001);
      }
      update();
      assert.ok(lamps.every(l=>!l.visible));
      assert.equal(windows.material.userData.outlook.y,0);
    }
    function to(x,z,stop){
      const n=Math.ceil(Math.hypot(x-b.x,z-b.z)/.073);
      for(let i=n;i>0;i--){
        const dx=(x-b.x)/i,dz=(z-b.z)/i,X=b.x+dx,Z=b.z+dz;
        if(stop==='rail'&&!wing.pass(X,Z,null,b.y))return;
        assert.equal(wing.pass(X,Z,null,b.y),true,'feet '+[X,Z,b.y]);
        assert.equal(wing.pass(X,Z,b.y+1.62,b.y),true,'lens '+[X,Z,b.y]);
        assert.equal(wing.level(X,Z,b.y),b.y);
        Object.assign(b,{x:X,z:Z,dx,dz,h:Math.atan2(dx,-dz)});
        const lifted=wing.lift(b);
        update();
        assert.equal(avatar.parent,scene);
        assert.equal(court.parent,scene);
        if(lifted){
          assert.equal(stop,'lift');
          assert.equal(lifted,b);
          assert.equal(b.h,Math.PI/2);
          assert.equal(b.dx,0);
          assert.equal(b.dz,0);
          const {id,body}=wing.location(b);
          assert.equal(id,'well');
          if(body.y){
            const [x,z]=body.guide(body.x,body.y,body.z);
            assert.ok(x<b.x&&z===b.z,'face the car directly on arrival');
            assert.ok(wing.lift({...b,x,z,dx:-.06}),'the indicated pad changes floors');
          }
          const landing=at(z> -343?-6.83:-4.672,b.y-base,-14.2);
          assert.ok(landing.distanceTo(new Vector3(b.x,b.y,b.z))<.001);
          return;
        }
      }
      assert.ok(!stop,'expected '+stop);
    }
    const local=(u,v,stop)=>{const p=at(u,0,v);to(p.x,p.z,stop)};
    const path=[[304.5,-331.68],[301.4,-331.68],[301.4,-343.001]];
    for(const [x,z] of path){
      to(x,z);
      assert.equal(wing.location(b).id,'well');
    }
    lighting();
    // Check the margins in local coordinates. A single wide trigger
    // can pass both centre-line walks but catch the intervening wall.
    for(const car of [-6.83,-4.672])for(const side of [-1,1]){
      const approach=offset=>({...at(car+side*offset,0,-15.2),dx:-.07});
      assert.ok(wing.lift(approach(.66)));
      assert.equal(wing.lift(approach(.71)),undefined);
    }
    local(-5.75,-14.2);
    local(-6.77,-14.2);local(-6.77,-15.39,'lift');
    assert.equal(b.y,base+14.4);
    lighting();
    local(-5.75,11.34);local(0,11.34);local(0,8.34,'rail');
    assert.ok(b.x>304.5+10.26&&b.x<304.5+10.58,'upper parapet');
    local(0,11.34);local(-5.75,11.34);local(-5.75,-14.2);
    local(-4.66,-14.2);local(-4.66,-15.39,'lift');
    local(-4.66,-15.39,'lift');
    local(-4.66,-15.39,'lift');
    assert.equal(b.y,base);
    for(const p of path.reverse())to(...p);
    to(304.5,-329.26);
    assert.equal(wing.location(b),undefined);
    assert.equal(court.parent,scene);
    wing.update(100,100,0,0);
    assert.deepEqual(scene.children,[avatar]);
    assert.equal(court.children.length,0);
    assert.equal(windows.material.map.image.width,0);
  }finally{
    wing.update(100,100,0,0);
    if(doc)globalThis.document=doc;else delete globalThis.document;
  }
});
