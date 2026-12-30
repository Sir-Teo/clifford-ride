import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from '../lib/three.module.min.js';
import * as W from '../world.js';
import data from '../data/world.json' with {type:'json'};
import roofs from '../data/compact.json' with {type:'json'};
import {compactDiewu,diewuPalms,atDiewuDoor} from '../diewu-corners.js';
import {diewuPools} from '../diewu-pools.js';
import {diewuSite} from '../diewu-site.js';
import {walkupPlan} from '../diewu-elevation.js';
import {planDiewuDoors} from '../diewu-doors.js';

W.setData(data);
W.prepRoads();
const {D,ground,roadGap,inside,pts}=W;
const estate=pts(D.estate[0]),district=pts(D.zones[7][3]);
const interior=(x,z)=>inside(estate,x,z)&&inside(district,x,z);
const clearance=(x,z,a,b,c,d)=>{
  const dx=c-a,dz=d-b;
  const t=Math.max(0,Math.min(1,((x-a)*dx+(z-b)*dz)/(dx*dx+dz*dz)));
  return Math.hypot(x-a-t*dx,z-b-t*dz);
};

test('Both flanks of the pools have paired windows under the pediment and two central stacks',()=>{
  const sites=D.buildings.flatMap(b=>{
    const diewu=diewuSite(b);
    if(diewu?.roadIndex!==486)return [];
    const p=pts(b[4]);
    const shell=roofs.find(t=>t.p.join()===p.join()||t.p.join()===p.toReversed().join());
    assert.ok(shell&&shell.p.every(q=>interior(...q)));
    return [{...shell,diewu}];
  });
  assert.equal(sites.length,10);
  planDiewuDoors(sites,{ground,roadGap,items:D.items});
  const flanks=sites.flatMap(t=>walkupPlan(t.p,t.diewu,t.walkup).filter(plan=>plan.basin));
  assert.deepEqual(flanks.map(q=>q.basin),[-1,1]);
  for(const q of flanks){
    assert.ok(q.cap&&q.pediment);
    assert.deepEqual(q.cells,['bay','window','window','balcony','balcony','window','window','bay']);
  }
  const mesh={},fits=[],walls=[];
  compactDiewu({...W,tops:[],walls,fits,box(){},buf:m=>mesh[m]??=new W.Buf()},roofs);
  for(const k of [0,1,2,3])assert.ok(fits.some(f=>f[0]===k));
  for(const [,x,y,z] of fits)assert.ok(interior(x,z)&&Number.isFinite(y)&&roadGap(x,z)>1);
  for(const {P,nv} of Object.values(mesh))for(let i=0;i<nv*3;i+=3){
    if(P[i+2]>360&&P[i+2]<387)assert.ok(interior(P[i],P[i+2])&&Number.isFinite(P[i+1]));
  }
  // Follow both tyre lines through the openings to the first riser.
  for(const {walkup:e} of sites){
    assert.ok(e);
    for(let d=1.4;d<=e.depth+.3;d+=.1)for(const u of [-.65,.65]){
      const x=e.x+d*e.nx+u*e.dx,z=e.z+d*e.nz+u*e.dz;
      assert.ok(interior(x,z)&&walls.every(w=>clearance(x,z,...w)>.54));
      for(const [a,b,k] of D.items){
        if(k>=3||Math.abs(a/10-x)>1||Math.abs(b/10-z)>1)continue;
        assert.ok(atDiewuDoor({x:a/10,z:b/10,k})||Math.hypot(a/10-x,b/10-z)>.54);
      }
    }
    const gap=roadGap(e.x+e.nx*e.depth,e.z+e.nz*e.depth);
    assert.ok(gap>.15&&gap<.22);
  }
});

const nearBays=D.bays.filter(([a,b])=>Math.abs(a/10+312)<25&&Math.abs(b/10-390)<20);
function away(x,z){
  if(!interior(x,z)||roadGap(x,z)<.45)return false;
  return nearBays.every(([a,b,A])=>{
    const dx=x-a/10,dz=z-b/10,c=Math.cos(A/100),s=Math.sin(A/100);
    return Math.abs(c*dx-s*dz)>1.35||Math.abs(s*dx+c*dz)>2.75;
  });
}

