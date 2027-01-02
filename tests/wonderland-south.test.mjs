import {foodApronLift} from '../wonderland-food-apron.js';
import {drop,setDown,onTerrace} from '../wonderland-terrace.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import * as W from '../world.js';
import data from '../data/world.json' with {type:'json'};
import {shoppingCentre} from '../architecture.js';
import {streetElevation} from '../wonderland-front.js';
import {wonderlandSouth,blocksWonderlandSouth} from '../wonderland-south.js';
import {wonderCourtRing,openWonderCourt,wonderCourtLift} from '../wonderland-court.js';
import {mallPeople} from '../mall-people.js';
import {positionOnPath} from '../campus-life.js';
import {flowers,onPlaza} from '../wonderland-plaza.js';

W.setData(data);W.prepRoads();
const p=W.pts(data.buildings[925][4]),top=30.079+shoppingCentre.height;
const boxes=[],quads=[],signs=[],SHOPS=[],cylinders=[],solids=[],plants=[];
const hoops=new Map();
const items=wonderlandSouth({p,top},{
  Buf:W.Buf,details:{batch(m,x,z,Buffer,uv){
    assert.equal(m,'metal');
    const id=Math.floor(x/125)+'/'+Math.floor(z/125);
    if(!hoops.has(id))hoops.set(id,new Buffer(uv));
    return hoops.get(id);
  }},
  box:(...a)=>boxes.push(a),sign:(...a)=>signs.push(a),
  cyl:(...a)=>cylinders.push(a),solid:(...a)=>solids.push(a),
  buf:m=>({quad:(...a)=>quads.push([m,...a])}),ground:W.ground,lin:W.lin,SHOPS,plants
});

test('south wall takes over the bevel and the whole run opposite the field',()=>{
  assert.deepEqual(p.map((_,i)=>i).filter(streetElevation),[2,3,4,8]);
  const doors=quads.filter(([m,A])=>m==='streetWindow'&&!W.inside(p,A[0],A[2]));
  assert.equal(doors.length,35);
  const rooms=new Set();
  for(const [,A,B,C,D,N,uv] of doors){
    assert.ok(!W.inside(p,A[0],A[2]));
    assert.ok((B[0]-A[0])*N[2]-(B[2]-A[2])*N[0]>0);
    assert.ok(Math.abs(A[1]-W.ground(A[0],A[2]))<.46);
    const tile=Math.floor(uv[0][0]);
    rooms.add(tile);
    assert.ok(uv.every(([u,v])=>u>tile&&u<tile+1&&v>=0&&v<=1));
    assert.equal(D[1],C[1]);
  }
  assert.equal(rooms.size,8);
  assert.ok(doors[0][5][0]<-.68);
  assert.ok(doors.slice(1).every(d=>d[5][2]>.99));
  assert.ok(doors.at(-1)[2][0]>563.4);
});

test('signs and the square entrance fall in the photographed sequence',()=>{
  const find=name=>signs.find(([s])=>s===name)[1];
  // The café name stands left of the red panel, as in December 2022.
  assert.ok(find('McCafé')<find('麦当劳 McDonald’s')-3);
  assert.deepEqual([...SHOPS].sort((a,b)=>a[1]-b[1]).map(s=>s[0]),
    ['麦当劳 McDonald’s','渔町鲜生','72街','吴系包饺掂   WUU’S','霓裳茶舞','BURGER KING 汉堡王','客家班','江渔儿   酸菜鱼专门店']);
  assert.ok(Math.abs(find('麦当劳 McDonald’s')-273.1)<.3);
  assert.ok(Math.abs(find('祈福食街')-300.5)<.1);
  assert.ok(Math.abs(find('入口   ENTRY     ↓       ⑤')-312.5)<.1);
  assert.ok(Math.abs(find('72街')-299.5)<.1);
  assert.ok(Math.abs(find('霓裳茶舞')-381)<3);
});

