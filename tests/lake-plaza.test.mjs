import test from 'node:test';
import assert from 'node:assert/strict';
import * as W from '../world.js';
import {seg} from '../navigation.js';
import {Vector3} from '../lib/three.module.min.js';
import data from '../data/world.json' with {type:'json'};
import {lakePlaza,onLakePlaza,plazaPoint,plazaStation,lakePlazaLift} from '../lake-plaza.js';
import {lakePromenade} from '../lake-view.js';
import {onPier,pierTop,pierStation} from '../lake-pier.js';

W.setData(data);
W.prepRoads();
const [h,edge]=data.water.find(w=>w[3]==='祈福湖'),level=h/100;
function draw(compact){
  const batches={},items=[],walls=[],noop=()=>{};
  const site={...W,compact,walls,items,mats:{},V:(...p)=>new Vector3(...p),
    // Match the 500 m batch boundary between the twin sails walk
    // and the landing plaza. Both share the same paving material.
    buf:(m,x)=>batches[m==='pave'&&x<500?'sailWalk':m]??=new W.Buf(),
    box:noop,cyl:noop,beam:noop,solid:noop};
  lakePromenade(site,level);
  lakePlaza(site,level);
  return {batches,items,walls};
}
const models=[draw(false),draw(true)];
const road=W.roads[5].p;
const streetDistance=(x,z)=>Math.min(...road.slice(1).map(([a,b],i)=>
  seg(x,z,[a,b],road[i])[0]))-4.5;

test('the pale fan reaches the ring road pavement and the entire square landing threshold',()=>{
  const sill=14-11*Math.SQRT1_2;
  for(let u=-6.26;u<6.08;u+=.056){
    const [x,z]=plazaPoint(sill,u);
    const [s,t]=pierStation(x,z);
    assert.ok(Math.abs(s+14)<1e-6&&Math.abs(t+.8)<6.175);
    assert.ok(onLakePlaza(...plazaPoint(sill+.001,u)));
    assert.ok(onPier(...plazaPoint(sill-.001,u)));
    assert.ok(Math.abs(W.ground(x,z)+lakePlazaLift(x,z,W.ground,level)-level-pierTop)<.0001);
  }
  const lake=W.pts(edge);
  for(const {batches:{pave}} of models){
    assert.ok(pave.nv>0&&pave.nv<1800);
    let nearest=Infinity;
    for(let i=0;i<pave.nv;i++){
      const [x,y,z]=pave.P.subarray(i*3,i*3+3);
      assert.ok(!W.inside(lake,x,z));
      assert.ok(Math.abs(y-W.ground(x,z)-lakePlazaLift(x,z,W.ground,level))<.0001);
      nearest=Math.min(nearest,streetDistance(x,z));
      for(const [u,v,w,d,a] of [[555,824,9.5,13,.1],[588,790,12,11,-.25]]){
        const X=x-u,Z=z-v,c=Math.cos(a),s=Math.sin(a);
        assert.ok(Math.abs(X*c-Z*s)>=w/2||Math.abs(X*s+Z*c)>=d/2);
      }
    }
    assert.ok(nearest>1&&nearest<2.1);
  }
});

test('the reflecting pool is level and both cycle routes clear the coping and trees',()=>{
  for(const {batches:{lakeInset},items,walls} of models){
    assert.equal(walls.length,17);
    for(let i=0;i<lakeInset.nv;i++){
      const [x,y,z]=lakeInset.P.subarray(i*3,i*3+3);
      assert.ok(onLakePlaza(x,z)&&Math.abs(y-level-.46)<.001);
      assert.ok(y>W.ground(x,z)+lakePlazaLift(x,z,W.ground,level));
    }
    const trees=items.filter(t=>t.k<2);
    assert.ok(trees.every(t=>!onLakePlaza(t.x,t.z,.3)&&!onPier(t.x,t.z,.3)));
    for(const side of [-1,1]){
      let last;
      for(let i=0;i<300;i++){
        const d=36-i*.1,u=4*side*Math.min(1,Math.max(0,(d-6.3)/4.6));
        const [x,z]=plazaPoint(d,u);
        assert.ok(onLakePlaza(x,z)||onPier(x,z));
        const h=onPier(x,z)?level+pierTop:W.ground(x,z)+lakePlazaLift(x,z,W.ground,level);
        if(last!=null)assert.ok(Math.abs(h-last)<.015);
        last=h;
        for(const w of walls)assert.ok(seg(x,z,w,w.slice(2))[0]>1.2);
        for(const t of trees)assert.ok(Math.hypot(t.x-x,t.z-z)>1.2);
      }
    }
  }
});

