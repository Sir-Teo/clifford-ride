import test from 'node:test';
import assert from 'node:assert/strict';
import data from '../data/world.json' with {type:'json'};
import * as W from '../world.js';
import {roadIndex} from '../navigation.js';
import {cquBlocked,cquTrees} from '../cqu-parking.js';
import {bquBlocked,bquTrees} from '../bqu-parking.js';
import {northernSite} from '../north-landmarks.js';
import {fuhuaCourts,fuhuaFronts,fuhuaTrees,fuhuaWalk} from '../fuhua-courts.js';

W.setData(data);
W.prepRoads();
const {nearRoad}=roadIndex(W.roads);
const rows=fuhuaCourts(W),lift=fuhuaWalk(W);

test('福华路 skips the two short C rows and stops at the open lawn on the east',()=>{
  assert.deepEqual(rows.filter(r=>r.side<0).map(r=>r.n),[2,3,4,5,6,7,8,9,10,12,13,14,15,16,17,18,19,20,21]);
  assert.deepEqual(rows.filter(r=>r.side>0).map(r=>r.n),[1,2,3,4,5,6,7,8,9,10,11]);
  for(const {side,a,b,axis,north,south} of rows){
    assert.equal(north.side,-1);
    assert.equal(south.side,1);
    for(let z=a;z<b;z+=.2){
      assert.equal(lift(axis(z)+side*6.82,z),.26);
      assert.equal(lift(axis(z)+side*4,z),0);
    }
  }
  for(const [x,z] of W.roads[230].p)for(const d of [-7,7])assert.equal(lift(x+d,z),0);
  const moved={D:W.D,roads:W.roads.with(230,{...W.roads[230],p:W.roads[230].p.slice(1)})};
  assert.deepEqual(fuhuaCourts(moved),[]);
  assert.equal(fuhuaWalk(moved)(595.8,-22),0);
  assert.deepEqual(fuhuaCourts({roads:W.roads,D:{}}),[]);
});

test('the privet follows the grade, with space for the original lamps and trees at the street mouths',()=>{
  const items=data.items.map(([x,z,k])=>({x:x/10,z:z/10,k})).filter(t=>!cquBlocked(t)&&!bquBlocked(t));
  const lights=items.filter(t=>t.k===3),cars=items.filter(t=>t.k===4);
  fuhuaTrees(W,items);
  assert.deepEqual(items.filter(t=>t.k===3),lights);
  assert.deepEqual(items.filter(t=>t.k===4),cars);
  const trunks=items.filter(t=>t.stretch);
  assert.equal(trunks.length,119);
  const others=[...items.filter(t=>t.k<=1&&!t.stretch),...bquTrees(),...cquTrees()]
    .filter(t=>t.x>588&&t.x<614);
  for(const t of trunks){
    const d=p=>Math.hypot(p.x-t.x,p.z-t.z);
    const {r,e}=nearRoad(t.x,t.z);
    assert.equal(r.i,230);
    // North of 七街 the trees stand with the hedge behind the footway.
    const back=rows.some(q=>q.side<0&&q.n<=5&&t.z>q.a&&t.z<q.b&&t.x<q.axis(t.z));
    assert.ok(Math.abs(e-(back?2.35:.56))<.001);
    assert.ok(trunks.every(p=>p===t||d(p)>4.3),"pair");
    assert.ok(others.every(p=>d(p)>(p.lean||p.k===2?2.4:3.75)));
    assert.ok(lights.every(p=>d(p)>1.5),"lamp");
  }
});

for(const compact of [true,false])test((compact?'compact':'full')+' · C gable fittings sit on their shelves and the corner remains open',()=>{
  const walls=[],fits=[],boxes=[],signs=[],bufs={};
  const site={...W,details:null,walls,fits,buf:k=>bufs[k]??=new W.Buf(),
    box:(...p)=>boxes.push(p),sign:(...p)=>signs.push(p),cyl(){},solid(){}};
  fuhuaFronts(compact?northernSite(site):site);
  assert.equal(walls.length,139);
  for(const [x,z,X,Z] of walls)for(let j=0;j<=60;j++){
    const {e}=nearRoad(x+(X-x)*j/60,z+(Z-z)*j/60);
    assert.ok(e>.3,[x,z,X,Z,e].join());
  }
  const {P,nv}=bufs.hedge;
  for(let i=0;i<nv*3;i+=3){
    const h=P[i+1]-W.ground(P[i],P[i+2]);
    assert.ok(h>.119&&h<.87);
  }
  const pair=fits.filter(([,x,,z])=>x>595&&x<596&&Math.abs(z-194.126)<1);
  assert.equal(pair.length,2);
  assert.equal(fits.length-pair.length,29);
  for(const {n,a,b,axis,north,south} of rows.filter(r=>r.side<0&&r.n>=18&&r.n<=20)){
    const x=axis((a+b)/2)-7.32;
    const spans=boxes.filter(([m,X,,z,w])=>m==='metal'&&Math.abs(X-x)<.03&&w===.046&&z>a&&z<b);
    assert.equal(spans.length,11,'bars on C strip '+n);
    for(const [,X,y,z,w,h] of spans){
      assert.ok(X+w/2<axis(z)-7.29);
      assert.ok(y-Math.max(north.base,south.base)>=3&&h>.7&&h<1.5);
    }
  }
  for(const [k,x,y,z,angle] of fits){
    assert.equal(k,3);
    assert.equal(angle,Math.PI/2);
    assert.ok(boxes.some(([,X,Y,Z,,h])=>Z===z&&Math.abs(X-x-.238)<.001&&Math.abs(Y+h-y+.35)<.001));
  }
  assert.equal(signs.length,4);
  assert.equal(signs.filter(s=>s[4]===Math.PI&&s[7].streetPlate).length,3);
  assert.ok(signs.some(s=>s[4]===Math.PI/2&&s[7].streetPlate&&s[3]===-376.35));
  if(compact)assert.ok(signs.every(s=>s[7].pixelsPerMetre>=150));
});

