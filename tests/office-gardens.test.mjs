import test from 'node:test';
import assert from 'node:assert/strict';
import data from '../data/world.json' with {type:'json'};
import * as W from '../world.js';
import {officeBeds,officeGardensBlocked,makeOfficeGardens} from '../office-gardens.js';
import {officeModel} from '../office-site.js';
import {officeLinkBlocked} from '../office-link.js';
import {hotelApproach} from '../hotel.js';

W.setData(data);
W.prepRoads();
const cells={},buf=m=>cells[m]??=new W.Buf();
const plants=makeOfficeGardens({...W,buf});
const buildings=[1465,922].map(i=>W.pts(officeModel(W.D).buildings[i][4]));
function clear(x,z){
  assert.ok(W.roadGap(x,z)>2.1,'footway');
  assert.ok(!buildings.some(p=>W.inside(p,x,z)),'building');
  assert.ok(Math.hypot(x-698,z+969)>5.4,'leaf fountain');
  assert.ok(x<688||x>697||z< -955||z> -946,'south entrance');
  for(const Z of [-976,-978.4,-980.8])assert.ok(Math.hypot(x-680.4,z-Z)>.7,'flagpole');
}

test('the planting rings and trunks stay off the street and out of both approaches',()=>{
  for(const ring of officeBeds)for(const [i,[x,z]] of ring.entries()){
    const [X,Z]=ring[(i+1)%ring.length];
    for(let j=0;j<10;j++)clear(x+(X-x)*j/10,z+(Z-z)*j/10);
  }
  for(const t of plants){
    assert.ok(officeBeds.some(b=>W.inside(b,t.x,t.z)));
    assert.ok(t.s>0&&t.s<1.4&&t.lift>.1);
    assert.ok(!hotelApproach(t)&&!officeLinkBlocked(t));
    clear(t.x,t.z);
    if(t.k!==2&&t.x>677&&t.x<722)assert.ok(Math.abs(t.z+969)>8,'open across the pool');
  }
  for(const sign of [-1,1]){
    assert.ok(plants.some(t=>t.k===0&&Math.abs(t.x-698)<9&&(t.z+969)*sign>8));
  }
  assert.ok(plants.some(t=>t.k===1&&t.z> -918));
});

test('the foliage surface follows the slope above the driveway and inside the kerbs',()=>{
  const {hedge,plain}=cells;
  assert.ok(hedge.ni>0&&plain.ni>0);
  for(const {nv,P,U} of [hedge,plain]){
    assert.ok(P.subarray(0,nv*3).every(Number.isFinite));
    assert.ok(U.subarray(0,nv*2).every(Number.isFinite));
  }
  const {P,I,ni}=hedge;
  for(let i=0;i<ni;i+=3){
    const [a,b,c]=I.subarray(i,i+3);
    const [x,y,z]=[0,1,2].map(k=>(P[a*3+k]+P[b*3+k]+P[c*3+k])/3);
    const h=y-W.ground(x,z);
    assert.ok(h>.14&&h<.39&&officeBeds.some(r=>W.inside(r,x,z)));
    if(h>=.32)assert.ok(officeBeds.slice(10,12).some(r=>W.inside(r,x,z)));
  }
});

test('retain the existing lamps and cars and remove vegetation from the new forecourt',()=>{
  for(let k=0;k<=4;k++)assert.equal(officeGardensBlocked({x:698,z:-969,k}),k<3);
  const items=data.items.map(([x,z,k])=>({x:x/10,z:z/10,k}));
  assert.ok(items.some(officeGardensBlocked));
  for(const t of items.filter(officeGardensBlocked))assert.ok(t.k<3&&t.x>=617&&t.x<=751);
});
