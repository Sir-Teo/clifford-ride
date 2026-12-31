import test from 'node:test';
import assert from 'node:assert/strict';
import * as W from '../world.js';
import data from '../data/world.json' with {type:'json'};
import map from '../data/map.json' with {type:'json'};
import {mapFootprints} from '../ride-charts.js';
import {yihuShops} from '../yihu-shops.js';
import {shopPoint,shopRoof,shopRing,shopPlan,shopLift,axis,brick} from '../yihu-shops-plan.js';
import {obstructedParking} from '../parking-clearance.js';
import {blocksTravelLane,roadIndex} from '../navigation.js';

W.setData(data);W.prepRoads();
const {D,ground,roads}=W;
const {roadH}=roadIndex(roads);
const estate=W.pts(data.estate[0]),zone=W.pts(data.zones.find(t=>t[0]==='祈福新邨倚湖湾')[3]);
function check(x,z){
  assert.ok(W.inside(estate,x,z)&&W.inside(zone,x,z),[x,z].join());
}
const cars=D.yihuShops.cars;
function clear(x,z,pad=0,ignore){
  for(const t of cars)if(t!==ignore){
    const dx=x-t[0]/10,dz=z-t[1]/10,c=Math.cos(t[3]/100),s=Math.sin(t[3]/100);
    assert.ok(Math.abs(dx*c-dz*s)>1.08+pad||Math.abs(dx*s+dz*c)>2.5+pad,[x,z,t[0],t[1]].join());
  }
}

test('the May 2017 shop terrace fits entirely within 倚湖湾 and is selectable on the map',()=>{
  assert.equal(shopPlan(D),D);
  const stale={...D,yihuShops:null,yihuRise:null};
  assert.equal(shopPlan(stale),stale);
  const index=mapFootprints(W).indexOf(shopRing);
  assert.ok(index>=0);
  assert.deepEqual(mapFootprints(W)[index],shopRing);
  assert.deepEqual(map.footprints[index],shopRing);
  assert.equal(map.D.floorsByRoof[index],1);
  for(const [i,[x,z]] of shopRing.entries()){
    const [X,Z]=shopRing[(i+1)%4];
    for(let j=0;j<=140;j++){
      const u=x+(X-x)*j/140,v=z+(Z-z)*j/140;
      check(u,v);
      assert.ok(W.roadGap(u,v)>4.6);
      assert.ok(ground(u,v)>shopRoof(ground).lo);
      clear(u,v);
    }
  }
});

test('six cars sit off the lane after trunk clearance, on either side of the paved strip',()=>{
  const invalid=obstructedParking(D.items),cut=W.kerbCuts(D.bays);
  assert.equal(cars.length,6);
  assert.ok(cars.slice(0,2).every(t=>Math.sin(t[3]/100)<-.99));
  assert.ok(cars[1][0]-cars[0][0]>=67);
  for(const t of cars){
    assert.ok(!invalid(...t)&&D.yihuDrive.paint.has(t));
    const [u,v,,a]=t,x=u/10,z=v/10,c=Math.cos(a/100),s=Math.sin(a/100);
    assert.ok(!blocksTravelLane(x,z,roadH,a/100));
    assert.ok(cut(x,axis(x)+2.75,roads[19],.1));
    for(const d of [-2.47,0,2.47])for(const l of [-1.06,1.06]){
      const X=x+d*s+l*c,Z=z+d*c-l*s;
      check(X,Z);clear(X,Z,0,t);
      assert.ok(W.roadGap(X,Z)>.064);
      assert.equal(shopLift(X,Z),.12);
    }
  }
  for(let x=brick[0];x<=brick[1];x+=.071)for(const t of [-2.74,0,2.74]){
    check(x,axis(x)+t);
    assert.equal(shopLift(x,axis(x)+t),.164);
  }
  for(const x of [brick[0]-.02,brick[1]+.02])assert.equal(shopLift(x,axis(x)),0);
});

