import test from 'node:test';
import assert from 'node:assert/strict';
import {front,back,north,south,seatRows,seatRise,step,aisles,banks,standLift,standCamera,standPitch} from '../school-pool-stand.js';
import {makeSchoolPool} from '../school-pool.js';
import {academyLift} from '../academy-site.js';
import {campusStart,nearestStop} from '../campus-guide.js';
import {lin} from '../mesh-buffer.js';

const walls=[],boxes=[],blocks=[],steps=[],risers=[],shades=[],grilles=[],arms=[],lenses=[];
let triangles=0;
makeSchoolPool({
  walls,lin,ground:()=>-.125,patch(){},waterMat:{normalMap:{}},mats:{schoolFlood:{}},tx:c=>c,
  cv:(w,h)=>[{width:w,height:h},{fillText(){},fillRect(){}}],
  box(m,x,y,z,w,h,d,color,ry,rx,rz){
    if(x===374.46&&d>1)arms.push({x,y:y+h/2,z,w,h,d,rz});
    if(x<374.6)return;
    boxes.push({x,y,z,w,h,d});triangles+=12;
  },
  solid(...rect){blocks.push(rect)},
  cyl(m,x,y,z,r,h,c,n){if(x>374.6)triangles+=4*n},
  buf:m=>({quad(a,b,c,d,n,uv,color,seed,shade){
    if(m==='schoolFlood')lenses.push({corners:[a,b,c,d],n});
    if(a[0]>374.6)triangles+=2;
    if(m==='metal'&&Math.abs(a[0]-back+.21)<.01&&a[1]>seatRows*seatRise)
      grilles.push([a,b,c,d]);
    if(a[0]>372&&a[0]<373&&a[1]===3.4)shades.push({a,b,c,d,n});
    if(a[0]>=front-step/2&&n[0]===-1&&shade)risers.push({a,b,c,shade});
    if(a[0]>=front-step/2&&a[0]<back&&n[1]===1&&Math.abs(c[0]-a[0]-step/2)<1e-6)
      steps.push({x:(a[0]+c[0])/2,y:a[1],z:(a[2]+c[2])/2});
  }})
});
const near=(a,b,tol=.001)=>assert.ok(Math.abs(a-b)<tol,[a,b]);
const clear=(x,z)=>{
  for(const [X,Z,w,d] of blocks)
    if(Math.hypot(Math.max(0,Math.abs(x-X)-w/2),Math.max(0,Math.abs(z-Z)-d/2))<.285)return false;
  return walls.every(([X,a,,b])=>Math.hypot(x-X,Math.max(0,a-z,z-b))>=.285);
};

test('both pool stairs meet the deck, the half treads and the rear passage',()=>{
  const start=campusStart('#campus/stand');
  assert.equal(nearestStop(373.6,-263.6).id,'stand');
  assert.equal(nearestStop(354,-264).id,'pool');
  assert.equal(nearestStop(386,-215).id,'poolwing');
  near(start.z,aisles[0]);near(Math.sin(start.h),-1);
  near(standLift(start.x,start.z),4.486);
  for(const z of aisles){
    for(let x=373.3;x<385.23;x+=.025){
      for(const side of [-.29,0,.29])assert.ok(clear(x,z+side),[x,z+side]);
      const h=standLift(x,z);
      near(academyLift(x,z,()=>33,33,33),.079+h);
      const dy=standLift(x+.27,z)-h;
      assert.ok(dy>=0&&dy<.156,[x,z,dy]);
    }
    const stair=steps.filter(b=>b.z===z);
    assert.equal(stair.length,seatRows*2);
    for(const {x,y} of stair)near(standLift(x,z),y+.046,.024);
    for(let i=0;i<seatRows;i++)near(standLift(front+(i+.25)*step,z),(i+1)*seatRise+.046,.007);
    // The rail and its plinth end on each side of the opening.
    assert.ok(!boxes.some(b=>b.x<front&&b.h>1&&Math.abs(b.z-z)<b.d/2+.5));
  }
  near(standLift(373.5,-247.5),0);
  for(const [x,z] of [[back+.1,-247.5],[381,north-.15],[381,south+.1]])near(standLift(x,z),0);
  // Include the service covers, wall vents and rear cabinets in this budget.
  assert.equal(risers.length,4*seatRows);
  for(const {a,b,c,shade} of risers){
    assert.ok(a[2]<b[2]&&b[1]<c[1]);
    assert.ok(shade[0]<shade[3]&&shade[1]<shade[2]);
  }
  assert.ok(triangles<5500,triangles);
});

test('three continuous pool rail curbs follow the barriers without narrowing the stair openings',()=>{
  const rail=boxes.filter(b=>b.x===front-.11);
  const curbs=rail.filter(b=>b.y<0&&b.d>1);
  assert.equal(curbs.length,banks.length);
  for(const [i,[l,r]] of banks.entries()){
    const curb=curbs[i];
    near(curb.z-curb.d/2,l);near(curb.z+curb.d/2,r);
    const feet=rail.filter(b=>b.z>l&&b.z<r&&b.h<.2&&b.d<.2);
    assert.ok(feet.length>2);
    for(const foot of feet)near(foot.y,curb.y+curb.h);
  }
  for(const b of rail)assert.ok(banks.some(([l,r])=>b.z-b.d/2>=l-.001&&b.z+b.d/2<=r+.001));
});

