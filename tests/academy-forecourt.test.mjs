import test from 'node:test';
import assert from 'node:assert/strict';
import {PerspectiveCamera,Vector3} from '../lib/three.module.min.js';
import {academyLift} from '../academy-site.js';
import {mast,seat,platformLift,forecourt} from '../academy-forecourt.js';
import {gate} from '../academy-entrance-plan.js';
import {kickoff,clothPoint,ballStep} from '../school-lawn-play.js';
import {courtWalk,paintedCourt,sideline} from '../school-court-walk.js';
import {schoolSportsPlan} from '../school-sports.js';
import {landmarkLook} from '../photo-views.js';
import {groundStart} from '../campus-grounds.js';
import * as W from '../world.js';
import data from '../data/world.json' with {type:'json'};

W.setData(data);W.prepRoads();
const surface=(x,z)=>W.ground(x,z)+academyLift(x,z,W.ground);
const close=(a,b,epsilon=.001)=>assert.ok(Math.abs(a-b)<epsilon,[a,b].join());

test('the flag hoist stays on the taper and the stone plinth carries the walker',()=>{
  const {x,z}=mast,ground=W.ground,base=ground(x,z)+.304;
  const solids=[],poles=[];
  forecourt({ground,buf:()=>({quad(){}}),lin:W.lin,box(){},cyl:(...v)=>poles.push(v),solid:(...v)=>solids.push(v)});
  assert.deepEqual(solids.map(([x,z])=>[x,z]),[[x,z],[seat.x,seat.z]]);
  close(Math.max(...poles.map(([,x,y,z,r,h])=>y+h)),ground(x,z)+mast.top,.07);
  for(const dx of [-1,0,1])for(const dz of [-2,0,2])close(surface(x+dx,z+dz),base);
  assert.equal(platformLift(x+1.61,z,ground),0);
  // Centre of the extra tread on the downhill face, between two risers.
  for(const side of [-1,1]){
    const lane=z+side*.96;
    close(surface(x-1.598,lane),base-.169,.037);
    for(const stride of [.046,.11,.227,.27])for(let i=-2.3;i<2.14;i+=.013){
      const change=surface(x+i+stride,lane)-surface(x+i,lane);
      assert.ok(Math.abs(change)<.205,'approach '+[i,stride,change]);
    }
  }
  close(surface(seat.x,seat.z),ground(seat.x,seat.z)+.116);
  for(let t=0;t<17;t+=.3){
    for(const v of [0,.5,1])assert.deepEqual(clothPoint(0,v,t),clothPoint(0,v,0));
    assert.ok(clothPoint(1,0,t)[2]<-.7);
    assert.ok(clothPoint(.6,1,t)[1]<clothPoint(.6,0,t)[1]-1.27);
  }
  assert.ok(Math.abs(clothPoint(1,0,0)[2]-clothPoint(1,0,2)[2])>.46);
});

test('the lawn stool has splayed feet, low crossbars and an open grip',()=>{
  const faces=[],rails=[];
  forecourt({ground:()=>-.113,buf:()=>({quad:(...q)=>faces.push(q)}),lin:W.lin,
    box(m,x,y){if(Math.abs(x-seat.x)<.3)rails.push(y)},solid(){},cyl(){}});
  assert.equal(rails.length,4);
  assert.ok(rails.every(y=>y>.08&&y<.1));
  const profile=faces.filter(([a,b,c,d,n])=>Math.abs(n[1])>.1&&Math.abs(n[1])<.9);
  assert.equal(profile.length,8);
  assert.equal(profile.filter(q=>q[4][1]>0).length,4);
  for(const [a,b,c,d,n] of profile){
    const edge=new Vector3(...c).sub(new Vector3(...b));
    close(edge.dot(new Vector3(...n)),0);
  }
  const legs=faces.filter(([a])=>a[1]===0);
  assert.equal(legs.length,16);
  const radius=i=>Math.max(...legs.map(q=>Math.abs(q[i][0]-seat.x)));
  assert.ok(radius(0)>.19&&radius(2)<.18);
  for(const [a,b,c,,n] of faces){
    const ab=new Vector3().fromArray(b).sub(new Vector3().fromArray(a));
    const ac=new Vector3().fromArray(c).sub(new Vector3().fromArray(a));
    assert.ok(ab.cross(ac).dot(new Vector3().fromArray(n))>0);
  }
  const grip=faces.filter(([a,b])=>[a,b].every(p=>
    Math.abs(p[0]-seat.x)<.07&&Math.abs(p[2]-seat.z)<.02));
  assert.equal(grip.length,4);
  assert.ok(faces.length*2+rails.length*12<=128);
});

