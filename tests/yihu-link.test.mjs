import test from 'node:test';
import assert from 'node:assert/strict';
import * as W from '../world.js';
import raw from '../data/world.json' with {type:'json'};
import {blocksTravelLane,roadIndex,segmentDistance} from '../navigation.js';
import {lakesideMap,teachingWing,lakesideBlocked,gatePoint} from '../lakeside-site.js';
import {speedHumps,humpField} from '../speed-humps.js';
import {laneMarks} from '../road-markings.js';
import {obstructedParking} from '../parking-clearance.js';
import {gardenWalk,gardenLength,linkLift,linkPlan,linkGrade,linkCut,drive,driveEdge,noticeEdge,lower,upper,kiosk} from '../yihu-link-plan.js';
import {yihuLink} from '../yihu-link.js';

W.setData(raw);W.prepRoads();
const {ground,roads,D}=W,{roadH}=roadIndex(roads);
const estate=W.pts(D.estate[0]),zone=W.pts(D.zones.find(t=>t[0]==='祈福新邨倚湖湾')[3]);
const sites=[W.pts(D.buildings[1129][4]),W.pts(D.buildings[1130][4]),teachingWing,...lakesideMap.decks];
const cars=D.yihuLink.cars.map(([x,z,k,s])=>({x:x/10,z:z/10,k,s:s/100}));
function inside(x,z){
  assert.ok(W.inside(estate,x,z)&&W.inside(zone,x,z),[x,z].join());
  assert.ok(sites.every(p=>!W.inside(p,x,z)),'overlapping site '+[x,z].join());
}
function clear(x,z,m=0,except){
  inside(x,z);
  for(const q of cars)if(q!==except){
    const u=x-q.x,v=z-q.z,c=Math.cos(q.s),s=Math.sin(q.s);
    assert.ok(Math.abs(u*c-v*s)>1.2+m||Math.abs(u*s+v*c)>2.6+m,[x,z,q.x,q.z].join());
  }
}

test('the private drive joins the two existing roads without changing the routing graph',()=>{
  assert.equal(roads.length,1115);
  assert.deepEqual(roads[19].p.slice(0,10),W.pts(raw.roads[19][5]).slice(0,10));
  assert.deepEqual(roads[5].p.slice(-10),W.pts(raw.roads[5][5]).slice(-10));
  assert.equal(linkPlan(D),D);
  const stale={...D,yihuLink:null};
  assert.equal(linkPlan(stale),stale);
  const cut=W.kerbCuts(D.bays);
  for(const [frame,id,a,b,d] of [[lower,5,-5,3,-4.58],[upper,19,127.5,138.3,2.83]]){
    for(let s=a;s<=b;s+=.12){
      const p=frame.point(s,d);
      assert.ok(linkCut(...p,id)&&cut(...p,roads[id],.2));
      assert.ok(!linkCut(...p,id+1));
      assert.ok(linkLift(...p)>0);
    }
  }
  assert.equal(linkCut(...lower.point(0,4.58),5),false);
  for(const [a,b] of laneMarks(roads[5]))assert.ok(a>593||b<578.4);
  for(let s=0;s<80;s+=.25)for(const d of [-2.5,-.65,0,.65,2.5]){
    const [x,z]=drive.point(s,d);clear(x,z,.1);
    assert.ok(linkLift(x,z)>.12||W.roadGap(x,z)<0);
    for(let i=0;i<estate.length;i++)assert.ok(segmentDistance(x,z,estate[i],estate[(i+1)%estate.length])>65);
  }
});

test('the terrain edit preserves both tower datums and stays within twelve interior vertices',()=>{
  const {H,step,nx}=W.terr,copy={...W.terr,H:H.slice()};
  for(const [i,h] of [23.75,24.3,25.45,26.9,22.9,23.4,24.5,25.925,22.15,22.65,23.7,25.05].entries()){
    const x=638+i%4*step,z=728+Math.floor(i/4)*step;
    for(const a of [-step,step])for(const b of [-step,step])assert.ok(W.inside(estate,x+a,z+b));
    copy.H[(z-W.box[2])/step*nx+(x-W.box[0])/step]=h;
  }
  const original=copy.H.slice();
  linkGrade({},copy,W.box);
  assert.deepEqual(original,copy.H);
  linkGrade(D,copy,W.box);
  assert.deepEqual(copy.H,H);
  assert.equal(H.filter((h,i)=>h!==original[i]).length,12);
  for(const [i,h] of [29.592,30.406].entries())
    assert.ok(Math.abs(Math.max(...sites[i].map(q=>ground(...q)))-h)<.001);
  for(let s=0;s<80;s+=.125){
    const h=(u,v)=>ground(...drive.point(s+u,v));
    assert.ok(Math.abs(h(1,0)-h(-1,0))/2<.159);
    assert.ok(Math.abs(h(0,2.75)-h(0,-2.75))/5.5<.073);
  }
});