for(const compact of [true,false])test((compact?'compact':'full')+' shows eight separate openings and keeps all street furniture clear',()=>{
  const tops=[],walls=[],signs=[],cells={},bins=[];
  let wine;
  const part=(m,x,y,z)=>{
    check(x,z);
    assert.ok(Number.isFinite(y));
    assert.notEqual(m,'dquPane');
    if(x>542&&x<544&&z>922&&z<925&&m==='plain')bins.push([x,z]);
  };
  const items=yihuShops({...W,tops,walls,box:part,cyl:part,
    buf:key=>cells[key]??=new W.Buf(),
    sign:(text,...args)=>{part(null,...args);signs.push(text);if(args[5]===1.876)wine=args[6].draw},
    solid:(x,z,w,d)=>{check(x,z);clear(x,z,Math.min(w,d)/2)}},compact);
  assert.deepEqual(tops,[shopRoof(ground)]);
  // Each of the eight openings keeps four panes behind the mullions.
  const glass=cells.metal,[ox,oz]=shopPoint(0,0),[px,pz]=shopPoint(0,1);
  const nx=px-ox,nz=pz-oz,panes=Array(8).fill(0);
  const endsAt=[4.35,8.57,13.22,17.61,22.15,26.03,29.65,33.63];
  for(let i=0;i<glass.nv;i+=4){
    const [x,y,z]=glass.P.subarray(i*3,i*3+3);
    if(Math.abs((x-ox)*nx+(z-oz)*nz+.0475)>.0001)continue;
    check(x,z);
    const u=(z-oz)*nx-(x-ox)*nz;
    panes[endsAt.findIndex(t=>u<t)]++;
    assert.ok(glass.N[4*i]*nx+glass.N[4*i+2]*nz>126);
    assert.ok(Math.abs(glass.P[3*i+7]-shopRoof(ground).top+2.936)<.0001);
    assert.ok(glass.P[3*i+7]-y>2.3);
    assert.ok(glass.C[4*i+1]<glass.C[4*i+9]);
  }
  assert.deepEqual(panes,Array(8).fill(4));
  assert.deepEqual(signs.filter(t=>/^\d+$/.test(t)),['35','38','39','40']);
  assert.ok(signs.includes('Knowing Café'));
  const lettering=[],noop=()=>{};
  wine({scale:noop,beginPath:noop,ellipse:noop,fill:noop,fillRect:noop,
    fillText:(...args)=>lettering.push(args)},400,200);
  assert.deepEqual(lettering.map(t=>t[0]),['TERREL','德诺酒庄','品牌体验馆','Wine Bar And Bistro']);
  const {P,nv}=cells.metal,top=shopRoof(ground).top;
  let ends=[0,0];
  for(let i=0;i<nv;i+=4){
    const [x,y,z]=P.subarray(i*3,i*3+3);
    if(Math.abs(y-top)>.001)continue;
    assert.ok(Math.abs(P[3*(i+2)+1]-top-.861)<.001);
    check(x,z);
    ends[+(x>560)]++;
  }
  assert.deepEqual(ends,[116,102]);
  // The two arch undersides must close exactly onto the tiled lower
  // edge and reach the glazing without breaking the 62.5 mm repeat.
  const tile=cells.schoolTile,plain=cells.plain;
  assert.equal(tile.nv,(compact?12:20)*4*2);
  const point=(b,i)=>Array.from(b.P.subarray(i*3,i*3+3));
  const span=(a,b)=>Math.hypot(...a.map((x,i)=>x-b[i]));
  let joint=0;
  for(let i=0;i<plain.nv;i+=4){
    if(plain.N[i*4+1]>-80)continue;
    assert.deepEqual(point(plain,i+3),point(tile,joint));
    assert.deepEqual(point(plain,i+2),point(tile,joint+1));
    assert.ok(Math.abs(span(point(plain,i),point(plain,i+3))-Math.hypot(.174,.052))<.0001);
    const du=Math.abs(tile.U[2*joint]-tile.U[2*joint+2]);
    assert.ok(Math.abs(span(point(tile,joint+2),point(tile,joint+3))-.5*du)<.0001);
    joint+=4;
  }
  assert.equal(joint,tile.nv);
  const scooters=items.filter(t=>t.k===5);
  assert.equal(scooters.filter(t=>t.x>=575).length,2);
  assert.equal(scooters.length,3);
  const bike=scooters.find(t=>t.x<555);
  assert.ok(bike.x>cars[0][0]/10+3.3&&bike.x<cars[1][0]/10-3.3);
  assert.ok(bike.z-axis(bike.x)>4.5&&shopLift(bike.x,bike.z)===.12);
  assert.ok(bins.length>=9&&bins.every(([x,z])=>z-axis(x)>4.3));
  for(const {x,z,k} of items){check(x,z);clear(x,z,k===5?.72:.25)}
  for(const [x,z,X,Z] of walls)for(let j=0;j<=24;j++){
    const u=x+(X-x)*j/24,v=z+(Z-z)*j/24;
    check(u,v);clear(u,v);
    assert.ok(W.roadGap(u,v)>2.6);
  }
  for(const B of Object.values(cells)){
    assert.ok(B.P.subarray(0,3*B.nv).every(Number.isFinite));
    assert.ok(B.I.subarray(0,B.ni).every(i=>i<B.nv));
  }
});

