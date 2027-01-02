import test from 'node:test';
import assert from 'node:assert/strict';
import data from '../data/world.json' with {type:'json'};
import * as W from '../world.js';
import {campusLayout} from '../campus-layout.js';
import {academyModel,academyWall,academyMap,academyBlocked,academyLift,poolTrees,poolWalls,approachWidth} from '../academy-site.js';
import {walkingJoints} from '../academy-paving.js';
import {makeAcademyHall,academyBlock} from '../academy-hall.js';
import {makeSchoolPool} from '../school-pool.js';
import {ShapeUtils,Vector2} from '../lib/three.module.min.js';

const before=campusLayout(data),ids=[765,766,767,5773,5774,5775,5776,5777,5778,5779];
const snapshot=JSON.stringify(ids.map(i=>before.buildings[i]));
const current=academyModel(before);
W.setData(data);
W.prepRoads();
const ring=id=>W.pts(current.buildings[id][4]);
const close=(a,b)=>Math.abs(a-b)<1e-6;

test('academy replaces matching school geometry once and preserves the comparison baseline',()=>{
  assert.equal(academyModel(data),data); // Needs the initial two-court campus overlay.
  assert.equal(academyModel(current),current);
  assert.deepEqual([...current.academy.old.keys()].sort((a,b)=>a-b),ids);
  assert.equal(JSON.stringify(ids.map(i=>before.buildings[i])),snapshot);
  assert.equal(current.academy.pools,before.pools);
  assert.equal(current.buildings.length,before.buildings.length);
  before.buildings.forEach((b,i)=>{
    if(ids.includes(i)){
      assert.equal(current.academy.old.get(i),b);
      assert.deepEqual(current.buildings[i],W.D.buildings[i]);
    }else assert.equal(current.buildings[i],b);
  });
  assert.deepEqual([767,5776].map(id=>current.buildings[id][1]),[3,6]);
  assert.deepEqual([767,5776].map(id=>current.academy.old.get(id)[1]),[4,5]);
  assert.equal(current.buildings[5773][1],6);
  assert.equal(current.buildings[5774][1],6);
  assert.equal(current.buildings[5774][5],2);
  assert.ok(academyMap.decks.some(p=>W.inside(p,257.55,-373.95)));
  assert.ok(academyMap.decks.some(p=>W.inside(p,281.5,-326.5)&&W.inside(p,333,-310)));
  assert.equal(current.buildings[5775][1],6);
  assert.equal(current.buildings[5775][5],2);
  assert.ok(academyBlocked({x:355,z:-230,k:0}));
  assert.ok(!academyBlocked({x:355,z:-230,k:4}));
  assert.ok(!academyBlocked({x:240,z:-230,k:0}));
});

test('changed outlines, floors, access ways or swimming pool disable the whole replacement',()=>{
  for(const [key,indices,pos] of [['buildings',ids,4],['roads',[192,409,408,581,582,583,584],5]]){
    for(const i of indices){
      const record=before[key][i],stale={...before,[key]:before[key].slice()};
      const variants=[null,record.with(pos,record[pos].with(0,record[pos][0]+1))];
      if(key==='buildings')variants.push(record.with(0,1),record.with(1,record[1]+1));
      for(const change of variants){
        stale[key][i]=change;
        assert.ok(academyModel(stale)===stale,key+' '+i);
      }
    }
  }
  const stale={...before,pools:before.pools.filter(p=>p[0]!==346)};
  assert.equal(academyModel(stale),stale);
});

const turn=([x,z],[u,v],[X,Z])=>(u-x)*(Z-z)-(v-z)*(X-x);
function intersects(a,b,c,d){
  for(const axis of [0,1]){
    const x=a[axis],y=b[axis],u=c[axis],v=d[axis];
    if(Math.max(x,y)<Math.min(u,v)||Math.max(u,v)<Math.min(x,y))return false;
  }
  return turn(a,b,c)*turn(a,b,d)<=0&&turn(c,d,a)*turn(c,d,b)<=0;
}

test('school outlines are simple polygons with triangulatable roofs and navigable perimeter clearance',()=>{
  for(const id of ids){
    const p=ring(id),n=p.length;
    for(let i=0;i<n;i++){
      const a=p[i],b=p[(i+1)%n];
      assert.ok(Math.hypot(b[0]-a[0],b[1]-a[1])>.15);
      assert.ok(W.roadGap(...a)>1);
      for(let j=i+2;j<n;j++){
        if(i===0&&j===n-1)continue;
        assert.ok(!intersects(a,b,p[j],p[(j+1)%n]),id+' edges '+i+', '+j);
      }
    }
    const contour=p.map(q=>new Vector2(...q));
    const faces=ShapeUtils.triangulateShape(contour,[]);
    const area=faces.reduce((sum,[a,b,c])=>sum+Math.abs(turn(p[a],p[b],p[c]))/2,0);
    assert.ok(close(area,Math.abs(ShapeUtils.area(contour))),id+' roof area');
  }
});