test('a half-round pool projects between two square shoulders and ends at a raised headwall',()=>{
  const batches={},walls=[],slabs=[],metal=[];
  lakePlaza({...W,walls,mats:{},buf:m=>batches[m]??=new W.Buf(),
    box:(...args)=>slabs.push(args),cyl:(...args)=>metal.push(args)},level);
  const {P,I,ni}=batches.lakeInset;
  // Sum the absolute triangle areas. A fan across the shoulder corners
  // would double-cover part of the water or extend into the pavement.
  let area=0;
  for(let i=0;i<ni;i+=3){
    const [a,b,c]=[I[i]*3,I[i+1]*3,I[i+2]*3];
    area+=Math.abs((P[b]-P[a])*(P[c+2]-P[a+2])-(P[c]-P[a])*(P[b+2]-P[a+2]))/2;
  }
  assert.ok(Math.abs(area-(3.72*(27.1-10.95)+6*1.33**2*Math.sin(Math.PI/12)))<.002);
  walls.forEach((w,i)=>assert.deepEqual(w.slice(2),walls[(i+1)%walls.length].slice(0,2)));
  assert.equal(slabs.length,5);
  // Each wing has one flat panel, one tile support and six diamonds.
  const stone=batches.plain,k=Math.SQRT1_2;
  const local=i=>{
    const [x,y,z]=stone.P.subarray(i*3,i*3+3);
    return [(x+z-1357)*k,(x-z+233)*k,y-level-.46];
  };
  const head=stone.nv-96;
  for(let j=0;j<8;j++){
    const [d,u,y]=local(head+j);
    assert.ok(Math.abs(d-(j<4?12.167:12.413))<.0001);
    assert.ok(Math.abs(u)<.18&&y>.865&&y<1.14);
  }
  // Look across each wing. Its inner end meets the pier without
  // an air gap and the visible wall continues under the waterline.
  for(const start of [head+8,head+20]){
    const [d,u,y]=local(start),[,v,h]=local(start+2);
    assert.ok(d<11.837&&d>11.83&&Math.min(Math.abs(u),Math.abs(v))<slabs[0][4]/2&&Math.max(Math.abs(u),Math.abs(v))>1.8);
    assert.ok(y<0&&Math.abs(h-.635)<.001);
    assert.ok(stone.C[start*4]>stone.C[(start+2)*4]);
    // Check both triangles on all three faces before Buf.orient().
    const vertex=i=>new Vector3().fromArray(stone.P,3*i);
    for(let j=start*1.5;j<start*1.5+18;j+=3){
      const [a,b,c]=stone.I.subarray(j,j+3);
      const n=new Vector3().fromArray(stone.N,4*a);
      assert.ok(vertex(b).sub(vertex(a)).cross(vertex(c).sub(vertex(a))).dot(n)>0);
    }
  }
  for(let side=0;side<2;side++){
    const start=stone.nv-64+side*32;
    for(let j=0;j<32;j++){
      const [d,u,y]=local(start+j);
      assert.ok(Math.abs(d-(j<4?12.167:j<8?11.837:11.841))<.0001);
      assert.equal(Math.sign(u),side?1:-1);
      if(j<4)assert.ok(Math.abs(u)<.7&&y>.91&&y<1.33);
      else if(j<8)assert.ok(Math.abs(y+.06)<.001||Math.abs(y-.21)<.001);
      else assert.ok(Math.abs(u)>.73&&Math.abs(u)<1.695&&y>.028&&y<.178);
    }
  }
  assert.deepEqual([slabs[0][1],slabs[0][3]],plazaPoint(11.5,0));
  assert.ok(slabs[0][2]+slabs[0][5]>level+1.7);
  assert.equal(metal.length,2);
  for(const [,x,,z] of metal)assert.deepEqual([x,z],plazaPoint(20.3,0));
});

