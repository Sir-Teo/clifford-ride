import {test} from 'node:test';
import assert from 'node:assert/strict';
import {ShaderLib} from '../lib/three.module.min.js';
import {makeTransportNorth,stationGlass} from '../transport-north.js';
import {terminalTop} from '../transport-site.js';
import * as W from '../world.js';
import data from '../data/world.json' with {type:'json'};

W.setData(data);
W.prepRoads();
const t={p:W.pts(data.buildings[38][4]),top:terminalTop};
const [x,z]=t.p[4],[X,Z]=t.p[5],L=Math.hypot(X-x,Z-z),c=(X-x)/L,s=(Z-z)/L;
const local=(a,b)=>[(a-x)*c+(b-z)*s,(b-z)*c-(a-x)*s];
const boxes=[],signs=[],panels={},night=[],mats={stationGlass:stationGlass(night)};
makeTransportNorth({box:(...args)=>boxes.push(args),sign:(...args)=>signs.push(args),
  buf:key=>panels[key]??=new W.Buf(),ground:W.ground,lin:W.lin,mats,night},t);

test('paired marquees and the bilingual centre entrance read from 市广路',()=>{
  const tags=[];
  for(const [text,a,y,b,yaw,w,h,opts] of signs){
    const [u,v]=local(a,b);
    assert.ok(Math.abs(Math.sin(yaw)+s)<1e-6&&Math.abs(Math.cos(yaw)-c)<1e-6);
    assert.ok(u-w/2>0&&u+w/2<L&&v>0&&v<1.2);
    if(opts.bg)continue;
    const chars=[],noop=()=>{};
    const ctx={scale:noop,save:noop,restore:noop,
      fillText:noop,strokeText:c=>chars.push(c),measureText:()=>({width:75})};
    opts.draw(ctx,w*90,h*90);
    tags.push({text:chars.join(''),u,y});
  }
  const at=name=>tags.find(tag=>tag.text===name);
  assert.ok(at('祈福缤纷世界').u<L/2-10);
  assert.ok(at('CLIFFORD').u>L/2+10);
  assert.ok(at('CLIFFORD').y>at('WONDERLAND').y);
  assert.ok(at('祈福交通中心').y>at('CLIFFORD TRAFFIC CENTER').y);
  assert.ok(Math.abs(at('祈福交通中心').u-L/2)<.01);
  const ads=signs.filter(q=>q[7].bg);
  assert.equal(ads.length,2);
  assert.ok(ads.every(q=>q[6]>q[5]&&q[2]>37.55));
});

test('the enamel disc is wall mounted, with eight coloured bands and a channel between the two arcs',()=>{
  const q=panels.stationEnamel;
  const colors=new Set(),heights=[];
  for(let i=0;i<q.nv;i++){
    const [a,y,b]=q.P.subarray(i*3,i*3+3),[u,v]=local(a,b);
    assert.ok(Math.hypot(u-L/2,y-(t.top-1.757))<5.04);
    assert.ok(v>1.25&&v<1.27);
    colors.add(q.C.slice(4*i,4*i+3).join(','));
    heights.push(y);
  }
  assert.equal(colors.size,8);
  assert.ok(Math.max(...heights)>t.top+3&&Math.min(...heights)<t.top-6);
  assert.equal(boxes.filter(([,a,y,b,w,h])=>w<.18&&h>11&&h<12&&y>42).length,16);
});

test('the suspended entrance roof clears B and the road, with no isolated freestanding signs',()=>{
  const B=W.metroSite.portals.find(p=>p.ref==='B');
  for(const u of [-4.3,4.3])for(const v of [2.8,-B.length-.8])
    assert.ok(local(...B.point(u,v))[1]>15);
  for(const [,a,y,b,w,h,d,,yaw,rx,rz] of boxes){
    assert.ok([a,y,b,w,h,d,yaw,rx,rz].every(Number.isFinite));
    assert.ok(Math.min(w,h,d)>0);
    const [u,v]=local(a,b);
    assert.ok(u>0&&u<L&&v> -1.1&&v<4.6);
    if(y<29){
      assert.ok(v<.86);
      assert.ok(W.roadGap(a,b)>5.9);
    }
  }
  const visor=boxes.find(([m,a,y,b,w,h,d])=>m==='stationGlass'&&d>4&&w>20);
  assert.ok(visor);
  const [,a,y,b,w,h,d]=visor;
  const [u,v]=local(a,b);
  for(const end of [u-w/2,u+w/2]){
    const x1=x+c*end-s*(v+d/2),z1=z+s*end+c*(v+d/2);
    assert.ok(W.roadGap(x1,z1)>4);
    assert.ok(y-W.ground(x1,z1)>11);
  }
});

test('glazing and enamel share the light controls and all faces have positive oriented area',()=>{
  assert.equal(night.length,2);
  for(const [m,k,day=0] of night){
    assert.ok(k>day);
    const shader={vertexShader:ShaderLib.standard.vertexShader,fragmentShader:ShaderLib.standard.fragmentShader};
    m.onBeforeCompile(shader);
    assert.match(shader.fragmentShader,/totalEmissiveRadiance\*=/);
  }
  let triangles=boxes.length*12;
  for(const q of Object.values(panels)){
    q.orient();
    triangles+=q.ni/3;
    for(let i=0;i<q.ni;i+=3){
      const [a,b,c]=q.I.subarray(i,i+3);
      const diff=k=>[0,1,2].map(j=>q.P[3*k+j]-q.P[3*a+j]);
      const [u,v,w]=diff(b),[x,y,z]=diff(c),[A,B,C]=q.N.subarray(4*a,4*a+3);
      assert.ok((v*z-w*y)*A+(w*x-u*z)*B+(u*y-v*x)*C>1e-5);
    }
  }
  assert.ok(triangles<11000);
});