test('fine ceramic repeats stay local to the shops and both door mats stay clear',async()=>{
  const {compactSite}=await import('../landmarks.js');
  const site=compactSite({add(){}}),walls=[],signs=[];
  const tile=site.buf('schoolTile',562,927);
  const prior=tile.v(562,0,927,0,1,0,.125,.25,1,1,1);
  yihuShops({...site,walls,tops:[],solid(){},sign:(...args)=>signs.push(args)},true);
  assert.equal(tile.U[prior*2],.125);
  const i=prior+1;
  const span=Math.hypot(tile.P[i*3]-tile.P[i*3+3],tile.P[i*3+2]-tile.P[i*3+5]);
  assert.ok(Math.abs(span/Math.abs(tile.U[i*2]-tile.U[i*2+2])/8-.0625)<.00001);
  const faces=signs.filter(a=>a[5]===.484&&a[7].draw);
  assert.equal(faces.length,2);
  assert.ok(Math.abs(Math.abs(faces[0][4]-faces[1][4])-Math.PI)<.001);
  for(const x of [572.37,576.32])for(const [a,b,c,d] of walls){
    if(Math.max(b,d)<924||Math.min(b,d)>925.75)continue;
    assert.ok(Math.max(a,c)<x-.55||Math.min(a,c)>x+.55,[a,b,c,d].join());
  }
});

test('four double doors have two mounts per pull and the pier paintings face the pavement',()=>{
  const pulls=[],mounts=[],cells={},noop=()=>{};
  yihuShops({...W,walls:[],tops:[],solid:noop,sign:noop,cyl:noop,
    box(m,x,y,z,w,h,d,c){
      if(c==='#b19a61')(h>.4?pulls:mounts).push({x,y,z,w,h,d});
    },buf:k=>cells[k]??=new W.Buf()},true);
  assert.equal(pulls.length,8);
  assert.equal(mounts.length,16);
  const [x,z]=shopPoint(0,0),[X,Z]=shopPoint(0,1),nx=X-x,nz=Z-z;
  const depth=(u,v)=>(u-x)*nx+(v-z)*nz;
  for(const p of pulls){
    const pair=mounts.filter(m=>Math.abs((m.z-p.z)*nx-(m.x-p.x)*nz)<.001);
    assert.equal(pair.length,2);
    for(const m of pair){
      assert.ok(m.y>=p.y&&m.y+m.h<=p.y+p.h);
      assert.ok(depth(m.x,m.z)-m.d/2<-.0475);
      assert.ok(depth(m.x,m.z)+m.d/2>depth(p.x,p.z)-p.d/2);
    }
  }
  const {P,N,nv}=cells.plain;
  for(const u of [13.22,22.15]){
    const [a,b]=shopPoint(u,0);
    let marks=0;
    for(let i=0;i<nv;i++){
      const [U,Y,V]=P.subarray(i*3,i*3+3);
      if(Math.abs((V-b)*nx-(U-a)*nz)>.218||Y>ground(a,b)+2)continue;
      if(depth(U,V)<.209||depth(U,V)>.219)continue;
      assert.ok(N[4*i]*nx+N[4*i+2]*nz>126);
      marks++;
    }
    assert.equal(marks,u===13.22?112:40);
  }
});
