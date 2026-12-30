import test from 'node:test';
import assert from 'node:assert/strict';
import data from '../data/world.json' with {type:'json'};
import * as W from '../world.js';
import {aquSites,aquPoint,aquDoor,fitAqu} from '../aqu-site.js';
import {bquBlock} from '../bqu-block.js';

W.setData(data);
const sites=fitAqu(aquSites,W.ground);
const mats={bquTile:{}};
const close=(a,b)=>Math.abs(a-b)<1e-6;
const between=(x,l,r)=>x>=Math.min(l,r)-1e-6&&x<=Math.max(l,r)+1e-6;

function inspect(s){
  let tris=0;
  const fits=[],arches=[],sashes=[],rooms=[],plinths=[],cheeks=[];
  const a=s.width*.5,foot=s.foundation-s.base;
  function local([x,y,z]){
    return [x-s.x,y-s.base,(z-s.z-s.slope*(x-s.x))*s.side];
  }
  const buf=m=>({v(){},tri(){tris++;},quad(A,B,C,D,n,uv,colour,id){
    tris+=2;
    const p=[A,B,C,D].map(local);
    assert.ok(close(Math.hypot(...n),1)&&colour.every(Number.isFinite));
    for(const [x,y,v] of p){
      assert.ok(Math.abs(x)<a+.41&&between(y,foot,10.82)&&between(v,-.63,11.82));
    }
    const [x,y,v]=p[0],[X,Y,V]=p[2];
    if(m==='foyer')sashes.push(p);
    if(m==='dquPane'){
      assert.ok(Number.isInteger(id)&&id>=0&&id<65535);
      assert.ok(uv.every(t=>t.every(a=>a>0&&a<.25)));
      rooms.push({x:(x+X)/2,y:(y+Y)/2,v:(v+V)/2,id});
    }
    if(m==='bquTile'&&n[1]<-.05&&p.some(q=>close(q[2],11.4))&&p.some(q=>close(q[2],11.193)))
      arches.push(p);
    if(close(Math.min(y,Y),foot)&&close(Math.max(y,Y),0)&&close(v,V))plinths.push({x,X,v});
    if(close(x,X)&&close(Math.abs(V-v),9.23))cheeks.push({x,y:Math.min(y,Y),Y:Math.max(y,Y)});
    if(m==='aquCanopy')sashes.push(p);
  }});
  const box=(m,x,y,z,w,h,d,c,angle)=>{
    tris+=12;
    const [u,H,v]=local([x,y,z]);
    assert.ok(Math.min(w,h,d)>0&&close(angle,-Math.atan(s.slope)));
    assert.ok(Math.abs(u)+w/2<a+.16&&v+d/2<11.82&&v-d/2>-.63);
    assert.ok(H>=foot-.001&&H+h<10.82);
    if(v+d/2>11&&H<2.4&&H+h>.01)assert.ok(Math.abs(u-aquDoor(s))-w*.5>=.5);
  };
  bquBlock({mats,box,buf,lin:W.lin,rng:W.rng,fits},s);
  return {tris,rooms,arches,sashes,plinths,cheeks,fits};
}

test('A区 stepped terraces reach the ground and close each exposed party wall',()=>{
  let total=0,steep=0;
  for(const s of sites){
    const {tris,rooms,sashes,plinths,cheeks,fits}=inspect(s);
    total+=tris;
    const a=s.width/2,x=aquDoor(s),foot=s.foundation-s.base;
    assert.ok(sashes.some(p=>close((p[0][0]+p[2][0])/2,x)&&p.every(q=>close(q[2],10.817))));
    for(const i of [0,1,2]){
      const level=rooms.filter(q=>Math.floor(q.y/3.11)===i);
      assert.ok(level.some(q=>q.v>9)&&level.some(q=>q.v<0));
    }
    for(const d of [-1,1]){
      const next=d<0?s.westBase:s.eastBase;
      if(next==null){
        assert.ok(cheeks.some(q=>close(q.x,d*a)&&close(q.y,foot)&&close(q.Y,0)));
        assert.ok(cheeks.some(q=>close(q.x,d*a)&&close(q.y,0)&&close(q.Y,9.25)));
      }else if(next<s.base){
        if(s.base-next>.75)steep++;
        assert.ok(cheeks.some(q=>close(q.x,d*a)&&close(q.y,9.25+next-s.base)&&close(q.Y,9.25)));
      }
      for(let j=0;j<=24;j++){
        const h=W.ground(...aquPoint(s,d*a,j*s.depth/24));
        assert.ok(s.foundation<h&&h<s.base);
      }
    }
    // Sample each profile from the main rear wall round to the
    // recessed living room and the deeper entrance pier.
    for(let i=0;i<=18;i++){
      const u=s.width*(i/18-.5);
      const face=plinths.filter(q=>between(u,q.x,q.X));
      assert.ok(face.some(q=>close(q.v,0))&&face.some(q=>q.v>10));
      for(const {v} of face){
        const h=W.ground(...aquPoint(s,u,v));
        assert.ok(s.foundation<h&&h<s.base);
      }
    }
    for(const [kind,X,Y,Z,yaw] of fits){
      const [u,h,v]=[X-s.x,Y-s.base,(Z-s.z-s.slope*(X-s.x))*s.side];
      assert.equal(kind,3);
      if(Math.abs(Math.sin(yaw))>.99){
        assert.ok(Math.sign(u)===Math.sign(Math.sin(yaw))&&close(Math.abs(u),a+.015));
        assert.ok(u<0?s.first:s.last);
        assert.ok(v>5&&v<6);
      }else assert.ok(Math.abs(u)+.423<a&&Math.cos(yaw)*v*s.side>0);
      assert.ok(h>2&&h<6);
    }
  }
  assert.ok(steep>0&&total<900*sites.length,total+' triangles for '+sites.length+' homes');
});

// 福宁路 now has no metre-high jumps between neighbours. Keep coverage
// for a large exposed wall independently of the current terrain.
test('a 1.2 m drop to an adjacent terrace still closes the entire party wall',()=>{
  const s=sites.find(s=>s.eastBase!=null);
  const {cheeks}=inspect({...s,eastBase:s.base-1.2});
  assert.ok(cheeks.some(q=>close(q.x,s.width/2)&&close(q.y,8.05)&&close(q.Y,9.25)));
});

test('Eighth and Tenth Street corner pairs keep their distinct alterations',()=>{
  const [west,adjacent]=sites.filter(s=>s.road===251&&s.side<0&&s.x<876);
  const [covered,east]=sites.filter(s=>s.road===259&&s.side>0&&s.x>1109);
  const twin=inspect(west),single=inspect(east),sash=inspect(adjacent);
  assert.ok(single.arches.length>0&&twin.arches.length===2*single.arches.length);
  assert.ok(twin.fits.some(f=>Math.abs(Math.sin(f[4]))>.99));
  assert.equal(sash.arches.length,0);
  assert.ok(sash.rooms.some(q=>q.v>11&&q.y>4));
  assert.ok(single.rooms.some(q=>close(q.v,10.703)&&q.y>1.64));
  assert.ok(inspect(covered).sashes.some(p=>p.some(q=>close(q[2],11.74))));
  const canopy=mats.aquCanopy;
  assert.ok(canopy.transparent&&!canopy.depthWrite&&canopy.opacity<1);
  assert.deepEqual(inspect(west),twin);
  assert.equal(mats.aquCanopy,canopy);
});
