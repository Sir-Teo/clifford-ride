import test from 'node:test';
import assert from 'node:assert/strict';
import {clubClock} from '../club-clock.js';
import {clubHallBlocked} from '../club-hall.js';
import * as W from '../world.js';
import data from '../data/world.json' with {type:'json'};

W.setData(data);
W.prepRoads();
const boxes=[],signs=[],walls=[],panels={};
clubClock({box:(...args)=>boxes.push(args),sign:(...args)=>signs.push(args),walls,
  buf:key=>panels[key]??=new W.Buf(),ground:W.ground,lin:W.lin});

test('the recessed clock portico stays within the west entrance and well clear of both streets and bridge',()=>{
  assert.equal(walls.length,3);
  for(const [,x,y,z,w,h,d,,yaw,rx,rz] of boxes){
    assert.ok([x,y,z,w,h,d,yaw,rx,rz].every(Number.isFinite));
    assert.ok(Math.min(w,d,h)>0);
    assert.equal(yaw,-Math.PI/2);
    assert.ok(x-d/2>=631.6&&x+d/2<(y>49?636.01:635.56));
    assert.ok(z-w/2> -814.4&&z+w/2< -803);
    assert.ok(y+h<=51.151);
    assert.ok(W.roadGap(x-d/2,z)>9.6);
  }
  assert.ok(clubHallBlocked({x:627.1,z:-811.2,k:0}));
  assert.ok(!clubHallBlocked({x:627.1,z:-811.2,k:4}));
});

test('the bronze dial, lettering and number plaque face west with a full Roman chapter ring',()=>{
  const calls=[];
  const fn=()=>{};
  const g={save:fn,restore:fn,scale:fn,translate:fn,rotate:fn,strokeText:fn,arc:fn,
    beginPath:fn,lineTo:fn,moveTo:fn,closePath:fn,quadraticCurveTo:fn,bezierCurveTo:fn,
    fillRect:fn,fill:fn,stroke:fn,fillText:t=>calls.push(t),
    createLinearGradient:()=>({addColorStop:fn})};
  for(const [,x,y,z,yaw,w,h,opts] of signs){
    assert.equal(yaw,-Math.PI/2);
    assert.ok(x<635.15&&Math.abs(z+808.7)<4&&y>33&&y<50);
    opts.draw?.(g,w*110,h*110);
  }
  assert.deepEqual(calls.slice(0,12),'XII I II III IV V VI VII VIII IX X XI'.split(' '));
  assert.ok(calls.join('').includes('祈福度假俱乐部CLIFFORD RESORT CENTER'));
  assert.ok(calls.join('').includes('祈福集团展销厅CLIFFORD GROUP SALES CENTER'));
  assert.ok(signs.some(([label])=>label==='35'));
});

test('both reveal and dial are fully supported and have valid faces',()=>{
  let triangles=boxes.length*12;
  for(const q of Object.values(panels)){
    q.orient();
    triangles+=q.ni/3;
    for(let i=0;i<q.ni;i+=3){
      const [a,b,c]=q.I.slice(i,i+3);
      const delta=k=>[0,1,2].map(t=>q.P[3*k+t]-q.P[3*a+t]);
      const [x,y,z]=delta(b),[u,v,w]=delta(c),[X,Y,Z]=q.N.slice(4*a,4*a+3);
      assert.ok((y*w-z*v)*X+(z*u-x*w)*Y+(x*v-y*u)*Z>1e-5);
    }
  }
  // Includes the full fan of pitched approach pavers to the curb.
  assert.ok(triangles<4400);
});

test('each frosted panel spans adjacent beams and the divided fascia meets the outer beam',()=>{
  const rails=boxes.filter(([mat,,,z,w,h,d])=>mat==='metal'&&h===.192&&d>3)
    .map(b=>b[3]).sort((a,b)=>a-b);
  const cross=boxes.filter(([mat,,y,,w,h])=>mat==='plain'&&y===36.814&&w>11&&h===.213)
    .map(b=>b[1]).sort((a,b)=>b-a);
  assert.equal(rails.length,9);assert.equal(cross.length,7);
  const {P,nv}=panels.foyer;
  const panes=new Set(),lip=new Set();
  const close=(x,y)=>Math.abs(x-y)<.0001;
  for(let k=0;k<nv;k+=4){
    const [x,y,z,X,Y,Z,A,B]=P.subarray(3*k,3*k+8);
    const i=rails.findIndex(v=>Math.abs(z-v)<.01);
    assert.ok(i>=0&&i<8&&Math.abs(Z-rails[i+1])<.01);
    if(close(y,B)){
      const j=cross.findIndex(v=>close(x,v));
      assert.ok(j>=0&&j<6&&close(A,cross[j+1]));
      assert.ok(y>36.837&&y<36.837+.192);
      panes.add(i+','+j);
    }else{
      assert.ok(close(x,X)&&close(x,A)&&close(Y,y)&&B>37.3);
      assert.ok(Math.abs(x-cross.at(-1))<.05);
      lip.add(i);
    }
  }
  assert.equal(panes.size,48);
  assert.equal(lip.size,8);
  const clips=boxes.filter(([mat,,y])=>mat==='metal'&&y===36.987);
  assert.equal(clips.length,16);
  for(const [,x,y,z,,,d] of clips){
    assert.ok(x+d/2>cross.at(-1)&&x-d/2<cross.at(-1)-.036);
    assert.ok(rails.some(v=>Math.abs(z-v)<.07));
  }
  const lights=boxes.filter(([mat,,y])=>mat==='metal'&&y===36.765);
  assert.equal(lights.length,21);
  for(const [,x,y,z,,h] of lights){
    assert.ok(rails.some(v=>close(z,v)));
    assert.ok(x>cross.at(-1)&&x<cross[0]&&y+h>=36.837);
  }
});

test('both entrance pulls are attached near the side panes, clear of the central display',()=>{
  const handles=boxes.filter(([mat,,,,w,h])=>mat==='metal'&&w===.042&&h===.91);
  assert.equal(handles.length,2);
  for(const [,x,y,z,,,d] of handles){
    assert.ok(Math.abs(Math.abs(z+808.7)-1.804)<.04);
    const brackets=boxes.filter(([mat,X,Y,Z,w,h,D])=>mat==='metal'&&Z===z&&
      Y>y&&Y<y+.91&&X-D/2<x+d/2&&X+D/2>=635.46-.436-.18/2);
    assert.equal(brackets.length,2);
  }
});
