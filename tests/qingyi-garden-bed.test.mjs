import test from 'node:test';
import assert from 'node:assert/strict';
import * as W from '../world.js';
import data from '../data/world.json' with {type:'json'};
import {gardenLawn,bedTree,gardenBed,gardenStones,marker,rearGarden} from '../qingyi-garden-bed.js';
import {gardenPlayLift,playTrees} from '../qingyi-play.js';

W.setData(data);
W.prepRoads();
const estate=W.pts(data.estate[0]),district=W.pts(data.zones[6][3]);
const roofs=[409,419,422,424].map(i=>W.pts(data.buildings[i][4]));
const mesh={},props=[],solids=[],domes=[];
const note=(...a)=>props.push(a);
const site={...W,buf:m=>mesh[m]??=new W.Buf(),solid:(...a)=>solids.push(a),box:note,cyl:note,at:(...p)=>p,put:(...p)=>domes.push(p)};
gardenBed({...site,D:{...W.D,avenuePalms:undefined}});
assert.equal(solids.length+props.length,0);
gardenBed(site);

test('the lamp, fence, planting and flagstones lie in the lawn between 六街 and 七街',()=>{
  function check(x,y,z){
    assert.ok(Number.isFinite(y)&&W.inside(estate,x,z)&&W.inside(district,x,z));
    assert.ok(x> -211&&x< -192&&z> -291&&z< -281);
    assert.ok(!roofs.some(p=>W.inside(p,x,z)));
    assert.ok(W.roadGap(x,z)>6);
  }
  const {x,z}=bedTree();
  check(x,W.ground(x,z),z);
  for(const [,a,h,b] of props)check(a,h,b);
  for(const m of Object.values(mesh))for(let j=0;j<m.nv;j++)check(...m.P.subarray(j*3,j*3+3));
  assert.ok(playTrees().every(p=>Math.hypot(x-p.x,z-p.z)>3.5));
  for(const [a,b,w,d] of solids){
    assert.ok(Math.hypot(Math.max(Math.abs(x-a)-w/2,0),Math.max(Math.abs(z-b)-d/2,0))>1.45);
  }
  const rings=props.filter(p=>p[1]===marker[0]&&p[3]===marker[1]&&p[4]===.104);
  assert.equal(rings.length,9);
  assert.ok(rings.every((p,i)=>!i||p[2]>rings[i-1][2]));
});

test('the garden lamp dome meets the tapered collar above the last rib',()=>{
  const [m,dome,[x,y,z,,,,scale],,trim]=domes[0];
  assert.equal(m,'metal');
  assert.ok(trim);
  const rim=props.find(p=>p[4]===.112);
  assert.deepEqual([x,z],marker);
  assert.ok(Math.abs(rim[2]+rim[5]-y)<1e-6);
  assert.ok(rim[2]<props.filter(p=>p[4]===.104).at(-1)[2]+.018);
  dome.computeBoundingBox();
  const {min,max}=dome.boundingBox;
  assert.ok(Math.abs(min.y)<1e-6&&max.x<=rim[8]);
  assert.ok(Math.abs(y+max.y*scale[1]-W.ground(x,z)-.468)<.001);
  assert.equal(dome.index.count/3,126);
});

test('the pad has narrow joints and no unsupported seams on the slope',()=>{
  const m=mesh.pave;
  const bedding=6*13;
  assert.equal(new Set(m.I.slice(0,360)).size,bedding);
  for(let i=0;i<m.nv;i++){
    const [x,y,z]=m.P.subarray(3*i,3*i+3),h=y-W.ground(x,z);
    assert.ok(Math.abs(h-(i<bedding?.033:.041))<.00001);
    if(i>=bedding)assert.equal(gardenPlayLift(x,z),.041);
  }
  for(let j=0;j<m.ni;j+=3){
    const [a,b,c]=m.I.subarray(j,j+3);
    const p=k=>m.P.subarray(3*k,3*k+3);
    const [x,,z]=p(a),[X,,Z]=p(b),[u,,v]=p(c);
    assert.ok((Z-z)*(u-x)-(X-x)*(v-z)>.001);
    const h=(p(a)[1]+p(b)[1]+p(c)[1])/3-W.ground((x+X+u)/3,(z+Z+v)/3);
    assert.ok(j<360?h<.036:h>.038);
  }
  for(const point of [marker,[-210,-288],[-205.4,-289],[-207,-289.16],[-207,-287.49]])assert.equal(gardenStones(...point),0);
});

test('only the rear garden behind 2栋 loses the generic hedge and iron sheet',()=>{
  const p=roofs[0],row=[...p[8],...p[9]];
  assert.ok(rearGarden(W.D,...row));
  assert.equal(rearGarden({...W.D,qingyiBays:false},...row),false);
  assert.equal(rearGarden(W.D,...row.with(2,row[2]+.1)),false);
  const [a,z,w]=solids.find(t=>t[2]>10);
  assert.ok(Math.abs(z-row[1]+1.7)<.001);
  assert.ok(Math.abs(a-(row[0]+row[2])/2)<.001&&w>12.6&&w<13);
  assert.equal(props.filter(t=>t[4]===.337).length,5);
});

test('the grass approach clears the planted mound and keeps the patio planters in both profiles',()=>{
  assert.ok(!gardenLawn(-198,-287)&&gardenLawn(-198,-290.5));
  const compact={},pots=[];
  gardenBed({...site,buf:m=>compact[m]??=new W.Buf(),solid(){},box:(...args)=>pots.push(args)},true);
  for(const boxes of [props,pots]){
    const rims=boxes.filter(row=>row[7]==='#c5794a');
    assert.equal(rims.length,3);
    assert.ok(rims.every(([,x,,z])=>x> -199.35&&x< -196.2&&Math.abs(z+282.2)<.1));
  }
  assert.ok(compact.plain.ni<.65*mesh.plain.ni);
  assert.equal(compact.pave.ni,mesh.pave.ni);
  assert.equal(compact.metal.ni,mesh.metal.ni);
});

test('all four iron spans retain the upright and diamond silhouettes from the patio',()=>{
  const {P,N,nv,ni}=mesh.metal;
  let front=0,side=0,diamonds=0,collars=0;
  for(let i=0;i<nv;i+=4){
    const [x,y,z]=P.subarray(3*i,3*i+3);
    const [u,h,v]=P.subarray(3*i+6,3*i+9);
    if(h-y>1){
      if(N[i*4]>0){
        assert.ok(Math.abs(v-z-.026)<.0001);
        side++;
      }else{
        assert.ok(Math.abs(u-x-.022)<.0001);
        front++;
      }
    }else if(h<y){
      assert.ok(Math.abs(y-h-.135)<.001);
      diamonds++;
    }else{
      assert.ok(h-y>.04&&h-y<.06);
      collars++;
    }
  }
  assert.deepEqual([front,side,diamonds,collars],[60,60,28,112]);
  assert.ok(ni/3<=520);
});
