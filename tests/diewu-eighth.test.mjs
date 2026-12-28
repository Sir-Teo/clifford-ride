import test from 'node:test';
import assert from 'node:assert/strict';
import data from '../data/world.json' with {type:'json'};
import * as W from '../world.js';
import {walkupDeck,eighthHomes} from '../diewu-south.js';
import {eighthOpening} from '../diewu-verge.js';
import {diewuSite} from '../diewu-site.js';
import {planDiewuDoors} from '../diewu-doors.js';
import roofs from '../data/compact.json' with {type:'json'};

W.setData(data);
W.prepRoads();
const {D,inside,pts,roads,ground,roadGap}=W;
const estate=pts(D.estate[0]),zone=pts(D.zones[7][3]);
const both=(x,z)=>inside(estate,x,z)&&inside(zone,x,z);

test('Every inset roof triangle faces up with continuous coverage at the two finish changes',()=>{
  for(const id of eighthHomes){
    const p=pts(D.buildings[id][4]),b=new W.Buf();
    walkupDeck(p,b,19.6,id);
    const plan=p.reduce((s,[x,z],i)=>{
      const [X,Z]=p[(i+1)%p.length];
      return s+(X*z-Z*x)/2;
    },0);
    let total=0,patch=0;
    const x=i=>b.P[i*3],z=i=>b.P[i*3+2];
    for(let k=0;k<b.ni;k+=3){
      const [a,c,d]=b.I.slice(k,k+3);
      if(b.N[a*4+1]!==127)continue;
      const area=((z(c)-z(a))*(x(d)-x(a))-(x(c)-x(a))*(z(d)-z(a)))/2;
      assert.ok(area>0&&both(x(a),z(a)));
      total+=area;
      if(b.P[a*3+1]>19.35||b.C[a*4]===Math.floor(.245*32768))continue;
      assert.ok(id===1064||id===1065);
      for(const i of [a,c,d])assert.ok(id===1064?
        z(i)>287.48&&x(i)>-290.56:z(i)>286.91&&x(i)<-208.90);
      patch+=area;
    }
    assert.ok(Math.abs(total-plan)<.003);
    if(id===1064||id===1065)assert.ok(patch>64&&patch<74);
  }
});

test('The full street kerb opens on the gate side at all ten paths',()=>{
  const row=eighthHomes.map(id=>{
    const b=D.buildings[id],p=pts(b[4]);
    return {p,lo:roofs.find(t=>t.p.join()===p.join()).lo,diewu:diewuSite(b)};
  });
  planDiewuDoors(row,{ground,roadGap,items:D.items});
  const gates=[-440.6,...row.map(t=>t.walkup.x),-183.3];
  const cut=W.kerbCuts([]),r=roads[484];
  for(let i=0;i<1000;i++)assert.ok(both(...W.at(r,r.len*i/999)));
  for(const x of gates)for(const u of [-1.19,0,1.19]){
    const z=272.2-(x+u+455.3)*1.6/280.7;
    assert.ok(both(x+u,z+2.83));
    assert.ok(cut(x+u,z+2.83,r,-.05));
    assert.equal(eighthOpening(x+u,z-2.83),false);
  }
  assert.equal(eighthOpening(-410,274.7),false);
});
