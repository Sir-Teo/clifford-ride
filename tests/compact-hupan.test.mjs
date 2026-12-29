import test from 'node:test';
import assert from 'node:assert/strict';
import * as W from '../world.js';
import {lampID,lampUV} from '../compact-lanterns.js';
import {hupanOpenings,hupanPortico,shadeDrive} from '../compact-hupan.js';
import {fitHupan,laneX} from '../hupan-site.js';
import {compactStreets} from '../compact-streets.js';
import {gardenReturnWall} from '../compact-hupan-courts.js';
import data from '../data/world.json' with {type:'json'};

W.setData(data);
W.prepRoads();
const sites=W.D.hupan.sites.map(s=>fitHupan(s,W.ground));

test('the ten garden passages retain two side windows per floor and closed end walls',()=>{
  let count=0;
  for(const s of sites)for(const i of [1,3]){
    const spans=[],windows=[];
    const mesh=list=>({quad(...q){list.push(q);spans.push(q)}});
    const t={p:s.p,lo:s.base,top:s.base+10.3};
    if(!gardenReturnWall(s,i,[0,0,i===1?1:-1],t,s.base-.45,mesh([]),mesh(windows),W.lin))continue;
    count++;
    assert.equal(windows.length,2);
    for(const q of windows){
      assert.equal(q[7]%16,6);
      assert.equal(q[5][2][1],s.front>0?2:3);
      assert.ok(Math.abs(q[0][0]-q[1][0])<4);
    }
    const middle=spans.slice(2);
    assert.equal(middle[0][0][0],s.p[i][0]);
    for(let j=1;j<middle.length;j++)assert.deepEqual(middle[j-1][1],middle[j][0]);
    assert.equal(middle.at(-1)[1][0],s.p[(i+1)%4][0]);
  }
  assert.equal(count,20);
});

test('the narrow Haojing entrances stay straight and the broad ones carry two arches',()=>{
  let westCount=0,vertices=0,lit=0;
  for(const s of sites){
    const b=new W.Buf(),lamps=new W.Buf();
    const {west,door,car,half,front}=hupanOpenings(s);
    hupanPortico({lin:W.lin,buf:m=>({white:b,compactHome:lamps})[m]},s);
    assert.equal(lamps.nv,8);
    const id=lampID(front,s.z,true);
    assert.ok((id&3)===0||(id&3)===3);
    if(id&3)lit++;
    for(let i=0;i<lamps.nv;i++){
      assert.equal(lamps.C[i*4+3],id);
      assert.deepEqual(Array.from(lamps.U.subarray(i*2,i*2+2)),lampUV);
    }
    assert.ok(Math.abs(door-car)>half+.86+.255+.192);
    assert.ok(b.I.subarray(0,b.ni).every(i=>i<b.nv));
    const points=[];
    for(let j=0;j<b.nv;j++){
      const [x,y,z]=b.P.subarray(j*3,j*3+3);
      assert.ok(Math.abs(x-laneX(z))>4.85);
      assert.ok(Math.abs(z-s.z)<s.width/2);
      points.push([(z-s.z)*s.front,y-s.base,(x-front)*s.front]);
    }
    for(const [u,r,spring,rise] of [[door,.86,west?2.64:2.14,.39],[car,half,west?2.53:2.27,.23]]){
      const at=(x,h)=>points.some(([U,H,d])=>Math.abs(x-U)<.001&&Math.abs(h-H)<.001&&d>.15);
      assert.ok(at(u-r,spring)&&at(u+r,spring));
      assert.equal(at(u,spring+rise),!west);
    }
    if(west)westCount++;
    vertices+=b.nv+lamps.nv;
  }
  assert.equal(westCount,46);
  assert.equal(sites.length-westCount,32);
  assert.ok(vertices<9000);
  assert.ok(lit>22&&lit<60,lit);
});

test('the 78 porticos and paired lights share existing finishes with no extra maps',()=>{
  const cells={},mats={},noop=()=>{};
  compactStreets({D:{hupan:W.D.hupan},buf:k=>cells[k]??=new W.Buf(),
    roads:[],ground:W.ground,lin:W.lin,box:noop,walls:[],mats});
  assert.deepEqual(Object.keys(mats),[]);
  const b=cells.white;
  assert.equal(cells.compactHome.nv,78*8);
  assert.ok(b.nv+cells.compactHome.nv<11000);
  assert.ok(b.P.subarray(0,b.nv*3).every(Number.isFinite));
  assert.ok(b.I.subarray(0,b.ni).every(i=>i<b.nv));
});

test('shade on a twisted driveway leaves both sloping triangles intact',()=>{
  const b=new W.Buf();
  shadeDrive({buf:()=>b,lin:W.lin},[[0,1,0],[1,2,0],[1,1,1],[0,3,1]],'#fff',{x:.5,z:.5,s:0});
  for(let i=0;i<b.nv;i++){
    const [x,y,z]=b.P.subarray(i*3,i*3+3);
    assert.ok(Math.abs(y-(1+Math.max(x-z,0)+2*Math.max(z-x,0)))<1e-6);
  }
  let area=0;
  for(let j=0;j<b.ni;j+=3){
    const [a,c,d]=Array.from(b.I.subarray(j,j+3),k=>k*3);
    area+=.5*Math.abs((b.P[c]-b.P[a])*(b.P[d+2]-b.P[a+2])-(b.P[d]-b.P[a])*(b.P[c+2]-b.P[a+2]));
  }
  assert.ok(Math.abs(area-1)<1e-6);
});