test('the Seventh Street booth keeps the pavement open between the two C rows',()=>{
  const walls=[],signs=[],parts=[],items=[];
  const save=(...q)=>parts.push(q);
  const site={...W,walls,fits:[],buf:()=>new W.Buf(),box:save,cyl:save,sign:(...q)=>signs.push(q),solid(){}};
  fuhuaFronts(site);
  fuhuaTrees(W,items);
  const bikes=items.filter(t=>t.k===5);
  assert.equal(bikes.length,2);
  for(const t of bikes){
    assert.ok(nearRoad(t.x,t.z).e>1.5);
    assert.ok(cquTrees().every(p=>p.k!==0||Math.hypot(p.x-t.x,p.z-t.z)>1.08));
  }
  assert.ok(parts.filter(([,x,,z])=>x>590&&x<596&&z> -369&&z< -365).length<75);
  const blade=signs.find(([,x,,z])=>x<593&&z> -366&&z< -365);
  const words=[];
  blade[7].draw({strokeRect(){},fillText:t=>words.push(t)},240,84);
  assert.ok(words.includes('C  第七街'));
  // Person with a 0.38 m radius following the pavement past the booth
  // and the paired circular signs towards the next row.
  for(let z=-384;z<=-361;z+=.1)for(const [x,a,X,b] of walls){
    const u=X-x,v=b-a;
    const t=Math.max(0,Math.min(1,((595.46-x)*u+(z-a)*v)/(u*u+v*v||1)));
    assert.ok(Math.hypot(595.46-x-t*u,z-a-t*v)>.38);
  }
});

test('the shrub by 绿怡南路 stays in the narrow bed beside the walking strip',()=>{
  const shrub={x:597.7,z:80.2,k:2,s:1.02};
  const items=[shrub];
  fuhuaTrees(W,items);
  assert.ok(items.includes(shrub));
  assert.ok(shrub.x-shrub.s>=595.3&&shrub.x+shrub.s<=596.6);
  assert.ok(nearRoad(shrub.x,shrub.z).e>2.1);
});

test('Seventh Street pressed panels and offset roof beacon stay inside the existing booth',async()=>{
  const {seventhBooth,seventhCorner}=await import('../fuhua-seventh.js');
  const mesh=new W.Buf(),posts=[],walls=[];
  seventhBooth({...W,buf:()=>mesh,box(){},cyl:(...p)=>posts.push(p),sign(){},walls},rows.find(seventhCorner));
  assert.equal(walls.length,6);
  assert.equal(mesh.ni,23*6);
  const x=593.93,z=-367.25,y=W.ground(x,z)+.16;
  const h=[];
  for(let j=0;j<mesh.nv;j++){
    const [X,Y,Z]=mesh.P.subarray(j*3,j*3+3);
    assert.ok(Math.max(Math.abs(X-x),Math.abs(Z-z))<.826);
    if(Math.abs(Z-z+.749)<.001)h.push(Y-y);
  }
  assert.equal(h.length,8);
  assert.ok(h.every(v=>v>.123&&v<.341||v>.439&&v<.657));
  const [,X,Y,Z,r,H]=posts.find(p=>p[6]==='#bf2736');
  assert.ok(X<x&&Z>z&&Math.max(Math.abs(X-x),Math.abs(Z-z))+r<.693);
  assert.ok(Y>y+2.36&&Y+H<y+2.52);
});

test('eight southern C footway ends descend to grade clear of both vehicle lanes',()=>{
  const ends=[];
  const pave=new W.Buf();
  fuhuaFronts({...W,details:null,walls:[],fits:[],buf:m=>m==="lane"?pave:new W.Buf(),
    box(){},sign(){},cyl(){},solid(){}});
  for(let i=0;i<pave.nv;i+=4){
    if(pave.N[i*4+1]<120||Math.abs(pave.N[i*4+2])<15)continue;
    const p=Array.from({length:4},(_,j)=>Array.from(pave.P.slice((i+j)*3,(i+j)*3+3)));
    if(p[0][2]<136||p[0][0]>598)continue;
    for(const [j,[x,y,z]] of p.entries()){
      assert.ok(Math.abs(y-W.ground(x,z)-(j<2?0:.26))<.001);
      assert.ok(nearRoad(x,z).e>1.5);
    }
    ends.push(p[3][2]);
  }
  assert.equal(ends.length,8);
  for(const {side,n,a,b,axis} of rows)for(const [z,sign] of [[a,-1],[b,1]]){
    const tapered=side<0&&n>=18;
    if(tapered)assert.ok(ends.some(v=>Math.abs(v-z)<.001));
    for(let i=1;i<=18;i++){
      const Z=z+sign*i/10;
      const actual=lift(axis(Z)+side*6.82,Z);
      assert.ok(Math.abs(actual-(tapered?.26*Math.max(0,1-i/17):0))<1e-6);
    }
  }
});
