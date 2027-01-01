import test from 'node:test';
import assert from 'node:assert/strict';
import * as W from '../world.js';
import data from '../data/world.json' with {type:'json'};
import {walkU} from '../road-wear.js';
import {courtPaving} from '../lake-court-plan.js';
import {courtWalk} from '../lake-court-walk.js';

W.setData(data);
W.prepRoads();

test('the scored court paths follow the grade across both street approaches and every joint',()=>{
  const mesh=new W.Buf();
  // Other paving can already occupy this world batch.
  mesh.v(0,0,0,0,1,0,0,0,1,1,1);
  courtWalk({...W,buf:m=>{assert.equal(m,'pave');return mesh}});
  const {P,U,I,nv,ni}=mesh,areas=courtPaving.map(()=>0);
  assert.ok(nv<=61&&ni/3<=40);
  for(let j=0;j<ni;j+=3){
    const ids=I.slice(j,j+3);
    const [a,b,c]=Array.from(ids,i=>P.subarray(3*i,3*i+3));
    const area=((b[2]-a[2])*(c[0]-a[0])-(b[0]-a[0])*(c[2]-a[2]))/2;
    assert.ok(area>0);
    const index=courtPaving.findIndex(([x,X,z,Z])=>[a,b,c].every(([u,,v])=>
      u>=x-.0001&&u<=X+.0001&&v>=z-.0001&&v<=Z+.0001));
    assert.ok(index>=0);
    areas[index]+=area;
    const [x,X,z,Z]=courtPaving[index],east=X-x>Z-z;
    const code=Math.round(Math.min(X-x,Z-z)*10);
    for(const i of ids){
      assert.ok(Math.abs(U[2*i]-walkU(code))<=code*.05+.001);
      assert.equal(U[2*i+1],P[3*i+(east?0:2)]);
    }
    for(let i=0;i<=10;i++)for(let k=0;k<=10-i;k++){
      const [u,y,v]=Array.from(a,(t,m)=>t+((b[m]-t)*i+(c[m]-t)*k)/10);
      assert.ok(Math.abs(y-W.ground(u,v)-.116)<.00001,[u,v,y].join());
    }
  }
  courtPaving.forEach(([x,X,z,Z],i)=>assert.ok(Math.abs(areas[i]-(X-x)*(Z-z))<.002));
});
