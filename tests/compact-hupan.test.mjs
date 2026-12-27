import test from 'node:test';
import assert from 'node:assert/strict';
import * as W from '../world.js';
import {hupanOpenings,hupanPortico,shadeDrive} from '../compact-hupan.js';
import {fitHupan,laneX} from '../hupan-site.js';
import {compactStreets} from '../compact-streets.js';
import data from '../data/world.json' with {type:'json'};

W.setData(data);
W.prepRoads();
const sites=W.D.hupan.sites.map(s=>fitHupan(s,W.ground));

test('the narrow Haojing entrances stay straight and the broad ones carry two arches',()=>{
  let westCount=0,vertices=0;
  for(const s of sites){
    const b=new W.Buf();
    const {west,door,car,half,front}=hupanOpenings(s);
    hupanPortico({lin:W.lin,buf:m=>{assert.equal(m,'white');return b}},s);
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
    vertices+=b.nv;
  }
  assert.equal(westCount,46);
  assert.equal(sites.length-westCount,32);
  assert.ok(vertices<9000);
});

test('all 78 porticos and step edges use a single existing finish, with no extra maps',()=>{
  const cells={},mats={},noop=()=>{};
  compactStreets({D:{hupan:W.D.hupan},buf:k=>cells[k]??=new W.Buf(),
    roads:[],ground:W.ground,lin:W.lin,box:noop,walls:[],mats});
  assert.deepEqual(Object.keys(mats),[]);
  const b=cells.white;
  assert.ok(b.nv<11000);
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
