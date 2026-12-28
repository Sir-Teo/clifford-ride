import test from 'node:test';
import assert from 'node:assert/strict';
import {Texture} from '../lib/three.module.min.js';
import data from '../data/world.json' with {type:'json'};
import roofs from '../data/compact.json' with {type:'json'};
import * as W from '../world.js';
import {seg} from '../navigation.js';
import {qingyiSite} from '../qingyi-site.js';
import {planDiewuDoors} from '../diewu-doors.js';
import {westHomes,westHomePlant} from '../qingyi-west-homes.js';
import {pierWalk} from '../qingyi-pier.js';

W.setData(data);
W.prepRoads();
const estate=W.pts(data.estate[0]),zone=W.pts(data.zones[6][3]);
const ids=[338,352,351],source=i=>roofs.find(t=>t.p.join()===W.pts(data.buildings[i][4]).join());
const local=ids.map(source),other=source(342);
const interior=(x,z)=>{
  assert.ok(x> -380&&x< -332&&z> -50&&z<4,`${x},${z}`);
  assert.ok(W.inside(estate,x,z)&&W.inside(zone,x,z));
};
function scene(){
  const mesh={},boxes=[],text=[],noop=()=>{};
  const context={setTransform:noop,fillRect:noop,strokeRect:noop,fillText:s=>text.push(s)};
  const tops=local.map((r,i)=>({...r,qingyi:qingyiSite(data.buildings[ids[i]],W.roads)}));
  planDiewuDoors(tops,{...W,items:W.D.items});
  return {...W,tops,boxes,text,mesh,walls:[],fits:[],mats:{},night:[],
    buf:m=>mesh[m]??=new W.Buf(),box:(...p)=>boxes.push(p),
    cv:(width,height)=>[{width,height},context],tx:c=>new Texture(c)};
}

test('the three 二街 homes keep their roofs and get matching entrances, without replacing 16栋',()=>{
  const A=scene(),B=scene(),blocks=[local[1],other,local[2],roofs[0],local[0]];
  const a=westHomes(A,{blocks}),b=westHomes(B,null);
  assert.deepEqual(blocks,[other,roofs[0]]);
  assert.deepEqual(a.rows.map(t=>t.bi),ids);
  assert.deepEqual(A.text,['祈福青怡二街','18','祈福青怡二街','9','祈福青怡二街','11']);
  assert.equal(A.mesh.secondHomes.nv,12);
  assert.equal(A.mats.qingyiNumber,undefined);
  const {width,height}=A.mats.secondHomes.map.image;
  assert.deepEqual([width,height],[192,64]);
  assert.equal(B.mesh.secondHomes,undefined);
  assert.equal(B.mesh.flowerRail,undefined);
  for(const [i,t] of a.rows.entries()){
    assert.equal(t.p,local[i].p);
    assert.equal(local[i].walkup,undefined);
    assert.deepEqual(t.walkup,b.rows[i].walkup);
    assert.equal(t.walkup.steps,3);
    assert.equal(t.qingyi.address,data.buildings[ids[i]][3]);
    for(const p of t.p)interior(...p);
  }
  for(const s of [A,B]){
    for(const m of Object.values(s.mesh))for(let i=0;i<3*m.nv;i+=3){
      interior(m.P[i],m.P[i+2]);
      assert.ok(Number.isFinite(m.P[i+1]));
    }
    for(const [,x,y,z] of [...s.fits,...s.boxes]){
      assert.ok(Number.isFinite(y));interior(x,z);
    }
    for(const [x,z,u,v] of s.walls){interior(x,z);interior(u,v)}
    const triangles=Object.values(s.mesh).reduce((n,m)=>n+m.ni/3,12*s.boxes.length);
    assert.ok(triangles<(s===A?15800:5800),triangles);
    assert.ok(s.fits.length<500);
    assert.equal(s.mesh.kerb,undefined);
  }
});

