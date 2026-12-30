import test from 'node:test';
import assert from 'node:assert/strict';
import * as W from '../world.js';
import data from '../data/world.json' with {type:'json'};
import exportRings from '../data/compact.json' with {type:'json'};
import {remainingBlocks} from '../compact-grounds.js';
import {makeKangyi,kangyiFrontages,villaLamps} from '../kangyi.js';
import {fitKangyi,gardenPoint} from '../kangyi-site.js';
import {kangyiPlan} from '../kangyi-house.js';
import {gardenBorder,porchTiles,terraceShade} from '../kangyi-villas.js';

W.setData(data);
W.prepRoads();
const {sites}=W.D.kangyi;

function draw(make,ball=()=>{}){
  const walls=[],tops=[],rooms=new Set(),mats={kyIron:true,dquPane:{}};
  let count=0,windows=0;
  const buf=name=>({quad(a,b,c,d,n,uv,color,id){
    count+=2;
    if(name!=='compactHome')return;
    windows++;
    rooms.add(id);
    const cells=uv.map(([u,v])=>Math.floor(4*u)+(3-Math.floor(v/.1875))*4);
    // Avoid arched, balcony and entrance cells, including on mirrored homes.
    assert.equal(new Set(cells).size,1);
    assert.ok([0,2,3,4,10,12,14].includes(cells[0]));
  }});
  const plants=make({...W,mats,buf,box(){count+=12},ball,walls,tops},sites);
  return {walls,tops,plants,rooms,count,windows};
}

test('all 222 compact homes replace their generic shells and keep the same roofs, solid edges and gardens',()=>{
  const compact=draw(kangyiFrontages),full=draw(makeKangyi);
  assert.equal(compact.tops.length,222);
  assert.equal(exportRings.length-remainingBlocks(exportRings,compact.tops).length,222);
  assert.deepEqual(compact.tops.map(t=>[t.p,t.lo,t.top]),full.tops.map(t=>[t.p,t.lo,t.top]));
  assert.deepEqual(compact.walls,full.walls);
  assert.deepEqual(compact.plants,full.plants);
  assert.ok(compact.windows>=18*222&&compact.rooms.size>compact.windows*.9);
  // Static boxes and quads only. Keep the buried terrace posts and caps out.
  assert.ok(compact.count<355000&&full.count<455000,`${compact.count} vs ${full.count}`);
  assert.ok(compact.count<full.count*.85,`${compact.count} vs ${full.count}`);
});

test('the sloped covers bridge only the exposed part of the rear wall and stop under the cornice',()=>{
  let covered=0;
  for(const s of sites){
    const panels=[],blocks=[];
    terraceShade({quad:(m,q)=>panels.push(q),block:(...b)=>blocks.push(b),lin:W.lin},s);
    if(!panels.length)continue;
    covered++;
    const [rear,wing]=kangyiPlan(s);
    const edge=s.mirror*wing.u-wing.w/2;
    for(const [u,y,v] of panels.flat()){
      assert.ok(s.mirror*u>=-s.width/2&&s.mirror*u<=edge+1e-6);
      assert.ok(v>=rear.d-s.depth/2&&v<=s.depth/2-.3);
      assert.ok(y>8.7&&y<9.31);
    }
    const [x,y,z,,h]=blocks[0];
    assert.ok(Math.abs(x*s.mirror+s.width/2-.13)<1e-6);
    assert.ok(Math.abs(z-s.depth/2+.34)<1e-6);
    assert.ok(Math.abs(y+h-8.82)<1e-6);
  }
  assert.ok(covered>0&&covered<sites.length/2);
});

test('the tiled porch stays above the stair and hedge faces stay on the garden side of every gate',()=>{
  for(const raw of sites){
    const site=fitKangyi(raw,W.ground);
    const b=site.depth/2;
    for(const compact of [false,true]){
      let sheets=0;
      porchTiles({lin:W.lin,block(){},quad(m,p){
        if(m==='tile')sheets++;
        for(const [u,y,v] of p)assert.ok(Math.abs(u)<1.2&&y>2.9&&y<3.5&&v>=b&&v<site.gate);
      }},site,compact);
      assert.equal(sheets,3);
    }
    const point=(u,y,v)=>{
      const [x,z]=gardenPoint(site,u,v);
      return [x,site.base+y,z];
    };
    gardenBorder({ground:W.ground,point,quad(m,p){
      assert.equal(m,'hedge');
      for(const [u,y,v] of p){
        assert.ok(u*site.mirror>1.426&&u*site.mirror<site.width/2-.345);
        assert.ok(v>b&&v<site.gate);
        const [x,Y,z]=point(u,y,v);
        assert.ok(Y-W.ground(x,z)<1.14);
      }
    }},site);
  }
});

test('garden globes share indexed shells at the same full and compact placements',()=>{
  function lamps(compact){
    const fixtures=[],shells=new Set();
    let triangles=0,vertices=0;
    const ball=villaLamps((m,g,pose,c)=>{
      fixtures.push([m,pose,c]);
      shells.add(g);
      triangles+=g.index.count/3;
      vertices+=g.attributes.position.count;
    },(...pose)=>pose,compact);
    draw(compact?kangyiFrontages:makeKangyi,ball);
    assert.equal(shells.size,compact?1:2);
    for(const g of shells){
      // Seven longitude segments give compact an asymmetric bounding
      // box. Check from the actual lamp centre, not the box midpoint.
      const a=g.attributes.position;
      for(let i=0;i<a.count;i++)
        assert.ok(Math.abs(Math.hypot(a.getX(i),a.getY(i),a.getZ(i))-1)<1e-6);
    }
    return {fixtures,triangles,vertices};
  }
  const full=lamps(false),small=lamps(true);
  const n=full.fixtures.length;
  assert.ok(n>444);
  assert.deepEqual(full.fixtures,small.fixtures);
  assert.equal(small.triangles,n*42);
  assert.ok(full.triangles<=n*168&&full.vertices<=n*117);
});

test('gate hedges keep a clipped five-face cut and follow the terrain between the posts',()=>{
  for(const raw of sites){
    const site=fitKangyi(raw,W.ground);
    const point=(u,y,v)=>{
      const [x,z]=gardenPoint(site,u,v);
      return [x,site.base+y,z];
    };
    const panels=[];
    gardenBorder({ground:W.ground,point,quad:(m,q,c,uv)=>panels.push({q,uv})},site);
    assert.equal(panels.length,9);
    const {q:[a,b],uv}=panels[2];
    assert.ok(Math.abs(uv[1][0]-uv[0][0]-(b[0]-a[0]))<1e-6);
    const height=.69+((site.seed>>>2)%7)*.04;
    for(let i=0;i<=40;i++){
      const t=i/40,u=a[0]+(b[0]-a[0])*t,y=a[1]+(b[1]-a[1])*t;
      const [x,Y,z]=point(u,y,site.gate-.322);
      assert.ok(Math.abs(Y-W.ground(x,z)-height)<.014,'crest on '+site.index);
    }
  }
});
