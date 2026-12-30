import test from 'node:test';
import assert from 'node:assert/strict';
import * as W from '../world.js';
import data from '../data/world.json' with {type:'json'};
import {kangyiArcLift} from '../kangyi-arc.js';
import {ovalMouth,ovalWalk} from '../kangyi-oval-walk.js';
import {upperOpening} from '../kangyi-upper.js';
import {returnWindows,rowReturn} from '../kangyi-rows.js';

W.setData(data);
W.prepRoads();
const {ground,D}=W;
const nearby=D.items.filter(([x,z])=>x> -3900&&x< -3400&&z>4600&&z<4950);
const district=W.pts(data.zones[7][3]);
test('the inner garden walk clears planting and meets the curve north of 496',()=>{
  const B=new W.Buf();
  ovalWalk({ground,buf:()=>B});
  const get=i=>B.P.subarray(i*3,i*3+3);
  assert.equal(B.ni/3,266);
  const [x,z]=ovalMouth,cut=W.kerbCuts(D.bays);
  for(const v of [-.79,0,.79]){
    assert.ok(upperOpening(253,x,z+v)&&cut(x,z+v,W.roads[253],0));
    assert.ok(Math.abs(W.roadGap(x,z+v))<.19);
  }
  for(let i=0;i<B.ni;i+=3){
    const [a,b,c]=[0,1,2].map(j=>get(B.I[i+j]));
    const area=(b[2]-a[2])*(c[0]-a[0])-(b[0]-a[0])*(c[2]-a[2]);
    if(Math.abs(area)<.0001)continue;
    const x=(a[0]+b[0]+c[0])/3,z=(a[2]+b[2]+c[2])/3;
    assert.ok(area>0&&W.inside(district,x,z));
    const h=kangyiArcLift(x,z);
    assert.ok(h>=.085&&Math.abs((a[1]+b[1]+c[1])/3-ground(x,z)-h)<.012);
    for(const [u,v,k] of nearby)
      assert.ok(Math.hypot(u/10-x,v/10-z)>(k===4?3.3:.85),[x,z,u,v].join());
  }
  assert.equal(kangyiArcLift(-351,481),0);
});
test('the four paired service bays fit inside their own recessed faces',()=>{
  for(const [bi,i] of [[1031,12],[1031,16],[1033,3],[1033,7]]){
    const p=W.pts(D.buildings[bi][4]),[x,z]=p[i],[u,v]=p[i+1];
    const L=Math.hypot(x-u,z-v),index=rowReturn(bi,i)-1;
    assert.ok(L>2.08&&L<2.2&&[1,3].includes(index));
    let trays=0,fans=0;
    const panel=(a,b,y,Y,d)=>{
      assert.ok(a>=0&&b<=L&&y>=0&&Y<=18.6&&d<.49);
      if(d===.421){assert.ok(Math.abs(Y-y-.09)<1e-6);trays++}
      if(d===.429)fans++;
    };
    returnWindows(bi,index,L,0,{face:panel,band:panel});
    assert.equal(trays,5);
    assert.equal(fans,15);
  }
});

test('seven rose courses meet the inner border without covering the diagonal tiles',()=>{
  const rows=[],batch={quad(a,b,c,d,n,uv){
    if(n[1]===1&&b[2]-a[2]>1)rows.push({a,b,c,d,uv});
  }};
  ovalWalk({ground,buf:()=>batch});
  let bands=0;
  for(const [i,{a,b,c,d,uv}] of rows.entries()){
    if(i){
      assert.deepEqual(rows[i-1].d,a);
      assert.deepEqual(rows[i-1].c,b);
    }
    if(d[0]-a[0]<.1){
      assert.ok(Math.abs(d[0]-a[0]-.096)<1e-6);
      assert.equal(uv[1][0],uv[0][0]);
      bands++;
    }else{
      assert.ok(Math.abs((uv[1][0]-uv[0][0])-(uv[1][1]-uv[0][1]))<1e-6);
    }
  }
  assert.equal(rows.length,31);
  assert.equal(bands,7);
});