test('a missing approach, changed footprint, floor count or boundary leaves the group alone',()=>{
  const s=scene();
  for(const bad of [{...local[0],floors:4},{...local[0],p:local[0].p.with(0,[-369,-48.5])}]){
    const blocks=[bad,...local.slice(1)];
    assert.equal(westHomes(s,{blocks}),undefined);
    assert.equal(blocks[0],bad);
  }
  const wrong=[0,0,50,0,50,50];
  for(const D of [{...W.D,qiSecond:null},{...W.D,estate:[wrong]},
    {...W.D,zones:W.D.zones.with(6,[0,0,0,wrong])}])
    assert.equal(westHomes({...s,D},null),undefined);
  delete s.tops[1].walkup;
  assert.equal(westHomes(s,null),undefined);
  assert.equal(s.boxes.length,0);
  assert.equal(s.fits.length,0);
});

test('four fan shelves between the high and low cornices replace the painted wall fittings',()=>{
  const s=scene(),returnUnit=[3,-346.09,17,-34,1.5],stair=[3,-357,18,-32.9,.009];
  for(const x of [-349.97,-346.63])for(let j=0;j<5;j++)s.fits.push([3,x,16.9+3.1*j,-32.98,.0085]);
  s.fits.push(returnUnit,stair);
  const {rows:[t]}=westHomes(s,null);
  const fans=s.fits.filter(([k,x,y,z])=>k===3&&x> -353&&x< -346.11&&z> -33.1&&z< -32.5);
  assert.equal(fans.length,4);
  assert.equal(s.fits[6],returnUnit);
  assert.equal(s.fits[7],stair);
  for(const [j,f] of fans.entries()){
    const h=t.lo+3.1*(j+1)+.692;
    assert.ok(Math.abs(f[2]-h-.461)<.0001);
    assert.ok(s.boxes.some(([,x,y,z,w])=>w===1.014&&Math.abs(x-f[1])<.01&&Math.abs(y-h)<.001));
  }
  for(const h of [6.19,9.29,15.53])assert.ok(s.boxes.some(([,x,y,z,w])=>
    x> -353&&x< -346&&w>2.4&&Math.abs(y-t.lo-h-.129)<.001));
});

test('both lane edges and three walks reach the steps without a tree or garden wall crossing',()=>{
  const s=scene(),blocks=local.slice(),{lift,rows,trees}=westHomes(s,{blocks});
  const nearby=W.D.items.filter(([x,z,k])=>k<2&&x> -3830&&x< -3390&&z> -335&&z< -124)
    .map(([x,z,k])=>({x:x/10,z:z/10,k}));
  const retained=nearby.filter(t=>!westHomePlant(t));
  assert.equal(nearby.length-retained.length,4);
  assert.equal(trees.length,4);
  const clear=(x,z)=>{
    assert.ok(lift(x,z)>0||pierWalk(x,z)>0,`${x},${z}`);
    for(const t of [...trees,...retained])assert.ok(Math.hypot(x-t.x,z-t.z)>1);
    for(const [a,b,c,d] of s.walls)assert.ok(seg(x,z,[a,b],[c,d])[0]>.75);
  };
  for(const t of trees){
    interior(t.x,t.z);
    assert.equal(lift(t.x,t.z),0);
    for(const {p} of rows)assert.ok(!W.inside(p,t.x,t.z));
  }
  for(const d of [-1.2,0,1.2])for(let j=0;j<365;j++){
    const x=-378.79+j*.1;
    clear(x,-22.6-(x+455)/240+d);
  }
  assert.equal(lift(-344.30,-23),pierWalk(-344.30,-23));
  for(const {walkup:e} of rows)for(const u of [-.44,0,.44]){
    for(let d=1.48;d<Math.abs(e.z+23);d+=.081)
      clear(e.x+e.dx*u+e.nx*d,e.z+e.dz*u+e.nz*d);
  }
  assert.equal(lift(-379,-23),0);
  assert.equal(lift(-334,-23),0);
});
