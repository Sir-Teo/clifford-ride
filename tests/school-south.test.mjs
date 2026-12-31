import test from 'node:test';
import assert from 'node:assert/strict';
import {BoxGeometry,Mesh,PerspectiveCamera,Raycaster,Scene,Vector3} from '../lib/three.module.min.js';
import * as W from '../world.js';
import data from '../data/world.json' with {type:'json'};
import {dormLift,makeDormFacades} from '../academy-dorms.js';
import {dormCourtLift} from '../dorm-court.js';
import {schoolDoor} from '../school-door.js';
import {doorFor,names,openRooms} from '../school-entries.js';
import {doorsByBlock,entries,southWall,threshold,linkX,linkLift,linkPass} from '../school-south-plan.js';

W.setData(data);
W.prepRoads();
const near=(a,b,tol=1e-6)=>assert.ok(Math.abs(a-b)<tol,a+' vs '+b);

test('The school survey has one south-room opening per wall in both ring orders',()=>{
  for(const [block,id] of [[766,'boarding'],[765,'cafeteria'],[5777,'theatre']]){
    const entry=doorsByBlock[block],{x,z}=entry;
    assert.equal(entry,entries[id]);
    const [,floors,,,ring]=W.D.buildings[block],outline=W.pts(ring);
    const y=threshold(entry,W.ground),levels=outline.map(p=>W.ground(...p));
    const lo=Math.min(...levels)-.18,base=Math.max(...levels)+.25,top=base+floors*3.6;
    if(id!=='theatre'){
      // The east dorm tile starts 20 cm behind the survey line. The
      // outside sill must span that recess even when walking outwards.
      const buf=new W.Buf();
      let bridged=false;
      makeDormFacades({ground:W.ground,lin:W.lin,buf:()=>buf,solid(){},
        box(_,u,h,v,w,H,d){
          const offset=(u-x)*entry.nx;
          if(Math.abs(v-z)<.01&&w>=1.55&&Math.abs(h+H-y)<.01&&
            offset-d/2<-.21&&offset+d/2>.01)bridged=true;
        }},{academy:block,p:outline,lo:base,top,floors});
      assert.ok(bridged,id+' sill');
    }
    for(const p of [outline,outline.slice().reverse()]){
      for(const bands of [[[lo,top]],[[lo,base],[base,top]]]){
        const edges=[],crossings=[];
        for(const [i,a] of p.entries()){
          const b=p[(i+1)%p.length],dx=b[0]-a[0],dz=b[1]-a[1],len=Math.hypot(dx,dz);
          const n=[-dz/len,0,dx/len],faces=[],batch={quad:(...q)=>faces.push(q)};
          for(const [bottom,upper] of bands)
            southWall(entry,batch,a,b,n,bottom,upper,W.ground,'plaster');
          if(!faces.length)continue;
          if(block===766&&Math.abs(dx)>Math.abs(dz)){
            const v=a[1]+dz*(linkX-a[0])/dx,h=W.ground(linkX,v)+linkLift(v);
            crossings.push(+v.toFixed(3));
            let area=0;
            for(const [l,r,t,u,normal] of faces){
              assert.equal(normal,n);
              assert.ok((r[0]-l[0])*dx>0&&t[1]>l[1]);
              for(const q of [l,r,t,u])near(q[2],a[1]+dz*(q[0]-a[0])/dx);
              area+=Math.abs(l[0]-r[0])*(t[1]-l[1]);
              if(Math.min(l[0],r[0])<273.9-1e-6&&Math.max(l[0],r[0])>271.5+1e-6){
                near((l[0]+r[0])/2,linkX);
                near(Math.abs(r[0]-l[0]),2.4);
                assert.ok(t[1]<=h+1e-6||l[1]>=h+3-1e-6,'no blocked passage or seam');
              }
            }
            near(area,Math.abs(dx)*(top-lo)-2.4*3);
            continue;
          }
          edges.push(i);
          let area=0;
          for(const [l,r,t,u,normal] of faces){
            assert.equal(normal,n);
            assert.ok((r[2]-l[2])*dz>0&&t[1]>l[1],'nonempty face follows input ring');
            for(const q of [l,r,t,u])near(q[0],a[0]+dx*(q[2]-a[1])/dz);
            const width=Math.abs(r[2]-l[2]);
            area+=width*(t[1]-l[1]);
            if(Math.min(l[2],r[2])<z&&Math.max(l[2],r[2])>z){
              near(width,1.6);
              near((l[0]+r[0])/2,x);
              near((l[2]+r[2])/2,z);
              assert.ok(t[1]<=y||l[1]>=y+2.35,'no stone or plaster across the opening');
            }
          }
          near(area,Math.abs(dz)*(top-lo)-1.6*2.35);
        }
        assert.equal(edges.length,1,id);
        assert.deepEqual(crossings.sort((x,y)=>x-y),block===766?[-11.386,5.5,5.7,18.4]:[]);
      }
    }
  }
});

