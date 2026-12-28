import test from 'node:test';
import assert from 'node:assert/strict';
import data from '../data/world.json' with {type:'json'};
import compact from '../data/compact.json' with {type:'json'};
import map from '../data/map.json' with {type:'json'};
import * as W from '../world.js';
import {grid} from '../road-surface.js';
import {restoreMap} from '../map-snapshot.js';
import {qingyiGrade} from '../qingyi-grade.js';
import {qingyiPaths} from '../qingyi-lanes.js';
import {qingluDoors} from '../qinglu-doors.js';

W.setData(data);
W.prepRoads();
const {ground}=W;
const near=(a,b,d=.00001)=>assert.ok(Math.abs(a-b)<d,[a,b].join());
const plans=W.walkupLayout().plans,home=bi=>plans.get(W.D.buildings[bi]);
const door=home(454).walkup;
const regions=[data.estate[0],data.zones[6][3]].map(W.pts);
const inBounds=(x,z)=>regions.every(p=>W.inside(p,x,z));

test('the final rise of 十街 stays uphill with a level cross section at 1栋',()=>{
  assert.equal(home(454).qingyi.address,'十街1栋');
  assert.equal(door.steps,3);
  near(door.y-door.grade,.48);
  const {x,z,dx,dz,nx,nz}=door;
  const h=(f,u,d)=>f(x+dx*u+nx*d,z+dz*u+nz*d);
  const cross=(f,d)=>Math.abs(h(f,.94,d)-h(f,-.94,d))/1.88;
  assert.ok(cross(grid,8)>.39);
  for(let d=1.37;d<11.6;d+=.05){
    assert.ok(cross(ground,d)<.029);
    for(const u of [-.94,0,.94])
      assert.ok(Math.abs(h(ground,u,d+.05)-h(ground,u,d))<.0052);
  }
  const lane=x=>-551-(x+455)*2.5/275;
  for(let x=-205;x< -180.05;x+=.05){
    if(x>=-199)near((ground(x,lane(x)+2)-ground(x,lane(x)-2))/4,.024);
    for(const d of [-2.3,0,2.3]){
      const rise=ground(x+.05,lane(x+.05)+d)-ground(x,lane(x)+d);
      assert.ok(rise>0&&rise<.0063);
    }
  }
  assert.ok(ground(-180,-553.5)>ground(-205,lane(-205))+2);
  assert.equal(qingyiGrade(grid,{...W.D,qiTenth:null}),undefined);
  assert.equal(qingyiGrade((x,z)=>grid(x,z)+.1,W.D),undefined);
});

test('the grade stops before the other house plots, the eastern boundary and the outer fence',()=>{
  const nearby=[];
  for(const [bi,b] of W.D.buildings.entries()){
    const p=W.pts(b[4]),x=p.map(a=>a[0]),z=p.map(a=>a[1]);
    if(Math.min(...x)>-172||Math.max(...x)< -205||Math.min(...z)>-530.5||Math.max(...z)< -563.5)continue;
    nearby.push(bi);
  }
  assert.deepEqual(nearby,[453,454]);
  for(const bi of [376,377,378,453,454,455,456]){
    const {p,lo}=home(bi);
    const record=compact.find(t=>t.p[0][0]===p[0][0]&&t.p.join()===p.join());
    near(lo,record.lo,.0051);
    near(lo+16.5,record.top,.0051);
    if(bi===454)continue;
    for(const [i,[x,z]] of p.entries()){
      const [X,Z]=p[(i+1)%p.length];
      for(let t=0;t<=1;t+=.01){
        const a=x+t*(X-x),b=z+t*(Z-z);
        assert.equal(ground(a,b),grid(a,b));
      }
    }
  }
  for(const x of [-205,-172])for(let z=-570;z< -526;z+=.125)assert.equal(ground(x,z),grid(x,z));
  for(const z of [-563.5,-530.5])for(let x=-210;x< -165;x+=.125)assert.equal(ground(x,z),grid(x,z));
});

test('the paving and the return to the lane stay above the terrain at both facing doors',()=>{
  const mesh={},buf=m=>mesh[m]??=new W.Buf();
  const block=[home(378),home(454)];
  qingyiPaths(block,{...W,buf,approachesOnly:true});
  qingluDoors(block,{ground,box(){},buf,plates:new Map()});
  for(const B of [mesh.pave,mesh.lane]){
    let count=0;
    for(let j=0;j<B.ni;j+=3){
      const [a,b,c]=Array.from(B.I.subarray(j,j+3),k=>B.P.subarray(k*3,k*3+3));
      if(a[0]< -208||a[0]> -173||a[2]< -565||a[2]> -541)continue;
      count++;
      for(let u=0;u<=1;u+=.125)for(let v=0;v<=1-u;v+=.125){
        const at=i=>a[i]+(b[i]-a[i])*u+(c[i]-a[i])*v;
        const lift=at(1)-ground(at(0),at(2));
        assert.ok(lift>.043&&lift<.122);
      }
    }
    assert.ok(count>=45);
  }
});

test('terrain, bicycle height and saved map agree on the same 1.5 m triangles',()=>{
  const g=W.terrainGeometry(W.terr,W.box),p=g.attributes.position,index=g.index.array;
  const samples=[];
  for(let i=0;i<index.length;i+=3){
    const k=index[i],x=p.getX(k),z=p.getZ(k);
    if(x< -216||x> -164||z< -570||z> -518)continue;
    const triangle=Array.from(index.subarray(i,i+3),j=>[p.getX(j),p.getY(j),p.getZ(j)]);
    const [X,Y,Z]=triangle[0].map((a,j)=>(a+triangle[1][j]+triangle[2][j])/3);
    if(X< -214||X> -166||Z< -568||Z> -520)continue;
    near(ground(X,Z),Y);
    samples.push([X,Y,Z]);
    if(Math.abs(Y-grid(X,Z))<.00001)continue;
    for(const [x,,z] of triangle){
      assert.ok(inBounds(x,z));
      assert.ok(x>=-205&&x<=-172&&z>=-563.5&&z<=-530.5);
      assert.ok(x>=-197.5||z<=-542.5);
    }
  }
  g.dispose();
  assert.equal(samples.length,2048);
  try{
    restoreMap(structuredClone(map));
    for(const [x,y,z] of samples)near(ground(x,z),y);
  }finally{W.setData(data);W.prepRoads()}
});
