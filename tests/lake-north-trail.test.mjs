import {test} from 'node:test';
import assert from 'node:assert/strict';
import {Vector3} from '../lib/three.module.min.js';
import * as W from '../world.js';
import data from '../data/world.json' with {type:'json'};
import {northPaving,northFloor} from '../lake-north.js';
import {lakeShadeFoot,northLink,trailShade,bicycleBoard} from '../lake-north-trail.js';
import {fountainPaving,fountainCourt} from '../lake-fountain.js';

W.setData(data);
W.prepRoads();
const level=data.water.find(w=>w[3]==='祈福湖')[0]/100;
const floor=(x,z)=>northFloor(x,z,W.ground,level);
const approach=[[278.8,398.3],[281,398.23],[285,396.23],[290,394.1],[295,393.1],[304,393.39],
  [313,394.19],[320,395.12],[328,395.79],[337,396.87],[344,398.67],[348.96,398.65],
  [351.85,398.6],[355,397.4],[359.7,395.05],[365,395.6]];

test('the two paving surfaces overlap at the basin and leave room to pass the shade',()=>{
  const site={...W,items:[],walls:[],mats:{},cyl:()=>{},buf:()=>new W.Buf()};
  fountainCourt(site,level);
  assert.ok(site.items.every(p=>!northPaving(p.x,p.z,.6)));
  assert.ok(fountainPaving(278.86,398.3)&&northPaving(278.86,398.3));
  assert.ok(!northPaving(277.5,398.3));
  for(const offset of [-.83,0,.83]){
    let previous;
    for(let i=1;i<approach.length;i++){
      const [x,z]=approach[i-1],[X,Z]=approach[i],steps=Math.ceil((X-x)/.27);
      for(let k=0;k<=steps;k++){
        const u=x+(X-x)*k/steps,v=z+(Z-z)*k/steps+offset;
        const basin=fountainPaving(u,v);
        assert.ok(basin||northPaving(u,v),[u,v].join());
        const y=basin?W.ground(u,v)+.06:floor(u,v);
        if(previous!==undefined)assert.ok(Math.abs(previous-y)<.04);
        previous=y;
      }
    }
  }
});

test('the dry grass approach meets the apron between the two posts',()=>{
  for(let j=0;j<=30;j++){
    const t=j/30,x=353.4-4.44*t,z=390.5+4.2*t;
    assert.ok(lakeShadeFoot(x,z)&&!W.inWater(x,z));
  }
  assert.ok(northPaving(348.96,394.7));
  for(const p of [[353.4,389],[350,390.5],[347.65,395.92],[350.27,395.92]])
    assert.ok(!lakeShadeFoot(...p));
});

test('bounded paving, hedges, two posts and a continuous tiled ridge in both profiles',()=>{
  for(const compact of [false,true]){
    const buffers={},walls=[];
    let triangles=0;
    const site={...W,compact,walls,buf:m=>buffers[m]??=new W.Buf(),V:(...args)=>new Vector3(...args),
      box:()=>triangles+=12,beam:()=>triangles+=12,cyl:(m,x,y,z,r,h,c,n)=>{assert.ok(h>0);triangles+=4*n}};
    northLink(site,floor);
    trailShade(site,floor);
    assert.equal(walls.length,2);
    for(const [a,b,c,d] of walls){
      assert.equal(b,d);
      assert.ok(northPaving(a,b)&&northPaving(c,d)&&Math.abs((a+c)/2-348.96)>1.28);
    }
    assert.equal(buffers.tile.nv,2*5*4);
    for(const [name,q] of Object.entries(buffers)){
      triangles+=q.ni/3;
      for(let i=0;i<q.nv*3;i+=3){
        const [x,y,z]=q.P.subarray(i,i+3);
        if(name==='tile')assert.ok(y-floor(x,z)>2.13);
        if(name==='pave')assert.ok(northPaving(x,z,.001)&&Math.abs(y-floor(x,z))<.01);
        if(name==='hedge')assert.ok(!northPaving(x,z,.36));
      }
    }
    assert.ok(triangles<2000,triangles);
  }
});

test('the bicycle marker faces north, clear of the palm and lower walk',()=>{
  const hedge=new W.Buf(),walls=[],boxes=[],faces=[];
  bicycleBoard({...W,walls,box:(...p)=>boxes.push(p),sign:(...p)=>faces.push(p),
    buf:name=>{assert.equal(name,'hedge');return hedge}});
  const [[x,z,X,Z]]=walls;
  assert.equal(z,Z);
  assert.ok(X<366.4&&x>365&&W.roadGap(x,z)>7&&!northPaving(x,z,3));
  assert.equal(boxes.length,3);
  for(const [,u,y,v,,h] of boxes.slice(0,2)){
    assert.ok(y<W.ground(u,v)&&y+h>W.ground(u,v)+1.6);
    assert.ok(Math.hypot(366.8-u,382.7-v)>.65);
  }
  assert.equal(faces.length,1);
  const [,u,,v,yaw,,,style]=faces[0];
  assert.ok(v<z&&u>x&&u<X&&yaw===Math.PI);
  const wheels=[];
  style.draw(new Proxy({arc:(...a)=>wheels.push(a)},{get:(o,k)=>o[k]??(()=>{})}),168,172);
  assert.equal(wheels.length,2);
  assert.equal(wheels[0][1],wheels[1][1]);
  assert.ok(wheels[1][0]-wheels[0][0]>2*wheels[0][2]);
  assert.equal(hedge.ni/3,58);
  for(let i=0;i<hedge.nv;i++){
    const [a,,b]=hedge.P.subarray(i*3,i*3+3);
    assert.ok(b>z&&!northPaving(a,b,3));
  }
});

test('the north shade has a closed ridge cap and one continuous soffit between both gables',()=>{
  const plain=new W.Buf(),tile=new W.Buf(),walls=[];
  let extra=0;
  trailShade({...W,walls,buf:m=>m==='tile'?tile:plain,V:(...v)=>new Vector3(...v),
    box:()=>extra+=12,beam:()=>extra+=12},floor);
  assert.equal(extra+(plain.ni+tile.ni)/3,444);
  const {P,I,ni}=plain,x=348.96,z=395.92,y=floor(x,z)+2.29;
  const seam=new Map(),ridge=new Map();
  function edge(map,a,b){
    const key=[a.join(),b.join()].sort().join('/');
    map.set(key,(map.get(key)||0)+1);
  }
  for(let i=0;i<ni;i+=3){
    const tri=Array.from(I.slice(i,i+3),k=>P.slice(k*3,k*3+3));
    const cap=tri.every(([u])=>Math.abs(u-x)>2.24);
    for(let j=0;j<3;j++){
      const a=tri[j],b=tri[(j+1)%3];
      if(cap)edge(ridge,a,b);
      if([a,b].every(p=>Math.abs(p[1]-y+.13)<.0001))edge(seam,a,b);
    }
  }
  assert.equal(ridge.size,36);
  assert.equal(seam.size,5);
  for(const count of [...ridge.values(),...seam.values()])assert.equal(count,2);
});
