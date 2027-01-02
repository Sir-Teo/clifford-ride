import assert from 'node:assert/strict';
import test from 'node:test';
import {Box3,Color,Group,Mesh,Scene,Vector3} from '../lib/three.module.min.js';
import {figureLight,litRooms,roomFollower,roomProbe} from '../figure-light.js';

// A room of 8 x 3 x 6 m with an even row of lamps and no window.
function room({roofed=true,night=true}={}){
  const size=.1,nx=88,ny=38,nz=68,low=new Vector3(-4.4,-.4,-3.4),len=nx*ny*nz;
  const glow=new Float32Array(len).fill(.5),tone=(...c)=>({value:new Color(...c)});
  const probe=roomProbe({nx,ny,nz,size,low,glow,ray:new Float32Array(len),wash:{nx:8,ny:4,nz:6,v:new Float32Array(192)},
    rig:new Vector3(2.8,99,.4),sun:new Vector3(0,1,0),normal:new Vector3(),centre:new Vector3(),
    bounds:new Box3(new Vector3(-4,0,-3),new Vector3(4,3,3)),roofed,
    tones:{roomWindow:{value:night?.05:1},shadeTone:tone(.5,.51,.55),roomLevel:tone(.9,.865,.805),
      lampTone:night?tone(1.12,1.04,.9):tone(0,0,0),skyTone:tone(.02,.03,.05),sunTone:tone(.03,.04,.07)}});
  probe.mesh=new Mesh();
  return probe;
}
const reset=()=>{litRooms.clear();figureLight.roomMix.value=0;figureLight.roomCube.value.forEach(c=>c.setRGB(0,0,0))};

test('a figure in a lit room takes the level of a surface beside them at night',()=>{
  reset();
  const S=new Scene(),g=new Group(),r=room(),follow=roomFollower(S);
  g.position.set(100,5,50);g.rotation.y=-Math.PI/2;g.add(r.mesh);S.add(g);litRooms.add(r);
  for(let i=0;i<60;i++)follow({x:100,z:50},5,1,1/60);
  assert.equal(figureLight.roomMix.value,1);
  const [east,,up,down]=figureLight.roomCube.value;
  assert.ok(up.g>.8&&up.g<1.6,String(up.g));
  assert.ok(east.g>.6*up.g&&down.g<up.g);
  assert.ok(up.r>up.b); // The fittings are warm.
  const box=figureLight.roomBox.value;
  assert.ok(Math.abs(box.x-97)<.01&&Math.abs(box.w-54)<.01,box.toArray().join());
});

test('the light changes evenly at the door and is gone outside',()=>{
  reset();
  const S=new Scene(),r=room(),follow=roomFollower(S);S.add(r.mesh);litRooms.add(r);
  let last=0,worst=0;
  for(let i=0;i<240;i++){
    const z=6-i*1.4/60,inside=Math.min(1,Math.max(0,(3-z)/2));
    follow({x:0,z},0,inside,1/60);
    const now=figureLight.roomMix.value;worst=Math.max(worst,Math.abs(now-last));last=now;
  }
  assert.ok(last>.98&&worst<.03,last+' '+worst);
  for(let i=0;i<120;i++)follow({x:0,z:9},0,0,1/60);
  assert.equal(figureLight.roomMix.value,0);
  assert.ok(figureLight.roomCube.value.every(c=>c.r+c.g+c.b<.01));
});

test('courtyards keep the sky and add their lamps, and a closed room is forgotten',()=>{
  reset();
  const S=new Scene(),r=room({roofed:false}),follow=roomFollower(S);S.add(r.mesh);litRooms.add(r);
  for(let i=0;i<60;i++)follow({x:0,z:0},0,1,1/60);
  assert.equal(figureLight.roomMix.value,0);
  assert.ok(figureLight.roomCube.value[2].g>.1);
  // A room drawn on its own, or taken out of the estate, lights nobody here.
  reset();
  const other=room();litRooms.add(other);
  const alone=roomFollower(S);for(let i=0;i<60;i++)alone({x:0,z:0},0,1,1/60);
  assert.equal(figureLight.roomMix.value,0);
});

test('the light reaches every stage of a standard material',async()=>{
  const {ShaderLib}=await import('../lib/three.module.min.js');
  const {lightFigure}=await import('../figure-light.js');
  const s={uniforms:{},vertexShader:ShaderLib.standard.vertexShader,fragmentShader:ShaderLib.standard.fragmentShader};
  lightFigure(s,'instanceMatrix[3].xz',false);
  assert.match(s.vertexShader,/project_vertex>\nplace\(instanceMatrix\[3\]\.xz,false\)/);
  assert.match(s.fragmentShader,/roomLit\(wn\)[^]*aomap_fragment[^]*peak[^]*opaque_fragment/);
  assert.ok(Object.values(s.uniforms).includes(figureLight.roomMix));
});