test('all 15 tiers are reachable from both stairs and guarded at the sides',()=>{
  assert.equal(walls.length,45);
  const panels=boxes.filter(b=>b.x===back-.17&&b.h===1.05);
  assert.equal(panels.length,5);
  near(panels[0].z-panels[0].d/2,north);near(panels.at(-1).z+panels.at(-1).d/2,south);
  for(let i=0;i<15;i++){
    const x=front+(i+.5)*step;
    for(const z of [-254,-236.5,-218]){
      assert.ok(!clear(x-step/2,z));
      near(standLift(x,z),(i+1)*seatRise+.046);
    }
    for(let z=north+.51;z<south-.51;z+=.125)assert.ok(clear(x,z),[x,z]);
    for(const z of [north,south])assert.ok(!clear(x,z));
  }
  for(let z=north+.5;z<south-.5;z+=.1){
    assert.ok(clear(385.15,z)&&!clear(385.68,z));
    assert.equal(nearestStop(385.15,z).id,'stand');
  }
  for(const z of [-255,-236,-219])assert.ok(!clear(front-.19,z));
});

test('the follow camera clears the seats above their actual height and respects concrete below',()=>{
  const y=33.275;
  for(let i=0;i<seatRows;i++){
    const x=front+(i+.5)*step,h=y+(i+1)*seatRise;
    assert.equal(standCamera(x,-236,h-.05,y),false);
    assert.equal(standCamera(x,-236,h+.52,y),true);
    assert.equal(standCamera(x,north,h+.52,y),false);
    assert.ok(standPitch(x,-236,Math.PI/2)>0&&standPitch(x,-236,-Math.PI/2)<0);
  }
  assert.equal(standCamera(back,-236,y+6,y),false);
  assert.equal(standCamera(back,-236,y+7,y),true);
  assert.equal(standCamera(383,-208,y+1.6,y),undefined);
  near(standPitch(383,-208,Math.PI/2),0);
});

test('the two folded observation shades have continuous pleats clear of the deck walk',()=>{
  for(const z of [-255.42,-217.89]){
    const panels=shades.filter(p=>Math.abs(p.a[2]-z)<.1);
    assert.equal(panels.length,16);
    const radius=p=>Math.hypot(p[0]-372.383,p[2]-z);
    for(const [i,{a,b,c,d,n}] of panels.entries()){
      const next=panels[(i+1)%panels.length];
      for(let k=0;k<3;k++){
        near(b[k],next.a[k]);
        near(c[k],next.d[k]);
      }
      near(radius(a),.044);
      assert.ok(radius(d)<.37&&d[1]>2.35);
      assert.ok((radius(c)-radius(d))*(d[1]-c[1])>.01);
      near(Math.hypot(...n),1);
    }
    assert.ok(clear(373.45,z));
  }
});

test('all four rear grilles meet their rails or jambs without narrowing the landing',()=>{
  const top=seatRows*seatRise;
  for(let i=1;i<5;i++){
    const mid=north+(south-north)*i/5;
    const bars=grilles.filter(([a])=>Math.abs(a[2]-mid)<.75);
    assert.equal(bars.length,20);
    for(const side of [-1,1]){
      const set=bars.filter(([a])=>(a[0]-back+.21)*side>0);
      assert.equal(set.length,10);
      for(const [a,b,c,d] of set){
        near(d[1]-a[1],side*(d[2]-a[2]));
        for(const [x,h,z] of [a,b,c,d]){
          assert.ok(x>back-.32&&x<back);
          assert.ok(Math.abs(z-mid)>=.71||Math.abs(h-top-.37)>.27);
        }
      }
    }
    assert.ok(clear(385.15,mid)&&!clear(back-.2,mid));
  }
});

test('both pool masts carry three crossbars with paired lenses aimed down over the water',()=>{
  assert.equal(lenses.length,12);
  assert.equal(arms.length,6);
  for(const z of [-257.63,-215.43]){
    const bars=arms.filter(b=>b.z===z);
    assert.equal(bars.length,3);
    assert.ok(bars[2].y-bars[0].y>3);
    for(const bar of bars)for(const side of [-1,1]){
      const matches=lenses.filter(({corners:[[x,y,u]]})=>
        Math.abs(y-bar.y)<.25&&Math.abs(u-z)<bar.d/2&&(u-z)*side>0);
      assert.equal(matches.length,1);
      const [{corners,n}]=matches;
      const c=Math.cos(bar.rz),s=Math.sin(bar.rz);
      near(n[0],-c);near(n[1],-s);
      for(const [x,y,u] of corners){
        near((bar.x-x)*c+(bar.y-y)*s,bar.w/2+.005);
        assert.ok(Math.abs((y-bar.y)*c-(x-bar.x)*s)<bar.h/2&&Math.abs(u-z)<bar.d/2);
      }
    }
  }
});