test('all eleven parked vehicles clear the through lane, gates and one another',()=>{
  const blocked=obstructedParking(D.items);
  assert.equal(cars.length,11);
  for(const [i,q] of cars.entries()){
    const row=D.yihuLink.cars[i],paint=D.yihuDrive.paint.get(row),{x,z,s}=q;
    assert.ok(paint&&D.items.includes(row)&&!blocked(row[0],row[1]));
    assert.ok(!blocksTravelLane(x,z,roadH,s)&&!lakesideBlocked({...q,...paint}));
    for(const u of [-1.2,0,1.2])for(const v of [-2.6,0,2.6]){
      const a=x+u*Math.cos(s)+v*Math.sin(s),b=z-u*Math.sin(s)+v*Math.cos(s);
      clear(a,b,.07,q);
      assert.ok(linkLift(a,b)>=.12&&W.roadGap(a,b)>.2);
    }
  }
  for(const [x,z] of D.bays)assert.ok(!cars.some(t=>t.x===x/10&&t.z===z/10));
  const hump=speedHumps(roads,roadH,[]).find(t=>t.r.i===19&&t.d===127.5);
  assert.ok(hump&&hump.count===8&&!hump.table);
  for(let v=-1.9;v<2;v+=.25)clear(...hump.point(0,v),.45);
  assert.equal(humpField([hump])(hump.x,hump.z),.05);
  assert.ok(!speedHumps(roads,roadH,[[hump.x,hump.z,3]]).some(t=>t.r.i===19&&t.d===127.5));
});