test('south masonry and paving clear the bridge opening and road',()=>{
  for(const [,x,y,z,w,h,d,,yaw] of boxes){
    assert.ok([x,y,z,w,h,d,yaw].every(Number.isFinite));
    assert.ok(w>0&&h>0&&d>0);
    if(y+h>31.4&&y<36)assert.ok(x+w/2<350.3||x-w/2>355.7);
  }
  for(const [m,A,B,C,D,N,uv,tint] of quads){
    assert.ok([A,B,C,D,N,uv,tint].flat(2).every(Number.isFinite));
    if(m==='pave')for(const [x,y,z] of [A,B,C,D]){
      assert.ok(Math.abs(y-W.ground(x,z)-.098)<.001);
      assert.ok(W.roadGap(x,z)>(x<280?.04:1.3));
    }
  }
  // Check actual edges of the oriented rectangles. A bounding circle
  // would cross the road at each of the long, narrow rail panels.
  for(const [x,z,w,d,yaw=0] of solids)for(const i of [-.5,0,.5])for(const j of [-.5,.5]){
    const X=x+i*w*Math.cos(yaw)+j*d*Math.sin(yaw),Z=z-i*w*Math.sin(yaw)+j*d*Math.cos(yaw);
    assert.ok(W.roadGap(X,Z)>.9);
  }
  const railFaces=[...hoops.values()].reduce((sum,b)=>sum+b.ni/3,0);
  assert.ok(boxes.length*12+quads.length*2+railFaces<42000);
});

test('the pickup and delivery hoops share vertices within the original close-trim cells',()=>{
  let loops=0;
  for(const [cell,b] of hoops){
    assert.equal(b.U,null);
    assert.equal(b.nv%14,0);
    assert.equal(b.ni,b.nv/14*30);
    for(let j=0;j<b.nv;j+=14){
      const p=i=>[...b.P.subarray((j+i)*3,(j+i+1)*3)];
      const [x,y,z]=p(0);
      assert.equal(Math.floor(x/125)+'/'+Math.floor(z/125),cell);
      assert.deepEqual(p(9),p(10));
      assert.deepEqual(p(8),p(11));
      assert.ok(b.C[4*(j+10)]<b.C[4*j]);
      assert.ok(p(5)[1]-y>.8&&p(13)[0]>x+.175);
      const k=j/14*30;
      assert.ok(b.I.subarray(k,k+30).every(i=>i>=j&&i<j+14));
      loops++;
    }
  }
  assert.equal(loops,590);
});

test('the shop apron has openings in the avenue canopy, leaving lights and distant trees intact',()=>{
  // Small palms stand on the low roof behind the cornice.
  const roof=items.filter(t=>t.deckY),street=items.filter(t=>!t.deckY);
  assert.ok(roof.length===8&&roof.every(t=>onTerrace(t.x,t.z)&&W.inside(p,t.x,t.z)&&t.deckY<top-drop));
  assert.ok(street.filter(t=>t.k<3).every(t=>blocksWonderlandSouth(t)));
  assert.ok(plants.length>=street.filter(t=>t.k!==5).length*6&&plants.every(p=>p.flat().every(Number.isFinite)));
  assert.ok(cylinders.every(([,x,y,z,r,h])=>Number.isFinite(x+y+z)&&r>0&&h>0));
  assert.ok(!street.filter(t=>t.k<3).some(({x})=>x>294&&x<325||x>349&&x<360));
  assert.ok(blocksWonderlandSouth({x:313.5,z:-612.7,k:0}));
  assert.ok(!blocksWonderlandSouth({x:355.1,z:-615.9,k:3}));
  assert.ok(!blocksWonderlandSouth({x:313.5,z:-598,k:0}));
  assert.ok(!blocksWonderlandSouth({x:500,z:-617,k:0}));
  assert.ok(blocksWonderlandSouth({x:477,z:-617,k:0}));
});