test('the new courts and the existing interior voids have open centres and narrow cuts',()=>{
  // Each join is 20 cm across. Check that the two sides remain solid.
  for(const [i,x,z,u,v,dx,dz] of [
    [765,370,44,350,42.1,0,.17],
    [766,282,6,267,5.6,0,.17],[766,282,23,262,23.1,0,.17],[766,282,42,267,41.5,0,.17],
    [767,308,-101,290,-105.4,0,.17],[767,305,-86,287,-86.9,0,.17],
    [5774,304,-345,304.5,-349.96,.17,0],[5775,366,-300,366,-285,.17,0],
    [5776,307,-240,307.1,-208,.17,0]
  ]){
    const p=ring(i);
    assert.ok(!W.inside(p,x,z),i+' at '+[x,z]);
    assert.ok(!W.inside(p,u,v));
    for(const sign of [-1,1])assert.ok(W.inside(p,u+sign*dx,v+sign*dz));
  }
});

test('southwest dorm has two 10 m end courts and a wider central garden',()=>{
  const p=ring(766);
  for(const [z,L,R] of [[4,277.1,287.1],[21,264,301],[40,277.1,287.1]]){
    for(const x of [L-.05,R+.05])assert.ok(W.inside(p,x,z));
    for(const x of [L+.05,(L+R)/2,R-.05])assert.ok(!W.inside(p,x,z));
  }
  for(const z of [0,36.5])for(const x of [277.2,287]){
    for(const offset of [-.05,10.05])assert.ok(W.inside(p,x,z+offset));
    for(const offset of [.05,9.95])assert.ok(!W.inside(p,x,z+offset));
  }
});

// Replicate the terrain sampling and 3.6 m school floor height used by world.js.
function top(academy){
  const p=ring(academy);
  let lo=-Infinity;
  p.forEach(([x,z],i)=>{
    const [u,v]=p[(i+1)%p.length],n=Math.ceil(Math.hypot(u-x,v-z)/2);
    for(let j=0;j<n;j++)lo=Math.max(lo,W.ground(x+(u-x)*j/n,z+(v-z)*j/n)+.25);
  });
  const floors=current.buildings[academy][1];
  return {academy,p,lo,floors,top:lo+floors*3.6+1};
}
function fixture(){
  const boxes=[],planes=[],signs=[],solids=[],patches=[],cylinders=[];
  const cutouts=[];
  const ctx={fillText(){},clearRect:(...a)=>cutouts.push(a),fillRect(...rect){assert.ok(rect.every(Number.isFinite))}};
  const env={lin:W.lin,ground:W.ground,walls:[],mats:{},waterMat:{normalMap:{}},
    cv:(w,h)=>[{width:w,height:h},ctx],tx:c=>c,tops:ids.map(top),
    box:(...args)=>boxes.push(args),cyl:(...args)=>cylinders.push(args),
    solid:(...args)=>solids.push(args),sign:(...args)=>signs.push(args),
    buf:m=>({quad:(...q)=>planes.push([m,...q])}),
    patch(x,z,X,Z,px,draw,y){draw(ctx,X-x,Z-z);patches.push([x,z,X,Z,y])}};
  return {env,boxes,planes,signs,solids,patches,cylinders,cutouts};
}

function geometryChecks({boxes,planes,solids,cylinders}){
  for(const [,x,y,z,w,h,d,,...angles] of boxes){
    assert.ok([x,y,z,w,h,d,...angles].every(Number.isFinite)&&Math.min(w,h,d)>0);
    assert.ok(W.roadGap(x,z)>.5);
  }
  for(const [,x,y,z,r,h] of cylinders)assert.ok([x,y,z,r,h].every(Number.isFinite)&&Math.min(r,h)>0);
  for(const [m,...q] of planes){
    // Vertex shade can be supplied without the optional wall ID.
    assert.ok(q.slice(0,7).flat(2).every(Number.isFinite),m);
    if(q[7]!==undefined)assert.ok(Number.isFinite(q[7]),m);
    if(q[8]!==undefined&&q[8]!==0){
      assert.equal(q[8].length,4,m);
      assert.ok(q[8].every(Number.isFinite),m);
    }
    assert.ok(close(Math.hypot(...q[4]),1));
  }
  for(const a of solids)assert.ok(a.every(Number.isFinite)&&Math.min(a[2],a[3])>0);
}

