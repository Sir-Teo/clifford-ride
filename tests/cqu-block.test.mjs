import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import * as W from '../world.js';
import {fitCqu,cquSites} from '../cqu-site.js';
import {cquBlock} from '../cqu-block.js';
import {bquBlock} from '../bqu-block.js';

W.setData(JSON.parse(readFileSync(new URL('../data/world.json',import.meta.url),'utf8')));
const sites=fitCqu(cquSites,W.ground);
const near=(x,y)=>Math.abs(x-y)<1e-6;

function inspect(s,mats={bquTile:{}}){
  const a=s.width/2,fits=[],lights=[],tiles=[],arches=[],steps=[],door=[],brows=[],boxes=[];
  let triangles=0;
  function local([x,y,z]){
    return [x-s.x,y-s.base,(z-s.z-s.slope*(x-s.x))*s.side];
  }
  const buf=m=>({quad(A,B,C,D,n,uv,c,id){
    triangles+=2;
    assert.ok(near(Math.hypot(...n),1)&&c.every(Number.isFinite));
    const p=[A,B,C,D].map(local);
    for(const [u,y,v] of p){
      assert.ok(Math.abs(u)<a+.16&&v>=-.12&&v<=11.78);
      assert.ok(y>=s.foundation-s.base-.001&&y<=11.33);
    }
    if(m==='tile')tiles.push(p);
    if(m==='dquTrim')brows.push(p);
    if(m==='foyer')door.push(p);
    if(m==='dquPane'){
      assert.ok(uv.flat().every(u=>u>0&&u<.25));
      assert.ok(Number.isInteger(id)&&id>=0&&id<65535);
      const [x,y,z]=p[0],[X,Y]=p[2];
      lights.push({x:(x+X)/2,y:(y+Y)/2,v:z,n:s.side*n[2],id});
    }
    if(m==='bquTile'){
      const [x,y,z]=p[0],[X,Y]=p[2];
      if(near(Math.abs(x),a)&&near(X,x)&&near(z,10.86)&&near(p[1][2],0)||
         near(Math.abs(x),a)&&near(X,x)&&near(z,0)&&near(p[1][2],10.86)){
        steps.push({x,y:Math.min(y,Y),Y:Math.max(y,Y)});
      }
      if(n[1]<-.05&&p.some(v=>near(v[2],11.4)))arches.push(p);
    }
  }});
  const box=(m,x,y,z,w,h,d,c,yaw)=>{
    const [u,H,v]=local([x,y,z]);
    assert.ok(Math.min(w,h,d)>0&&c.every(Number.isFinite));
    assert.ok(near(yaw,-Math.atan(s.slope)));
    assert.ok(Math.abs(u)+w/2<=a+.14&&v+d/2<11.78&&v-d/2>-.12);
    assert.ok(H>=s.foundation-s.base-.001&&H+h<=11.33);
    if(v+d/2>11&&H<2.41&&H+h>.01)assert.ok(Math.abs(u)-w*.5>=.77);
    boxes.push({m,u,H,v,w,h,d});
    triangles+=12;
  };
  cquBlock({mats,box,buf,rng:W.rng,lin:W.lin,fits},s);
  return {triangles,fits,tiles,lights,arches,door,steps,brows,boxes};
}