test('across the school field two broad inserts alternate with narrower glazing',()=>{
  const openings=(a,b)=>quads.filter(([m,A,B])=>m==='storeUpper'&&A[0]>a&&B[0]<b)
    .map(([,A,B,C])=>({x:(A[0]+B[0])/2,w:B[0]-A[0],base:A[1],top:C[1]}));
  const west=openings(330,346),east=openings(427,442);
  assert.equal(west.length,4);
  assert.equal(east.length,2);
  assert.ok(west[0].w>west[1].w*1.5&&west[2].w>west[3].w*1.5);
  assert.ok(east[0].x-east[0].w/2>431);
  const boards=signs.filter(([t,x,y])=>!t&&x>330&&x<346&&y>33);
  assert.equal(boards.length,2);
  for(const [i,[,x,y,,,w,h]] of boards.entries()){
    const q=west[i*2];
    assert.ok(Math.abs(x-q.x)<.05&&w<q.w&&y-h/2>q.base&&y+h/2<q.top);
  }
  const tea=signs.find(([,x])=>x>422&&x<424);
  assert.ok(tea[5]/tea[6]>1.55&&tea[1]+tea[5]/2<427);
  assert.ok(Math.abs(tea[1]-openings(415,427)[1].x)<.05);
});

test('fan housings sit on both red caps and outside the apartments',()=>{
  const eaves=top-drop;
  const racks=boxes.filter(([m,x,y,z,w,h,d])=>m==='metal'&&y>eaves&&w>3&&h<.13&&d<1&&x>330);
  const cases=boxes.filter(([m,x,y,z,w,h])=>m==='metal'&&y>eaves&&h>.9&&w<2);
  assert.equal(racks.length,2);
  assert.deepEqual(racks.map(([,x,y,,w,h])=>cases.filter(([,a,b,,c])=>
    Math.abs(a-x)+c/2<w/2&&Math.abs(b-y-h)<1e-4).length),[3,4]);
  const towers=[931,932].map(i=>W.pts(data.buildings[i][4]));
  for(const [,x,,z,w,,d] of cases){
    for(const u of [x-w/2,x+w/2]){
      assert.ok(!W.inside(p,u,z-d/2));
      assert.ok(towers.every(t=>!W.inside(t,u,z-d/2)));
    }
  }
  const faces=quads.filter(([m,A])=>m==='white'&&A[1]>eaves&&A[0]>330);
  assert.ok(faces.length>100&&faces.every(([,A,B,C,D,N])=>N[2]>.99));
});

test('food street gate 5, parking and Wonder Park have distinct shaded openings',()=>{
  const sign=name=>signs.find(([s])=>s===name);
  const street=sign('祈福食街'),rear=sign('72街'),park=sign('动感乐园');
  assert.ok(street[3]-rear[3]>1.3&&street[2]-rear[2]>4.5);
  assert.ok(Math.abs(park[1]-477.5)<.1&&park[1]<sign('BURGER KING 汉堡王')[1]);
  for(const [x,z,w] of solids)if(x>308&&x<317)assert.ok(Math.abs(x-312.5)-w/2>3.3);
  assert.ok(!quads.some(([m,A,B])=>m==='streetWindow'&&B[0]>308&&A[0]<317));
  const bar=quads.filter(([m,A])=>m==='white'&&A[0]>309&&A[0]<316&&A[1]>29&&A[1]<30);
  assert.ok(bar.length>=14&&bar.every(([,A,B,C])=>C[0]>B[0]&&C[1]>A[1]));
  assert.equal(boxes.filter(([m,x,y,z,w,h])=>m==='metal'&&x>308&&x<317&&y>30&&h>4.5).length,5);
  for(const [m,A,B,C,D] of quads)if(m==='kerb')for(const [x,,z] of [A,B,C,D])
    assert.ok(W.roadGap(x,z)>.04);
});

