import test from 'node:test';
import assert from 'node:assert/strict';
import * as W from '../world.js';
import {towerIndex,towerWall} from '../compact-towers.js';
import {towerWalk,springWalks} from '../compact-tower-walks.js';
import {shanApproachLift} from '../shan-approach.js';
import {shanLift} from '../shan-gardens.js';
import data from '../data/world.json' with {type:'json'};
import rings from '../data/compact.json' with {type:'json'};

W.setData(data);
W.prepRoads();
const match=towerIndex(W.D);
const rows=rings.map(t=>[t,match(t)]).filter(([,row])=>row);

test('only unmodified ordered apartment rings receive the four local elevations',()=>{
  const counts={};
  for(const [t,row] of rows){
    counts[row.kind]=(counts[row.kind]??0)+1;
    const altered=structuredClone(t);
    altered.p[3][1]+=.01;
    assert.equal(match(altered),undefined);
    assert.equal(match({...t,floors:t.floors+1}),undefined);
    assert.equal(match({...t,p:t.p.toReversed()}),undefined);
  }
  assert.deepEqual(counts,{yue:52,shan:44,haiqing:74,xiaofeng:5});
  const v=towerWall(null,{top:20,lo:0},0,2,0,-1);
  assert.ok(v.uv.flat().every(Number.isFinite));
});

test('the room ID and glazing line continue across curved windows and loggias',()=>{
  for(const [t,row] of rows){
    const wall=i=>towerWall(row,t,i,2,217,t.lo-1,t.lo-.5);
    if(row.kind==='xiaofeng'){
      for(const i of [0,20]){
        assert.equal(wall(i).count,4);
        assert.equal(wall(i).id%16,i===0?15:11);
      }
      continue;
    }
    if(row.kind==='haiqing'){
      assert.equal(wall(7).id%16,8);
      assert.equal(wall(17).id%16,9);
      assert.equal(wall(5).uv[0][0],wall(9).uv[1][0]);
      continue;
    }
    for(const half of [0,23]){
      const entry=row.s.entry===(half===0?1:-1);
      const bays=entry?[[5,3],[8,2],[10,3]]:[[5,4],[9,4]];
      for(const [j,n] of [[0,3],[15,3],...bays]){
        const start=half+j,first=wall(start);
        assert.equal(first.uv[0][0],0);
        assert.equal(wall(start+n-1).uv[1][0],1);
        for(let k=1;k<n;k++){
          const last=wall(start+k-1),next=wall(start+k);
          assert.equal(last.id,next.id);
          assert.deepEqual(last.uv[2],next.uv[3]);
        }
      }
      assert.equal(wall(half+8).id%16===2,entry);
    }
  }
});

test('apartment paths meet the entrances and follow the hillside without cutting through it',()=>{
  let vertices=0;
  const check=b=>{
    vertices+=b.nv;
    const pos=i=>b.P.subarray(i*3,i*3+3);
    for(let k=0;k<b.ni;k+=3){
      const [a,d,e]=Array.from(b.I.subarray(k,k+3),pos);
      // Vertical sides close the taller ramps against the terrain.
      if([a,d,e].some(([x,y,z])=>y<W.ground(x,z)))continue;
      for(let i=0;i<=6;i++)for(let j=0;i+j<=6;j++){
        const [x,y,z]=a.map((v,m)=>v+(d[m]-v)*i/6+(e[m]-v)*j/6);
        assert.ok(y>W.ground(x,z),[x,y,z].join(','));
      }
    }
  };
  for(const [t,row] of rows){
    const b=new W.Buf(),y=towerWalk(row,b,W);
    if(row.kind==='xiaofeng'){
      assert.equal(b.nv,0);
      continue;
    }
    assert.ok(Number.isFinite(y)&&b.nv>=4);
    const i=row.kind==='haiqing'?7:row.s.entry===1?8:31;
    const [x,z]=t.p[i],bottom=W.ground(x,z)-.18;
    const {uv}=towerWall(row,t,i,1,217,bottom,y);
    const f=(y-bottom)/(t.top-bottom);
    assert.ok(Math.abs(uv[0][1]*(1-f)+uv[3][1]*f)<1e-6);
    if(row.kind==='shan'||row.kind==='yue'){
      const x=row.s.x+row.s.fx*row.s.entry*(row.s.sill+.001);
      const z=row.s.z+row.s.fz*row.s.entry*(row.s.sill+.001);
      const lift=row.kind==='shan'?shanLift(x,z,W.D.shan.sites,W.ground):
        shanApproachLift(x,z,W.D.yue.sites,W.ground);
      assert.ok(Math.abs(W.ground(x,z)+lift-y)<.005);
    }
    check(b);
  }
  const walks=new W.Buf();
  springWalks({...W,buf:()=>walks});
  check(walks);
  assert.ok(vertices<1900,String(vertices));
});
