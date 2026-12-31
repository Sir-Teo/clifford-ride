import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import * as W from '../world.js';
import {towerStackIndex} from '../tower-stacks.js';
import {lobbyIndex,lobbyPlates,buildLobby,clearLobbyApproaches} from '../tower-entry.js';
import {lakesideProfile,lakeCanopy,yihuPlan} from '../lake-towers.js';

W.setData(JSON.parse(readFileSync(new URL('../data/world.json',import.meta.url))));
W.prepRoads();
const {buildings,zones}=W.D;
const plan=lobbyIndex(W.D,W.roads,W),stacks=towerStackIndex(buildings,W.ground);
const towers=[];
for(const [i,b] of buildings.entries()){
  if(b[0]!==2)continue;
  const p=W.pts(b[4]);
  if(p.reduce((s,[x,z],i)=>s+x*p[(i+1)%p.length][1]-z*p[(i+1)%p.length][0],0)>0)p.reverse();
  const mid=[0,1].map(k=>p.reduce((s,q)=>s+q[k]/p.length,0));
  const zone=zones.find(z=>z[4]&&W.inside(W.pts(z[3]),...mid))?.[0];
  const lo=Math.max(...p.map(q=>W.ground(...q)))+.25;
  const {podiumHeight,base}=stacks(i,p,lo);
  const deck=podiumHeight===null?null:podiumHeight-.95;
  const lobby=plan(i,p,base,deck);
  towers.push({p,i,lo,lobby,deck,name:b[3],top:lo+b[1]*3.1+1.4,lake:lakesideProfile(b,zone)});
}

test('entrances sit outside numbered blocks, on the correct level and clear of traffic',()=>{
  assert.equal(towers.filter(t=>t.lobby).length,95);
  assert.equal(towers.filter(t=>t.lobby&&t.deck!==null).length,24);
  const mall=W.pts(buildings[925][4]);
  for(const {p,lobby,deck,name} of towers){
    if(!name){assert.equal(lobby,null);continue}
    const {x,z,dx,dz,half,depth,y,base}=lobby;
    assert.ok(y<=base);
    for(const s of [-half,0,half])for(const d of [.05,1,depth]){
      const X=x+dx*s-dz*d,Z=z+dz*s+dx*d;
      assert.ok(!W.inside(p,X,Z));
      if(deck!==null){
        assert.ok(W.inside(mall,X,Z));
        assert.ok(W.inside(mall,x+dx*s-dz*5.5,z+dz*s+dx*5.5));
        assert.ok(Math.abs(y-deck-.12)<.001);
        continue;
      }
      assert.ok(W.ground(X,Z)<y);
      for(const r of W.roads){
        if(r.c>7)continue;
        for(let i=1;i<r.p.length;i++){
          const [a,b]=r.p[i-1],u=r.p[i][0]-a,v=r.p[i][1]-b;
          const t=W.clamp(((X-a)*u+(Z-b)*v)/(u*u+v*v||1),0,1);
          assert.ok(Math.hypot(X-a-u*t,Z-b-v*t)>r.w/2);
        }
      }
    }
  }
});

test('every plate samples its own upright cell and faces away from the lobby',()=>{
  const names=towers.map(t=>t.name).filter(Boolean);
  const uv=lobbyPlates(names,{fillRect(){},strokeRect(){},fillText(){}});
  assert.equal(uv.size,48);
  assert.equal(new Set([...uv.values()].map(cell=>JSON.stringify(cell))).size,48);
  for(const {lobby:e} of towers){
    if(!e)continue;
    let count=0;
    buildLobby(e,(_,x,y,z,w,h,d)=>{
      assert.ok([w,h,d].every(v=>v>0));
      assert.ok(y+h<=e.base+2.85);
    },mat=>({quad(a,b,c,d,n,cell){
      if(mat==='pave'){
        for(const [x,y,z] of [a,b,c,d])assert.ok(Math.abs(y-W.ground(x,z)-.055)<.001);
        return;
      }
      if((e.yihuOne||e.yihuDrive)&&(mat==='plain'||mat==='metal'))return;
      count++;
      assert.deepEqual(cell,uv.get(e.yihuDrive||e.yihuOne?'倚湖湾'+parseInt(e.name):e.name));
      assert.ok(cell.flat().every(v=>v>0&&v<1));
      assert.ok(cell[1][0]>cell[0][0]&&cell[2][1]>cell[1][1]);
      const letter=e.yihuDrive===1126||e.yihuDrive===1128||e.yihuDrive===1135;
      assert.ok((a[0]-e.x)*n[0]+(a[2]-e.z)*n[2]>(letter?.06:e.yihuDrive?.29:e.horizon?.12:2));
      if(letter)assert.ok(e.yihuDrive===1135?a[0]<e.x-6.2:a[0]>e.x+6.2);
    }}),uv,W.ground);
    assert.equal(count,[1136,1137].includes(e.yihuDrive)?0:1);
  }
});

test('approach clearances retain items under a deck and behind the entrance',()=>{
  const front=({lobby:e},d=1)=>({x:e.x-d*e.dz,z:e.z+d*e.dx,k:4});
  const items=towers.filter(t=>t.lobby).map(t=>front(t));
  const behind=front(towers.find(t=>t.lobby),-2);
  const kept=items.filter((_,i)=>towers.filter(t=>t.lobby)[i].deck!==null);
  items.push(behind);
  clearLobbyApproaches(towers,items);
  assert.deepEqual(items,[...kept,behind]);
});

test('only the numbered lakeside towers receive roof treatments',()=>{
  assert.equal(towers.filter(t=>t.lake==='tianhu').length,12);
  assert.equal(towers.find(t=>t.i===1141).lake,null);
  const row=towers.filter(t=>t.lake==='yihu');
  assert.equal(row.length,14);
  for(const t of row){
    const {wide,P,dx,dz}=yihuPlan(t.p),[X,,Z]=P([0,0],0);
    const arched=['1座','2座','3座','5座','6座','8座','9座','10座','11座','15座'].includes(t.name);
    let n=0,peak=0,piers=0,lowPiers=0,slopes=0;
    lakeCanopy(t,(_,x,y,z,w,h,d,c,yaw,rx=0,roll=0)=>{
      n++;
      assert.ok([w,h,d].every(v=>v>0&&Number.isFinite(v)));
      assert.ok([x,y,z,yaw,roll].every(Number.isFinite));
      assert.equal(rx,0);
      const u=Math.abs((x-X)*dx+(z-Z)*dz);
      const top=y-t.top+h/2+(h*Math.cos(roll)+w*Math.abs(Math.sin(roll)))/2;
      peak=Math.max(top,peak);
      // The end trellises remain below 3 m, even on arched towers.
      assert.ok(top<=(u>14?3:wide?5.35:6.8));
      if(roll){
        assert.ok(arched&&u<4);
        slopes++;
      }
      if(h>2){
        assert.ok(W.inside(t.p,x,z));
        assert.ok(Math.abs(y-(t.top-1.4))<.001&&top>2);
        piers++;
        if(u>14)lowPiers++;
      }
    });
    assert.ok(n>30&&n<=120);
    assert.equal(piers,12);
    assert.equal(lowPiers,4);
    assert.equal(slopes,arched?12:0);
    assert.ok(peak>(wide?5.3:6.7));
  }
});