test('the white rail follows the bend and keeps the queue clear of the bridge and palms',()=>{
  const rail=solids.filter(([x,z,w,d])=>d===.116&&x<470);
  assert.equal(rail.length,46);
  for(const [i,[x,z,w,d,yaw]] of rail.entries()){
    if(!i)continue;
    const [a,b,length,,angle]=rail[i-1];
    if(i===20){
      assert.ok(Math.abs(x-w/2-389.17)<.01&&Math.abs(a+length/2-376.3)<.01);
      continue;
    }
    assert.ok(Math.hypot(a+length/2*Math.cos(angle)-x+w/2*Math.cos(yaw),
      b-length/2*Math.sin(angle)-z-w/2*Math.sin(yaw))<1e-6);
  }
  const cars=items.filter(t=>t.k===4);
  assert.equal(cars.length,9);
  for(const {x,z,s} of cars){
    assert.ok(W.roadGap(x,z)>3.4&&Math.sin(s)<-.98&&Math.abs(x-353)>3.5);
    for(const [a,b,w,d] of solids)assert.ok(Math.abs(a-x)>w/2+2.6||Math.abs(b-z)>d/2+1.12);
    for(const lamp of data.items.filter(row=>row[2]===3))
      assert.ok(Math.abs(lamp[0]/10-x)>2.8||Math.abs(lamp[1]/10-z)>1.32);
  }
});

test('the second arcade, route shelter and parking equipment face the westbound lane',()=>{
  const find=t=>signs.find(([s])=>s===t);
  const six=find('祈福食街 6'),tea=find('霓裳茶舞'),park=find('动感乐园');
  const plate=signs.find(([s])=>s[0]==='1,2,3 号线');
  const reader=signs.find(([s])=>s[0]==='P   ←');
  assert.ok(six[1]>363&&six[1]<374&&six[2]>33&&six[3]>-621);
  assert.ok(plate[1]>six[1]&&plate[1]<tea[1]&&plate[3]>tea[3]+1.5);
  assert.ok(reader[1]>465&&reader[1]<park[1]-10);
  const posts=solids.filter(([,,,d])=>d===.105);
  assert.equal(posts.length,20);
  assert.ok(posts.every(([x,z],i)=>x>376.3&&x<389.17&&W.roadGap(x,z)>1&&
    (!i||Math.abs(x-posts[i-1][0]-.63)<1e-6)));
  const approach=solids.filter(([x,z])=>x>470&&x<485&&z>-621);
  assert.ok(approach.every(([x,z,w])=>Math.abs(x-477.5)-w/2>3.5));
  const hump=boxes.filter(([m,x,y,z,w,h,d])=>x>473&&x<482&&h===.068&&d===.35);
  assert.equal(hump.length,16);
  assert.ok(hump.every(([,x,y,z])=>Math.abs(y-W.ground(x,z)-.106)<1e-5));
  for(const [,x,y,z,,h] of hump)
    assert.ok(Math.abs(W.ground(x,z)+wonderCourtLift(x,z)-y-h)<.001);
});

test('the restaurants stand behind white delivery bays, with a clear approach from each end',()=>{
  const rail=solids.filter(([x,z,w,d])=>d===.116&&x>500);
  const scooters=items.filter(t=>t.k===5);
  const labels=signs.filter(([name])=>name==='外  卖  临  停  位');
  assert.equal(rail.length,13);
  assert.equal(labels.length,2);
  assert.equal(scooters.length,26);
  assert.equal(items.filter(t=>t.k===1&&t.x>500).length,5);
  for(const [,x,y,z] of labels){
    assert.ok(rail.some(([u,v,w])=>Math.abs(u-x)<w/2&&z-v>.05&&z-v<.13));
    assert.ok(Math.abs(y-W.ground(x,z)-.84)<.04);
  }
  for(const [i,{x,z,s}] of scooters.entries()){
    assert.ok(W.roadGap(x,z)>2.5&&Math.abs(Math.cos(s))>.98);
    assert.ok(!W.inside(p,x,z));
    assert.ok(scooters.slice(i+1).every(t=>Math.hypot(t.x-x,t.z-z)>1.1));
    assert.ok(solids.every(([u,v,w,d])=>Math.abs(x-u)>w/2+.51||Math.abs(z-v)>d/2+.97));
  }
  assert.ok(blocksWonderlandSouth({x:526.9,z:-618,k:0}));
  assert.ok(!blocksWonderlandSouth({x:547.1,z:-616.1,k:3}));
  for(const [name,depth] of [['客家班',1.247],['江渔儿   酸菜鱼专门店',2.292]]){
    const [,x,,z]=signs.find(([s])=>s===name);
    const offset=z+622+(x-268.3)*2.9/295.5;
    assert.ok(offset>depth&&offset<depth+.03,'letters must clear the fascia');
  }
});

