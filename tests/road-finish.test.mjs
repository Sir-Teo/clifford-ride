import {laneWidth} from '../kornville-lane.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from '../lib/three.module.min.js';
import * as W from '../world.js';
import {sealedRepair,asphaltPatch,streetFinish,streetTints,walkU,roadProfile} from '../road-wear.js';
import {cornerCode} from '../garden-concrete.js';
import data from '../data/world.json' with {type:'json'};

W.setData(data);
W.prepRoads();
const counts={express:40,avenue:172,concrete:302,service:398,school:1,hongfu:6,fuyi:4,
  corner:1,cycle:31,foot:126,path:15,steps:7,track:12};

test('the prepared network retains each survey material, with locally calibrated finishes',()=>{
  const total={};
  for(const r of W.roads){
    const [m,key]=streetFinish(r);
    assert.equal(m,key==='hongfu'?'lane':r.c>=8?'pave':r.c<5||/大道/.test(r.n)?'road':'lane');
    assert.match(streetTints[key],/^#[0-9a-f]{6}$/);
    total[key]=(total[key]||0)+1;
    if(key==='corner')assert.equal(r.i,628);
    if(r.c>=8){
      assert.equal(r.w*10,Math.round(r.w*10));
      assert.ok(r.w<=3&&r.w>=1.5);
    }
  }
  assert.equal(W.roads.length,1115);
  assert.deepEqual(total,counts);
  const luyi=W.roads.filter(r=>r.w===9&&r.c>=5&&r.c<8&&r.p.some(([x,z])=>Math.abs(x-99)<8&&z< -330&&z> -565));
  assert.deepEqual(luyi.map(r=>r.i),[580]);
});

// Look up the actual first section in the material cell. Several roads
// share a start node or a cap, so check the offset and width as well.
function ribbonStart(batch,r){
  const [x,z,tx,tz]=W.at(r,0),u=-r.w*.5;
  const walk=r.c>=8?walkU(r.w*10):0;
  const alpha=walk?65535:roadProfile(r,0);
  for(let i=0;i<batch.nv;i++){
    if(batch.U[2*i+1]!==0||batch.C[4*i+3]!==alpha)continue;
    if(Math.abs(batch.U[2*i]-walk-u)>.0003)continue;
    if(Math.hypot(batch.P[3*i]-x+tz*u,batch.P[3*i+2]-z-tx*u)<.002)return i;
  }
  return -1;
}

for(const compact of [true,false])test('the '+(compact?'compact':'full')+' street mesh retains widths, distances, levels and opaque path colours',()=>{
  for(const key of ['road','lane','pave','kerb','paint','plain','laneIron'])W.mats[key]=new T.MeshBasicMaterial({vertexColors:true});
  W.makeRoads(undefined,compact);
  let paths=0,main=0,custom=0;
  for(const road of W.roads){
    // The stepping stones and grass grid replace the first 15 m of
    // path 467. Check the continuous ribbon from the surveyed join.
    const r=road.i===467?{...road,p:[W.at(road,15).slice(0,2),...road.p.slice(2)],
      L:[0,...road.L.slice(2).map(d=>d-15)],len:road.len-15}:road;
    const [m,key]=streetFinish(r),b=W.buf(m,...r.p[0]);
    if(key==='corner'){
      assert.ok(b.C.includes(cornerCode));
      custom++;
      continue;
    }
    if(r.i===192||r.i===635){
      // The wider villa side of 学院路 and the block paving of the lane
      // behind its wire have their own columns. Check both road edges.
      const paving=W.buf(r.i===635?'pave':m,...r.p[0]),d=r.len/2,[x,z,tx,tz]=W.at(r,d);
      const edge=o=>{let best=9;for(let i=0;i<paving.nv;i++){
        const [X,Y,Z]=paving.P.subarray(3*i,3*i+3),u=(X-x)*tx+(Z-z)*tz,v=(Z-z)*tx-(X-x)*tz;
        if(Math.abs(u)<2&&Math.abs(Y-W.ground(X,Z)-W.roadY(r.c)-(r.i===635?.012:0))<.001)best=Math.min(best,Math.abs(v-o));
      }return best};
      for(const o of r.i===192?[-5.5,7.5]:[-2.75,2.75])assert.ok(edge(o)<.02,r.i+' edge '+o+' '+edge(o));
      custom++;
      continue;
    }
    if(r.i===479){
      // This apron replaces a constant-width ribbon. Check the real
      // section widths and every concrete vertex, right into the circle.
      let start=-1;
      for(let i=0;i<b.nv;i++)if(Math.abs(b.P[i*3]+316.25)<.001&&Math.abs(b.P[i*3+2]-39.1)<.001){
        start=i-3;break;
      }
      assert.ok(start>=0);
      const widths=[5.5,7.4,10.52,13,13,13,13,13+2*.46*2/6,13+2*.46*4/6,
        ...Array(9).fill(13.92),14.10,14.46,15.78];
      let last=39.1;
      for(const [i,width] of widths.entries()){
        const row=start+20*i,z=b.P[(row+3)*3+2];
        assert.ok(Math.abs(z-last)<.001);
        for(let j=0;j<20;j++){
          const [X,Y,Z]=b.P.subarray((row+j)*3,(row+j)*3+3);
          assert.ok(Math.abs(Y-W.ground(X,Z)-W.roadY(r.c))<.001);
          if(j%4>=2)assert.ok(Math.abs(X+313.5-width*((Math.floor(j/4)+3-j%4)/5-.5))<.001);
        }
        last=b.P[row*3+2];
        assert.ok(last>z);
      }
      assert.ok(Math.abs(last-84.58)<.001);
      assert.ok(Math.abs(b.P[(start+20*widths.length-3)*3]+305.35)<.001);
      custom++;
      continue;
    }
    const first=ribbonStart(b,r),label=r.i+' '+r.n;
    assert.ok(first>=0,'missing '+label);
    const n=W.broadRibbon(r,compact)?1:Math.ceil(r.w/(r.i===191?1.3:2.6));
    const walk=r.c>=8?walkU(r.w*10):0;
    let last=-1;
    for(let i=first;i<b.nv;i+=n+1){
      // The colour channel and UV origin follow the full slab between
      // the tapers. The graph still follows the clear half by the booth.
      const distance=b.U[2*i+1];
      const t=r.i===78?Math.max(0,Math.min(1,(distance-2)/13,(96-distance)/15)):0;
      const width=r.widths?laneWidth(W.at(r,distance)[0]):r.w;
      const d=b.U[2*i]-1.715*t;
      if(Math.abs(d-walk+width/2)>.0003||b.U[2*i+1]<=last)break;
      last=b.U[2*i+1];
      for(let c=0;c<=n;c++){
        const k=i+c,[x,y,z]=b.P.subarray(3*k,3*k+3);
        assert.ok(Math.abs(b.U[2*k]-walk-1.715*t+width/2-c*width/n)<.0003,label);
        if(r.widths)assert.equal(b.C[4*k+3]>>4,Math.round(width*20));
        if(r.i===78)assert.equal(b.C[4*k+3]>>4,Math.round((5.5+t*5.55)*20));
        assert.equal(b.U[2*k+1],last);
        assert.ok(Math.abs(y-W.ground(x,z)-W.roadY(r.c))<.001,label);
        if(walk)assert.equal(b.C[4*k+3],65535);
      }
    }
    // Consecutive samples less than 5 cm apart are merged by ribbonStations.
    assert.ok(Math.abs(last-r.len)<=.051,label+' end '+last+' / '+r.len);
    if(walk)paths++;else main++;
  }
  assert.deepEqual({paths,main,custom},{paths:191,main:920,custom:4});
  W.flush(new T.Scene());
});


test('the sealed crack has one tapered run and the atlas preserves random sequencing',()=>{
  const rand=W.rng(24),paths=[];
  let calls=0;
  const random=()=>{calls++;return rand()};
  const g={
    beginPath(){paths.push([])},lineTo(x,y){paths.at(-1).push([x,y])},
    closePath(){},fill(){},strokeRect(){},fillRect(){}
  };
  sealedRepair(g,random);
  assert.equal(calls,42);
  assert.equal(paths.length,3);
  const centre=paths[1];
  for(let i=0;i<22;i++){
    const [x,y]=centre[i],[u,v]=centre.at(-i-1);
    assert.equal(x,u);
    assert.ok(v>y&&v-y<10);
    assert.ok(x>=24&&x<=480&&y>20&&v<490);
    if(i)assert.ok(x>centre[i-1][0]);
  }
  asphaltPatch(g,random);
  assert.equal(calls,15042);
});