test('vault closes on the hall and window bays sit on the selected facades',()=>{
  const f=fixture();
  makeAcademyHall(f.env);
  geometryChecks(f);
  const roof=f.planes.filter(([m,a,b,c,d,n])=>m==='white'&&n[1]>.9&&Math.abs(c[0]-a[0])>40);
  const hall=top(5773);
  assert.ok(roof.length>=12);
  for(let i=1;i<roof.length;i++){
    assert.ok(roof[i][1].every((v,k)=>close(v,roof[i-1][2][k])));
    assert.ok(roof[i][4].every((v,k)=>close(v,roof[i-1][3][k])));
  }
  assert.ok(close(roof[0][1][1],roof.at(-1)[2][1]));
  assert.ok(roof[0][1][1]>=hall.top&&Math.max(...roof.map(q=>q[1][1]))>hall.top+2);
  const windows=f.planes.filter(([m])=>m==='foyer'||m==='lobbyGlass');
  for(const [i,x,z,sx,sz] of [[5773,300,-397.4,0,-1],[5773,265,-374,-1,0],[5773,334.6,-374,1,0],
    [5776,277.2,-269,-1,0],[5776,335.4,-269,1,0]]){
    const p=ring(i);
    assert.ok(p.some((a,j)=>{
      const b=p[(j+1)%p.length];
      return Math.abs(turn(a,b,[x,z]))<1e-6&&(x-a[0])*(x-b[0])<=0&&(z-a[1])*(z-b[1])<=0&&academyWall(i,a,b);
    }));
    assert.ok(windows.some(([,a,b,c,d,n])=>close(n[0],sx)&&close(n[2],sz)&&
      Math.hypot((a[0]+c[0])/2-x,(a[2]+c[2])/2-z)<5));
  }
  const upper=top(5776);
  for(let j=0;j<upper.floors;j++){
    const sill=upper.lo+j*3.6+.86;
    for(const side of [-1,1])assert.ok(windows.some(([,a,,,d,n])=>close(n[0],side)&&
      Math.abs(a[2]+269)<4&&Math.abs(Math.min(a[1],d[1])-sill)<.2),'upper classroom '+(j+1)+' side '+side);
  }
  const [,x,y,z,angle,w]=f.signs.find(([text])=>String(text).includes('RECREATION'));
  assert.equal(angle,-Math.PI/2);
  assert.ok(close(z,-373.95)&&x<265);
  const backing=f.boxes.filter(([,X,Y,Z,W,H])=>Math.abs(z-Z)<.01&&Math.abs(x-X)<.7&&Y<y&&Y+H>y&&W>=w);
  assert.ok(backing.length>0);
  const gap=Math.min(...backing.map(b=>b[1]-b[6]/2))-x;
  assert.ok(gap>.001&&gap<.1,'lettering must clear the front of its fascia');
});

test('the three banks facing the track have clerestories and paired stair lights',()=>{
  const f=fixture();
  makeAcademyHall(f.env);
  const front=f.planes.filter(([m,a])=>m==='foyer'&&a[2]<-397.4);
  const centre=([,a,b])=>(a[0]+b[0])/2;
  const bays=front.filter(([,a,b])=>Math.abs(a[0]-b[0])>5);
  const stair=front.filter(([,a,b])=>Math.abs(a[0]-b[0])<1.2);
  assert.equal(bays.length,18);
  assert.equal(stair.length,24);
  for(const x of [288.15,299.8,311.45]){
    const panes=bays.filter(q=>close(centre(q),x)).sort((a,b)=>a[1][1]-b[1][1]);
    assert.equal(panes.length,6);
    assert.equal(new Set(panes.map(q=>q[7].join())).size,6);
    assert.ok(panes[5][3][1]-panes[5][1][1]<1.5);
    for(let i=1;i<6;i++)assert.ok(panes[i][1][1]>panes[i-1][3][1]);
  }
  const columns=new Set(stair.map(centre));
  assert.equal(columns.size,4);
  for(const x of columns)assert.equal(stair.filter(q=>close(x,centre(q))).length,6);
  const soffit=top(5773).top-1.03;
  for(const q of [...bays,...stair])assert.ok(q[3][1]<soffit);
});

test('four glazed banks span the two roofs, with a covered walk from the courts to the gallery',()=>{
  const f=fixture();
  f.env.canopyLamps=[];
  makeAcademyHall(f.env);
  const east=f.planes.filter(([m,a,b,c,d,n])=>m==='foyer'&&n[0]>.99&&a[0]>334.6&&
    a[0]<335.6&&a[2]<-327&&Math.abs(b[2]-a[2])>5);
  assert.equal(east.length,24);
  for(const z of [-378.85,-367.75,-356.65,-345.55])
    assert.equal(east.filter(([,a,b])=>close((a[2]+b[2])/2,z)).length,6);
  const supports=f.solids.filter(([x,z])=>x===338.82&&z<-337);
  assert.equal(supports.length,10);
  const lamps=f.env.canopyLamps.filter(p=>p.x===336.95);
  assert.equal(lamps.length,supports.length-1);
  for(const {h,z} of lamps){
    assert.ok(h>3.4&&h<4.9);
    assert.ok(f.solids.every(([x,v,w,d])=>Math.abs(z-v)>d/2+.36||Math.abs(336.96-x)>w/2+.36));
  }
  for(let z=-390;z<-337;z+=.15){
    assert.equal(academyLift(336.96,z,W.ground),.044);
    assert.ok(academyBlocked({x:336.96,z,k:0}));
    for(const x of [336.96,338])assert.ok(f.solids.every(([u,v,w,d])=>
      Math.abs(z-v)>d/2+.36||Math.abs(x-u)>w/2+.36),[x,z]);
  }
});

test('the paved route from the track keeps both walking and camera clearance',()=>{
  const f=fixture();
  makeAcademyHall(f.env);
  const walk=f.planes.filter(([m,a])=>m==='pave'&&a[0]===350&&a[2]>=-404&&a[2]<-388);
  assert.equal(walk.length,16);
  for(const [,a,b,c,d] of walk)for(const [x,y,z] of [a,b,c,d]){
    assert.ok(close(y,W.ground(x,z)+academyLift(x,z,W.ground)));
  }
  for(let z=-400;z<=-388;z+=.25)for(let x=350.5;x<=354.5;x+=.5){
    assert.ok(academyBlocked({x,z,k:2}));
    assert.ok(!f.solids.some(([X,Z,w,d])=>Math.abs(X-x)<w/2+.33&&Math.abs(Z-z)<d/2+.33));
  }
});

