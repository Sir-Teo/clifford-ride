import test from 'node:test';
import assert from 'node:assert/strict';
import * as W from '../world.js';
import * as T from '../lib/three.module.min.js';
import raw from '../data/world.json' with {type:'json'};
import compact from '../data/compact.json' with {type:'json'};
import {lobbyIndex} from '../tower-entry.js';
import {shoreEntries} from '../shore-towers.js';
import {eastDatum,eastHall} from '../horizon-east.js';
import {gardenReturn,returnFace} from '../horizon-returns.js';

W.setData(raw);
W.prepRoads();
const {ground,lin,D}=W;
const district=W.pts(D.zones[14][3]),estate=W.pts(D.estate[0]);
const towers=shoreEntries({...W,compact:true,tops:[],towerTops:structuredClone(compact)})
  .filter(t=>t.lobby.east?.shift);
const full=lobbyIndex(D,W.roads,W);
function inside(x,z){
  assert.ok(W.inside(estate,x,z)&&W.inside(district,x,z),[x,z].join());
}
test('the two photographed 36 m walls, 8座 path return and reversed 7.22 m joint match',()=>{
  assert.deepEqual(towers.map(t=>t.name),['9座','8座']);
  const [nine,eight]=towers;
  assert.deepEqual(nine.p.slice(1,3),eight.p.slice(14).toReversed());
  for(const [j,{p,name,lobby:e,lo,top}] of towers.entries()){
    const id=1142+j;
    assert.deepEqual(p,W.pts(raw.buildings[id][4]));
    assert.equal(full(id,p,lo).edge,e.edge);
    assert.equal(top,[68.87,71.02][j]);
    const plan=p.map((_,i)=>returnFace(name,p,i));
    assert.deepEqual(plan.filter(Boolean),j?['path','street','party']:['party','street']);
    assert.equal(plan[e.edge],'street');
    for(const i of j?[13,14,15]:[1,2,3]){
      const moved=structuredClone(p);
      moved[i][1]+=.1;
      assert.ok(!moved.some((_,k)=>returnFace(name,moved,k)));
    }
    for(const [i,[x,z]] of p.entries()){
      const [X,Z]=p[(i+1)%p.length];
      for(let k=0;k<=100;k++)inside(x+(X-x)*k/100,z+(Z-z)*k/100);
      assert.equal(returnFace(name,p.toReversed(),i),undefined);
    }
  }
});

for(const mobile of [true,false])test('the openings and wire screens meet both crowns, compact='+mobile,()=>{
  const v=q=>new T.Vector3(...q);
  let vertices=0,shared=0;
  for(const {p,name,lo,top,lobby:e} of towers){
    let side,pairs=0,bays=0,masks=0,trays=0,vanes=0,glass=0,crowns=0;
    const buf=m=>({quad(a,b,c,d,n,uv,rgb,id){
      vertices+=4;
      for(const [x,y,z] of [a,b,c,d]){
        inside(x,z);
        assert.ok(y<=top+.00001&&y>14);
        assert.ok(W.roadGap(x,z)>2.24);
        if(side==='street')assert.ok(y>=eastDatum);
      }
      for(const [i,j] of [[b,c],[c,d]])
        assert.ok(v(i).sub(v(a)).cross(v(j).sub(v(a))).dot(v(n))>.000001,[a,b,c,d,n].join());
      assert.ok(uv.flat().every(Number.isFinite)&&rgb.every(Number.isFinite));
      if(side==='party'){
        assert.equal(name,'8座');
        assert.equal(m,'plain');
        assert.equal(c[1],top);
        shared++;
      }
      if(m==='solarium'){
        assert.equal(c[1],top-1.4);
        assert.equal(a[1],top-7.6);
        crowns++;
      }
      if(m==='compactTower'){
        assert.ok(mobile);
        assert.deepEqual(uv.map(q=>q[1]),[5,5,18,18]);
        assert.ok(uv.every(([u])=>u>=0&&u<=7));
        if((id&15)===11)bays++;
        else{assert.equal(id&15,13);pairs++}
      }
      if(m==='foyer')glass++;
      if(m==='rail'){
        masks++;
        if(uv[2][0]===1.5){
          assert.ok(c[1]-a[1]>35);
          trays++;
        }
      }
      if(n[1]<-.44&&n[1]>-.45)vanes++;
    }});
    for(let i=0;i<p.length;i++){
      side=returnFace(name,p,i);
      if(side==='path')continue; // Measured separately in horizon-eight-path.test.mjs.
      assert.equal(gardenReturn({ground,lin,buf},name,p,i,lo,top,mobile),!!side);
    }
    assert.equal(crowns,1);
    assert.deepEqual([pairs,bays,masks,trays],mobile?[3,6,5,2]:[0,0,2,0]);
    assert.equal(vanes,mobile?0:13*2*2*5);
    assert.equal(glass,mobile?0:13*(8+2*3));
    assert.ok(e.sill+4.92<eastDatum);
  }
  assert.equal(shared,1);
  assert.ok(vertices<=(mobile?208:10500),String(vertices));
});

test('both projecting ground wings reach a common sill above the path and scooter recess',()=>{
  for(const {lobby:e} of towers){
    let wing=0,louvres=0,masks=0;
    const box=(m,x,y,z,w,h,l,c,a)=>{
      assert.ok(w>0&&h>0&&l>0);
      if(w===2.696&&h!==1.532){
        assert.ok(Math.abs(y+h-eastDatum)<1e-6);
        assert.ok(W.roadGap(x,z)>2.6);
        wing++;
      }
      if(w===.936&&h===.058)louvres++;
      if(c==='#345559'||c==='#294340'||c==='#b6b19f'){
        for(const u of [-w/2,w/2])for(const v of [-l/2,l/2]){
          const X=x+u*Math.cos(a)+v*Math.sin(a),Z=z-u*Math.sin(a)+v*Math.cos(a);
          assert.ok(y-ground(X,Z)>.76,[e.name,X,Z,y-ground(X,Z)].join());
        }
      }
    };
    const buf=m=>({quad(a,b,c,d,n,uv){
      if(m!=='rail')return;
      for(const [x,y,z] of [a,b,c,d]){
        inside(x,z);
        assert.ok(y-ground(x,z)>.7);
      }
      assert.deepEqual(uv.map(q=>q[0]),[0,0,1,1]);
      masks++;
    }});
    eastHall({...W,box,buf,cyl(){},walls:[]},e,[],[]);
    assert.deepEqual([wing,louvres,masks],[2,20,2]);
  }
});
