import test from 'node:test';
import assert from 'node:assert/strict';
import data from '../data/world.json' with {type:'json'};
import * as W from '../world.js';
import {roadIndex} from '../navigation.js';
import {cquBlocked,cquTrees,cquCars} from '../cqu-parking.js';
import {equBlocked,equCars} from '../equ-parking.js';
import {equGardens} from '../equ-gardens.js';
import {equPaths} from '../equ-paths.js';
import {northernSite} from '../north-landmarks.js';
import {fuyinWalks} from '../tools/pages/fuyin-walks.mjs';
import {fuyinRoad} from '../fuyin-road.js';

W.setData(data);
W.prepRoads();
const {nearRoad}=roadIndex(W.roads);
const {sites}=W.D.equ,paths=equPaths(sites,W.ground,W.roads);
const cars=equCars(sites,W.ground,W.roads,paths);
const old=data.items.map(([X,Z,k])=>({x:X/10,z:Z/10,k})).filter(t=>!equBlocked(t)&&!cquBlocked(t));
const others=[...old,...cquTrees(),...cquCars(),...cars,...equGardens(sites,W.ground,W.roads,cars,paths)]
  .filter(t=>t.x>395&&t.x<430&&t.k!==2);

function build(compact){
  const signs=[],boxes=[],solids=[],walls=[],fits=[],buffers={};
  const site={...W,cyl(){},sign:(...p)=>signs.push(p),details:null,walls,fits,box:(...p)=>boxes.push(p),
    solid:(...p)=>solids.push(p),buf:m=>buffers[m]??=new W.Buf()};
  const trees=fuyinRoad(compact?northernSite(site):site);
  return {trees,boxes,solids,walls,fits,buffers,signs};
}