for(const compact of [true,false])test('booth 56, mirrors, chains and planting leave the junction open, compact='+compact,()=>{
  let digits=0,boards=0,numerals=0,arrow=0;
  const [sx,sz]=drive.point(29.7,4.42);
  const [mx,mz]=drive.point(9.071,6.372),pages=[0,0],posts=[];
  const heads=[0,0,0],sashes=[],returns=[],panes=[];
  const discs=[[698.91,742.02,-1.463],[646.038,730.362,2.08],[...upper.point(140.168,-3.438),.528]];
  const mirrors=discs.slice(0,2).map(([x,z])=>({x,z,b:new W.Buf(false)}));
  let signFaces=0;
  const walls=[],solids=[],surfaces={lane:new W.Buf(),yihuBond:new W.Buf(),kerb:new W.Buf()};
  const part=(m,x,y,z)=>{assert.ok(Number.isFinite(y));inside(x,z)};
  const site={...W,walls,sign(...a){part(...a);boards++},cyl:part,ball:part,V:(...p)=>p,beam(){},
    solid:(x,z,w,d,a=0)=>{
      solids.push([x,z,w,d]);
      for(const u of [-w/2,w/2])for(const v of [-d/2,d/2])
        clear(x+u*Math.cos(a)+v*Math.sin(a),z-u*Math.sin(a)+v*Math.cos(a));
    },box:(m,x,y,z,w,h,d,c,a=0)=>{
      assert.ok(Number.isFinite(y)&&w>0&&h>0&&d>0);
      if(m==='metal'&&Math.hypot(x-mx,z-mz)<2&&h>2)posts.push([x,z]);
      if(m==='metal'&&Math.abs(x-kiosk[0])<.8&&Math.abs(z-kiosk[1])<.8&&h>1){
        if(x<kiosk[0]-.7)sashes.push([x,z,d]);
        if(z<kiosk[1]-.66)returns.push([z,d]);
      }
      for(const u of [-w/2,w/2])for(const v of [-d/2,d/2])
        inside(x+u*Math.cos(a)+v*Math.sin(a),z-u*Math.sin(a)+v*Math.cos(a));
    },buf:(m,x,z)=>surfaces[m]??mirrors.find(q=>m==='metal'&&q.x===x&&q.z===z)?.b??({quad(a,b,c,d,n,uv,col){
      // Check each face of the open door against the 31 mm half-depth.
      if(m==='plain'&&Math.hypot(a[0]-kiosk[0],a[2]-kiosk[1])<1.8&&Math.abs(n[0])>.9&&Math.abs(n[2])>.3){
        const offsets=[a,b,c,d].map(([x,,z])=>(x-kiosk[0]-.417)*n[0]+(z-kiosk[1]-.76)*n[2]);
        assert.ok(offsets.every(v=>v>.031&&Math.abs(v-offsets[0])<1e-6));
        assert.ok((b[0]-a[0])*n[2]-(b[2]-a[2])*n[0]>0);
        panes.push(Math.round(offsets[0]*1000)*Math.sign(n[0]));
      }
      // Two distinct display windows with flat print within the collision depth.
      if(m==='metal'&&Math.hypot(a[0]-mx,a[2]-mz)<2){
        const side=(a[0]-mx)*n[2]-(a[2]-mz)*n[0]>0?1:0;
        pages[side]++;
        for(const [x,,z] of [a,b,c,d]){
          const u=((x-mx)*n[2]-(z-mz)*n[0])*(side?1:-1),depth=(x-mx)*n[0]+(z-mz)*n[2];
          assert.ok(u>.341&&u<1.641&&depth>.0555&&depth<.09);
        }
      }
      if([.608,.336].includes(col[0])){
        const [x,z,yaw]=discs[2];
        if(Math.hypot(a[0]-x,a[2]-z)<.5){
          for(const [u,,v] of [a,b,c,d])
            assert.ok((u-x)*Math.sin(yaw)+(v-z)*Math.cos(yaw)>.049);
          signFaces++;
        }
      }
      if(m==='plain'&&col[0]===.749&&col[1]===.733){
        const q=drive.station(a[0],a[2],-2,2);
        if(q&&Math.abs(q[1])>.5){
          const i=q[0]>40?2:q[1]<0?1:0;
          const sign=i===1?1:-1,base=(i===2?58.6:16.144)+sign*.74;
          const offset=[1.418,-1.419,1.49][i];
          if(Math.abs(q[1]-offset)>.09||sign*(q[0]-base)>.01){
            heads[i]++;
            for(const [x,y,z] of [a,b,c,d]){
              const [s,t]=drive.station(x,z,-2,2),u=sign*(s-base);
              assert.ok(u>-.001&&u<.801);
              assert.ok(Math.abs(t-offset)<=.389-.47*u);
              assert.ok(y-ground(x,z)>linkLift(x,z));
            }
          }
        }
      }
      if(col[0]===.399)digits++;
      if(Math.hypot(a[0]-sx,a[2]-sz)<.5&&(col[0]===.016||col[0]===.92)){
        assert.ok(n[0]<-.99);
        const h=a[1]-ground(sx,sz);
        if(col[0]===.016){assert.ok(h>2.6&&h<3.01);numerals++}
        else if(h<2.4){assert.ok(h>1.82);arrow++}
      }
      assert.ok(uv.flat().every(Number.isFinite));
      for(const [x,y,z] of [a,b,c,d])part(m,x,y,z);
      const u=b.map((v,i)=>v-a[i]),v=c.map((w,i)=>w-a[i]);
      const norm=u.map((_,i)=>u[(i+1)%3]*v[(i+2)%3]-u[(i+2)%3]*v[(i+1)%3]);
      assert.ok(n.reduce((sum,x,i)=>sum+x*norm[i],0)>0,m+' '+a.join());
    }})};
  const items=yihuLink(site,compact);
  for(const [m,{P,U,I,N,nv,ni}] of Object.entries(surfaces)){
    assert.ok(nv>0&&(m==='kerb'||nv<ni*.4));
    for(let i=0;i<nv;i++){
      part(null,...P.subarray(3*i,3*i+3));
      assert.ok(Number.isFinite(U[i*2]+U[i*2+1]));
    }
    for(let i=0;i<ni;i+=3){
      const a=I[i]*3,b=I[i+1]*3,c=I[i+2]*3;
      const u=[0,1,2].map(k=>P[b+k]-P[a+k]),v=[0,1,2].map(k=>P[c+k]-P[a+k]);
      const dot=u.reduce((sum,_,k)=>sum+N[4*I[i]+k]*
        (u[(k+1)%3]*v[(k+2)%3]-u[(k+2)%3]*v[(k+1)%3]),0);
      assert.ok(dot>0,m+' '+P.subarray(a,a+3));
    }
  }
  assert.equal(signFaces,46);
  // Mirrors now have indexed curved faces. Check every vertex, including
  // the back, against the pole and check the crown projects past the glass.
  for(const [x,z,yaw] of discs.slice(0,2)){
    const mirror=mirrors.find(q=>q.x===x&&q.z===z).b;
    assert.ok(mirror);
    const {P,N,I,nv,ni}=mirror;
    for(let t=0;t<ni;t+=3){
      const [a,b,c]=Array.from(I.slice(t,t+3));
      const ab=[0,1,2].map(i=>P[3*b+i]-P[3*a+i]);
      const ac=[0,1,2].map(i=>P[3*c+i]-P[3*a+i]);
      const cross=ab.map((_,i)=>ab[(i+1)%3]*ac[(i+2)%3]-ab[(i+2)%3]*ac[(i+1)%3]);
      assert.ok(cross.reduce((sum,d,i)=>sum+d*N[4*a+i],0)>0);
    }
    let depth=0;
    for(let i=0;i<nv;i++){
      const d=(P[3*i]-x)*Math.sin(yaw)+(P[3*i+2]-z)*Math.cos(yaw);
      assert.ok(d>.049);
      depth=Math.max(depth,d);
      part('metal',P[3*i],P[3*i+1],P[3*i+2]);
    }
    assert.ok(depth>.24&&depth<.26&&ni===134*3);
  }
  for(const count of heads)assert.ok(count>=1&&count<=3);
  // The west pane overlaps the fixed glass, exposing the north end.
  assert.equal(sashes.length,2);
  const [[a,z,w],[b,Z,Wd]]=sashes;
  assert.ok(b<a&&Z-Wd/2>kiosk[1]-.25&&Z+Wd/2>z-w/2);
  assert.equal(returns.length,1);
  assert.ok(returns[0][0]-returns[0][1]/2<kiosk[1]-.743);
  assert.equal(posts.length,4);
  assert.deepEqual(pages,[35,22]);
  assert.equal(numerals,17);
  assert.equal(arrow,3);
  assert.ok(solids.some(([x,z])=>x===sx&&z===sz));
  assert.deepEqual(panes.sort((a,b)=>a-b),[-42,-36,36,42]);
  assert.ok(digits>20&&boards===1&&walls.length===15);
  assert.ok(solids.some(([x,z,w])=>x===kiosk[0]&&z===kiosk[1]&&w===1.628));
  for(const {x,z} of items)clear(x,z,.17);
  for(const pt of [t=>drive.point(t*80,0),t=>gatePoint(0,t*8)]){
    for(let t=0;t<=1;t+=.005){
      const [x,z]=pt(t);
      for(const [a,b,w,d] of solids)assert.ok(Math.hypot(a-x,b-z)>Math.max(w,d)/2+1.2);
      for(const [a,b,A,B] of walls)assert.ok(segmentDistance(x,z,[a,b],[A,B])>1.2);
    }
  }
});