test('CA flyover and low shot retain the film landmarks in the uncropped 852 × 480 frame',()=>{
  const project=hash=>{
    const {x,z,d,focus,p,yaw,fov}=landmarkLook(hash,W.ground);
    const camera=new PerspectiveCamera(fov,852/480,.03,1000);
    const aim=new Vector3(x,W.ground(x,z)+focus,z);
    camera.position.copy(aim).add(new Vector3(Math.sin(yaw)*Math.cos(p),Math.sin(p),Math.cos(yaw)*Math.cos(p)).multiplyScalar(d));
    camera.lookAt(aim);camera.updateMatrixWorld();
    return (x,z,h,u,v,tolerance)=>{
      const pt=new Vector3(x,W.ground(x,z)+h,z).project(camera);
      close(426*(1+pt.x),u,tolerance);close(240*(1-pt.y),v,tolerance);
    };
  };
  const fly=project('#flag2018');
  // Frame at 3.000 s, when the underside of the gate still frames
  // the lawn and all six palm trunks are visible along the bottom.
  // The gate stands 7 m nearer the lawn than it did when the camera was
  // first fitted. The new camera splits the difference between the two
  // sources, so single points are now up to 30 px out.
  fly(gate.x,gate.z,(.39+11.047)*gate.k,416,67,30);
  fly(mast.x,mast.z,mast.top,450,125,30);
  fly(307.65,-152.45,.287,460,270,13);
  fly(329.52,-153.28,10.95,462,145,13);
  fly(307.65,-173.53,7.58,163,182,30);
  fly(307.65,-132.98,7.08,766,172,28);
  fly(268.21,-157.72,3.803,312,331,30);
  fly(268.17,-149.51,3.963,598,331,16);
  project('#play2018')(kickoff.x,kickoff.z,.344,492,353,36);
  project('#stool2018')(seat.x,seat.z,.33,445,231,29);
});

const fresh=()=>({...kickoff,y:surface(kickoff.x,kickoff.z)+.113,vx:0,vy:0,vz:0,wait:0});
test('approach, sprint and retreat on the plaza. Ball settles at 20, 60 and 120 Hz',()=>{
  const start=groundStart('#campus/kick');
  close(kickoff.x,start.x);assert.ok(kickoff.z>start.z);
  const roll=(speed,hz)=>{
    const b=fresh(),walker={...start,z:b.z-.51,dx:0,dz:Math.sign(speed),v:Math.abs(speed)};
    ballStep(b,1/hz,walker,surface);
    if(speed<=0){close(b.z,kickoff.z);return}
    assert.ok(b.y>fresh().y&&b.vz>4);
    walker.v=0;
    for(let i=1;i<12*hz;i++){
      ballStep(b,1/hz,walker,surface);
      assert.ok(b.y>=surface(b.x,b.z)+.1129);
      assert.ok(Math.hypot(b.x-307.65,b.z+152.45)<=19.94001);
    }
    close(Math.hypot(b.vx,b.vy,b.vz),0);
    return b.z;
  };
  roll(-2.2,20);roll(0,60);
  const slow=roll(2.2,120);
  assert.ok(slow-kickoff.z>4);
  for(const hz of [20,60])close(roll(2.2,hz),slow,.005);
  assert.ok(roll(5.4,60)>slow+1);
});

test('03:55 basketball sideline has continuous tiles, hedge and screen clear of all three goals',()=>{
  const blocks=[],rails=[];
  courtWalk({ground:W.ground,lin:W.lin,buf:()=>({quad(){}}),patch:(x,z,X,Z,res,draw)=>{
    close(z,sideline);draw({fillRect(){}},X-x,Z-z);
  },solid:(...s)=>blocks.push(s),box:(m,x,y,z,w,h,d)=>{
    if(m==='metal'&&w>10)rails.push([x,z]);
    assert.ok(w>0&&h>0&&d>0&&(x-w/2>400||z-d/2>sideline));
  }});
  assert.equal(rails.length,3);
  for(const [x,z] of rails){close(x,367.4);close(z,-337.32)}
  for(let x=340;x<394;x+=.35){
    for(const z of [-339.2,-339.35,-340.6]){
      assert.ok(!blocks.some(([u,v,w,d])=>Math.abs(x-u)<w/2+.31&&Math.abs(z-v)<d/2+.31));
      close(surface(x,z),30.335);
    }
  }
  const all=schoolSportsPlan(data).courts;
  for(const q of all){
    const updated=paintedCourt(q);
    if(!q.half){assert.equal(updated,q);continue}
    close(updated.z-updated.d/2,q.z-q.d/2);
    assert.ok(updated.z+updated.d/2<sideline&&updated.d>8.4);
  }
});
