import test from 'node:test';
import assert from 'node:assert/strict';
import {Texture} from '../lib/three.module.min.js';
import data from '../data/world.json' with {type:'json'};
import all from '../data/compact.json' with {type:'json'};
import * as W from '../world.js';
import {seg} from '../navigation.js';
import {qingyiSite} from '../qingyi-site.js';
import {compactQingyi,qingyiDoorDetail} from '../qingyi-fronts.js';
import {qingluPlan,qingluTrim} from '../qinglu-elevation.js';
import {wingStart} from '../qingyi-twelve.js';

W.setData(data);
W.prepRoads();
const zones=[data.estate[0],data.zones[6][3]].map(W.pts);
const ids=[398,399,400,411,415,416],rings=ids.map(i=>W.pts(data.buildings[i][4]));
function site(){
  const mesh={},boxes=[],text=[];
  const context={setTransform(){},fillRect(){},strokeRect(){},fillText:s=>text.push(s)};
  return {...W,mesh,boxes,text,tops:[],walls:[],fits:[],mats:{},night:[],
    cv:(w,h)=>[{width:w/4,height:h/4},context],tx:canvas=>new Texture(canvas),
    buf:m=>mesh[m]??=new W.Buf(),box:(...p)=>boxes.push(p)};
}
const compact=site();
compactQingyi(compact,all.filter(t=>rings.some(p=>p.join()===t.p.join())));

test('fifteen northern pairs, nine lower court ends and two kettle ends match inside 青怡居',()=>{
  const picked=data.buildings.flatMap((b,i)=>wingStart(W.pts(b[4]),qingyiSite(b,W.roads))!==undefined?[i]:[]);
  assert.deepEqual(picked,[310,313,317,324,328,336,345,355,362,369,392,393,395,396,397,398,399,400,408,410,411,412,414,415,416,417]);
  assert.deepEqual(compact.tops.map(t=>t.bi),ids);
  assert.deepEqual(compact.text,['祈福青怡七街','16','祈福青怡八街','16','祈福青怡七街','11',
    '祈福青怡八街','9','祈福青怡八街','12','祈福青怡九街','9']);
  for(const [j,t] of compact.tops.entries()){
    const {p,qingyi}=t;
    assert.deepEqual(p,rings[j]);
    assert.equal(wingStart(p,qingyi),j<3?1:11);
    assert.equal(wingStart(p.with(3,[-314,-413]),qingyi),undefined);
    assert.equal(wingStart(p,{...qingyi,frontEdge:8-qingyi.frontEdge}),undefined);
    // A single disc contains every segment plus the porch and balcony projections.
    const [x,z]=[qingyi.cx,qingyi.cz];
    for(const region of zones){
      assert.ok(W.inside(region,x,z));
      for(const [i,a] of region.entries())assert.ok(seg(x,z,a,region[(i+1)%region.length])[0]>21);
    }
    assert.ok(p.every(([a,b])=>Math.hypot(a-x,b-z)<15));
  }
});

test('ends nearest 青怡路 have two blind piers and an inset service cut in both orientations',()=>{
  for(const t of compact.tops){
    const {p,bi,lo}=t,from=wingStart(p,t.qingyi),plans=qingluPlan(p,t),s=site();
    assert.ok(plans[0].shoulders);
    assert.deepEqual(plans[0].cells,['solid','balcony',t.walkup.edge===0?'stair':'window','balcony','solid']);
    assert.equal(plans.filter(a=>a.principal).length,1);
    assert.ok(plans[t.walkup.edge].principal);
    for(const [i,plan] of plans.entries()){
      if(i<from||i>=from+5){assert.equal(plan.wingEdge,undefined);continue}
      assert.ok(plan.cells.every(c=>c==='solid'));
      const fits=[];
      qingluTrim(plan,{a:p[i],b:p[(i+1)%16],top:t.top-1,hi:lo,par:1,
        trim:[1,1,1],tint:[1,1,1],bi,cx:0,cz:0,Q:s.buf('plain'),buf:s.buf,rng:W.rng,fits});
      if((i-from)%2===0)assert.equal(fits.length,0);
      else assert.ok(fits.length>=3&&fits.length<=4);
      for(const [kind,x,y,z] of fits){
        assert.equal(kind,3);
        assert.ok(y<t.top-1&&y>lo);
        const fromEdge=(x-p[from][0])*(from===1?-1:1);
        assert.ok(fromEdge>.78&&fromEdge<1.23,[x,z]);
        assert.ok(zones.every(r=>W.inside(r,x,z)));
      }
    }
    assert.equal(s.mesh.metal.nv,4*(2*5*2+2*3)); // two glazed stacks and low infills
    for(const {P,nv} of Object.values(s.mesh))for(let j=0;j<nv*3;j+=3){
      const [x,y,z]=P.subarray(j,j+3);
      assert.ok(zones.every(r=>W.inside(r,x,z)));
      assert.ok(y<=t.top+.001&&Math.abs(x+315)>9);
    }
  }
});

test('the wide garden wall never acquires a second entrance and the compact 九街 porch stays open',()=>{
  const full=site();
  // world.js hands through rings and sites without the compact building index.
  qingyiDoorDetail(full,compact.tops.map(({bi,...t})=>t));
  assert.equal(full.fits.length,8*6);
  assert.deepEqual(compact.fits.slice(-full.fits.length),full.fits);
  assert.equal(full.mesh.dquPane.nv,6*5*4*4);
  assert.equal(full.boxes.filter(b=>b[4]===3.816).length,6);
  for(const {walkup:e} of compact.tops){
    const {x,z,dx,dz,nx,nz}=e;
    // Both edges of the 1.88 m path meet the edge of the landing.
    const {P,nv}=compact.mesh.pave;
    for(const side of [-.94,.94]){
      const u=x+nx*e.depth+dx*side,v=z+nz*e.depth+dz*side;
      let nearest=Infinity;
      for(let j=0;j<nv*3;j+=3)nearest=Math.min(nearest,Math.hypot(P[j]-u,P[j+2]-v));
      assert.ok(nearest<.001,[u,v,nearest]);
    }
    assert.ok(full.boxes.some(([,X,y,Z,w])=>w===3.816&&Math.hypot(X-x,Z-z)<1&&y>e.y+2.95));
    for(const [a,b] of compact.walls){
      const side=(a-x)*dx+(b-z)*dz,out=(a-x)*nx+(b-z)*nz;
      if(out>.05&&out<6)assert.ok(Math.abs(side)>1.4);
    }
  }
});