test('east of stop 1/2/3 the canopy and the stepped red front span separate bays',()=>{
  const names=['串城缘   BBQ','北院   果木烤鸭','肉工所','砦串居酒屋',"Domino's  达美乐比萨"];
  const positions=names.map(name=>signs.find(([s])=>s===name));
  for(const [i,[,x,,z,,w]] of positions.entries()){
    assert.ok(x>384&&x<434.5&&(!i||positions[i-1][1]<x));
    const [a,b,d]=[[384.1,391,1.234],[403.28,410.72,1.58],[415,421,1.258],
      [421.38,424.26,1.42],[427,434.5,1.385]][i];
    assert.ok(x-w/2>a&&x+w/2<b);
    assert.ok(z+622+(x-268.3)*2.9/295.5>d,'letters clear their backing');
  }
  const glass=quads.find(([m,A,B,C])=>m==='metal'&&A[0]>391&&B[0]<399&&B[0]-A[0]>7&&C[1]-B[1]>1.3);
  assert.ok(glass&&glass[1][2]-glass[4][2]>1.35&&glass[5][1]>.45);
  const menus=solids.filter(([x,,,d])=>x>384&&x<415&&d===.38);
  assert.equal(menus.length,4);
  const panes=quads.filter(([m,A,B])=>m==='streetWindow'&&A[0]>384&&B[0]<415);
  assert.equal(panes.length,4);
  for(const [x,,w] of menus)for(const [,A,B] of panes)
    assert.ok(Math.abs(x-(A[0]+B[0])/2)>w/2+.93,'menu clears both door leaves');
});

test('the four square palm beds sit on grey paving outside the asphalt queue',()=>{
  const hedges=boxes.filter(([m,x])=>m==='hedge'&&x>=388&&x<427);
  assert.equal(hedges.length,4);
  for(const [,x,y,z,w,,d] of hedges){
    const leaf=items.find(t=>t.x===x&&t.z===z&&t.k===1);
    assert.ok(leaf&&w===d&&y>W.ground(x,z)+.2);
    const bed=solids.find(([u,v])=>u===x&&v===z);
    assert.ok(bed&&bed[2]>w&&bed[3]>d);
    for(const u of [x-bed[2]/2,x+bed[2]/2]){
      const paving=quads.filter(([m,A,,,D])=>m==='pave'&&u>=A[0]&&u<=D[0]);
      const road=quads.filter(([m,A,,,D])=>m==='lane'&&u>=A[0]&&u<=D[0]);
      const end=Math.max(...paving.map(([,,B])=>B[2]));
      assert.ok(z+bed[3]/2<end&&Math.abs(end-Math.min(...road.map(([,A])=>A[2])))<1e-5);
    }
  }
});