test('The seven courtyard palms stay out of parking, water, trees and walls',()=>{
  const palms=diewuPalms(D);
  assert.equal(palms.length,7);
  assert.deepEqual(diewuPalms({...D,roads:D.roads.with(486,D.roads[487])}),[]);
  const bounds=[];
  diewuPools({ground,box(){},put(){},cyl(){},at(){},solid(x,z,w,h){
    bounds.push((a,b)=>Math.abs(a-x)<w/2+.45&&Math.abs(b-z)<h/2+.45);
  },pond(p){bounds.push((x,z)=>inside(p,x,z)||p.some((a,i)=>clearance(x,z,...a,...p[(i+1)%p.length])<.8))}});
  for(const {x,z,s,k} of palms){
    assert.ok(k===1&&away(x,z)&&roadGap(x,z)>2.5&&!bounds.some(f=>f(x,z)));
    for(const [a,b,t] of D.items)assert.ok(Math.hypot(a/10-x,b/10-z)>(t<2?4:1));
    for(let j=0;j<16;j++)assert.ok(interior(x+3.11*s*Math.cos(j*Math.PI/8),z+3.11*s*Math.sin(j*Math.PI/8)));
    for(const i of [1037,1048]){
      const p=pts(D.buildings[i][4]);
      assert.ok(!inside(p,x,z)&&p.every((a,j)=>clearance(x,z,...a,...p[(j+1)%p.length])>2.45));
    }
  }
});

for(const compact of [false,true])test('Both stepped pools open south to 七街 and clear parked cars in '+(compact?'compact':'full'),()=>{
  let pools=0,screens=0,globes=0;
  const at=(x,y,z,ry=0,rx=0,rz=0,s=[1,1,1])=>new T.Matrix4().compose(new T.Vector3(x,y,z),
    new T.Quaternion().setFromEuler(new T.Euler(rx,ry,rz,'YXZ')),new T.Vector3(...s));
  const point=new T.Vector3();
  const check=(x,y,z)=>assert.ok(Number.isFinite(y)&&away(x,z));
  function rectangle(x,y,z,w,d,a=0){
    for(const s of [-w/2,w/2])for(const t of [-d/2,d/2])
      check(x+s*Math.cos(a)+t*Math.sin(a),y,z+t*Math.cos(a)-s*Math.sin(a));
  }
  diewuPools({ground,at,
    solid(x,z,w,d){
      rectangle(x,ground(x,z),z,w,d);
      if(w>5){screens++;assert.ok(z<385)}
      else{globes++;assert.ok(z>389&&z<396)}
    },
    box(m,x,y,z,w,h,d,c,a){rectangle(x,y,z,w,d,a)},
    cyl(m,x,y,z,r){rectangle(x,y,z,2*r,2*r)},
    put(m,g,M){
      const p=g.attributes.position;
      for(let i=0;i<p.count;i++){
        point.fromBufferAttribute(p,i).applyMatrix4(M);
        check(point.x,point.y,point.z);
      }
    },
    pond(line,{sharp,y}){
      pools++;
      assert.ok(sharp&&line.length>=16);
      assert.ok(Math.min(...line.map(q=>q[1]))>385&&Math.max(...line.map(q=>q[1]))>398);
      for(const [i,[a,b]] of line.entries()){
        const [c,d]=line[(i+1)%line.length];
        for(let j=0;j<=20;j++){
          const x=a+(c-a)*j/20,z=b+(d-b)*j/20;
          assert.ok(away(x,z)&&roadGap(x,z)>.9&&y-ground(x,z)>.09&&y-ground(x,z)<.21);
        }
      }
    },
  },compact);
  assert.deepEqual([pools,screens,globes],[2,2,6]);
});

for(const compact of [false,true])test('Raised rim keys, neck reliefs and globe bases, compact='+compact,()=>{
  let keys=0,arches=0,ledges=0,ornaments=0;
  diewuPools({ground:()=>0,at:(...args)=>args,solid(){},pond(){},cyl(){},
    box(m,x,y,z,w,h,d,c,a){
      if(w===.152){
        keys++;
        const u=x-(x< -312?-321.45:-303.17),v=z-387.63;
        assert.ok(Math.abs(u-.656*Math.sin(a))<1e-6&&Math.abs(v-.656*Math.cos(a))<1e-6);
        assert.ok(y<1.185&&y+h>1.185);
      }
      if(w===1.18){
        ledges++;
        assert.ok(Math.abs(y+h-.423)<1e-6);
      }
    },
    put(m,g,placement){
      if(g instanceof T.TorusGeometry){
        arches++;
        assert.equal(g.parameters.arc,Math.PI);
        assert.ok(placement[4]<0);
      }
      if(g instanceof T.SphereGeometry&&placement[6][0]<.4){
        ornaments++;
        assert.ok(g.index.count/3<=(compact?64:144));
      }
    }
  },compact);
  assert.deepEqual([keys,arches,ledges,ornaments],[16,8,6,66]);
});
