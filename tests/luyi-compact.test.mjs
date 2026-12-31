import {lvyiEave,lvyiRoof} from '../lvyi-roofs.js';
import {southWall} from '../luyi-south-plan.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import * as W from '../world.js';
import {tenthBay} from '../luyi-ten-frame.js';
import {luyiDoors} from '../luyi-doors.js';
import {compactLuyi,rowWall} from '../luyi-compact.js';
import base from '../data/world.json' with {type:'json'};
import roofs from '../data/compact.json' with {type:'json'};

W.setData(base);W.prepRoads();
const {houses,terraces,blocksItem}=compactLuyi(roofs,W);

test('the compact 绿怡居 match requires the ordered footprint and floor count',()=>{
  assert.equal(houses.size,348);
  const [t]=houses.keys();
  const variants=[{...t,floors:3},{...t,flat:false},{...t,p:t.p.slice().reverse()}];
  assert.equal(compactLuyi(variants,W).houses.size,0);
  const dropped=W.D.items.filter(([x,z,k])=>blocksItem({x:x/10,z:z/10,k}));
  assert.deepEqual(dropped,[]);
});

test('one door per plan, aligned with the pitched entry, with no glazing on party walls',()=>{
  let count=0;
  for(const [t,plan] of houses){
    assert.equal(plan.edges[plan.door.edge].kind,'front');
    let doors=0;
    for(const [i,side] of plan.edges.entries()){
      const face=rowWall(plan,i,77);
      if(side.kind==='party'){
        assert.equal(face,null);count++;
      }
      if(tenthBay(plan,i)||southWall(plan,i)){
        assert.equal(face,null);
        if(i!==plan.door.edge)continue;
        const {x,z,nx,nz}=plan.door;
        luyiDoors([{luyi:plan}],{...W,buf:()=>new W.Buf(),box(m,X,Y,Z){
          if(m==='lobbyGlass'){
            assert.ok(Math.hypot(X-x-nx*.06,Z-z-nz*.06)<.001);
            doors++;
          }
        }});
      }
      if(!face)continue;
      const [[a],[b]]=face.uv;
      for(let u=a+.125;u<b;u+=.25)if(((u%1)+1)%1===.375){
        assert.equal(plan.door.edge,i);
        const f=(u-a)/(b-a),[x,z]=t.p[i],[X,Z]=t.p[(i+1)%t.p.length];
        assert.ok(Math.hypot(plan.door.x-x-(X-x)*f,plan.door.z-z-(Z-z)*f)<.01);
        doors++;
      }
    }
    assert.equal(doors,1);
  }
  assert.equal(count,582);
});

test('compact terraces share the full clay spans, slab levels, caps and replacement sheets',()=>{
  const Q=new W.Buf();
  let caps=0,sheets=0,recesses=0;
  for(const [t,plan] of houses){
    const site=terraces.get(plan),p=t.p,y=site.base+12.4+site.par;
    assert.ok(Math.abs(y-t.top)<.43,String(site.bi));
    const k=Q.nv,start=Q.ni;
    lvyiRoof({p,bi:site.bi,site,Q,top:y,par:0,lin:W.lin,compact:true});
    const used=new Set(Q.I.subarray(start,Q.ni));
    assert.equal(used.size,Q.nv-k);
    let cap=false,sheet=false;
    const slopes=[];
    for(let i=k;i<Q.nv;i++){
      assert.ok(used.has(i));
      const h=Q.P[3*i+1]-y;
      if(i<k+p.length)assert.ok(Math.abs(h)<.0001);
      if(Math.abs(h-.31)<.0001)cap=true;
      if(h>.75)sheet=true;
      if(Q.N[4*i+1]>100&&Math.abs(Q.N[4*i+2])>50)slopes.push(i);
    }
    caps+=cap;sheets+=sheet;
    assert.equal(slopes.length,4);
    const direction=site.roof.band%2?1:-1;
    const [a,b,c,d]=slopes;
    assert.ok(Q.N[4*a+2]*direction>0);
    for(const i of slopes){
      assert.ok(Math.abs(Q.P[3*i+1]-y-(i===a||i===b?-.035:.63))<.0001);
    }
    const edge=p.findIndex((_,i)=>lvyiEave(p,i));
    if(edge>=0){
      recesses++;
      for(const [i,j] of [[a,edge],[b,(edge+1)%p.length]]){
        const [x,z]=p[j];
        assert.ok(Math.abs(Math.hypot(Q.P[3*i]-x,Q.P[3*i+2]-z)-.1)<.0001);
      }
    }else{
      const tile=new W.Buf();
      lvyiRoof({p,bi:site.bi,site,Q:new W.Buf(),buf:()=>tile,top:y,par:0,lin:W.lin});
      assert.deepEqual(Q.P.slice(3*a,3*d+3),tile.P.slice(0,tile.nv*3));
    }
  }
  assert.deepEqual([caps,sheets,recesses],[71,25,136]);
  assert.ok(Q.nv<=11056&&Q.ni<=8008*3);
});
