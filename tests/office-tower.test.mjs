import test from 'node:test';
import assert from 'node:assert/strict';
import data from '../data/world.json' with {type:'json'};
import * as W from '../world.js';
import {conventionKerb,conventionPost,entrances,lobbyRoom} from '../office-convention.js';
import {tower,podium} from '../office-site.js';
import {makeOfficeTower,terrace,roof} from '../office-tower.js';

W.setData(data);
W.prepRoads();
const p=W.pts(W.D.office.block[4]);
function sample(ring,step,fn){
  ring.forEach(([x,z],i)=>{
    const [X,Z]=ring[(i+1)%ring.length],L=Math.hypot(X-x,Z-z),n=Math.ceil(L/step);
    for(let j=0;j<n;j++)fn(x+j*(X-x)/n,z+j*(Z-z)/n,(z-Z)/L,(X-x)/L);
  });
}
let lo=-Infinity;
sample(tower,2,(x,z)=>{lo=Math.max(lo,W.ground(x,z)+.25)});
const boxes=[],walls=[],solids=[],signs=[],cyls=[],balls=[],mats={},night=[];
const context={fillRect(){},createLinearGradient(){return {addColorStop(){}}}};
const plants=makeOfficeTower({...W,mats,night,
  cv:(width,height)=>[{width,height},context],tx:image=>({image}),
  buf:m=>({quad:(a,b,c,d,n,uv,color)=>walls.push({m,a,b,c,d,n,uv,color})}),
  box:(m,x,y,z,w,h,d,col,yaw=0)=>boxes.push({m,x,y,z,w,h,d,col,yaw}),
  solid:(x,z,w,d,yaw=0)=>solids.push({x,z,w,d,yaw}),
  sign:(...s)=>signs.push(s),cyl:(...a)=>cyls.push(a),ball:(...a)=>balls.push(a),
  patch:(x,z,X,Z,res,draw)=>draw(context,X-x,Z-z),speck(){}
},{lo,top:lo+roof,p});

function covers({x,z,w,d,yaw},u,v,margin=0){
  const c=Math.cos(yaw),s=Math.sin(yaw);
  return Math.abs((u-x)*c-(v-z)*s)<=w/2+margin&&Math.abs((u-x)*s+(v-z)*c)<=d/2+margin;
}

test('tower and podium curtains cover the entire combined perimeter with outward normals',()=>{
  const coversWall=(x,z,nx,nz,y)=>walls.some(({a,b,d,n,m})=>{
    if(m!=='officePane'||a[1]>y||d[1]<y||nx*n[0]+nz*n[2]<.99)return false;
    const dx=x-a[0],dz=z-a[2],u=dx*n[2]-dz*n[0];
    return Math.abs(dx*n[0]+dz*n[2])<.12&&u>=-.1&&u<=Math.hypot(b[0]-a[0],b[2]-a[2])+.1;
  });
  for(const [r,height] of [[p,2],[p,terrace-1],[tower,terrace+2],[tower,roof-1]]){
    sample(r,.5,(x,z,nx,nz)=>{
      const recessed=z===podium[1][1]&&height===2&&Math.abs(x-lobbyRoom.x)<lobbyRoom.half;
      const Z=recessed?z-lobbyRoom.depth:z;
      assert.ok(coversWall(x,Z,nx,nz,lo+height),[x,Z,height].join());
    });
  }
  assert.ok(mats.officePane.map&&mats.officePane.emissiveMap);
  assert.ok(night.some(([mat,k])=>mat===mats.officePane&&k>0));
  for(const {a,b,c,d,n,uv,color} of walls){
    assert.ok([a,b,c,d,n,uv,color].flat(2).every(Number.isFinite));
    assert.ok(Math.abs(Math.hypot(...n)-1)<.001);
    for(const [A,B,C] of [[a,b,c],[a,c,d]]){
      const [x,y,z]=B.map((q,i)=>q-A[i]),[u,v,w]=C.map((q,i)=>q-A[i]);
      assert.ok(Math.hypot(y*w-z*v,z*u-x*w,x*v-y*u)>1e-5);
    }
  }
});