test('the concrete walk joins the brick crossing and clears the notice posts and first parked car',()=>{
  const [x,z]=drive.point(9.071,6.372);
  for(let s=2.61;s<10.08;s+=.07)for(const f of [.02,.5,.98]){
    const d=driveEdge(s)*(1-f)+noticeEdge(s)*f,[u,v]=drive.point(s,d);
    clear(u,v);
    assert.equal(linkLift(u,v),.217);
    assert.ok((v-z)*Math.cos(.583)-(u-x)*Math.sin(.583)>.18);
  }
});

test('the garden walk meets the van apron and stays inside 倚湖湾 on both sides of the bend',()=>{
  for(let s=.04;s<gardenLength;s+=.1)for(const d of [-1.27,0,1.27]){
    const [x,z]=gardenWalk.point(s,d);
    clear(x,z);
    assert.equal(linkLift(x,z),.128);
  }
});

test('the fork warning sits on its backing and the litter bin has an open mouth',()=>{
  const [A,B]=upper.point(124.07,3.598),g=ground(A,B);
  const bin=new W.Buf(false),noop=()=>{};
  let front,back,posts=0;
  yihuLink({...W,walls:[],beam:noop,solid:noop,ball:noop,
    cyl:(m,x,y,z,r,h)=>{
      if(m==='metal'&&r===.049&&h>2){
        assert.ok(y<ground(x,z));
        posts++;
      }
    },V:(...p)=>p,
    sign:(...args)=>{front=args},
    box:(m,...p)=>{if(m==='metal'&&p[3]===1.079&&p[4]===1.079)back=p},
    buf:(m,x,z)=>m==='metal'&&x===A&&z===B?bin:new W.Buf(false)},true);
  assert.equal(posts,5);
  const [,x,y,z,a,w,h]=front,[X,Y,Z,width,height,d,,angle]=back;
  assert.deepEqual([a,w,h],[angle,width,height]);
  assert.ok(Math.abs(y-Y-height/2)<.001);
  assert.ok(Math.abs((x-X)*Math.cos(a)-(z-Z)*Math.sin(a))<.001);
  assert.ok(Math.abs((x-X)*Math.sin(a)+(z-Z)*Math.cos(a)-d/2-.003)<.001);
  const heights=[];
  let feet=0;
  for(let i=0;i<bin.nv;i++){
    const [u,v,t]=bin.P.subarray(3*i,3*i+3);
    if(v<ground(u,t))feet++;
    if(bin.N[4*i+1]===127&&Math.hypot(u-A,t-B)<.26)heights.push(v-g);
  }
  assert.ok(Math.abs(Math.max(...heights)-Math.min(...heights)-.16)<.001);
  assert.equal(feet,24);
  assert.ok(bin.ni<96*3);
});