test('the trees beside the hall stand inside the hedges and clear the track',()=>{
  const f=fixture();
  f.env.mats.hallSpray={};
  f.env.rng=W.rng;
  makeAcademyHall(f.env);
  geometryChecks(f);
  // The rail posts of the exercise yard start further east, at x 358.
  const trees=f.cylinders.filter(([,x,,z])=>x<355&&z>-404&&z<-398);
  const palms=trees.filter(([,,,,r])=>r===.121);
  const collars=trees.filter(([,,,,r])=>r===.107);
  assert.equal(trees.length-palms.length-collars.length,9);
  assert.equal(palms.length,3);
  assert.equal(collars.length,3);
  for(const [,x,y,z,,h] of palms){
    assert.ok(x>315&&x<321&&h>7&&h<8);
    assert.ok(collars.some(([,X,Y,Z])=>x===X&&z===Z&&close(y+h-.51,Y)));
    const blades=f.planes.filter(([m,a])=>m==='hallSpray'&&Math.hypot(a[0]-x,a[2]-z)<.1&&close(a[1],y+h));
    assert.equal(blades.length,13);
  }
  for(const [,x,y,z,r,h] of trees){
    if(r!==.107)assert.ok(y<W.ground(x,z)&&h>(r===.121?7:8));
    assert.ok(f.solids.some(([a,b,w,d])=>Math.abs(x-a)+r<w/2&&Math.abs(z-b)+r<d/2));
  }
  const leaves=f.planes.filter(([m,a])=>m==='hallSpray'&&a[2]<-390);
  const east=f.planes.filter(([m,a])=>m==='hallSpray'&&a[2]>=-390);
  assert.ok(east.length>170);
  for(const [,a,b,c,d] of east)for(const [x,y,z] of [a,b,c,d]){
    assert.ok(x>258&&x<265&&y>30&&z>-366.9&&z<-351.5,[x,y,z].join());
  }
  assert.ok(leaves.length>500);
  for(const [,a,b,c,d] of leaves){
    for(const [,y,z] of [a,b,c,d])assert.ok(z>-404.5&&z<-397.4&&y>28);
  }
});

test('recreation steps connect the west forecourt to the centre of the glazed doors',()=>{
  const f=fixture(),z=-373.95;
  makeAcademyHall(f.env);
  const treads=f.boxes.filter(([m,x,y,v,w,h,d])=>m==='plain'&&close(v,z)&&close(d,12.644));
  assert.equal(treads.length,9);
  let last;
  for(const [,x,y,v,w,h] of treads){
    for(const u of [z-6.09,z,z+6.09])assert.ok(close(W.ground(x,u)+academyLift(x,u,W.ground),y+h));
    if(last)assert.ok(close(last-y-h,.14));
    last=y+h;
  }
  const height=x=>W.ground(x,z)+academyLift(x,z,W.ground);
  assert.ok(close(last-height(259.4),.14));
  for(let x=254;x<=264.1;x+=.055){
    assert.ok(f.solids.every(([u,v,w,d])=>Math.abs(x-u)>w/2+.33||Math.abs(z-v)>d/2+.33),String(x));
    assert.ok(height(x)>=height(x-.055)-.001&&height(x)-height(x-.055)<.141);
  }
});