test('C区 stair pairs preserve arched openings, street glazing and the service court on both hands',()=>{
  let total=0;
  const variants=new Set();
  for(const s of sites){
    const {triangles,fits,tiles,lights,arches,door,steps,brows,boxes}=inspect(s);
    // Include the condenser instances in the detail budget.
    total+=triangles+fits.length*186;
    const south=s.n>=17;
    variants.add([s.pitched,s.side,south].join());
    assert.ok(door.some(p=>p.every(([u,,v])=>Math.abs(u)<.77&&near(v,10.817))));
    assert.ok(tiles.some(p=>p.some(([,y,v])=>v>11.7&&y>2.4&&y<3)));
    assert.equal(tiles.some(p=>p.some(([,y])=>y>10.9)),s.pitched);
    assert.equal(boxes.some(b=>near(b.u,0)&&near(b.H,9.36)&&near(b.w,1.37)),!s.pitched);
    for(const d of [-1,1]){
      const next=d<0?s.westBase:s.eastBase;
      if(next==null||next<s.base)assert.ok(steps.some(p=>p.x*d>0&&near(p.Y,9.36)&&
        near(p.y,next==null?s.foundation-s.base:9.36+next-s.base)));
      const curve=arches.filter(p=>p[0][0]*d>0).flat();
      assert.ok(curve.length>0);
      const levels=curve.map(p=>p[1]);
      assert.ok(Math.max(...levels)-Math.min(...levels)>.8);
      assert.ok(levels.every(y=>Math.floor(y/3.12)===(south?1:2)));
      assert.ok(brows.some(p=>p.some(([u,y,v])=>u*d>1&&v>11.7&&y<3.2)));
      for(let j=0;j<3;j++){
        const windows=lights.filter(p=>p.x*d>1&&Math.floor(p.y/3.12)===j);
        assert.ok(windows.some(p=>p.n>.99&&p.v>9&&p.v<11.4));
        assert.ok(windows.some(p=>p.n<-.99&&p.v<0));
      }
    }
    for(const [kind,x,y,z,angle] of fits){
      assert.equal(kind,3);
      const v=(z-s.z-s.slope*(x-s.x))*s.side;
      assert.ok(near(v,10.869)||near(v,-.011));
      assert.ok(Math.cos(angle)*v*s.side>0);
      assert.ok(y-s.base>0&&y-s.base<9.36);
    }
  }
  assert.equal(variants.size,6);
  assert.ok(total/sites.length<1200,total+' triangles across '+sites.length+' entrances');
});

test('one shared mosaic per scene and repeatable balcony and terrace details',()=>{
  let count=0;
  const env={mats:{},lin:W.lin,rng:W.rng,buf:()=>({quad(){}}),box(){},
    cv(w,h){assert.ok(w>0&&w===h);count++;return [{},{fillRect(){}}]},tx:()=>({})};
  for(const n of [1,6,9,14,20]){
    const s=sites.find(s=>s.n===n);
    cquBlock(env,s);
    assert.deepEqual(inspect(s),inspect(s));
  }
  assert.equal(count,1);
  assert.ok(env.mats.bquTile.map);
});

test('A/B/C walls share one texture and batch key in either build order',()=>{
  const draws=[[bquBlock,W.D.aqu.sites[0]],[bquBlock,W.D.bqu.sites[0]],[cquBlock,sites[0]]];
  for(const sequence of [draws,draws.slice().reverse()]){
    let canvases=0;
    const env={mats:{},lin:W.lin,rng:W.rng,box(){},
      cv(){canvases++;return [{},{fillRect(){}}]},tx:()=>({})};
    for(const [build,site] of sequence){
      const used=new Set();
      build({...env,buf(m){used.add(m);return {quad(){}}}},site);
      assert.ok(used.has('bquTile'));
      assert.ok(!used.has('cquTile'));
    }
    assert.equal(canvases,1);
  }
});

test('seeded wear changes between homes without moving the grout grid',()=>{
  const collect=seed=>{
    const uv=[];
    cquBlock({mats:{bquTile:{}},lin:W.lin,rng:W.rng,box(){},
      buf:m=>({quad(a,b,c,d,n,tex){
        if(m==='bquTile'&&Math.abs(n[2])>.999&&Math.min(a[1],c[1])<sites[0].base)
          uv.push(...tex.flat());
      }})},{...sites[0],seed});
    return uv;
  };
  const a=collect(1),b=collect(66);
  assert.ok(a.length>0);
  assert.deepEqual(a,collect(1));
  assert.equal(a.length,b.length);
  assert.ok(a.some((v,i)=>!near(v,b[i])));
  assert.ok(a.every((v,i)=>near((v-b[i])*64,Math.round((v-b[i])*64))));
});