for(const mode of ['compact','full']){
  const {trees,boxes,solids,walls,fits,buffers,signs}=build(mode==='compact');
  test(mode+' · 福荫路 keeps all 21 blocks and the 翠湖居 paths accessible',()=>{
    assert.equal(walls.filter(([x])=>x>415).length,21);
    assert.equal(walls.filter(([x])=>x<415).length,3);
    for(const [x,z,X,Z] of walls)for(let i=0;i<=100;i++){
      const u=x+(X-x)*i/100,v=z+(Z-z)*i/100;
      assert.ok(nearRoad(u,v).e>2.1);
      assert.ok(paths.clear(u,v,.31));
    }
    assert.equal(trees.length,85);
    for(const t of trees){
      const {x,z}=t;
      assert.ok(nearRoad(x,z).e>2);
      assert.ok(paths.clear(x,z,.6));
      assert.ok(trees.every(p=>p===t||Math.hypot(p.x-x,p.z-z)>4.8));
      assert.ok(others.every(p=>Math.hypot(p.x-x,p.z-z)>(p.k<2?3:p.k===4?2.9:1)));
    }
  });

  test(mode+' · west-facing condensers land on the hoods above the C区 end windows',()=>{
    const sites=W.D.cqu.sites.filter(s=>s.first&&s.group===0);
    const shelves=boxes.filter(([m,,,,w,h,d])=>m==='plain'&&w===.48&&h===.086&&d===1.23);
    assert.equal(shelves.length,sites.reduce((n,s)=>n+s.floors,0));
    assert.equal(fits.length,57);
    for(const [k,x,y,z,ry] of fits){
      assert.equal(k,3);
      assert.equal(ry,-Math.PI/2);
      const site=sites.find(s=>Math.abs(s.p[0][1]+s.side*3.73-z)<.001);
      assert.ok(site&&Math.abs(site.p[0][0]-x-.009)<.001);
      assert.ok(y<site.base+3.12*site.floors);
      assert.ok(shelves.some(([,X,Y,Z])=>Math.abs(x-X)<.22&&Z===z&&Math.abs(y-Y-.441)<.001));
    }
  });

  test(mode+' · three paper layouts face the 福荫路 walk inside the existing frames',()=>{
    const {P,N,C,nv}=buffers.white;
    const frames=solids.filter(([x,,w])=>x===409.78&&w===.12);
    assert.equal(frames.length,3);
    const sheets=[0,0,0],purple=[];
    for(let i=0;i<nv;i+=4){
      const x=P[i*3],z=P[i*3+2];
      if(x<409.84||x>409.87||z<229||z>235)continue;
      const n=frames.findIndex(([,Z])=>Math.abs(z-Z)<.73);
      assert.ok(n>=0);
      const [X,Z]=frames[n],y=W.ground(X,Z);
      for(let k=i;k<i+4;k++){
        assert.equal(N[4*k],127);
        assert.ok(P[k*3]===x&&Math.abs(P[k*3+2]-Z)<.73);
        assert.ok(P[k*3+1]>y+.794&&P[k*3+1]<y+1.808);
      }
      sheets[n]++;
      if(C[4*i]>C[4*i+1]&&C[4*i+2]>C[4*i+1])purple.push(n);
    }
    assert.deepEqual(purple,[1]);
    assert.equal(new Set(sheets).size,3);
    assert.ok(sheets.every(count=>count>0&&count<40));
  });

  test(mode+' · one bin by the railings and two beside the hedge leave the walk open',()=>{
    const bins=solids.filter(([,,w,d])=>w===.48&&d===.47);
    assert.equal(bins.length,3);
    const [[x,z],[X,Z],[u,v]]=bins;
    assert.ok(x+.9<X&&X===u&&z<Z&&Z+.53<v);
    const {P,N,nv}=buffers.plain;
    for(const [x,z] of bins){
      assert.ok(x+.271<411.18-.6);
      let marks=0;
      for(let i=0;i<nv;i++){
        if(Math.abs(P[3*i]-x-.243)>.001||Math.abs(P[3*i+2]-z)>.15)continue;
        assert.equal(N[4*i],127);
        marks++;
      }
      assert.equal(marks,16);
    }
  });

  test(mode+' · map walkers and passing pairs clear the outer bin lids',()=>{
    const road=W.roads[9],west=fuyinWalks(road)[0].p;
    const lids=boxes.filter(([,x,,z,w])=>w===.542&&x>410&&z>251&&z<253);
    assert.equal(lids.length,2);
    for(const [,x,,z,w,,depth] of lids){
      for(const Z of [z-depth/2,z,z+depth/2]){
        const i=west.findIndex(([,v])=>v<=Z);
        const [[a,b],[u,v]]=west.slice(i-1,i+1);
        const mapX=a+(u-a)*(Z-b)/(v-b);
        const d=nearRoad(mapX,Z).at,{offset,turn}=cquWalk(9,d,-1);
        const [X,,tx,tz]=W.at(road,d);
        const inner=X+tz*(offset+turn)-Math.abs(tx)*.42;
        assert.ok(Math.min(inner,mapX-.4)>x+w/2+.25);
      }
    }
  });

  test(mode+' · five separate hips shelter the bench slabs above a continuous, sloping walk',()=>{
    const seats=solids.filter(([,,w])=>w===1.31);
    assert.equal(seats.length,5);
    const tile=buffers.tile;
    const fascia=boxes.find(([m,,,,w,,d])=>m==='plain'&&w===2.73&&d===5*w);
    const soffit=fascia[2],eaves=soffit+fascia[5];
    assert.equal(tile.nv,5*4*9);
    assert.equal(tile.ni,5*4*5*3);
    for(const [j,[x,z]] of seats.entries()){
      // Project each hip onto the plan. The trim must stop at the eaves
      // without covering the tile twice or leaving a slot at the peak.
      const vertex=i=>tile.P.subarray(3*tile.I[i],3*tile.I[i]+3);
      let area=0,peak=0;
      for(let i=j*60;i<(j+1)*60;i+=3){
        const [a,h,b]=vertex(i),[c,,d]=vertex(i+1),[u,,v]=vertex(i+2);
        const w=Math.max(Math.abs(a-x),Math.abs(b-z));
        assert.ok(w<=1.3651&&Math.abs(h-eaves-.68*(1-w/1.365))<.0001);
        peak=Math.max(peak,h);
        const twice=(b-d)*(u-a)+(c-a)*(v-b);
        assert.ok(twice<0);
        area-=twice/2;
      }
      assert.ok(Math.abs(area-2.73**2)<.0002);
      assert.ok(Math.abs(peak-eaves-.68)<.0001);
      let contact=0;
      const q=buffers.plain;
      for(let i=0;i<q.nv;i++){
        const [a,h,b]=q.P.subarray(i*3,i*3+3);
        if(Math.abs(Math.abs(a-x)-.205)>.0001||Math.abs(Math.abs(b-z)-.205)>.0001)continue;
        assert.ok(Math.abs(h-soffit)<.0001||Math.abs(h-W.ground(x,z)-.73)<.0001);
        contact++;
      }
      assert.equal(contact,16);
    }
    assert.equal(solids.filter(([,z])=>z>227&&z<260).length,11);
    const pair=solids.filter(([,z])=>z>260);
    assert.deepEqual(pair.map(a=>a.slice(0,2)),[[409.36,261.62],[408.99,262.54]]);
    assert.equal(signs.length,1);
    const [text,x,y,z,angle]=signs[0];
    assert.deepEqual(text,['巴士总站','禁止停车']);
    assert(x>409.36&&z<261.62&&y>W.ground(x,z)+1);
    assert(Math.sin(angle)>.8&&Math.cos(angle)<-.5);
    assert.equal(solids.filter(([,z])=>z<227).length,6);
    for(const [x,z,w,d] of solids){
      assert.ok(nearRoad(x+w/2,z).e>1.48);
      assert.ok(paths.clear(x,z,Math.max(w,d)/2));
    }
    for(const [x,z] of seats){
      const top=boxes.find(([,X,,Z,w])=>x===X&&z===Z&&w===1.31);
      assert.ok(Math.abs(top[2]+top[5]-W.ground(x,z)-.73)<.001);
    }
    const {P,nv}=buffers.pave;
    for(let i=0;i<nv*3;i+=3)assert.ok(Math.abs(P[i+1]-W.ground(P[i],P[i+2])-.27)<.001);
    assert.equal(nv,80);
  });
}

test('a shifted 福荫路 or missing terraces disable the fit',()=>{
  assert.deepEqual(fuyinRoad({roads:[]}),[]);
  assert.deepEqual(fuyinRoad({roads:W.roads,D:{}}),[]);
  const roads=W.roads.with(9,{...W.roads[9],p:W.roads[9].p.slice(1)});
  assert.deepEqual(fuyinRoad({roads,D:W.D}),[]);
});

import {cquWalk} from '../funing-walk.js';

const boundary=W.pts(W.D.estate[0]);
for(const i of [9,230])test('both walking lines stay inside Clifford along '+W.roads[i].n,()=>{
  for(const side of [-1,1]){
    let last;
    for(let d=0;d<W.roads[i].len;d+=.2){
      const lane=cquWalk(i,d,side);
      if(!lane)continue;
      const {offset,turn}=lane;
      assert(Math.abs((last??offset)-offset)<.1);
      last=offset;
      const [x,z,u,v]=W.at(W.roads[i],d);
      for(const k of [-1,1]){
        const t=side*offset+k*turn;
        assert(W.inside(boundary,x-v*t+u*k*.42,z+u*t+v*k*.42));
      }
    }
  }
});