test('the three walkers and their sidesteps clear the coping and stay on the plaza for a whole lap',async()=>{
  const {estateWalkers}=await import('../estate-life.js');
  const {positionOnPath}=await import('../campus-life.js');
  const paths=estateWalkers(W.D,c=>c).map(o=>o.path).filter(p=>p.area==='lake');
  assert.equal(paths.length,3);
  const period=2*paths[0].half/paths[0].speed;
  let clearance=Infinity;
  for(let j=0;j<=720;j++){
    const t=j*period/720,seen=[];
    for(const path of paths){
      const {x,z,h}=positionOnPath(path,t,{}),next=positionOnPath(path,t+.001,{});
      nearHeading(next.x-x,next.z-z,h);
      for(const [X,Z] of seen)assert.ok(Math.hypot(x-X,z-Z)>1.9);
      seen.push([x,z]);
      for(const d of [-.41,0,.41]){
        const u=x+d*Math.cos(h),v=z-d*Math.sin(h);
        assert.ok(onLakePlaza(u,v)&&!onPier(u,v));
        for(const w of models[0].walls)clearance=Math.min(clearance,seg(u,v,w,w.slice(2))[0]);
      }
    }
  }
  assert.ok(clearance>.38,'minimum distance from stone rim '+clearance);
  function nearHeading(x,z,h){
    assert.ok(Math.abs(x-.00113*Math.sin(h))<1e-6&&Math.abs(z-.00113*Math.cos(h))<1e-6);
  }
});

test('shared paving rows keep the panel diagonals and sharp edge bands',()=>{
  for(const {batches:{pave}} of models){
    assert.equal(pave.ni,864*6);
    const colours=new Set(),used=new Set(),edge=new Set(),{P}=pave;
    let sill=0;
    for(let i=0;i<pave.ni;i+=6){
      const [a,b,c,A,C,d]=pave.I.subarray(i,i+6);
      assert.equal(a,A);
      assert.equal(c,C);
      const tint=j=>pave.C.subarray(j*4,j*4+3).join();
      colours.add(tint(a));
      for(const [x,y,z] of [[a,b,c],[a,c,d]]){
        const i=x*3,j=y*3,k=z*3;
        assert.ok((P[j+2]-P[i+2])*(P[k]-P[i])>(P[j]-P[i])*(P[k+2]-P[i+2]));
      }
      const stations=[a,b,c,d].map(j=>plazaStation(P[3*j],P[3*j+2])[0]);
      if(Math.max(...stations)>40.3){
        assert.ok(Math.abs(Math.min(...stations)-39.83)<.0001);
        edge.add(tint(a));
        sill++;
      }
      for(const j of [a,b,c,d]){
        assert.equal(tint(j),tint(a));
        used.add(j);
      }
    }
    assert.equal(sill,12);
    assert.equal(edge.size,1);
    assert.equal(colours.size,4);
    assert.equal(used.size,pave.nv);
  }
});

test('the stepped foot follows the pool inside every collision edge and ends below the arch paving',()=>{
  const batches={},walls=[];
  lakePlaza({...W,mats:{},walls,buf:m=>batches[m]??=new W.Buf(),box(){},cyl(){}},level);
  const {P,nv,ni}=batches.plain;
  assert.equal(ni/3,720);
  const foot=[];
  for(let i=0;i<nv;i+=4){
    const [x,y,z,X,Y,Z]=P.subarray(3*i,3*i+6);
    if(Math.abs(y-level-.46+.52)>.0001)continue;
    const [a,b,c,d]=walls[foot.length],len=Math.hypot(c-a,d-b);
    for(const [u,v] of [[x,z],[X,Z]]){
      // Signed distance from the coping, positive towards the water.
      assert.ok(Math.abs(((v-b)*(a-c)+(u-a)*(d-b))/len-.006)<.0001);
      const [station,offset]=plazaStation(u,v),[U,V]=plazaPoint(station,offset);
      assert.ok(Math.hypot(U-u,V-v)<1e-9);
      const floor=W.ground(u,v)+lakePlazaLift(u,v,W.ground,level);
      assert.ok(floor>y);
      if(station>26)assert.ok(floor<level+.46-.217);
      else assert.ok(floor>level+.46-.186);
    }
    assert.equal(Y,y);
    foot.push([x,z]);
  }
  assert.equal(foot.length,walls.length-1);
});
