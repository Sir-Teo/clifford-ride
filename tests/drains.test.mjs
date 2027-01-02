import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import * as W from '../world.js';
import {blocksTravelLane,roadIndex} from '../navigation.js';

const data=JSON.parse(readFileSync(new URL('../data/world.json',import.meta.url)));
W.setData(data);
W.prepRoads();
import {centre,westGrates,eastGrates} from '../xueyuan-edges.js';
const {roadH,nearRoad}=roadIndex(W.roads);
const bays=data.bays.filter(([x,z,s])=>!blocksTravelLane(x/10,z/10,roadH,s/100));
const shut=W.kerbCuts(bays);
const qingyiInlets={
  [-1]:[244.5,245.4,259.5,260.4,292.5,316.5],
  1:[292.5,331.5,369.6,370.5]
};

test('street inlets clear intersecting roads and marked bays on both kerbs',()=>{
  let count=0,triangles=0;
  const streets=new Set();
  for(const r of W.roads){
    if(Math.hypot(...W.at(r,r.len/2).slice(0,2))>1900)continue;
    const last={};
    W.streetDrains(r,shut,(batch,point,d,side)=>{
      assert.equal(batch.m,'kerb');
      assert.ok(d>16 && d<r.len-16);
      if(last[side]){
        // The photographed inlets on 绿怡南路 are checked against
        // their individual stations below, including the three pairs.
        if(r.i===12||r.i===15)assert.ok(Math.abs(d-last[side]-.9)<1e-7);
        else if(r.i===649&&side===1&&(d===1455.6||d===1456.5)){
          assert.equal(last[side],d===1455.6?1423.5:1455.6);
        }
        else if(r.i===6&&d>=240&&d<380){
          const order=qingyiInlets[side],i=order.indexOf(d);
          assert.ok(i>0?order[i-1]===last[side]:d-last[side]>=39);
        }
        // The grates of 学院路 are checked against the circles below.
        else if(r.i!==192||d>674)assert.ok(d-last[side]>=39);
      }
      last[side]=d;
      for(const u of [-.425,.425])for(const v of [.04,.59]){
        const [x,,z]=point(u,v);
        const road=nearRoad(x,z,q=>q!==r&&q.c<=8);
        assert.ok(!road || road.e>0,r.n+' crosses road '+road?.r.i);
      }
      const [x,,z]=point(0,.315);
      for(const [X,Z] of bays){
        const dx=X/10-x,dz=Z/10-z;
        // Bounding circles enclose the full 5.8 × 3.5 m bay and its inlet.
        assert.ok(dx*dx+dz*dz>3.9**2,'parking overlap at '+r.n);
      }
      const start=batch.ni;
      W.drawDrain(batch,point);
      triangles+=(batch.ni-start)/3;
      streets.add(r.n);
      count++;
    });
  }
  console.log({count,triangles,streets:streets.size});
  // Both western kerbs at 十二街 are now continuous parking apron.
  // Check the two removed grate positions and their opposite inlets.
  const avenue=[];
  W.streetDrains(W.roads[8],shut,(_,point,d,side)=>{
    if(d>=317&&d<383)avenue.push([d,side]);
  });
  assert.deepEqual(avenue,[[331.5,1],[370.5,1]]);
  // The corrected 绿怡东路 junction leaves room for the next inlet on
  // the adjoining lane. The 福怡路 gate has a pair in place of a single.
  const east=[];
  W.streetDrains(W.roads[588],shut,(_,point,d,side)=>{
    if(d>210&&side===-1)east.push(d);
  });
  assert.deepEqual(east,[214.5]);
  // 学院路 between its two junctions: every station comes from a circle
  // or, for the three behind parked cars, from the spacing of its
  // neighbours. Both lines are the kerbs of the street, not the survey.
  const school=[[],[]],road=W.roads[192];
  W.streetDrains(road,shut,(_,point,d,side)=>{
    if(d<62||d>=674)return;
    school[side<0?0:1].push(+(d-590.3).toFixed(1));
    for(const u of [-.425,.425])for(const v of [.04,.59]){
      const [x,y,z]=point(u,v);
      if(side>0){
        const edge=centre(z)-7.5;
        assert.ok(x>edge&&x<edge+.45);
      }else assert.ok(x>245.85&&x<246.3&&y-W.ground(x,z)>.155);
    }
  });
  assert.deepEqual(school[1],westGrates);
  assert.deepEqual(school[0],eastGrates.flatMap(z=>[-.24,.24].map(o=>+(z+o).toFixed(1))));
  // The south apron of 湖景一街 replaces four stretches of kerb.
  // Keep both neighbours and every drain on the opposite side.
  const shore=[[],[]];
  W.streetDrains(W.roads[647],shut,(_,point,d,side)=>{
    if(d<=214.5)shore[side<0?0:1].push(d);
  });
  assert.deepEqual(shore,[[19.5,214.5],[19.5,58.5,97.5,136.5,175.5,214.5]]);
  const lake=[[],[]];
  W.streetDrains(W.roads[621],shut,(_,point,d,side)=>{
    if(d>360)lake[side<0?0:1].push(d);
  });
  assert.deepEqual(lake,[[370.5,409.5,448.5],[370.5,409.5,448.5]]);
  // The new continuous parking surfaces on 祈福大道 replace 18 kerb inlets.
  // Four more inlets coincided with the coach and food street merges.
  // 绿怡南路 keeps five fewer where its slabs run past the old edge.
  // 学院路 has thirteen surveyed grates in place of twenty-three at even steps.
  assert.equal(count,1958);
  assert.equal(triangles,2*count);
  assert.equal(streets.size,119);
  for(const name of ['祈福大道','学院路','鸿福路'])assert.ok(streets.has(name));
});

