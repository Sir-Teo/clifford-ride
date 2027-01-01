import assert from 'node:assert/strict';
import test from 'node:test';
import {DoubleSide,Raycaster,Vector3} from '../lib/three.module.min.js';
import {atriumViews,makeAtrium} from '../school-atrium.js';
import {makeSchoolRoom} from '../school-room.js';
import {roomFloor,walkLevels} from '../school-walk.js';

function courtyard(compact){
  const before=globalThis.document,gradient={addColorStop(){}};
  globalThis.document={createElement:()=>{
    const labels=[],g=new Proxy({fillText:s=>labels.push(s),
      createLinearGradient:()=>gradient,createRadialGradient:()=>gradient},
    {get:(o,k)=>o[k]??(()=>{})});
    return {labels,getContext:()=>g};
  }};
  try{return makeSchoolRoom(makeAtrium,compact,walkLevels('atrium'))}
  finally{if(before)globalThis.document=before;else delete globalThis.document}
}

for(const compact of [true,false])test('lower courtyard, passage, stair return and gym, compact='+compact,()=>{
  const room=courtyard(compact);
  try{
    const meshes=room.scene.children.filter(m=>m.isMesh);
    let triangles=0,pixels=0;
    for(const m of meshes){
      m.material.side=DoubleSide;
      triangles+=m.geometry.index.count/3;
      const img=m.material.map?.image,p=m.geometry.attributes.position;
      if(img)pixels+=img.width*img.height;
      // The former approach and lawn backdrop would occupy the hall.
      // Move the return stair far enough west to clear the music room.
      for(let i=0;i<p.count;i++)if(p.getZ(i)< -14.5)
        assert.ok(p.getX(i)< -8.65,'overlap beyond north wall');
    }
    assert.ok(meshes.length<=11&&triangles<19000&&pixels<=(compact?1740000:3051000));
    // Photo 4 shares the existing poster atlas. Both the lateral gym
    // crossing and the approach between the displays remain usable.
    const sheet=meshes.find(m=>m.material.map?.image.labels?.includes('30TH ANNIVERSARY'));
    assert.ok(sheet&&sheet.material.map.image.labels.includes('师恩留芳'));
    const f=room.floors[0];
    for(let x=-7.1;x<=6.75;x+=.1)for(const z of [-1,0,1])assert.ok(f.safe(x,z));
    for(let z=-9;z<8;z+=.1)assert.ok(f.safe(2,z));
    for(const s of [-1,1])assert.ok(!f.safe(-4.3,s*2.64));
    assert.ok(!f.safe(7.52,0));
    const ray=(x,y,z,d)=>new Raycaster(new Vector3(x,y,z),new Vector3(0,0,d)).intersectObjects(meshes,false)[0];
    for(const d of [-1,1]){
      const north=(x,y)=>ray(x,y,-10.5-d*2.1,d)?.distance??Infinity;
      for(const x of [1.66,2.45,3.24])for(const y of [.086,1.6,3.11])assert.ok(north(x,y)>4.18);
      for(const x of [1.62,3.28])assert.ok(north(x,1.6)<4);
      const south=(x,y)=>ray(x,y,9.15-1.1*d,d)?.distance??Infinity;
      for(const x of [1.01,2,2.99])for(const y of [.085,1.6,2.49])assert.ok(south(x,y)>2.19);
      for(const [x,y] of [[.96,1.6],[3.04,1.6],[2,2.55]])assert.ok(south(x,y)<1.36);
    }
    const sign=ray(2,2.88,7.32,1).object.material.map.image;
    assert.ok(sign.labels.some(s=>s.includes('体育馆')));
    // Both new view axes must reach the real passage behind the piers.
    for(const [x,y,z,a,b] of atriumViews.slice(5)){
      const yaw=a*Math.PI/180,pitch=b*Math.PI/180;
      const look=new Vector3(Math.sin(yaw)*Math.cos(pitch),Math.sin(pitch),-Math.cos(yaw)*Math.cos(pitch));
      assert.ok(room.floors[0].safe(x,z)&&z> -12);
      assert.equal(new Raycaster(new Vector3(x,y,z),look,0,10).intersectObjects(meshes,false).length,0);
    }
    // Follow the same route from the reading passage to the gallery
    // returns, then cross the courtyard to the gym and come back.
    const p={x:2.45,y:0,z:-11.72},floor=roomFloor('atrium',room.floors,p);
    const go=(x,z,y)=>{
      const n=Math.ceil(Math.hypot(p.x-x,p.z-z)/.2);
      for(let j=n;j>0;j--)floor.move(p,(x-p.x)/j,(z-p.z)/j);
      assert.ok(Math.hypot(p.x-x,p.z-z,p.y-y)<.005,'stopped at '+[p.x,p.z,p.y]);
    };
    const up=[[2.45,-7.27,0],[-9.43,-7.27,0]];
    for(const h of [0,3.6])up.push([-9.43,-12.78,h],[-11.10,-12.78,h],[-11.10,-18,h+1.8],
      [-9.6,-18,h+1.8],[-9.6,-12.78,h+3.6],[-9.43,-12.78,h+3.6],[-9.43,-7.65,h+3.6]);
    for(const a of [...up,...up.reverse()])go(...a);
    go(2,10.5,0);
    go(2.45,-11.72,0);
  }finally{room.dispose()}
});

test('anniversary flag hems, cables and projected shadows share the same corners',async()=>{
  const {anniversary,anniversaryFloor}=await import('../school-anniversary.js');
  const cloth=[],cables=[],shadows=[];
  const depth=x=>9+x*x*.02;
  anniversary({
    mats:{prints:{}},V:(...p)=>p,lin:c=>c,box(){},panel(){},
    beam:(_,a,b)=>{if(a[2]!==b[2])cables.push([a,b])},buf:()=>({quad:(...args)=>cloth.push(args.slice(0,4))})
  },depth);
  let shape;
  anniversaryFloor(new Proxy({
    beginPath(){shape=[]},lineTo(x,z){shape.push([x,z])},
    fill(){if(shape.length)shadows.push(shape)}
  },{get:(o,k)=>o[k]??(()=>{})}));
  assert.equal(cloth.length,204);
  assert.equal(cables.length,24);
  assert.equal(shadows.length,cloth.length+16);
  for(const [i,quad] of cloth.entries()){
    for(const [k,[x,y,z]] of quad.entries()){
      assert.deepEqual(shadows[i][k],[x+.44*y,z-.28*y]);
      if(k<2)continue;
      const [[u,h],[X,H,Z]]=cables[Math.floor(i/17)*2+(z>0?1:0)];
      assert.equal(x,u);assert.equal(X,x);
      assert.equal(Z,z>0?depth(x):-10.393);
      assert.ok(Math.abs(y-h-(H-h)*z/Z)<1e-6);
      const [a,b]=quad[3-k];
      assert.ok(Math.abs(Math.hypot(x-a,y-b)-.66)<1e-6);
    }
  }
});
