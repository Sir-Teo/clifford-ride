import test from 'node:test';
import assert from 'node:assert/strict';
import data from '../data/world.json' with {type:'json'};
import * as W from '../world.js';
import {flowers} from '../wonderland-plaza.js';
import {makeYardApron,yardApron,yardApronBlocked} from '../oldyard-apron.js';

W.setData(data);
W.prepRoads();
test('remove exactly the road 538 apron parking and matching painted rectangles',()=>{
  const items=data.items.map(([x,z,k])=>({x:x/10,z:z/10,k}));
  const cars=items.filter(t=>t.k===4&&yardApronBlocked(t));
  const bays=data.bays.map(([x,z])=>({x:x/10,z:z/10,k:4})).filter(yardApronBlocked);
  const keys=a=>a.map(({x,z})=>x+','+z).sort();
  assert.equal(cars.length,17);
  assert.deepEqual(keys(bays),keys(cars));
  assert.ok(cars.every(t=>t.x>=254&&t.x<=374&&W.roadGap(t.x,t.z)<1));
  for(const [x,z] of [[389.1,-991.2],[389,-996.7],[394.4,-909.8],[388.9,-910.3]]){
    assert.ok(!yardApronBlocked({x,z,k:4}));
  }
  for(const k of [0,1,2,3,4])assert.ok(yardApronBlocked({x:333,z:-941,k}));
});

test('apron encompasses the old platforms but avoids the plaza and neighbouring roads',()=>{
  for(const [x,z] of [[284,-952],[369,-975],[263.6,-934],[373.6,-961],
    [268.3,-911.5],[381.7,-939.6],[385.77,-961.5],[266,-950.696]]){
    assert.ok(W.inside(yardApron,x,z));
  }
  for(const [x,z] of flowers)assert.ok(!yardApronBlocked({x,z,k:0}));
  for(const [i,[x,z]] of yardApron.entries()){
    assert.ok(x<396);
    const [X,Z]=yardApron[(i+1)%yardApron.length];
    for(let t=0;t<1;t+=.02){
      const a=x+t*(X-x),b=z+t*(Z-z);
      const approach=a<250.5&&b>=-928&&b<=-917;
      for(const id of [286,288,333,410,724,726]){
        const {p,w}=W.roads[id];
        for(let j=1;j<p.length;j++){
          const [u,v]=p[j-1],dx=p[j][0]-u,dz=p[j][1]-v;
          const r=Math.max(0,Math.min(1,((a-u)*dx+(b-v)*dz)/(dx*dx+dz*dz)));
          const gap=Math.hypot(a-u-r*dx,b-v-r*dz)-w/2;
          assert.ok(approach&&(id===286||id===726)?gap>-.35:gap>2.1,
            'clear of road '+[id,a,b,gap]);
        }
      }
    }
  }
});

test('western zebra stands just above the mapped road, eastern drive uses the lower apron',()=>{
  const paint=new W.Buf(),calls=[];
  makeYardApron({...W,buf:m=>{assert.equal(m,'paint');return paint;},
    patch:(x,z,X,Z,res,draw,h)=>{
      assert.ok(yardApron.every(([u,v])=>u>=x&&u<=X&&v>=z&&v<=Z));
      assert.ok(h>0&&h<W.roadY(W.roads[538].c));
      const g=new Proxy({},{get:(_,key)=>(...args)=>{
        assert.ok(args.every(Number.isFinite));calls.push([key,...args]);
      }});
      draw(g);
    }});
  assert.ok(calls.some(([k])=>k==='clip'));
  assert.ok(calls.some(([k,x,z])=>k==='translate'&&x>380&&z< -956));
  assert.ok(paint.nv>=24);
  for(let i=0;i<paint.nv;i++){
    const [x,y,z]=paint.P.subarray(3*i,3*i+3);
    assert.ok(W.inside(yardApron,x,z)&&W.roadGap(x,z)<0);
    const rise=y-W.ground(x,z)-W.roadY(W.roads[538].c);
    assert.ok(rise>.01&&rise<.02);
  }
});

test('the opening across the island is paved up to road 286, without grass or trees',()=>{
  for(let x=242;x<=258;x+=.5)for(let z=-927;z<=-918;z+=.5){
    assert.ok(W.inside(yardApron,x,z));
    assert.ok(yardApronBlocked({x,z,k:0}));
  }
  assert.ok(!yardApronBlocked({x:246,z:-931,k:0}));
});

test('the west opening cuts both kerbs of lane 538 and joins the east side of Xueyuan',()=>{
  const cuts=W.kerbCuts([]);
  for(const z of [-926,-923,-920]){
    const x=235.8-(z+912.8)*4.3/31.7;
    assert.ok(cuts(x+3,z,W.roads[286],-.05));
    for(const edge of [249.8,255.4])assert.ok(cuts(edge,z,W.roads[538],-.05));
  }
  for(const edge of [250.5,256.2])assert.ok(!cuts(edge,-935,W.roads[538],-.05));
});
