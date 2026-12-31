import test from 'node:test';
import assert from 'node:assert/strict';
import data from '../data/world.json' with {type:'json'};
import * as W from '../world.js';
import {roadIndex,roadLift} from '../navigation.js';
import {firstPlate,firstStop,firstStopLift,firstStopCut} from '../luyi-first-stop.js';
import {firstPlant} from '../luyi-streets.js';
import {firstGardenPlant} from '../luyi-one.js';
import {nineLift} from '../luyi-nine.js';
import {signSites} from '../street-signs.js';

W.setData(data);
W.prepRoads();
const {roads}=W,{roadH}=roadIndex(roads),estate=W.pts(data.estate[0]);
const boxes=[],posts=[],signs=[],mesh={};
const site={...W,buf:m=>mesh[m]??=new W.Buf(),box:(...a)=>boxes.push(a),
  cyl:(...a)=>boxes.push(a),solid:(...a)=>posts.push(a),sign:(...a)=>signs.push(a)};
const pair=firstStop(site),cut=W.kerbCuts([]);

test('only the surveyed ends get green plates and the First Street entrance carries the 20 sign',()=>{
  const [south,first]=[roads[4],roads[585]];
  const sites=signSites([south,first],roadH);
  assert.deepEqual(sites.map(s=>[s.name,s.meadows]),[['绿怡南路',true],['绿怡南路',false],['绿怡一街',true]]);
  assert.equal(signs.length,4);
  const words=[];
  const g=new Proxy({fillText:t=>words.push(t)},{get:(o,k)=>o[k]??(()=>{})});
  for(const s of signs)s.at(-1).draw(g,240,160);
  assert.deepEqual(words,['绿怡','1','MEADOWS','STREET','街','20','绿怡南路','LÜYI NANLU']);
  assert.deepEqual(signs.slice(1,3).map(a=>[a[3],a.at(-1).draw.name]),[[45.1,'straightAhead'],[45.1,'speed20']]);
  assert.ok(posts.some(([x,z])=>x===-88.3&&z===59.6));
  const changed={...first,p:first.p.with(2,[-90,57])};
  assert.equal(firstPlate(changed),undefined);
  assert.deepEqual(firstStop({...site,roads:roads.with(585,changed)}),[]);
  assert.equal(firstPlate({...south,n:'祈福大道'}),undefined);
});

test('the arch, five notices, landing and three weighted posts sit inside the estate',()=>{
  for(const B of Object.values(mesh))for(let i=0;i<B.nv;i++){
    const [x,y,z]=B.P.subarray(3*i,3*i+3);
    assert.ok(Number.isFinite(y)&&W.inside(estate,x,z));
  }
  for(const [,x,y,z] of boxes)assert.ok(Number.isFinite(y)&&W.inside(estate,x,z));
  // Printed faces and the cork backing share the roof batch.
  const b=mesh.metal,front=[];
  for(let i=0;i<b.nv;i++){
    const [x,y,z]=b.P.subarray(3*i,3*i+3);
    if(x> -108.71&&x< -107.31&&z>28.49&&z<28.51)front.push([x,y,z]);
  }
  assert.equal(front.length,15*4);
  const [[left,low,back],,[right,high]]=front;
  const paper=front.filter(([,,z])=>Math.abs(z-28.501)<.0001);
  assert.equal(paper.length,5*4);
  for(const [x,y,z] of front.slice(4)){
    assert.ok(x>left&&x<right&&y>low&&y<high&&z>back);
  }
  assert.equal(posts.filter(a=>a[2]===.134).length,4);
  const bollards=posts.filter(a=>a[2]===.369);
  assert.equal(bollards.length,3);
  for(const [x,z] of bollards)for(const u of [-.2,.2])for(const v of [-.2,.2])
    assert.equal(firstStopLift(x+u,z+v),.121);
  for(const [X,Z,k] of W.D.items)if(X>=-1190&&X<=-1070&&Z>220&&Z<385&&k<3){
    const t=firstPlant({x:X/10,z:Z/10,k});
    firstGardenPlant(t);
    assert.equal(firstStopLift(t.x,t.z),0);
  }
});

test('the two notice case feet meet the sill and both projecting rails clear the papers',()=>{
  const [sill,casework,cap]=boxes.filter(([,x,,z])=>Math.abs(x+108.01)<.001&&z===28.44)
    .sort((a,b)=>a[2]-b[2]);
  for(const rail of [sill,cap]){
    assert.ok(rail[4]>casework[4]&&rail[6]>casework[6]);
    assert.ok(rail[2]<casework[2]+casework[5]&&rail[2]+rail[5]>casework[2]);
  }
  const [,,y]=casework;
  assert.ok(sill[2]+sill[5]<y+.075&&cap[2]>y+1.101);
  const {P,I,ni}=mesh.metal;
  for(const x of [casework[1]-.692,casework[1]+.692]){
    const vertices=new Set();
    for(let i=0;i<ni;i++){
      const j=I[i]*3;
      if(Math.abs(Math.hypot(P[j]-x,P[j+2]-28.44)-.036)<.0001)vertices.add(j);
    }
    assert.equal(vertices.size,16);
    const heights=Array.from(vertices,j=>P[j+1]);
    assert.ok(Math.min(...heights)<W.ground(x,28.44));
    assert.ok(Math.max(...heights)>sill[2]&&Math.max(...heights)<sill[2]+sill[5]);
  }
});

