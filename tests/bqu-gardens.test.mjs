import test from 'node:test';
import assert from 'node:assert/strict';
import data from '../data/world.json' with {type:'json'};
import * as W from '../world.js';
import {seg} from '../navigation.js';
import {bquDoor,bquPoint,bquSites,fitBqu} from '../bqu-site.js';
import {bquGate,bquLift,makeBquGardens,compactFulinGardens} from '../bqu-gardens.js';

W.setData(data);
W.prepRoads();
const sites=fitBqu(bquSites,W.ground);
const close=(a,b,tolerance=.0001)=>assert.ok(Math.abs(a-b)<tolerance,a+' vs '+b);
const lift=(x,z)=>bquLift(x,z,sites,W.ground);
const height=(x,z)=>W.ground(x,z)+lift(x,z);
const walls=[],night=[],faces={},mats={bquTile:{}},labels=[];
const canopyLamps=[];
const env={canopyLamps,
  ground:W.ground,lin:W.lin,rng:W.rng,mats,walls,night,roads:W.roads,
  buf(m){return {quad(a,b,c,d,n,uv,col){
    (faces[m]??=[]).push([a,b,c,d]);
    if(![...a,...b,...c,...d,...n,...uv.flat(),...col].every(Number.isFinite))
      throw new Error('Non-finite '+m+' panel');
    close(Math.hypot(...n),1);
  }}},
  cv:()=>[{},{fillRect(){},strokeRect(){},fillText(t){labels.push(t)},
    beginPath(){},arc(){},stroke(){},lineTo(){},moveTo(){},bezierCurveTo(){},fill(){}}],tx:()=>null
};
const plants=makeBquGardens(env,sites);

test('paired gate piers leave 1.32 m clear across each stair',()=>{
  assert.equal(faces.bquPlate.length,sites.length);
  assert.ok(faces.bquIron.length>=2*sites.length);
  assert.ok(faces.bquGlass.length>sites.length/2);
  assert.equal(faces.bquPorch.length,3);
  const tenth=faces.bquPorch.at(-1);
  assert.ok(tenth.every(([x,y,z])=>x>649&&x<655&&y>35&&z<-253.95&&z>-256));
  assert.equal(faces.plain.filter(q=>q[0][0]>702&&q[0][0]<706&&q[0][2]<-254&&
    q.every(([,y])=>y>34&&y<35)).length,80);
  const [corner]=faces.bquPorch;
  assert.ok(Math.abs(corner[0][0]-corner[2][0])>5);
  const leaves=faces.bquIron.filter(([a,b])=>a[0]>612&&a[0]<615.5&&a[2]<-201&&a[2]>-202&&Math.abs(a[0]-b[0])>.9);
  assert.equal(leaves.length,3); // side panel and two closed leaves
  assert.ok(night.some(([mat,strength])=>mat===mats.bquGlass&&strength>0));
  assert.ok(labels.includes('福临十一街'));
  assert.ok(!labels.includes('福华十一街'));
  assert.ok(walls.every(w=>w.length===4&&w.every(Number.isFinite)));
  assert.ok(Object.values(faces).reduce((sum,b)=>sum+2*b.length,0)<300*sites.length);
  for(const s of sites){
    const {u:centre,v,half,reach}=bquGate(s);
    assert.ok(labels.includes(W.roads[s.road].n.replace(/^福华/,'福临')));
    const point=(u,t)=>bquPoint(s,u+centre,t);
    const near=walls.filter(([x,z,X,Z])=>Math.abs((x+X)/2-s.x)<s.width&&Math.abs((z+Z)/2-s.z)<22);
    const gap=(u,t)=>Math.min(...near.map(([x,z,X,Z])=>seg(...point(u,t),[x,z],[X,Z])[0]));
    assert.ok(v===12.94&&reach>v);
    assert.equal(centre,bquDoor(s));
    for(const sign of [-1,1])close(gap(sign*.69,v-.35),0);
    for(let i=0;i<=10;i++)
      assert.ok(gap(0,10.8+(reach-10.8)*i/10)>=half-.001,'gate '+s.index);
    close(W.roadGap(...point(0,reach)),s.road===4?2.1:0,.056);
  }
});

