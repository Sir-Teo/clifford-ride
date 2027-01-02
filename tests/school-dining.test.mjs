import test from 'node:test';
import assert from 'node:assert/strict';
import {DoubleSide,PerspectiveCamera,Raycaster,Vector3} from '../lib/three.module.min.js';
import {makeSchoolRoom} from '../school-room.js';
import {makeDining,diningViews,diningExit} from '../school-dining.js';
import {walkingStart} from '../school-walk.js';

function build(compact){
  const before=globalThis.document,gradient={addColorStop(){}};
  globalThis.document={createElement(){
    const labels=[];
    const g=new Proxy({createLinearGradient:()=>gradient,createRadialGradient:()=>gradient,
      fillText:t=>labels.push(t)},{get:(o,k)=>o[k]??(()=>{})});
    return {getContext:()=>g,labels};
  }};
  try{return makeSchoolRoom(makeDining,compact)}
  finally{if(before)globalThis.document=before;else delete globalThis.document}
}

for(const compact of [true,false])test('sports day dining room, compact='+compact,()=>{
  const {floors,scene,dispose}=build(compact);
  try{
    const f=floors[0],meshes=scene.children.filter(o=>o.isMesh);
    assert.equal(diningViews.length,6);
    assert.ok(meshes.length<=8);
    assert.ok(meshes.reduce((s,m)=>s+m.geometry.index.count/3,0)<=31280); // 68 for the sill tiles and mottoes.
    // From either end the dark panel spreads to meet the sloping rails.
    for(const z of [4.316,15.05])for(const s of [-1,1]){
      const end=(x,y)=>new Raycaster(new Vector3(-7.066+x,y,z+s*1.72),
        new Vector3(0,0,-s),0,.15).intersectObjects(meshes,false)[0];
      for(const x of [-.35,.35]){
        assert.ok(end(x,.96));
        assert.ok(!end(x,1.32));
      }
      assert.ok(end(0,1.32));
    }
    const atlas=meshes.find(m=>m.material.map?.image.labels?.join('').includes('文明用餐'));
    assert.ok(atlas&&atlas.material.map.image.labels.includes('牛奶'));
    assert.ok(atlas.material.map.image.labels.join('').includes('按需取餐'));
    const {width,height}=atlas.material.map.image;
    assert.ok(width*height<=(compact?512*384:768*576));
    // 03:42. Both blue fixtures have a bright core behind fine bars,
    // with a projecting lower rail and two hangers up to the ceiling.
    for(const x of [4.21,-3.453]){
      const front=(y,dx=0)=>new Raycaster(new Vector3(x+dx,y,.5),new Vector3(0,0,-1))
        .intersectObjects(meshes,false)[0];
      assert.ok(front(2.21).object.material.isMeshBasicMaterial);
      assert.ok(front(2.21).point.z>front(2.32).point.z);
      assert.ok(front(2.202).point.z>front(2.21).point.z);
      assert.ok(front(2.03).point.z>front(2.202).point.z);
      for(const dx of [-.3,.3])for(const y of [2.47,3.41])assert.ok(front(y,dx).point.z>.09);
    }
    // Photo 3. Look up each aisle to distinguish louvres, recessed
    // return, outlet, rim and the ceiling beyond the cassette.
    for(const x of [-3.65,3.65])for(const z of [2.72,7.9,13.1]){
      const up=(dx,dz)=>new Raycaster(new Vector3(x+dx,1.62,z+dz),new Vector3(0,1,0))
        .intersectObjects(meshes,false)[0].point.y;
      for(const [u,v,y] of [[0,0,3.331],[0,.02,3.336],[.35,0,3.333],[0,-.35,3.333],[0,.42,3.339],[.52,0,3.42]])
        assert.ok(Math.abs(up(u,v)-y)<.001);
      assert.ok(f.safe(x,z));
    }
    // 03:42. Trace each tilted pane independently of the bright backing.
    // A low ray clears the sash and its stays to reach the fixed glass.
    const east=(y,z)=>new Raycaster(new Vector3(6.31,y,z),new Vector3(1,0,0))
      .intersectObjects(meshes,false)[0].point.x;
    for(let i=0;i<20;i++){
      const z=1.85+3.7*Math.floor(i/4)+.74*(i%4-1.5);
      assert.ok(f.safe(6.31,z));
      assert.ok(Math.abs(east(1.13,z)-7.727)<.001);
      const low=east(1.8,z),high=east(2.32,z);
      assert.ok(low<high&&high<7.63);
      assert.ok(i===13?low>7.57:low<7.45);
    }
    // Photo 3, left of the tiled pier. Six nested shells sit outside
    // the serving aisle. A vertical line crosses each seat exactly once.
    const stack=new Raycaster(new Vector3(-7.33,1.49,7.117),new Vector3(0,-1,0))
      .intersectObjects(meshes,false).filter(h=>h.object.material.side===DoubleSide);
    assert.equal(stack.length,6);
    for(const [i,h] of stack.entries())assert.ok(Math.abs(h.point.y-.432-(5-i)*.083)<.022);
    assert.ok(!f.safe(-7.33,7.1));
    for(let i=0;i<=20;i++)assert.ok(f.safe(-6.29,6.98+.1*i));
    // Scan across the actual opening, including the strip where the
    // skirting used to block the walk. The hall owns the door frame.
    const ray=(x,y)=>new Raycaster(new Vector3(x,y,18.91),new Vector3(0,0,-1),0,.9)
      .intersectObjects(meshes,false);
    for(const y of [.07,1.51,2.45]){
      for(const x of [-.87,0,.87])assert.equal(ray(x,y).length,0);
      for(const x of [-.89,.89])assert.ok(ray(x,y).length);
    }
    assert.ok(ray(0,2.47).length);

    // Sightlines in the 852 × 480 frame at 03:42. The near table corner,
    // the first steel cup and a hanging blue fixture fall in distinct rows.
    const camera=new PerspectiveCamera(60,852/480,.035,91);
    function view(i){
      const [x,y,z,a,b,fov]=diningViews[i];
      camera.position.set(x,y,z);
      camera.rotation.set(b*Math.PI/180,-a*Math.PI/180,0,'YXZ');
      camera.fov=fov;camera.updateProjectionMatrix();camera.updateMatrixWorld();
    }
    const hit=(u,v)=>{
      const ray=new Raycaster();
      ray.setFromCamera({x:u/426-1,y:1-v/240},camera);
      return ray.intersectObjects(meshes,false)[0];
    };
    view(0);
    const edge=new Vector3(4.52,.774,16.235).project(camera);
    assert.ok(Math.hypot(426*(1+edge.x)-248,240*(1-edge.y)-359)<22);
    const cup=hit(444,279).point;
    assert.ok(cup.y>.78&&cup.y<.92&&Math.abs(cup.z-15.455)<.065);
    assert.ok(hit(435,154).point.z<.26);
    assert.ok(hit(760,104).point.x>7.25);
    view(1);
    const bag=hit(465,349).point;
    assert.ok(bag.y>.8&&Math.abs(bag.z-12.28)<.1);
    view(2);
    assert.equal(hit(294,259).object,atlas,'milk carton');
    // At 03:45 both earcups are solid, including the inside of the
    // far cushion. The blue flask is on the same table, behind them.
    const near=hit(168,249).point,far=hit(216,220).point,flask=hit(65,133).point;
    assert.ok(Math.abs(near.x-5.231)<.01&&Math.abs(far.x-5.08)<.01);
    assert.ok(flask.z>near.z+.24&&flask.y>.9);
    view(3);
    const tap=hit(449,258).point;
    assert.ok(tap.x< -7&&Math.abs(tap.z-10.713)<.6);
    const carton=hit(579,290).point,desk=hit(620,325).point;
    assert.ok(Math.abs(carton.z-9.66)<.1&&carton.y>desk.y+.12);
    assert.ok(Math.abs(desk.y-.773)<.005);
    // The 04:42 carton has a narrower pale mark in each successive row
    // down the front. The open flap projects beyond the body at the top.
    const face=(y,dz=0)=>new Raycaster(new Vector3(-6.79,y,9.663+dz),new Vector3(-1,0,0))
      .intersectObjects(meshes,false)[0].point.x;
    for(const [i,w] of [.061,.104,.147].entries()){
      const y=.807+.059*i;
      assert.ok(face(y,w/2-.006)>face(y,w/2+.006)+.001);
    }
    assert.ok(face(1.041,.12)>face(.857,.12)+.03);
    assert.ok(!f.safe(-7.3,9.5)&&!f.safe(-7.3,8.81));
    for(let i=0;i<42;i++)assert.ok(f.safe(-6.31,8.34+i*.07));

    // Follow the actual floor grid from the south exit around both rows
    // of chairs. Wide cross aisles must connect the service and window sides.
    for(const v of diningViews){
      const start=walkingStart(floors,v);
      assert.deepEqual([start.x,start.z],[v[0],v[2]]);
    }
    const p={x:0,z:17.55};
    const go=(x,z)=>{
      const steps=Math.ceil(Math.hypot(x-p.x,z-p.z)/.105);
      for(let i=steps;i;i--)f.move(p,(x-p.x)/i,(z-p.z)/i);
      assert.ok(Math.hypot(p.x-x,p.z-z)<.002,'route to '+[x,z]);
    };
    const stop=i=>go(diningViews[i][0],diningViews[i][2]);
    stop(5);go(0,.72);go(-6.31,.72);stop(4);
    go(-6.31,8.98);stop(3);go(6.082,8.98);stop(1);stop(2);
    go(6.01,17.43);stop(0);go(0,17.43);go(0,17.55);
    for(const x of [-4.92,-2.38,2.38,4.92])for(const z of [3.28,12.97]){
      for(const s of [-1,0,1])assert.ok(!f.safe(x+.58*s,z));
    }
    assert.ok(!f.safe(-7.39,10.72)&&!f.safe(-7,4.32));

    // The door is behind the last pair of columns. Follow each compass
    // bearing without relying on wall sliding to steer around the chairs.
    for(const [x,,z] of [...diningViews,[-3.65,0,5],[3.65,0,11],[-6.18,0,14],[6.41,0,4]]){
      let a=x,b=z;
      for(let j=0;j<540&&b<18.16;j++){
        const [u,v]=diningExit(a,b)??[0,18.92];
        const n=.066/Math.hypot(u-a,v-b);
        a+=(u-a)*n;b+=(v-b)*n;
        assert.ok(f.safe(a,b),'dining exit route from '+[x,z]+' at '+[a,b]);
      }
      assert.ok(b>=18.16&&Math.abs(a)<.56);
      assert.equal(diningExit(a,b),undefined);
    }
  }finally{dispose()}
});