test('the Wonder Park passage clears the same recess in both wall indices',()=>{
  const loop=ring=>ring.map((a,i)=>[...a,...ring[(i+1)%ring.length]]);
  const walls=loop(p),inside=wonderCourtRing(p);
  openWonderCourt(walls);
  assert.deepEqual(walls,loop(inside));
  const panes=quads.filter(([m,A])=>m==='streetWindow'&&W.inside(p,A[0],A[2]));
  assert.equal(panes.length,19);
  for(let z=-618;z>=-652;z-=.25){
    assert.ok(!W.inside(inside,477.65,z));
    assert.ok(wonderCourtLift(477.65,z)>0);
    assert.ok(!solids.some(([x,Z,w,d])=>Math.abs(x-477.65)<w/2+.4&&Math.abs(z-Z)<d/2+.4));
  }
  for(const pt of [[473,-627],[482,-627],[469,-644],[486,-644],[477,-663]]){
    assert.ok(W.inside(inside,...pt));
    assert.equal(wonderCourtLift(...pt),0);
  }
  for(const x of [285,450,472,483,529])assert.ok(quads.some(([m,A,B,C])=>
    m==='plain'&&A[0]<x&&B[0]>x&&A[1]<20&&C[1]===top-drop));
});

test('numbered dining bays turn under the bridge and stay clear of the footway',()=>{
  const numbers=['15','17','19'].map(n=>signs.find(([s,x])=>x>485&&s===n));
  assert.deepEqual(numbers.map(a=>a[3]),[-650,-646.26,-642]);
  for(const [,x,y,z,r,w] of numbers){
    assert.equal(r,-Math.PI/2);
    assert.ok(boxes.some(([,X,Y,Z,W,H,D])=>Z===z&&X-W/2>x&&X-W/2-x<.03&&D>w&&Y<y&&y<Y+H));
  }
  const dining=quads.filter(([m,A,B])=>m==='streetWindow'&&A[0]>485&&A[0]<485.6&&A[2]>-650&&B[2]<-638);
  assert.equal(dining.length,4);
  assert.ok(dining.every(([,,,,,,uv])=>uv[0][0]<4));
  assert.ok(dining.some(([,A,B])=>A[0]>B[0]&&B[0]<483));
  const fans=cylinders.filter(([,x])=>x===484.66);
  assert.equal(fans.length,2);
  for(const [,x,y,z] of fans)assert.ok(y-W.ground(x,z)>6);
  for(const [x,z,w,d] of solids)if(z+d/2>-652&&z-d/2<-639)
    assert.ok(x+w/2<481||x-w/2>484.6);
});

test('west turn to 鸿福路B stays open until the surveyed ramp limit',()=>{
  const ring=wonderCourtRing(p);
  for(let x=479;x>=466;x-=.25){
    const z=-656;
    assert.ok(!W.inside(ring,x,z));
    assert.ok(wonderCourtLift(x,z)>0);
    assert.ok(!solids.some(([X,Z,w,d])=>Math.abs(x-X)<w/2+.4&&Math.abs(z-Z)<d/2+.4));
  }
  for(const [x,z] of [[464.9,-656],[468,-651],[468,-661],[477,-663]]){
    assert.ok(W.inside(ring,x,z));
    assert.equal(wonderCourtLift(x,z),0);
  }
  assert.equal(signs.find(([s])=>s.includes('鸿福路B'))[4],Math.PI/2);
  assert.equal(signs.find(([s])=>s==='TYGRIN')[4],-Math.PI/2);
  const bar=boxes.find(([,x,y])=>x===470.82&&y===28.18);
  assert.ok(bar[2]-W.ground(bar[1],bar[3])-wonderCourtLift(bar[1],bar[3])>2);
});

