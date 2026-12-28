import assert from 'node:assert/strict';
import test from 'node:test';
import * as W from '../world.js';
import data from '../data/world.json' with {type:'json'};
import {speed20} from '../aqu-corner.js';
import {family} from '../qianse-sun.js';
import {seg} from '../navigation.js';
import {gardenSteps} from '../qianse-crossings.js';
import {northRecess} from '../qianse-recess.js';
import {gardenWall,edgeVerge,eastKerb,northBay} from '../qianse-edge.js';
import {zebraCrossings} from '../tactile.js';

W.setData(data);W.prepRoads();
const walls=[],cells={},solids=[],signs=[],globes=[],boxes=[],noop=()=>{};
const site={...W,walls,V:(...a)=>a,beam:noop,box:(...p)=>boxes.push(p),cyl:noop,
  solid:(...p)=>solids.push(p),buf:k=>cells[k]??=new W.Buf(),
  ball:(...p)=>globes.push(p),sign:(...p)=>signs.push(p)};
northRecess(site);
const bay=boxes.slice(),obstacles=solids.slice();
gardenWall({...site,ball:noop,buf:()=>new W.Buf(),mats:{parkTiles:true,parkRubble:true}});
const distance=(x,z)=>Math.min(...walls.map(([a,b,c,d])=>seg(x,z,[a,b],[c,d])[0]),
  ...solids.map(([a,b,w,d])=>Math.hypot(Math.max(0,Math.abs(x-a)-w/2),Math.max(0,Math.abs(z-b)-d/2))));
const close=(a,b,t=.00001)=>assert.ok(Math.abs(a-b)<t,a+' vs '+b);

test('three discs on one northbound approach post, a rear plate on each and five globes uphill',()=>{
  assert.equal(signs.length,3);
  assert.equal(signs[0].at(-1).draw,family);
  assert.equal(signs[1].at(-1).draw.name,'noHorn');
  assert.equal(signs[2].at(-1).draw,speed20);
  const [x,z]=obstacles[0],estate=W.pts(W.D.estate[0]);
  const strokes=[];
  const paint=new Proxy({},{get:(g,name)=>(...args)=>strokes.push([name,...args])});
  for(const [i,[,u,y,v,yaw,w,h,o]] of signs.entries()){
    close(u-x,.093*Math.sin(yaw));close(v-z,.093*Math.cos(yaw));
    close(y-W.ground(x,z),1.537+.707*i);close(w,h);close(w,.656);
    assert.ok(Math.cos(yaw)>.9&&Math.sin(yaw)<-.39);
    if(i===1)o.draw(paint,128,128);
  }
  assert.ok(strokes.some(([key,x,y])=>key==='lineTo'&&x===80&&y===82));
  assert.equal(cells.metal.ni,3*32*3);
  assert.equal(globes.length,5);
  assert.equal(globes[4][3],-537.18);
  for(const [u,v] of obstacles){
    assert.ok(W.inside(estate,u,v)&&W.roadGap(u,v)>.9);
    assert.ok(estate.every((p,i)=>seg(u,v,p,estate[(i+1)%estate.length])[0]>380));
  }
});

test('the closed rear wall, pink flags, iron cover and low plaque follow the recessed shoulder',()=>{
  const [a,b,depth]=northBay;
  assert.equal(cells.pave.nv,4*18*4);
  for(let i=0;i<cells.pave.nv;i++){
    const [x,y,z]=cells.pave.P.subarray(3*i,3*i+3);
    close(y,W.ground(x,z)+.257);
    if(z>a&&z<b&&x>eastKerb(z))close(gardenSteps(x,z,W.ground),y);
  }
  for(let z=a+.03;z<b;z+=.084){
    const x=eastKerb(z);
    assert.ok(distance(x+depth,z)<.001);
    close(gardenSteps(x+.8,z,W.ground),W.ground(x+.8,z)+.257);
    assert.equal(gardenSteps(x+depth+.062,z,W.ground),undefined);
  }
  const [,x,y,z]=bay.find(b=>b[7]==='#1c4731');
  close(eastKerb(z)+depth-x,.019);
  assert.ok(y-W.ground(x,z)>.89);
  assert.equal(bay.filter(b=>b[7]==='#3b3835').length,7);
});

test('the zebra reaches clear paving and the footway continues behind the post and bin',()=>{
  const r=W.roads[580],d=613.79;
  assert.ok(zebraCrossings(W.roads).get(r).includes(d));
  const [,z]=W.at(r,d);
  for(const dz of [-.588,0,.588])for(let x=95.51;x<=106.33;x+=.052)assert.ok(distance(x,z+dz)>.84);
  for(let q=-526.57;q< -510.85;q+=.086)assert.ok(distance(104.628,q)>.395);
  for(let q=-523.39;q< -518.16;q+=.059)assert.ok(distance(106.36,q)>.78);
  const items=W.D.items.map(([x,z,k])=>({x:x/10,z:z/10,k}));
  edgeVerge(items);
  for(const t of items)if(t.k<=2&&t.z>=northBay[0]&&t.z<=northBay[1])
    assert.equal(gardenSteps(t.x,t.z,W.ground),undefined);
});
