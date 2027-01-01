// The floor of the corridor and the two paved areas it passes.
import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import * as W from '../world.js';
import data from '../data/world.json' with {type:'json'};
import tops from '../data/compact.json' with {type:'json'};
import {patchGeometry} from '../landmarks-core.js';
import * as site from '../academy-site.js';
import {plazaPaving} from '../international-plaza.js';
import {fieldGallerySouth} from '../field-gallery-south.js';

W.setData(data);
W.prepRoads();

// Lowest and highest error of a finished surface over the ground plus
// lift. Cells cut by an uneven edge can't follow both grades exactly.
function range(g,lift,from=-1e9){
  const p=g.attributes.position,ix=g.index.array;
  let low=0,high=0;
  for(let i=0;i<ix.length;i+=3)for(let u=0;u<=1;u+=.125)for(let v=0;u+v<=1;v+=.125){
    const q=[0,1,2].map(k=>[p.getX(ix[i+k]),p.getY(ix[i+k]),p.getZ(ix[i+k])]);
    const [x,y,z]=q[0].map((a,k)=>a*(1-u-v)+q[1][k]*u+q[2][k]*v);
    if(x<from)continue;
    const error=y-W.ground(x,z)-lift;
    low=Math.min(low,error);high=Math.max(high,error);
  }
  return [low,high];
}

test('小广场 follows each grade break without lawn coming through the tiles',()=>{
  const made=[];
  plazaPaving({...W,buf:()=>({quad(){}}),
    patch(x,z,X,Z,px,draw,yo,rough,grass,level,fitted){made.push(patchGeometry(x,z,X,Z,yo,level,fitted))}});
  assert.equal(made.length,1);
  const [g]=made;
  assert.deepEqual([g.boundingBox.min.x,g.boundingBox.min.z,g.boundingBox.max.x,g.boundingBox.max.z],[281,-327,338.5,-309]);
  assert.ok(g.index.count/3<=600);
  const [low,high]=range(g,.045);
  assert.ok(low>-.02&&high<.045,low+' '+high);
  const {position:p,uv}=g.attributes;
  for(let i=0;i<p.count;i++){
    assert.ok(Math.abs(uv.getX(i)-(p.getX(i)-281)/57.5)<1e-6);
    assert.ok(Math.abs(uv.getY(i)-(-309-p.getZ(i))/18)<1e-6);
  }
});

test('the walk below the athletics deck carries feet on its finished surface',()=>{
  const full=readFileSync(new URL('../landmarks-full.js',import.meta.url),'utf8');
  const [,x,z,X,Z,fitted]=full.match(/slab\((271),(-405),(398),(-398\.5),'#cbbd9d'(?:,\.05,(true))?\)/);
  const g=patchGeometry(+x,+z,+X,+Z,.045,undefined,!!fitted);
  // The hedge and field trees take up the walk west of here.
  const [low,high]=range(g,.045,332.5);
  assert.ok(low>-.03&&high<.005,low+' '+high);
  for(let u=332.5;u<398;u+=.5)for(let v=-403.9;v< -398.5;v+=.3)
    if(u<350||u>355)assert.equal(site.fieldPathLift?.(u,v),.045,String([u,v]));
  assert.equal(site.fieldPathLift(352.5,-401),0);
  assert.equal(site.fieldPathLift(345,-398),0);
  const app=readFileSync(new URL('../app.js',import.meta.url),'utf8');
  assert.match(app,/if\(!compact\)bump\(fieldPathLift\(x,z\)\)/);
});

test('no turf grows on the field turn, the parking strip or the turn behind Administration',()=>{
  for(const [l,n,r,s] of [[334.73,-394.25,355,-390.15],[355,-398,394,-388],[338,-128.6,343.2,-125.5]])
    for(let x=l;x<=r;x+=.5)for(let z=n;z<=s;z+=.3)
      assert.ok(site.academyBlocked({x,z,k:2}),String([x,z]));
  // Keep the palm and shrubs on the lawn between the turn and the walk.
  for(const [x,z,k] of [[343.7,-396.2,1],[348.7,-396.7,2]])
    assert.ok(!site.academyBlocked({x,z,k}));
});

test('a riser closes each step between the corridor and the Administration porch',()=>{
  const faces=[];
  fieldGallerySouth({...W,tops,mats:{},box(){},cyl(){},solid(){},
    buf:()=>({nv:0,v(){},tri(){},quad(...q){if(!q[4][1]&&q[4][2])faces.push(q)}})});
  for(const s of [-1,1]){
    const wall=faces.filter(q=>q[4][2]===s);
    assert.ok(wall.length);
    const p=wall.flatMap(q=>q.slice(0,4));
    assert.ok(Math.abs(Math.min(...p.map(q=>q[0]))-335.7)<1e-6&&Math.abs(Math.max(...p.map(q=>q[0]))-339)<1e-6);
    for(const [x,y,z] of p){
      // Just inside the painted edge, so the riser can't stand proud.
      const inset=7.98-Math.abs(z+153.28),h=y-W.ground(x,z);
      assert.ok(inset>0&&inset<.06);
      assert.ok(h<.057||h>.11&&h<.116);
    }
    for(const [a,b,c] of wall){
      const u=b.map((v,i)=>v-a[i]),v=c.map((v,i)=>v-a[i]);
      assert.ok((u[0]*v[1]-u[1]*v[0])*s>0);
    }
  }
});