test('the 50 metre water plane, start blocks and stepped stand share mapped footprints and collision coverage',()=>{
  const f=fixture(),plants=makeSchoolPool(f.env);
  geometryChecks(f);
  assert.deepEqual(plants,poolTrees);
  assert.deepEqual(academyMap.trees,poolTrees);
  assert.equal(plants.length,poolWalls.reduce((n,w)=>n+w[4],0));
  for(const [x,z,dx,dz,count] of poolWalls)for(let i=0;i<count;i++){
    const X=x+(i+.5)*dx,Z=z+(i+.5)*dz;
    assert.ok(plants.some(t=>t.k===(dz?1:0)&&(dx?close(t.x,X)&&t.z>Z:close(t.z,Z)&&t.x<X)&&
      Math.hypot(t.x-X,t.z-Z)<1.5));
  }
  assert.ok(plants.length>0&&plants.every(({x,z,s})=>Number.isFinite(x+z+s)&&W.roadGap(x,z)>1));
  const pools=current.pools.filter(p=>p[0]>=340&&p[0]<380&&p[1]<-210&&p[1]>-270);
  assert.deepEqual(pools,[[345.8,-261,370.8,-211]]);
  const [[x,z,X,Z]]=pools;
  const water=f.planes.filter(q=>q[0]==='lapWater');
  assert.equal(water.length,1);
  const [,a,b,c,d,n]=water[0],y=a[1];
  assert.deepEqual([a,b,c,d],[[x,y,z],[x,y,Z],[X,y,Z],[X,y,z]]);
  assert.deepEqual(n,[0,1,0]);
  assert.equal(f.env.mats.lapWater.normalMap,f.env.waterMat.normalMap);
  const [u,v,U,V,lift]=f.patches.find(([u,v,U,V])=>u<x&&v<z&&U>X&&V>Z);
  const [[cx,cz,cw,cd]]=f.cutouts;
  assert.ok(u+cx<x&&v+cz<z&&u+cx+cw>X&&v+cz+cd>Z);
  assert.ok(cw<X-x+.5&&cd<Z-z+.5);
  assert.ok(academyMap.decks.some(p=>W.inside(p,360,-235)&&W.inside(p,380,-236)));
  for(const p of [a,b,c,d]){
    const gap=y-W.ground(p[0],p[2])-lift;
    assert.ok(gap>0&&gap<.1);
  }
  for(const end of [z,Z]){
    const starts=f.boxes.filter(([m,x0,y0,z0,w])=>m==='white'&&Math.abs(z0-end)<1&&y0>y+.35&&w>.5);
    assert.equal(starts.length,8);
    for(let i=0;i<8;i++)assert.ok(starts.some(q=>close(q[1],x+3.75+2.5*i)));
  }
  const stand=ring(5779);
  // Each of the 37 posts now meets the deck through a foot and a curb.
  const rail=f.boxes.filter(([,x,,z])=>x>374.5&&x<375&&z>=-257&&z<=-216);
  const posts=rail.filter(([m,,,,w,h])=>m==='metal'&&w<.1&&h>.8);
  assert.equal(posts.length,37);
  for(const [,px,py,pz,,height] of posts){
    const deck=W.ground(px,pz)+lift;
    const foot=rail.find(([m,x,,z,,,d])=>m==='plain'&&d<.2&&close(x,px)&&close(z,pz));
    assert.ok(foot&&Math.abs(foot[2]+foot[5]-py)<.005);
    const curb=rail.find(([m,x,,z,,,d])=>m==='plain'&&close(x,px)&&d>1&&Math.abs(z-pz)<=d/2);
    assert.ok(curb&&close(curb[2]+curb[5],foot[2]));
    assert.ok(curb[2]<=deck+.005&&py+height>deck+1);
  }
  const steps=f.boxes.filter(([,x0,y0,z0,w,h,d])=>W.inside(stand,x0,z0)&&y0<y&&d>=40&&w<1.4&&h>.6);
  assert.equal(steps.length,15);
  assert.ok(steps.at(-1)[5]>steps[0][5]+5);
  for(let i=1;i<steps.length;i++){
    assert.ok(steps[i][5]>steps[i-1][5]);
    assert.ok(steps[i][1]-steps[i-1][1]<=steps[i][4]+.01);
  }
  for(const [px,pz] of [[x,z],[X,Z],...stand]){
    assert.ok(px>=u&&px<=U&&pz>=v&&pz<=V);
    assert.ok(f.solids.some(([a,b,w,d])=>Math.abs(px-a)<=w/2&&Math.abs(pz-b)<=d/2));
  }
});

test('the small wing south of the stand has a recessed entry, stair lights and a clear passage',()=>{
  const t=top(5778),f=fixture();
  makeAcademyHall(f.env);
  assert.ok(t.p.every((a,j)=>academyWall(5778,a,t.p[(j+1)%t.p.length])));
  const roof=t.top-.95;
  const supports=f.boxes.filter(([m,x,y,z,w,h])=>m==='white'&&x>383&&y<t.top&&y+h>t.top);
  assert.equal(supports.length,2);
  assert.ok(supports.every(([,,y])=>y<=roof&&y>roof-.1));
  const panels=f.planes.filter(([m,a,b])=>m==='foyer'&&a[0]>390.8&&a[0]<391.5&&
    a[2]>=-214&&b[2]<=-193&&a[1]>t.lo);
  // 福荫路, 2 May 2017: no windows on this side, only louvred plant openings.
  assert.equal(panels.length,0);
  const louvres=f.boxes.filter(([m,x,y,z,w,h])=>m==='metal'&&Math.abs(x-391.045)<.001&&h>.6&&h<1.2);
  assert.equal(louvres.length,8);
  const lights=f.planes.filter(([m,a])=>m==='foyer'&&a[0]>382.5&&a[0]<383&&a[2]>-199&&a[2]<-195);
  assert.equal(lights.length,3); // two storeys in the same views
  const piers=f.solids.filter(([x,z])=>Math.abs(x-381.68)<.01&&z> -214&&z< -193);
  for(const x of [381.125,381.7,382.66]){
    const z=-208.03;
    const actual=W.ground(x,z)+academyLift(x,z,W.ground,null,t.lo);
    assert.ok(close(actual,t.lo+(x<381.29?-.13:.01)));
  }
  assert.equal(academyLift(380.9,-208.03,W.ground,null,t.lo),.079);
  assert.equal(piers.length,2);
  assert.ok(Math.abs(piers[1][1]-piers[0][1])-piers[0][3]>3);
});