test('the west screen ends in horizontal lights and switches off in daylight',()=>{
  const leds=walls.filter(q=>q.m==='officeLED');
  const blue=leds.filter(({color:[,g,b]})=>b>g);
  assert.equal(blue.length,29*2);
  assert.ok(blue.every(q=>q.n[0]<-.99&&q.a[1]>lo+terrace&&q.d[1]<lo+roof));
  const bands=leds.filter(q=>q.color[1]>q.color[2]&&q.d[1]-q.a[1]<.3);
  const upper=bands.filter(q=>q.a[1]>lo+terrace);
  const lower=bands.filter(q=>q.a[1]<lo+terrace);
  assert.equal(new Set(upper.map(q=>q.a[1])).size,18);
  assert.equal(new Set(lower.map(q=>q.a[1])).size,3);
  assert.ok(upper.every(q=>q.a[2]>blue.at(-1).a[2]&&q.n[0]<-.99));
  assert.ok(lower.every(q=>q.a[0]<podium[0][0]&&q.n[0]<-.99));
  assert.ok(signs.some(([s,x,y,z,yaw])=>s.includes('CLIFFORD GROUP')&&
    x<tower[0][0]&&Math.sin(yaw)<-.99&&y>blue[0].d[1]&&z<blue.at(-1).a[2]));
  const warm=leds.filter(q=>q.color[0]>.9&&q.color[1]>.7);
  assert.equal(warm.length,12);
  for(const row of [upper,lower]){
    const gap=row[1].a[2]-row[0].b[2];
    assert.ok(row===upper?gap>.17&&gap<.2:gap>.07&&gap<.09);
    const top=row===upper?lo+terrace:lo;
    assert.equal(warm.filter(q=>q.a[1]>top&&q.a[1]<top+(row===upper?12:terrace)).length,6);
  }
  const light=mats.officeLED;
  assert.equal(light.depthWrite,false);
  for(const level of [0,.5,1,0]){
    for(const [m,max,day=0] of night)m.emissiveIntensity=day+(max-day)*level;
    assert.equal(light.visible,level>0);
    assert.equal(light.opacity,level);
  }
});

test('terrace slabs support all planters and the circular garden without crossing the east face',()=>{
  const deck=boxes.filter(b=>b.m==='plain'&&b.w>2&&b.d>2&&b.y<lo+terrace&&b.y+b.h>=lo+terrace);
  const paved=(x,z)=>deck.some(b=>covers(b,x,z,.002));
  for(let x=630.45;x<722;x+=.5)for(let z=-970.75;z<-918.6;z+=.5){
    if(!W.inside(tower,x,z))assert.equal(paved(x,z),W.inside(p,x,z),[x,z].join());
  }
  assert.ok(plants.length>90);
  for(const {x,y,z} of plants){
    assert.ok(paved(x,z)&&!W.inside(tower,x,z));
    assert.ok(y>=lo+terrace&&y<lo+terrace+.5);
  }
  const garden=cyls.filter(([,x,y,z,r])=>r>6);
  assert.ok(garden.length>=3);
  for(const [,x,y,z,r,h] of garden){
    assert.ok(y>=lo+terrace&&h>0);
    for(let j=0;j<72;j++)assert.ok(paved(x+r*Math.cos(j*Math.PI/36),z+r*Math.sin(j*Math.PI/36)));
  }
});

test('both lobby approaches have headroom and continuous door collision, with the A plaque visible',()=>{
  const lobbies=[[677.27,-968.5,1,0],[692.2,-946.23,0,-1]];
  for(const [x,z,nx,nz] of lobbies){
    const at=(u,d)=>[x+u*nz+d*nx,z-u*nx+d*nz];
    for(let i=-6;i<=6;i++){
      const gate=at(i*.2,.6);
      assert.ok(solids.some(b=>covers(b,...gate)));
      for(let j=0;j<=32;j++){
        const [a,c]=at(i*.2,1.6+j*.2);
        assert.ok(!solids.some(b=>covers(b,a,c)));
        assert.ok(!boxes.some(b=>covers(b,a,c)&&b.y<W.ground(a,c)+4.6&&b.y+b.h>W.ground(a,c)));
      }
      assert.ok(boxes.some(b=>covers(b,...at(i*.2,3))&&b.y>W.ground(x,z)+4.6&&b.y<W.ground(x,z)+5.4));
    }
  }
  const [,x,y,z,angle]=signs.find(([s,x,y,z])=>s==='A'&&z< -960);
  assert.equal(angle,Math.PI/2);
  const hit=(u)=>boxes.some(b=>covers(b,u,z)&&y>=b.y&&y<b.y+b.h);
  assert.ok(hit(x-.025)&&!hit(x));
  assert.equal(signs.filter(([s])=>s.includes('CLIFFORD GROUP')).length,3);
});

test('forecourt and rooftop elements have positive dimensions, finite coordinates and clear the roads',()=>{
  for(const {x,y,z,w,h,d,yaw} of boxes){
    assert.ok([x,y,z,w,h,d,yaw].every(Number.isFinite)&&Math.min(w,h,d)>0);
    assert.ok(W.roadGap(x,z)>4,[x,z,w,h,d,W.roadGap(x,z)].join());
  }
  for(const [,x,y,z,r,h] of cyls)assert.ok([x,y,z,r,h].every(Number.isFinite)&&Math.min(r,h)>0);
  assert.equal(balls.length,3);
  for(const [,x,,z] of balls)assert.ok(solids.some(b=>covers(b,x,z)));
  assert.equal(walls.filter(q=>q.m==='white').length,42);
});

