import test from 'node:test';
import assert from 'node:assert/strict';
import * as W from '../world.js';
import {luyiSiteIndex} from '../luyi-site.js';
import {levelLvyiRoofs,lvyiEave,lvyiRoof} from '../lvyi-roofs.js';
import {qingluPlan} from '../qinglu-elevation.js';
import D from '../data/world.json' with {type:'json'};

W.setData(D);
W.prepRoads();
const rows=levelLvyiRoofs(luyiSiteIndex(D,W),D.buildings);

function roof(b,s){
  const bi=D.buildings.indexOf(b),p=W.pts(b[4]);
  if(p.reduce((v,[x,z],i)=>v+x*p[(i+1)%p.length][1]-z*p[(i+1)%p.length][0],0)>0)p.reverse();
  const Q=new W.Buf(),tile=new W.Buf(),top=s.base+12.4;
  const buf=m=>{assert.equal(m,'tile');return tile};
  assert.ok(lvyiRoof({bi,p,top,par:s.par,Q,lin:W.lin,buf,cx:s.cx,cz:s.cz,site:s}));
  return {p,Q,tile,y:top+s.par,bi};
}

test('174 paired Lüyi roofs share a datum while the landing thresholds follow the grade',()=>{
  const bands=[];
  for(const s of rows.values()){
    const {band,mate,side}=s.roof;
    const t=rows.get(D.buildings[mate]);
    assert.equal(s,rows.get(D.buildings[t.roof.mate]));
    assert.equal(t.roof.side,-side);
    assert.equal(t.roof.band,band);
    assert.ok(Math.abs(s.base+s.par-t.base-t.par)<1e-8);
    assert.ok(Math.abs(s.par-1)<.4);
    if(side===1){
      assert.ok(s.cx<t.cx&&Math.abs(s.cx+s.span/2-t.cx+t.span/2)<.2);
      bands[band]=(bands[band]||0)+1;
    }
  }
  assert.deepEqual(bands,[10,10,10,10,10,10,10,10,6,6,11,11,8,8,10,10,6,6,6,6]);
  assert.equal(lvyiRoof({site:null}),false);
});

test('the 348 central clay hoods face outwards, with square ends kept free of tile',()=>{
  let recessed=0;
  for(const [b,s] of rows){
    const {p,tile,bi}=roof(b,s),walls=qingluPlan(p,{luyi:s});
    const direction=s.roof.band%2?1:-1;
    const i=p.findIndex((_,i)=>lvyiEave(p,i));
    assert.equal(walls.filter(w=>w.tile).length+tile.ni/6,1,'hood at '+bi);
    if(i>=0){
      recessed++;
      assert.ok(walls[i].tile&&!walls[i].party);
      assert.ok((p[(i+1)%p.length][0]-p[i][0])*direction>3);
    }else{
      assert.ok(tile.N[2]*direction>0);
      assert.ok(Math.abs(tile.P[0]-tile.P[3])<s.span*.65);
    }
  }
  assert.equal(recessed,136);
});

test('hatch lids, weathered concrete and replacement sheets stay low, with supports inside the parapet',()=>{
  const sheets=[],hatches=[];
  let tris=0;
  for(const [b,s] of rows){
    const {p,Q,tile,y,bi}=roof(b,s);
    let cover=false,cap=false;
    for(let i=0;i<Q.nv;i++){
      const x=Q.P[i*3],z=Q.P[i*3+2],h=Q.P[i*3+1]-y;
      assert.ok(h>-.04&&h<1.4);
      if(h>.75){
        assert.ok(W.inside(p,x,z),'sheet corner at '+bi);
        cover=true;
      }
      if(Math.abs(h-.34)<.0001)cap=true;
    }
    if(cover)sheets.push(bi);
    if(cap){
      assert.equal(s.roof.side,1);
      hatches.push(bi);
    }
    for(const m of [Q,tile]){
      tris+=m.ni/3;
      for(let i=0;i<m.ni;i+=3){
        const a=m.I[i],b=m.I[i+1],c=m.I[i+2];
        const diff=j=>[0,1,2].map(k=>m.P[3*j+k]-m.P[3*a+k]);
        const [x,y,z]=diff(b),[u,v,w]=diff(c),n=[y*w-z*v,z*u-x*w,x*v-y*u];
        const dot=n.reduce((s,t,k)=>s+t*m.N[4*a+k],0);
        assert.ok(dot>126*Math.hypot(...n),'winding at '+bi);
      }
    }
  }
  assert.equal(hatches.length,71);
  assert.equal(sheets.length,25);
  assert.ok([466,470,474,799].every(id=>sheets.includes(id)));
  assert.ok(tris<=18432);
});