test('Hongfu stop retains two clear walking lines between the displays, seats and shops',()=>{
  const names=['HELLO YANGS','霓裳茶舞','FANS','串城缘   BBQ'];
  const row=names.map(name=>signs.find(([s])=>s===name));
  for(const [i,[,x,,,yaw,w]] of row.entries()){
    assert.ok(Math.abs(yaw)<.02);
    if(i)assert.ok(row[i-1][1]+row[i-1][5]/2<x-w/2);
  }
  const panels=solids.filter(([,z,w,d])=>w===.702&&d===.156);
  assert.equal(panels.length,2);
  const posts=solids.filter(([x,z,w,d])=>x>378&&x<386&&w===.55&&d===.73);
  assert.equal(posts.length,2);
  for(const i of [0,1])assert.ok(Math.abs(panels[i][0]-posts[i][0])>.6);
  for(const z of [-621.47,-618.9])for(const [x,v,w,d] of solids)
    if(x+w/2>377&&x-w/2<387.7)assert.ok(Math.abs(v-z)>d/2+.41);
  const pots=quads.filter(([m,A,B,C])=>m==='white'&&A[0]>374&&B[0]<384.1&&
    Math.abs(A[1]-setDown(34.31,top))<.001&&Math.abs(C[1]-setDown(34.659,top))<.001);
  assert.equal(pots.length,8);
});

test('shoppers clear the gate pots, vehicle apron, shelter and flower bases even stepping aside',()=>{
  const routes=[];
  mallPeople({},()=>assert.fail('unmapped mall'));
  mallPeople(W.D,(area,path)=>routes.push({area,path}));
  assert.equal(routes.length,8);
  const pair=routes.filter(r=>r.area==='wuuCase').map(r=>r.path);
  assert.equal(pair.length,2);
  assert.ok(Math.hypot(pair[0].x-pair[1].x,pair[0].z-pair[1].z)>.8);
  const [cx,cz]=solids.find(([x,z,w])=>Math.abs(x-326.85)<.05&&w===1.27);
  for(const p of pair){
    assert.ok(p.dry&&p.day&&p.lift===foodApronLift(p.x,p.z));
    const d=(cz+.635-p.z)/Math.cos(p.h);
    assert.ok(d>0&&Math.abs(p.x+d*Math.sin(p.h)-cx)<.54);
    assert.ok(p.x+.34<cx+.635);
  }
  for(const {area,path} of routes){
    for(let j=0;j<120;j++){
      const {x,z}=path.speed?positionOnPath(path,j*2*path.half/(120*path.speed),{}):path;
      const margin=.34+(path.dodge||0);
      assert.ok(W.roadGap(x,z)>1.5+margin&&!W.inside(p,x,z));
      if(area==='flowerCourt'){
        assert.ok(onPlaza({x,z}));
        for(const [a,b,h] of flowers)assert.ok(Math.hypot(x-a,z-b)>h*.12+margin);
      }else{
        for(const [a,b,w,d,yaw=0] of solids){
          const u=x-a,v=z-b,c=Math.cos(yaw),s=Math.sin(yaw);
          assert.ok(Math.abs(u*c-v*s)>w/2+margin||Math.abs(v*c+u*s)>d/2+margin,
            JSON.stringify({area,x,z,a,b,w,d}));
        }
        if(area==='foodStreet')assert.ok(x<305&&z< -612);
        else if(area==='mallStop')assert.ok(z> -620&&z< -619&&x>380&&x<384);
      }
    }
  }
});

for(const compact of [false,true])test('diners compare dishes on dry days and leave at night, compact='+compact,async()=>{
  const T=await import('../lib/three.module.min.js');
  const {makeLife}=await import('../life.js');
  const life=makeLife({S:new T.Scene(),compact,touch:compact,veh:[],surf:W.ground,
    W:{roads:[],at:W.at,ground:W.ground,D:{suitesSite:true}},
    scoot:{scoot:[new T.BufferGeometry()],scootM:new T.MeshBasicMaterial()}});
  life.people.length=0;
  const diners=life.estate.filter(o=>o.path.area==='wuuCase');
  assert.equal(diners.length,2);
  for(const [night,rain] of [[false,0],[true,0],[false,1],[false,0]]){
    life.update(.05,328.4,-618.5,true,99,null,night,rain);
    for(const o of diners){
      assert.equal(o.visible,!night&&!rain);
      assert.ok(o.chat&&o.ground===W.ground(o.path.x,o.path.z)+.098);
    }
  }
});