test('hall, pool wing and both classroom elevations vary reflections while other glazing stays unchanged',()=>{
  const f=fixture();
  makeAcademyHall(f.env);
  const panes=f.planes.filter(([m])=>m==='foyer'||m==='lobbyGlass');
  const lookout=panes.filter(([m,a])=>m==='foyer'&&a[0]>400&&a[2]>-339&&a[2]<-335);
  // Four fixed windows and the smaller pane inset in the west door.
  assert.equal(lookout.length,5);
  const door=lookout.filter(([,a])=>close(a[0],400.723));
  assert.equal(door.length,1);
  assert.deepEqual(door[0][5],[-1,0,0]);
  assert.ok(close(door[0][2][2]-door[0][1][2],.696));
  const wing=panes.filter(([m,a])=>m==='foyer'&&a[0]>380&&a[0]<400);
  assert.equal(wing.length,15);
  const pool=panes.filter(([m,a,,,d,n])=>m==='foyer'&&n[0]===1&&a[0]>335.4&&a[0]<335.6&&
    a[2]>-272&&a[2]<-196&&d[1]>a[1]);
  assert.equal(pool.length,8*6);
  assert.equal(new Set(pool.map(q=>q[7].join())).size,pool.length);
  const west=panes.filter(([m,a,,,d,n])=>m==='foyer'&&n[0]===-1&&a[0]>276.8&&a[0]<277.2&&
    a[2]>-272&&a[2]<-196&&d[1]>a[1]);
  assert.equal(west.length,8*6);
  assert.equal(new Set(west.map(q=>q[7].join())).size,west.length);
  assert.equal(new Set(west.map(q=>q[6][0].join())).size,west.length);
  for(const q of panes){
    const [m,a,b,c,d,n,uv,col]=q;
    if(lookout.includes(q)){
      assert.deepEqual(uv,[[0,0],[1,0],[1,1],[0,1]]);
      assert.deepEqual(col,W.lin(q===door[0]?'#485959':n[0]===-1?'#4e6463':'#566968'));
      continue;
    }
    const courtFace=m==='foyer'&&n[0]>.99&&a[0]>334.6&&a[0]<335.6&&a[2]<-327;
    if(wing.includes(q)||pool.includes(q)||west.includes(q)||courtFace||(m==='foyer'&&a[2]<-350)){
      assert.ok(uv.flat().every(t=>t>.02&&t<.98),[a,uv].join());
      assert.ok(uv[0][1]<uv[2][1]&&Math.abs(uv[0][0]-uv[1][0])>.5);
    }else{
      assert.deepEqual(uv,[[0,0],[1,0],[1,1],[0,1]]);
      assert.deepEqual(col,[.78,.94,1]);
    }
  }
  assert.equal(wing.filter(([,a])=>a[0]>391).length,0);
});

test('riding from the pool deck to the wing follows the nosing and landing smoothly',()=>{
  const {lo}=top(5778);
  for(const z of [-209.35,-208.03,-206.7]){
    const y=x=>W.ground(x,z)+academyLift(x,z,W.ground,null,lo);
    assert.ok(close(y(380.9),W.ground(380.9,z)+.079));
    assert.ok(close(y(381.125),lo-.13));
    assert.ok(close(y(381.455),lo+.01));
    for(let i=0;i<180;i++){
      const x=380.9+i*.01,h=y(x+.01)-y(x);
      assert.ok(h>=-1e-6&&h<.007);
    }
  }
  assert.equal(academyLift(381.125,-208.03,W.ground,null,null),0);
  assert.equal(academyLift(381.125,-205,W.ground,null,lo),.079);
});

test('eight lanes, mounted grips and descending numbers on both sides and rear of each starting block',()=>{
  const f=fixture();
  const digits=[];
  const canvas=f.env.cv;
  f.env.cv=(w,h)=>{
    const pair=canvas(w,h);
    pair[1].fillText=(...args)=>digits.push(args);
    return pair;
  };
  makeSchoolPool(f.env);
  assert.deepEqual(digits.map(([j])=>j),[8,7,6,5,4,3,2,1]);
  for(const [j,[,x,y]] of digits.entries()){
    assert.equal(x,j*48+24);
    assert.ok(y>0&&y<40);
  }
  const labels=f.planes.filter(([m])=>m==='swimNumber');
  const pedestals=f.cylinders.filter(([, , , ,r,h])=>r===.102&&h===.361);
  const grips=f.boxes.filter(([, , , ,w,h,d])=>w===.468&&h===.038&&d===.041);
  assert.equal(labels.length,48);
  assert.equal(pedestals.length,16);
  assert.equal(grips.length,16);
  for(const [,x,,z] of pedestals){
    const i=Math.round((x-349.55)/2.5);
    const sides=labels.filter(([,a,b])=>Math.abs(a[0]-x)<.32&&close((a[2]+b[2])/2,z));
    const rear=labels.filter(([,a,b])=>close((a[0]+b[0])/2,x)&&Math.abs(a[2]-z)<.4);
    assert.deepEqual(sides.map(q=>q[5][0]),[-1,1]);
    assert.equal(rear.length,1);
    assert.ok(Math.sign(rear[0][5][2])===Math.sign(z+236));
    for(const q of [...sides,...rear])assert.deepEqual(q[6].map(p=>p[0]),[i/8,(i+1)/8,(i+1)/8,i/8]);
    assert.ok(grips.some(([,u,,v])=>u===x&&Math.abs(v-z)<.42&&Math.abs(v+236)<25));
  }
  // Both ends retain open routes to the poolside wing and the west aisle.
  for(const [x,z] of [[373.45,-216],[373.45,-249],[378,-209],[344,-232],[387.5,-247]]){
    assert.ok(f.solids.every(([u,v,w,d])=>Math.abs(x-u)>w/2+.39||Math.abs(z-v)>d/2+.39));
  }
  const masts=f.cylinders.filter(([, , , ,r,h])=>r===.126&&h>14);
  assert.equal(masts.length,2);
  for(const [,x,,z] of masts)assert.ok(f.solids.some(([u,v])=>x===u&&z===v));
});