test('lobby pulls are mounted to the glazing and recessed lights meet the soffits',()=>{
  const pulls=boxes.filter(b=>b.z< -940&&b.w<.05&&b.h>1.4&&b.h<1.6);
  assert.equal(pulls.length,8);
  for(const b of pulls){
    const fixtures=boxes.filter(q=>q.h<.09&&q.w<.09&&q.y>=b.y&&q.y<=b.y+b.h&&covers(q,b.x,b.z));
    assert.equal(fixtures.length,2);
    for(const f of fixtures){
      const a=f.x-Math.sin(f.yaw)*f.d/2,c=f.z-Math.cos(f.yaw)*f.d/2;
      assert.ok(walls.some(({m,a:[x,,z],n})=>m==='lobbyGlass'&&Math.abs((a-x)*n[0]+(c-z)*n[2])<.03));
    }
  }
  const lamps=boxes.filter(b=>b.m==='white'&&b.h<.1&&b.w<.2);
  assert.ok(lamps.length>15);
  for(const b of lamps){
    assert.ok(boxes.some(q=>q.d>3&&q.w>8&&covers(q,b.x,b.z)&&b.y<=q.y&&b.y+b.h>=q.y));
  }
});

test('each flag meets its pole and condenser banks leave the planted roof edge clear',()=>{
  const fabric=walls.filter(q=>q.m==='white');
  for(const [,x,,z] of balls){
    assert.ok(fabric.some(({a,b})=>[a,b].every(([u,,v])=>Math.hypot(x-u,z-v)<.068)));
  }
  const fans=boxes.filter(b=>b.m==='metal'&&b.y===lo+terrace&&b.w>2&&b.d>3);
  assert.equal(fans.length,12);
  for(const fan of fans)for(const {x,z} of plants)assert.ok(!covers(fan,x,z,.7));
});

test('the west vestibule and the signed convention lobby leave two glazed approaches',()=>{
  const z=podium[1][1];
  const [main,other]=entrances;
  assert.ok(main.x<679.75-6&&other.x>656.85&&main.x-main.r>other.x+other.r);
  for(const text of ['祈 福 会 展 中 心','CLIFFORD CONVENTION CENTER','A']){
    const [_,x,y,Z,yaw]=signs.find(([s,,,Z])=>s===text&&Z>z);
    assert.ok(x>=main.x&&x<main.x+main.r&&yaw===0);
    assert.ok(boxes.some(b=>covers(b,x,Z-.094)&&y>b.y&&y<b.y+b.h));
  }
  for(const {x,r} of entrances){
    const glazing=boxes.filter(b=>b.m==='conventionGlass'&&b.h>2.9&&Math.abs(b.x-x)<r);
    assert.equal(glazing.length,8);
    for(const panel of glazing){
      assert.ok(panel.z>z+1&&panel.z<z+1.4);
      assert.ok(solids.some(b=>covers(b,panel.x,panel.z)));
    }
    for(const dx of [-1.5,0,1.5])for(let d=1.56;d<5;d+=.25)
      assert.ok(!solids.some(b=>covers(b,x+dx,z+d)));
  }
  assert.ok(mats.conventionGlass.transparent&&!mats.conventionGlass.depthWrite);
  for(const m of ['conventionLamp','conventionHall'])assert.ok(night.some(([mat,k])=>mat===mats[m]&&k>0));
});

test('the island post carries the street lamp and the tapers hug the kerb clear of the crossing',()=>{
  const kit=[],cones=[],blocks=[];
  conventionKerb({...W,box:(m,x,y,z,w,h,d)=>kit.push({m,x,y,z,w,h,d}),
    cyl:(...args)=>cones.push(args),solid:(...args)=>blocks.push(args)});
  assert.equal(blocks.length,1);
  assert.ok(W.roadGap(conventionPost.x,conventionPost.z)>2.5);
  const lamps=kit.filter(b=>b.m==='conventionLamp');
  assert.equal(lamps.length,2);
  for(const b of lamps)assert.ok(Math.hypot(b.x-conventionPost.x,b.z-conventionPost.z-1.5)<.1);
  const bases=kit.filter(b=>b.w===.344);
  assert.equal(bases.length,7);
  for(const {x,y,z} of bases){
    assert.ok(Math.abs(x-656.85)>2.5&&Math.abs(W.roadGap(x,z)+.278)<.01);
    const parts=cones.filter(([,u,,v])=>u===x&&v===z);
    assert.equal(parts.length,6);
    let top=y+.069;
    for(const [,,a,,r,h] of parts){
      assert.ok(Math.abs(a-top)<1e-4&&r>0);
      top+=h;
    }
  }
});

test('the signed lobby has a clear sightline to borrowed light beyond its second doors',()=>{
  const {x,depth}=lobbyRoom,z=podium[1][1];
  const light=boxes.find(b=>b.m==='lobbyDaylight');
  assert.ok(light.h>2&&light.z<z-depth+.3);
  const y=light.y+1.39;
  for(let d=-depth+.5;d<1.02;d+=.08){
    assert.ok(!boxes.some(b=>covers(b,x,z+d)&&y>=b.y&&y<=b.y+b.h));
  }
  const [,afterDark,day]=night.find(([m])=>m===mats.lobbyDaylight);
  assert.ok(afterDark<.1&&day>1);
});