for(const road of [W.roads.find(r=>r.n==='学院路'&&r.len>100), W.roads[20],W.roads[12],W.roads[15],W.roads[599],W.roads[6],W.roads[573],W.roads[224],W.roads[649],W.roads[68],W.roads[77],W.roads[78],W.roads[90],W.roads[92]])
for(const compact of [false,true])test((road.n||'road '+road.i)+' inlets stay on the '+(compact?'compact':'full')+' road plane',()=>{
  // Isolate the actual road surface in its own batch for height checks.
  const all=W.roads.slice(),first=W.buf(road.c<5?'road':'lane',...road.p[0]).ni;
  const shoulder=W.buf('lane',-399,82),startShoulder=shoulder.ni;
  try{
    // The slabs of 学院路 are only laid where its side streets are found.
    if(road.i!==192){
      W.roads.length=0;
      W.roads.push(road);
    }
    W.makeRoads([],compact);
  }finally{
    W.roads.length=0;
    W.roads.push(...all);
  }
  const mesh=W.buf(road.c<5?'road':'lane',...road.p[0]);
  function pavement(x,z,parking){
    const surface=parking?shoulder:mesh;
    for(let i=parking?startShoulder:first;i<surface.ni;i+=3){
      const a=surface.I[i]*3,b=surface.I[i+1]*3,c=surface.I[i+2]*3,p=surface.P;
      const u=p[b]-p[a],v=p[b+2]-p[a+2],s=p[c]-p[a],t=p[c+2]-p[a+2];
      const det=u*t-s*v,dx=x-p[a],dz=z-p[a+2];
      if(Math.abs(det)<1e-6)continue;
      const m=(dx*t-dz*s)/det,n=(dz*u-dx*v)/det;
      if(m>=0&&n>=0&&m+n<=1)return p[a+1]*(1-m-n)+m*p[b+1]+n*p[c+1];
    }
    assert.fail('No road triangle beneath grate');
  }
  const sides=new Set(),stations=[];
  W.streetDrains(road,shut,(_,point,d,side)=>{
    stations.push([d,side]);
    if(road.i===573&&d<60||road.i===77||road.i===92){
      const [x,,z]=point(0,0),[a,b]=W.at(road,d);
      assert.ok(Math.abs(Math.hypot(x-a,z-b)-3.82)<1e-5);
    }
    const layBy=road.i===224&&side>0&&d===799.5;
    const parking=road.i===6&&(side>0?d===369.6||d===370.5:d===292.5||d===316.5);
    // The pairs on the school side lie in the slabs of the bays, which
    // academy-front.js draws over the survey's kerb.
    if(road.i===192&&side<0&&d>62&&d<674)return;
    for(const u of [-.425,.425])for(const v of [.04,.59]){
      const [x,y,z]=point(u,v);
      if(parking)assert.ok(Math.abs(z-W.at(road,d)[1])>10);
      if(layBy)assert.ok(Math.abs(x-W.at(road,d)[0])>5.55);
      assert.ok(Math.abs(y-pavement(x,z,parking||layBy)-.011)<(road.i===192?.002:.0001),[road.i,d,side,x,z,y].join());
    }
    if(sides.has(side))return;
    sides.add(side);
    const batch=new W.Buf();
    W.drawDrain(batch,point);
    batch.orient();
    let area=0;
    for(let i=0;i<batch.ni;i+=3){
      const [a,b,c]=batch.I.subarray(i,i+3);
      const dx=k=>batch.P[k*3]-batch.P[a*3],dz=k=>batch.P[k*3+2]-batch.P[a*3+2];
      const face=(dz(b)*dx(c)-dx(b)*dz(c))/2;
      assert.ok(face>0);
      area+=face;
    }
    if(road.i===192&&d>62&&d<674){assert.ok(Math.abs(area-.85*.55*.62**2)<.0002);return}
    assert.ok(Math.abs(area-.85*.55)<.0002);
    if(road.i===12||road.i===15)return; // the pair is offset from the cell centre
    for(const u of [-1.5,1.5]){
      const [x,y,z]=point(u,0);
      assert.ok(Math.abs(y-W.ground(x,z)-W.roadY(road.c)-.011)<1e-5);
    }
  },compact);
  if(road.i===20)assert.deepEqual(stations,[[907.5,-1],[961.5,-1],[1012.5,-1],[565.5,1],[604.5,1],[760.5,1],[1015.5,1]]);
  else if(road.i===12)assert.deepEqual(stations,[[36.6,1],[37.5,1]]);
  else if(road.i===15)assert.deepEqual(stations,[[117.6,1],[118.5,1]]);
  else if(road.i===599)assert.deepEqual(stations,[[22.5,-1],[67.5,-1],[145.5,-1],[58.5,1]]);
  else if(road.i===68)assert.deepEqual(stations,[[136.5,-1],[28.5,1]]);
  else if(road.i===92)assert.deepEqual(stations,[[19.5,-1]]);
  else if(road.i===90)assert.deepEqual(stations,[[67.5,1]]);
  else if(road.i===78)assert.deepEqual(stations,[[25.5,-1],[76.5,-1],[106.5,1]]);
  else if(road.i===573||road.i===77)assert.deepEqual(stations,[[19.5,-1],[58.5,-1],[97.5,-1],[136.5,-1],[175.5,-1]]);
  else if(road.i===6)assert.deepEqual(stations.filter(([d])=>d>=240&&d<380),
    [-1,1].flatMap(side=>qingyiInlets[side].map(d=>[d,side])));
  else assert.equal(sides.size,2);
});

test('蝶舞八街 and 九街 inlets fit the kerb west of the reopened paths',()=>{
  for(const id of [483,485]){
    const sites=[],r=W.roads[id];
    W.streetDrains(r,shut,(_,point,d,side)=>{
      if(side!==1)return;
      sites.push(d);
      for(const u of [-1.5,0,1.5]){
        const [x,,z]=point(u,-.08);
        assert.ok(!shut(x,z,r,-.05));
      }
    });
    assert.deepEqual(sites,[28.5,67.5,106.5,181.5,220.5,262.5]);
  }
});