test('thresholds reach the kerb or the raised pavement on 绿怡南路',()=>{
  for(const s of sites){
    const {v,reach}=bquGate(s);
    const point=(u,z)=>bquPoint(s,u+bquDoor(s),z);
    close(height(...point(0,10.8)),s.base,.012);
    close(lift(...point(0,reach)),s.road===4?.26:.13,.008);
    const u=-Math.sign(bquDoor(s))*s.width*.25;
    close(lift(...bquPoint(s,u,(v+s.kerb(u)-(s.road===4?2.1:0))/2)),.07);
    close(lift(...point(0,reach+.05)),0);
    close(lift(...point(0,10.76)),0);
    let last=height(...point(0,10.8));
    for(let i=1;i<=60;i++){
      const p=point(0,10.8+(reach-10.8)*i/60);
      assert.ok(lift(...p)>.03,'submerged '+s.index);
      const y=height(...p);
      assert.ok(Math.abs(y-last)<.095,'surface jump at '+s.index);
      last=y;
    }
  }
});

test('frontage paving covers short gaps between detached homes',()=>{
  let count=0;
  for(const [i,s] of sites.entries()){
    const t=sites[i+1];
    if(!s.last||!t?.first||s.group!==t.group||s.n!==t.n||s.side!==t.side)continue;
    const gap=t.x-s.x-(s.width+t.width)/2;
    if(gap>0&&gap<6){
      const u=s.width/2+gap/2;
      close(lift(...bquPoint(s,u,13.19)),.07);
      count++;
    }
  }
  assert.ok(count>100);
});

test('bicycle contact follows the paving triangles and smooths stair nosings',()=>{
  let treads=0;
  for(const p of faces.pave){
    const step=p[0][1]===p[1][1]&&p[2][1]===p[3][1];
    if(step)treads++;
    for(const ids of [[0,1,2],[0,2,3]]){
      const [x,y,z]=[0,1,2].map(a=>ids.reduce((sum,j)=>sum+p[j][a],0)/3);
      close(height(x,z),y,step?.111:.0002);
    }
  }
  assert.ok(treads>sites.length);
});

test('planted beds clear the central passage and facade',()=>{
  assert.ok(plants.length>sites.length);
  let pots=0;
  for(const {x,y,z,k,s} of plants){
    assert.ok(k===2&&s>0&&y>W.ground(x,z));
    const site=sites.find(t=>Math.abs(x-t.x)<=t.width/2+.001&&Math.abs(z-t.z-12.5*t.side)<1);
    assert.ok(site&&!W.inside(site.p,x,z));
    const u=x-site.x,v=site.side*(z-site.z-u*site.slope);
    assert.ok(v-.85*s>11.78&&Math.abs(u-bquDoor(site))-s>1.1);
    if(v>12.94){
      assert.equal(site.index,247);
      close(v,13.17);
      assert.ok(v+s<site.kerb(u));
      pots++;
    }
  }
  assert.equal(pots,2);
});


test('Eleventh Street retains the full iron gate, both canopies and passage clearances in compact mode',()=>{
  const walls=[],lamps=[],panels={},night=[],mats={};
  compactFulinGardens({...env,night,mats,walls,box(){},canopyLamps:lamps,buf(m){
    return {quad(a,b,c,d,n,uv){
      (panels[m]??=[]).push([a,b,c,d]);
      if(m==='bquPlate')assert.ok(uv.flat().every(u=>u>0&&u<1));
    }};
  }},sites);
  assert.equal(panels.bquPlate.length,2);
  assert.ok(!panels.pave&&!panels.lane);
  assert.deepEqual(panels.bquPorch,faces.bquPorch);
  for(const panel of panels.bquIron)assert.ok(faces.bquIron.some(face=>face.every((v,i)=>
    v.every((x,j)=>x===panel[i][j]))));
  assert.equal(panels.bquIron.length,8);
  assert.equal(lamps.length,1);
  const [{x,z,h}]=lamps;
  assert.ok(x>612&&x<614.5&&z<-202&&z>-203&&h>2.56&&h<3.28);
  assert.ok(canopyLamps.some(l=>l.x===x&&l.z===z&&l.h===h));
  assert.ok(night.some(([mat,strength])=>mat===mats.bquLamp&&strength>0));
  for(const s of sites.filter(t=>t.index===247||t.index===248)){
    const {u,v,half}=bquGate(s);
    for(let d=v-1.6;d<s.kerb(u);d+=.12)for(const [x,z,X,Z] of walls)
      assert.ok(seg(...bquPoint(s,u,d),[x,z],[X,Z])[0]>=half-.001);
  }
});