test('S-shaped pool rails terminate in paired deck sockets and the lane paint reuses the water normals',()=>{
  const f=fixture();
  makeSchoolPool(f.env);
  geometryChecks(f);
  const rings=f.cylinders.filter(([m,,,,r,h])=>m==='metal'&&r===.064&&h===.018);
  assert.equal(rings.length,24);
  for(const [edge,s] of [[345.8,-1],[370.8,1]])for(const z of [-259.7,-236,-212.3]){
    for(const v of [z-.264,z+.264])for(const foot of [.192,.587])
      assert.ok(rings.some(([,u,,w])=>close(u,edge+s*foot)&&close(v,w)));
    const rail=f.planes.filter(([m,p])=>m==='metal'&&Math.abs(p[0]-edge)<.7&&Math.abs(p[2]-z)<.3);
    assert.ok(rail.some(([,p])=>(p[0]-edge)*s<-.1));
    assert.ok(rail.some(([,p])=>p[1]>W.ground(edge,z)+1));
  }
  const shader={vertexShader:'#include <uv_vertex>\n#include <begin_vertex>',
    fragmentShader:'#include <normal_fragment_maps>\n#include <lights_fragment_maps>'};
  f.env.mats.lapWater.onBeforeCompile(shader);
  assert.ok(shader.fragmentShader.includes('vec2(349.55,-236.)'));
  assert.ok(shader.fragmentShader.includes('2.50*clamp(floor(p.x/2.50+.5),0.,7.)'));
  assert.ok(shader.fragmentShader.includes('#include <normal_fragment_maps>'));
  assert.ok(shader.fragmentShader.includes('#include <lights_fragment_maps>'));
  // Four exposed step faces replace each six-face box. Count triangles
  // across all three primitives so either representation pays its cost.
  const triangles=f.planes.length*2+f.boxes.length*12+
    f.cylinders.reduce((total,[,,,,,,,segments=14])=>total+4*segments,0);
  assert.ok(triangles<22000,'pool and stand geometry: '+triangles);
});

test('the school accepts either surveyed winding, retaining altered shells',()=>{
  for(const i of [765,766,767,5773,5774,5775,5776,5777,5778,5779]){
    const t=top(i);
    assert.ok(academyBlock(t,current));
    assert.ok(academyBlock({...t,p:t.p.slice().reverse()},current));
    assert.ok(!academyBlock({...t,p:t.p.with(0,[t.p[0][0]+.01,t.p[0][1]])},current));
    assert.ok(!academyBlock({...t,floors:t.floors+1},current));
    assert.ok(!academyBlock(t,before));
  }
});

test('the north classroom walk narrows between the wings and stays clear of scattered trees',()=>{
  const f=fixture();
  makeAcademyHall(f.env);
  const bays=f.planes.filter(([m,a,b,c,d,n])=>m==='foyer'&&n[2]<-.9&&
    a[2]<-286&&a[2]>-293&&a[0]>279&&a[0]<334);
  assert.equal(bays.length,60);
  assert.equal(new Set(bays.map(([,a])=>a[1])).size,6);
  assert.ok(f.patches.some(([x,z,X,Z,y])=>x===281&&z===-309&&X===331&&Z===-284&&y===.045));
  for(const z of [-309,-303,-298,-292,-286]){
    assert.equal(academyLift(306.75,z,W.ground),.045);
    assert.ok(academyBlocked({x:306.75,z,k:0}));
  }
  for(const z of [-308.8,-307.75,-306.6]){
    for(let x=267;x<=331;x+=.5){
      const level=academyLift(x,z,W.ground);
      assert.ok(Math.abs(level-(.045+.103*Math.max(0,281-x)/14))<1e-6);
      assert.ok(academyBlocked({x,z,k:0}));
      assert.ok(f.solids.every(([u,v,w,d])=>Math.abs(x-u)>w/2+.35||Math.abs(z-v)>d/2+.35));
    }
  }
  assert.ok(approachWidth(-305)>approachWidth(-297));
  assert.equal(academyLift(355.8,-198.6,W.ground),.071);
});

