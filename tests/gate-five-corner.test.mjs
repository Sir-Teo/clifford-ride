import assert from 'node:assert/strict';
import test from 'node:test';
import {Vector3,Euler,Box3} from '../lib/three.module.min.js';
import * as W from '../world.js';
import data from '../data/world.json' with {type:'json'};
import {collegeGates,gatePlant} from '../college-gates.js';
import {collegeApron,gateCorner} from '../college-road.js';

W.setData(data);
W.prepRoads();
for(const compact of [true,false])test('Gate 5 corner from the zebra to the wicket, compact='+compact,()=>{
  const ground=W.ground,solids=[],wheels=[],flags=[],bridge=[],noop=()=>{};
  const panes=[],lenses=[],guards=[],grille=[],notice=[],backs=[];
  const site={...W,compact,box:noop,cyl:noop,ball:noop,sign:noop,fence:noop,
    beam(m,a,b,w,h){
      if(a.x===253.2&&b.x===a.x&&Math.abs(a.z+303.24)<.75)grille.push({a,b,h});
    },
    at:(...p)=>p,V:(...p)=>new Vector3(...p),solid:(...p)=>solids.push(p),
    put:(m,g,p,c,trim)=>{
      if(g.parameters.radiusTop===.096)wheels.push(p);
      if(g.parameters.radiusTop===.106&&p[0]>252.9&&p[0]<253)backs.push(g);
      if(m!=='gateOpal'&&g.type!=='TorusGeometry')return;
      const [x,y,z,ry,rx,rz,s]=p,rot=new Euler(rx,ry,rz,'YXZ');
      const bounds=new Box3(),a=new Vector3(),scale=new Vector3(...s);
      for(let i=0;i<g.attributes.position.count;i++)
        bounds.expandByPoint(a.fromBufferAttribute(g.attributes.position,i).multiply(scale).applyEuler(rot));
      assert.ok(bounds.max.x<.001,'all lamp arcs face the road');
      const item={y,z,bounds,tris:g.index.count/3};
      if(m==='gateOpal')lenses.push(item);
      else{
        assert.ok(trim,'wire remains in the nearby detail batch');
        guards.push(item);
      }
    },
    mats:{wicketPaving:{},white:{},gateOpal:{},vergeSprays:{}},cv:noop,tx:noop,
    buf:(m,x,z)=>({quad(a,b,c,d,n){
      if(m==='foyer'&&x===256.21&&z===-304.921)panes.push({a,b,c,n});
      if(m==='white'&&x===253.2&&z===-304.21&&a[0]<x-.22)notice.push([a,b,c,d,n]);
      if(m==='wicketPaving'&&[a,b,c,d].some(q=>q[2]>-302.5))flags.push(a,b,c,d);
      if(m==='pave'&&n[1]===1&&a[0]===245.46)bridge.push(a,b,c,d);
    }})};
  assert.ok(collegeGates(site));
  assert.equal(panes.length,3,'one continuous reflection per booth window');
  assert.deepEqual(panes.map(({n})=>n[0]+','+n[2]).sort(),['-1,0','0,-1','0,1']);
  for(const {a,b,c,n} of panes){
    assert.ok(Math.abs(Math.hypot(a[0]-b[0],a[2]-b[2])-1.378)<1e-6);
    assert.ok(Math.abs(c[1]-b[1]-1.23)<1e-6);
    assert.ok((b[0]-a[0])*n[2]-(b[2]-a[2])*n[0]>0,'exterior faces');
  }
  assert.ok(grille.length*12<=576);
  for(const z of [-303.668,-303.24,-302.812]){
    const y=ground(253.2,-303.24)+.148+2.145;
    const bars=grille.filter(({a})=>Math.abs(a.z-z)<.107);
    assert.equal(bars.length,16);
    let corners=0,edges=0;
    for(const {a,b,h} of bars){
      const middle=a.clone().lerp(b,.5);
      assert.ok(Math.hypot(middle.y-y,middle.z-z)-h/2>.02,'open centre');
      const dz=Math.abs(b.z-z),dy=Math.abs(b.y-y);
      if(dz>.09&&dy>.08)corners++;
      else if(dz>.09||dy>.08)edges++;
    }
    assert.equal(corners,4);
    assert.equal(edges,4);
  }
  assert.equal(backs.length,3);
  assert.ok(backs.every(g=>g.index.count/3<=64));
  const [[lo,,hi],...rows]=notice;
  assert.ok(rows.length>3&&rows.length<=10);
  assert.ok(hi[1]<ground(253.2,-304.21)+.148+1.773-.348/2,'below the number');
  for(const [a,b,c,d,n] of rows){
    assert.deepEqual(n,[-1,0,0]);
    for(const [x,y,z] of [a,b,c,d]){
      assert.ok(x<lo[0]&&x>=253.2-.225,'in front of the panel, within the post');
      assert.ok(y>lo[1]&&y<hi[1]&&z>lo[2]&&z<hi[2]);
    }
  }
  assert.equal(lenses.length,3);
  for(const lens of lenses){
    const wires=guards.filter(a=>a.z===lens.z).sort((a,b)=>a.y-b.y);
    assert.equal(wires.length,3);
    assert.ok(wires[0].y<lens.y&&wires[2].y>lens.y);
    for(const [i,wire] of wires.entries()){
      const size=wire.bounds.getSize(new Vector3());
      assert.ok(i===1?size.y>.19&&size.z<.015:size.z>.18&&size.y<.015);
      assert.ok(wire.bounds.min.x<lens.bounds.min.x,'wire wraps outside the glass');
    }
    assert.ok(lens.tris+wires.reduce((sum,w)=>sum+w.tris,0)<=336);
  }
  assert.equal(wheels.length,2);
  for(const [x,y,z] of wheels){
    assert.ok(collegeApron(x,z));
    assert.ok(Math.abs(y-.096-ground(x,z)-.148)<.012);
  }
  const q=gateCorner;
  assert.equal(flags.length,13*4);
  for(const [x,y,z] of flags){
    assert.ok(Math.abs(y-ground(x,z)-.148)<.0001);
    assert.ok(Math.hypot(x-q.x,z-q.z)>q.r-.0001);
  }
  assert.equal(bridge.length,4);
  assert.ok(bridge[1][2]>(compact?-299.31:-302.25));
  const cut=W.kerbCuts(data.bays);
  assert.equal(cut(245.38,-299.32,W.roads[192]),false);
  for(const [x,z,k] of data.items)if(k===0&&x>=2474&&x<=2510&&z>-3025&&z<-2975){
    const t={x:x/10,z:z/10,k};
    gatePlant(t);
    assert.ok(t.x<250.1&&!collegeApron(t.x,t.z));
  }
  function check(x,z){
    for(const [u,v,w,d] of solids)
      assert.ok(Math.abs(x-u)>w/2+.36||Math.abs(z-v)>d/2+.36,'Blocked at '+[x,z]);
  }
  for(let z=-298.8;z>=-303.23;z-=.05)check(247.1,z);
  for(let x=247.1;x<=258.125;x+=.05)check(x,-303.23);
  for(let z=-303.23;z>=-307.75;z-=.05)check(258.125,z);
});