test('the through passage has two open thresholds, solid jambs and a continuous tiled surface',()=>{
  let last;
  for(let j=0;j<=320;j++){
    const z=-13.6+j*.1,y=W.ground(linkX,z)+dormLift(linkX,z,W.ground);
    if(j)assert.ok(Math.abs(last-y)<.001);
    last=y;
    if(z< -11.38)continue;
    for(const s of [-1,1]){
      assert.equal(linkPass(linkX+s*.8,z,null,W.ground),true);
      assert.equal(linkPass(linkX+s*.91,z,null,W.ground),false);
      assert.equal(linkPass(linkX+s*.95,z,y+1.62,W.ground),true);
      assert.equal(linkPass(linkX+s*1.08,z,y+1.62,W.ground),false);
    }
    assert.equal(linkPass(linkX,z,y+2.92,W.ground),false);
    assert.equal(linkPass(linkX,z,y+.05,W.ground),false);
    assert.equal(linkPass(275,z,null,W.ground),undefined);
  }
  for(const z of [-12,19])assert.equal(linkPass(linkX,z,null,W.ground),undefined);
});

for(const compact of [true,false])test('One walker crosses the dormitory porticos and Administration stairs, compact='+compact,t=>{
  const prev=globalThis.document,gradient={addColorStop(){}};
  const g=new Proxy({createLinearGradient:()=>gradient,createRadialGradient:()=>gradient},
    {get:(o,k)=>o[k]??(()=>{})});
  globalThis.document={createElement:()=>({getContext:()=>g})};
  t.after(()=>{if(prev)globalThis.document=prev;else delete globalThis.document});
  const scene=new Scene(),door=schoolDoor(scene,W.ground,compact),{south}=door;
  const b={x:0,y:0,z:0,h:0,dx:0,dz:0},loaded=[];
  const sync=()=>door.update(b.x,b.z,0,0,b.y+1.62,b);
  const level=()=>door.level(b.x,b.z,b.y)??W.ground(b.x,b.z)+
    Math.max(dormLift(b.x,b.z,W.ground),dormCourtLift(b.x,b.z));
  const cam=new PerspectiveCamera(62,1.6,.035,350);
  for(const [id,start,route] of [
    ['theatre',338.91,[[348.205,-153.28],[348.205,-141.72],[353.145,-141.72]]],
    ['boarding',310.21,[[301.22,42.5]]],
    ['cafeteria',341.05,[[347.88,46],[347.88,54.66]]]
  ]){
    const entry=entries[id],{x,z}=entry,y=threshold(entry,W.ground),dir=id==='boarding'?-1:1;
    // Each position is within the old 25 m load radius but behind an
    // unbroken wall. The room becomes visible on the garden approach.
    const behind={theatre:[359,-135],boarding:[291,60],cafeteria:[359,24]}[id];
    const name=names(id).slice(0,2).join(' · ');
    south.update(...behind,0,0);
    assert.equal(scene.getObjectByName(name),undefined,id+' deferred');
    assert.equal(openRooms[id],'south');
    near(doorFor(id).x,x,.001);near(doorFor(id).z,z);
    // Move between the outdoor start points. Reuse the same walker and
    // controller throughout each approach, room visit and return.
    Object.assign(b,{x:start,z,h:dir*Math.PI/2,y,dx:0,dz:0});
    b.y=level();
    sync();
    const group=scene.getObjectByName(name);
    assert.ok(group,id+' mounted');
    near(group.position.y,y);
    assert.ok(group.visible);
    south.update(...behind,2,1);
    south.restore();
    assert.ok(!group.visible,id+' hidden from behind');
    sync();
    assert.ok(group.visible&&group===scene.getObjectByName(name),id+' reuses the room on return');
    loaded.push([group,group.children.flatMap(m=>m.material.map?[m.material.map]:[])]);
    const arrival=south.arrival(null,false,id);
    assert.equal(south.location(arrival).id,id);
    near(arrival.y,y);
    assert.equal(door.pass(arrival.x,arrival.z,null,y),true);

    // The wall cut, the narrow inner liner and the shoulder camera
    // must all agree after world placement and the cafeteria's scaling.
    group.updateMatrixWorld(true);
    const ray=new Raycaster();
    for(const d of [.21,.42,1.14])for(const v of [-.4,0,.4]){
      ray.set(new Vector3(x+dir*d,y+.35,z+v),new Vector3(0,-1,0));
      ray.far=.4;
      near(ray.intersectObjects(group.children,false)[0]?.point.y,y,.01);
    }
    for(const side of [-1,1])for(const h of [.08,1.62,2.29]){
      for(const v of [-.72,0,.72]){
        ray.set(new Vector3(x-side*.7,y+h,z+v),new Vector3(side,0,0));
        ray.far=1.4;
        assert.equal(ray.intersectObjects(group.children,false).length,0,id+' '+[v,h,side]);
      }
    }
    for(const d of [-.24,0,.25]){
      const X=x+dir*d;
      assert.equal(door.pass(X,z,null,y),true);
      assert.equal(door.pass(X,z,y+2.38,y),false,'lintel');
      for(const v of [-1,1]){
        assert.equal(door.pass(X,z+v*.36,y+1.72,y),true,'camera');
        assert.equal(door.pass(X,z+v*.86,null,y),false,'side wall');
      }
    }
    function walk(u,v){
      for(let j=Math.ceil(Math.hypot(u-b.x,v-b.z)/.023);j>0;j--){
        b.dx=(u-b.x)/j;b.dz=(v-b.z)/j;b.x+=b.dx;b.z+=b.dz;
        const depth=dir*(b.x-x);
        const feet=door.pass(b.x,b.z,null,b.y);
        const h=level(),eye=door.pass(b.x,b.z,h+1.62,b.y);
        assert.ok(Math.abs(h-b.y)<.022,id+' height '+[b.x,b.z,b.y,h]);
        if(id==='theatre'||depth>-.34){
          assert.equal(feet,true,id+' floor '+[b.x,b.z,b.y]);
          assert.equal(eye,true,id+' lens '+[b.x,b.z,h]);
          if(depth>0){
            assert.equal(south.location(b)?.id,id);
            near(door.level(b.x,b.z,b.y),h);
          }
        }else{
          // Beyond the doorway the ordinary estate collision grid takes over.
          assert.notEqual(feet,false);assert.notEqual(eye,false);
        }
        b.y=h;
        if(j%13===0)sync();
      }
      sync();
    }
    walk(x+dir*1.14,z);
    near(b.y,y);
    assert.ok(door.inside(b.x,b.z));
    assert.equal(door.teaching(b.z,b.x),south);
    cam.position.set(b.x,y+1.62,b.z);
    cam.lookAt(x+dir*3,y+1.62,z);
    assert.equal(south.enclosed(cam),true);
    cam.lookAt(x-dir*3,y+1.62,z);
    assert.equal(south.enclosed(cam),false);
    const wall=new Mesh(new BoxGeometry(.4,.4,.4));
    wall.position.set(x-dir*2,y+1.5,z+7);
    scene.add(wall);wall.updateMatrixWorld();
    const view=south.street(cam.position);
    assert.equal(wall.visible,false,'street geometry behind plaster');
    assert.ok(view.containsPoint(new Vector3(x-dir*2,y+1.5,z)));
    assert.ok(!view.containsPoint(new Vector3(x-dir*2,y+1.5,z+7)));
    south.restore();
    assert.equal(wall.visible,true,'restore street on exit');
    scene.remove(wall);wall.material.dispose();wall.geometry.dispose();
    if(id!=='theatre'){
      assert.equal(door.pass(x-dir*.79,z+.8,null,y),false,'opened door leaf');
      cam.position.set(x+dir*4.63,y+1.62,z);
      const garden=south.street(cam.position);
      assert.ok(garden.containsPoint(new Vector3(x-dir*42,y+1.62,z)));
      assert.ok(!garden.containsPoint(new Vector3(x-dir*72,y+1.62,z)));
      south.restore();
    }
    for(const point of route)walk(...point);
    near(b.y,y+(id==='theatre'?.595:0));
    assert.equal(south.location(b).id,id);
    for(const point of route.slice(0,-1).reverse())walk(...point);
    walk(start,z);
    assert.equal(south.location(b),undefined);
    if(id==='theatre')near(b.y,y-1.8);
    assert.ok(group.parent===scene);
  }
  door.update(0,500,0,0,32);
  for(const [group,maps] of loaded){
    assert.equal(group.parent,null,group.name);
    assert.equal(group.children.length,0);
    for(const map of maps)assert.equal(map.image.width+map.image.height,0,group.name+' released texture');
  }
});