test('paving shares one program but keeps separate joint dimensions and pre-existing paint',()=>{
  function surface(staggered,width){
    const material={customProgramCacheKey:()=> 'paint',onBeforeCompile(shader){shader.uniforms.paint={value:1}}};
    walkingJoints({material},width,20,.4,.5,staggered);
    const shader={uniforms:{},fragmentShader:'#include <color_fragment>'};
    material.onBeforeCompile(shader);
    assert.equal(shader.uniforms.paint.value,1);
    assert.match(shader.fragmentShader,/uniform vec3 schoolCourses/);
    assert.match(shader.fragmentShader,/#include <color_fragment>/);
    return [material.customProgramCacheKey(),shader.uniforms.schoolCourses.value];
  }
  const [key,a]=surface(false,40),[other,b]=surface(true,20);
  assert.equal(key,other);
  assert.notEqual(key,'paint');
  assert.deepEqual(a,[100,40,0]);
  assert.deepEqual(b,[50,40,.5]);
});

test('the west ramp and upper landing lead around the stair cheek to the main doors',()=>{
  const f=fixture();
  makeAcademyHall(f.env);
  const decks=f.planes.filter(([m,a,b,c,d,n])=>m==='plain'&&a[0]>=258.35&&a[0]<264&&a[2]<-380&&n[1]>.95);
  assert.equal(decks.length,4);
  const height=(x,z)=>W.ground(x,z)+academyLift(x,z,W.ground);
  const clear=(x,z)=>f.solids.every(([u,v,w,h])=>Math.abs(x-u)>w/2+.36||Math.abs(z-v)>h/2+.36);
  for(const [,a,b,c,d] of decks){
    assert.ok(Math.abs(b[1]-a[1])/(b[2]-a[2])<.081);
    for(let i=0;i<16;i++){
      const t=i/16,x=(a[0]+d[0])/2,z=a[2]+(b[2]-a[2])*t;
      assert.ok(close(height(x,z),a[1]+(b[1]-a[1])*t));
    }
  }
  const route=[[257.55,-373.95],[259.12,-373.95],[259.12,-393.43],[261.49,-393.43],
    [261.49,-382.61],[262.61,-382.61],[262.61,-373.95],[264.1,-373.95]];
  const base=height(...route[0]);
  let prev=base;
  for(let i=1;i<route.length;i++){
    const [x,z]=route[i-1],[X,Z]=route[i];
    for(let j=0;j<=200;j++){
      const u=x+(X-x)*j/200,v=z+(Z-z)*j/200,h=height(u,v);
      assert.ok(clear(u,v),[u,v].join());
      assert.ok(h>=prev-.00001&&h-prev<.01);
      prev=h;
    }
  }
  assert.ok(close(prev-height(259.12,-380.7),1.26));
  assert.ok(f.signs.some(([t,x,y,z,r,w,h,o])=>!t&&close(z,-373.95)&&y>base+5.42&&typeof o.draw==='function'));
});

test('the ridge, seams and hood banks sit on 5773 with the final pair of vents above 5774',()=>{
  const f=fixture(),h=top(5773);
  makeAcademyHall(f.env);
  const seams=f.planes.filter(([m,a,b,c,d,n])=>m==='white'&&n[1]>.9&&
    a[1]>h.top&&close(Math.abs(a[0]-d[0]),.108));
  assert.equal(seams.length,41*20);
  const hood=f.boxes.filter(([,x,y,z,w])=>close(w,1.184)&&y>h.top&&z<-350);
  assert.equal(hood.length,12);
  for(const [m,x,y,z] of hood)assert.ok(W.inside(h.p,x,z)&&close(y,h.top+.271));
  const ridge=f.boxes.find(([,x,y,z,w])=>close(w,47.07)&&close(z,-376));
  assert.ok(ridge&&ridge[2]>h.top+2.8);
  const flues=f.boxes.filter(([,x,y,z,w])=>close(w,1.15)&&close(y,h.top+5.67));
  assert.equal(flues.length,8);
  const corner=flues.filter(([,,y,z])=>z>-350.5);
  assert.equal(corner.length,2);
  assert.ok(corner.every(([,x,y,z])=>x>330&&W.inside(ring(5774),x,z)));
});

test('the Secondary crest faces the Gate 5 crossing above the clear lobby aisle',()=>{
  const f=fixture();
  makeAcademyHall(f.env);
  const axis=306.75;
  const [,x,y,z,yaw,w]=f.signs.find(([text])=>text==='SECONDARY');
  assert.ok(close(x,axis)&&yaw===Math.PI&&z<-291.5);
  const panel=f.boxes.find(([,a,b,c,d,h,e])=>a===x&&b<y&&b+h>y&&d>w&&c-e/2>z&&c-e/2<z+.05);
  assert.ok(panel);
  assert.ok(f.signs.some(([m,u,v,t,,,,opts])=>!m&&x===u&&z===t&&v>y&&typeof opts.draw==='function'));
  const clear=(u,v)=>f.solids.every(([a,b,d,e])=>Math.abs(a-u)>d/2+.36||Math.abs(b-v)>e/2+.36);
  for(let v=-310.4;v<=-284.49;v+=.072)for(const u of [axis-1,axis,axis+1])assert.ok(clear(u,v));
  for(let u=267;u<331;u+=.075)assert.ok(clear(u,-308.5));
  for(const s of [-1,1]){
    assert.ok(!clear(axis+s*6.54,-292.513));
    assert.ok(!clear(axis+s*1.966,-291.418));
    assert.ok(f.signs.some(([m,u,,t])=>m===(s===1?'中':'学')&&s*(u-x)>0&&t===z));
  }
});