test('two riding lines connect Second Street to the roundabout between the bollards',()=>{
  for(const side of [-1,1]){
    assert.ok(cut(-113.5+.63*side,21,roads[588],.5));
    assert.ok(cut(-112.62+.63*side,37,roads[119],.5));
    assert.ok(!firstStopCut(-116,37,119));
    let last=.13;
    const points=[[-113.5,20.25],[-113.5,22.6],[-110.73,27.6],[-110.73,32],[-112.62,36.8],[-112.62,40]];
    for(let i=1;i<points.length;i++)for(let j=0;j<60;j++){
      const [x0,z0]=points[i-1],[x1,z1]=points[i];
      const x=x0+(x1-x0)*j/60+side*.63,z=z0+(z1-z0)*j/60;
      const lift=firstStopLift(x,z)||nineLift(x,z)||roadLift(roadH,x,z,W.roadY);
      assert.ok(Math.abs(lift-last)<.012&&lift>=.12&&lift<=.15,[x,z,last,lift].join());
      last=lift;
      for(const [a,b,w,d] of posts)assert.ok(Math.abs(a-x)>.42+w/2||Math.abs(b-z)>.42+d/2);
    }
  }
});

test('the two apron cars keep the bends and entrance clear with all eight wheels on concrete',()=>{
  assert.deepEqual(pair.map(q=>q.parkModel),[0,4]);
  for(const q of pair){
    const c=Math.cos(q.s),s=Math.sin(q.s);
    assert.ok(W.roadGap(q.x,q.z)>1.7);
    for(const u of [-.82,.82])for(const v of [-1.35,1.35]){
      const x=q.x+c*u+s*v,z=q.z-s*u+c*v;
      assert.equal(firstStopLift(x,z),.13);
      assert.ok(W.roadGap(x,z)>.8&&W.inside(estate,x,z));
      assert.ok(cut(x,z,roads[585],.5));
    }
    for(let d=0;d<25;d+=.1){
      const [x,z]=W.at(roads[585],d);
      assert.ok(Math.hypot(x-q.x,z-q.z)>3.96);
    }
  }
});


test('the four upright posts reach the curved roof and the sleeves meet the grass',()=>{
  const shafts=boxes.filter(a=>a[0]==='metal'&&a[4]===.043);
  assert.equal(shafts.length,4);
  const y=W.ground(-110.73,28.44)+.121;
  for(const [,x,bottom,z,,h] of shafts){
    const top=y+2.63+.286*(1-(z-28.44)**2/.58);
    assert.ok(bottom+h>top-.04&&bottom+h<top);
    const sleeve=boxes.find(a=>a[1]===x&&a[3]===z&&a[4]===.079);
    assert.ok(sleeve[2]<W.ground(x,z)&&sleeve[2]+sleeve[5]>W.ground(x,z));
  }
});

test('both curved end fascias face out and the weighted posts carry two yellow bands',()=>{
  const {P,N,C,I,ni}=mesh.metal;
  const ends=[0,0],feet=posts.filter(p=>p[2]===.369);
  const gold=W.lin('#d5a82e').map(c=>Math.floor(c*32768));
  let sides=0,yellow=0;
  for(let j=0;j<ni;j+=3){
    const i=I[j],u=3*i,v=3*I[j+1],w=3*I[j+2],x=P[u],z=P[u+2];
    if(Math.abs(Math.abs(x+110.73)-1.94)<.0001&&Math.abs(N[i*4])===127){
      const sign=Math.sign(x+110.73);
      const normal=(P[v+1]-P[u+1])*(P[w+2]-z)-(P[w+1]-P[u+1])*(P[v+2]-z);
      assert.ok(normal*sign>0&&N[i*4]*sign>0);
      ends[sign>0?1:0]++;
    }
    if(!feet.some(([a,b])=>Math.hypot(x-a,z-b)<.103))continue;
    sides++;
    if(gold.every((c,k)=>C[i*4+k]===c))yellow++;
  }
  assert.deepEqual(ends,[24,24]);
  assert.equal(yellow,3*2*8*2);
  const caps=boxes.filter(b=>b[4]===.058&&b[3]===31.83);
  assert.equal(caps.length,3);
  for(const [,x,y,z,,h] of caps)assert.ok(Math.abs(y+h-W.ground(x,z)-firstStopLift(x,z)-.891)<1e-6);
  // Previously 18 closed eight-sided cylinders, 576 triangles.
  assert.equal(sides+caps.reduce((n,b)=>n+4*b[7],0),288);
});
