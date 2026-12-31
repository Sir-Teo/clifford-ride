import test from 'node:test';
import assert from 'node:assert/strict';
import * as W from '../world.js';
import data from '../data/world.json' with {type:'json'};
import {segmentDistance} from '../navigation.js';
import {shopRing,shopRoof,shopLift,shopLevel,west} from '../hujing-shop-plan.js';
import {shopPaving} from '../hujing-forecourt.js';
import {hujingShop} from '../hujing-shop.js';

W.setData(data);
W.prepRoads();
const walls=[],tops=[],boxes=[],solids=[],bufs={};
hujingShop({...W,walls,tops,mats:{martFront:true,martPearl:true},
  box:(...p)=>boxes.push(p),solid:(...p)=>solids.push(p),
  buf:m=>bufs[m]??=new W.Buf()});

test('one low roof and four solid sides occupy the surveyed plot',()=>{
  assert.deepEqual(shopRing,[[-67.9,119.4],[-49.7,119.4],[-49.7,136.9],[-67.9,136.9]]);
  assert.deepEqual(tops,[shopRoof(W.ground)]);
  const [r]=tops;
  assert.equal(r.floors,1);
  for(const [i,[x,z]] of shopRing.entries()){
    assert.deepEqual(walls[i],[x,z,...shopRing[(i+1)%4]]);
    assert.ok(r.lo<W.ground(x,z)&&W.ground(x,z)+3<r.top);
  }
  assert.ok(boxes.some(([,x,y,z,w,h])=>Math.abs(x+58.8)<.001&&Math.abs(z-119.45)<.001&&Math.abs(y+h-r.top)<.001&&w>18));
  assert.equal(boxes.filter(([,,,z,w,h])=>z<119.4&&w>3.8&&h>.65&&h<.7).length,4);
});

test('the west steps follow the rendered surfaces across the falling frontage',()=>{
  const slabs=boxes.filter(([,x,,,,,d])=>x< -67.9&&d===17.5);
  assert.equal(slabs.length,6);
  for(let i=0;i<=32;i++){
    const z=119.41+17.48*i/32;
    const paving=shopPaving(-70.06,z);
    assert.ok(paving>0);
    let height=W.ground(-70.06,z)+paving;
    for(let j=0;j<70;j++){
      const x=-70.035+j*.03;
      const level=W.ground(x,z)+shopLift(x,z,W.ground);
      const top=Math.max(...slabs.filter(([,u,,,w])=>Math.abs(x-u)<w/2).map(([,,y,,,h])=>y+h));
      assert.ok(Math.abs(level-top)<1e-6);
      assert.ok(level>=height-1e-6&&level-height<.131);
      height=level;
    }
    if(z>120&&z<136.3)for(const [a,b,u,v] of walls)
      assert.ok(segmentDistance(-68.8,z,[a,b],[u,v])>.55);
  }
  for(const [x,z] of [[-65,123],[-68.5,119],[-68.5,137],[-70,112]])
    assert.equal(shopLift(x,z,W.ground),0);
});

test('the poster leaves the centre approach clear and shop windows reuse the shared atlas',()=>{
  assert.ok(solids.some(([x,z,w])=>x< -71&&z+w<124));
  assert.ok(bufs.martGlass.ni>0);
  const tris=boxes.length*12+Object.values(bufs).reduce((n,b)=>n+b.ni/3,0);
  assert.ok(tris<=1142,tris);
});

test('the four north fittings sit on piers between groups of warm dark panes',()=>{
  const {P,N,nv}=bufs.plain,centres=[];
  let seams=0;
  for(let i=0;i<nv;i+=4){
    if(N[4*i+2]!==-127)continue;
    const u=3*i,z=P[u+2];
    assert.ok(P[u]>P[u+3]&&P[u+7]>P[u+1]);
    if(Math.abs(z-119.354)<.001)centres.push((P[u]+P[u+3])/2);
    if(Math.abs(z-119.324)<.001)seams++;
  }
  assert.equal(seams,59);
  assert.equal(centres.length,16);
  const hoods=boxes.filter(([,,,z,w])=>Math.abs(z-119.21)<.001&&w>.2);
  assert.equal(hoods.length,4);
  for(const [i,[,x]] of hoods.entries()){
    const panes=centres.slice(4*i,4*i+4);
    assert.ok(panes[0]-x>.65&&panes[3]-x<3.8);
    for(let j=1;j<4;j++)assert.ok(Math.abs(panes[j]-panes[j-1]-.96)<.001);
  }
});

test('the smooth terminal returns meet the cap and leave the shelf open on both sides',()=>{
  const {P,nv}=bufs.white,y=shopLevel(W.ground);
  const vertices=Array.from({length:nv},(_,i)=>P.slice(3*i,3*i+3));
  const has=(u,h,z)=>vertices.some(([x,Y,Z])=>Math.hypot(x-west+u,Y-y-h,Z-z)<.00002);
  const [,,base,,width,height,length]=boxes.find(([m,,,z,,,d])=>m==='white'&&z===121.28&&d===1.43);
  assert.ok(base<y+3&&base+height>y+3&&width>.328&&length>1.18);
  for(const side of [-1,1])for(const edge of [-.03,.03]){
    const z=121.28+.56*side+edge;
    assert.ok(has(.06,.465,z)&&has(.328,.775,z)&&has(.328,3,z));
    assert.ok(Math.abs(z-121.28)>.79/2);
  }
});

test('both pulls meet the closed glazing through two short steel returns',()=>{
  const y=shopLevel(W.ground);
  const pulls=boxes.filter(([,,h,,w,H])=>w===.066&&H===.73&&Math.abs(h-y-.749)<.001);
  assert.equal(pulls.length,2);
  for(const [,x,h,z,d,H] of pulls){
    const clips=boxes.filter(([,,,Z,,,w])=>Z===z&&w===.041);
    assert.equal(clips.length,2);
    for(const [,X,Y,,D,B] of clips){
      assert.ok(X-D/2<x+d/2&&X+D/2>=west+.143);
      assert.ok(Y>h&&Y+B<h+H);
    }
  }
});

test('lit transoms stay behind the frames and both awnings fall towards the street',()=>{
  const y=shopLevel(W.ground),{P,N,nv}=bufs.martPearl;
  let strips=0,underside=0;
  for(let i=0;i<nv;i+=4){
    const k=i*3;
    if(N[i*4]===-127){
      assert.ok(P[k]>west+.15&&P[k]<west+.176);
      assert.ok(P[k+1]>y+2.37&&P[k+7]<y+3);
      assert.ok(P[k+5]>P[k+2]);
      strips++;
    }else{
      assert.ok(N[i*4+1]<-125);
      for(let j=k;j<k+12;j+=3){
        const gap=y+3.33+(P[j]-west)*.1-P[j+1];
        assert.ok(gap>.004&&gap<.006);
      }
      underside++;
    }
  }
  assert.deepEqual([strips,underside],[16,3]);
  const b=bufs.white;
  let roofs=0;
  for(let i=0;i<b.nv;i+=4){
    if(b.N[4*i+1]<125)continue;
    const k=3*i;
    assert.ok(b.P[k]>b.P[k+3]&&b.P[k+1]>b.P[k+4]);
    assert.ok(b.P[k+4]>y+3.16);
    roofs++;
  }
  assert.equal(roofs,2);
});
