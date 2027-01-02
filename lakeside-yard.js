import {lakesideMap,angle,gatePoint,plunge,campusFloor} from './lakeside-site.js';

import {lakesideGarden} from './lakeside-garden.js';
import {climbingFrame,playhouse} from './lakeside-play.js';
import {tiledPool} from './tiled-pool.js';
import {schoolGate} from './lakeside-gate.js';
const white='#fffdf1';
const floor=campusFloor-.06;
function paving(W){
  const court=W.patch(683,689,731,743,22,(g,w,h)=>{
    g.translate(-683,-689);
    function fill(p,c){
      g.beginPath();
      p.forEach(([x,z])=>g.lineTo(x,z));
      g.closePath();g.fillStyle=c;g.fill();
    }
    fill(lakesideMap.decks[1],'#c2b6a8');
    g.save();g.clip();
    g.translate(...gatePoint(0,0));g.rotate(-angle);
    g.fillStyle='#3685b3';g.fillRect(-5,-12,10,12.08);
    for(let i=0;i<3;i++){
      g.fillStyle='#746d60';g.fillRect(-4,1.11+1.3*i,8,.052);
    }
    for(const s of [-1,1]){
      g.fillStyle='#8c7964';g.fillRect(s*2.95,0,.056,5);
      for(let i=0;i<6;i++){
        g.fillStyle='#d9b363';g.fillRect(s*3.61-.23,.25+i*.69,.5,.174);
      }
    }
    g.restore();
    g.save();
    fill(lakesideMap.decks[0],'#3770b9');g.clip();
    g.fillStyle='#5bb4df';
    g.beginPath();g.moveTo(690,715);
    g.bezierCurveTo(700,715,705,712,711,714);
    g.bezierCurveTo(716,715.8,717,713.9,723,714.45);
    g.lineTo(729,715);g.lineTo(730,719.08);
    g.bezierCurveTo(723,720.4,717,718.3,710,720.22);
    g.bezierCurveTo(702,722.6,698,718.4,690,722.65);
    g.closePath();g.fill();
    g.beginPath();g.ellipse(718,735,8.3,7.4,-.6,0,2*Math.PI);g.fill();
    g.fillStyle='#367753';g.beginPath();g.roundRect(697.06,702.7,16.47,6.02,1.3);g.fill();
    g.fillStyle='#f0ce6e';
    for(let i=0;i<11;i++)for(let j=0;j<3;j++){
      g.beginPath();
      for(let k=0;k<10;k++){
        const a=k*Math.PI/5,r=k%2?.045:.114;
        g.lineTo(698.1+i*1.4+r*Math.cos(a),709.25+j*1.29+r*Math.sin(a));
      }
      g.closePath();g.fill();
    }
    g.restore();
    g.save();g.translate(...gatePoint(0,0));g.rotate(-angle);
    for(const s of [-1,1]){
      g.fillStyle='#b4aa8e';g.fillRect(s*5.34-1.37,1.05,2.78,3.41);
      g.fillStyle='#5b653e';g.fillRect(s*5.34-1.37,1.05,2.78,1.85);
    }
    g.restore();
    for(const p of lakesideMap.beds)fill(p,'#608447');
  },.102,.85);
  for(const [[x,z],,[X,Z]] of lakesideMap.beds){
    W.box('plain',(x+X)/2,floor-.12,(z+Z)/2,X-x,.17,Z-z,'#779858');
    W.box('hedge',(x+X)/2,floor,(z+Z)/2,X-x-.26,.45,Z-z-.4,[.83,.93,.64]);
    W.solid((x+X)/2,(z+Z)/2,X-x,Z-z);
  }
  return court;
}
export function splashPool(W){
  // A tiled splash pool with a white picket fence below the north windows.
  const [[a,b],,[A,B]]=plunge,u=(a+A)/2,v=(b+B)/2;
  const w=A-a,d=B-b,steel='#a9afb1';
  W.box('schoolTile',u,floor-.14,v,w+.79,.335,d+.83,'#d3c9b1');
  tiledPool(W.mats,'schoolPool',0x4eb1c6);
  // A horizontal sheet inside the tile coping. Falloff toward the
  // classroom wall gives a shaded strip along the feet of the pickets.
  const water=W.buf('schoolPool',u,v);
  // Both UVs and shading are affine along each 13 m strip.
  for(let j=0;j<6;j++){
    const q=[[0,1],[1,1],[1,0],[0,0]].map(([x,z])=>[a+x*w,floor+.21,b+(j+z)*d/6]);
    const t=j=>.97-.31*Math.exp(-j);
    water.quad(...q,[0,1,0],q.map(([x,,z])=>[x/3,z/3]),[1,1,1],undefined,
      [t(j+1),t(j+1),t(j),t(j)]);
  }
  for(const side of [-1,1]){
    W.box('schoolTile',u,floor+.176,v+side*(d/2+.071),w+.29,.16,.15,'#97ccd3');
    W.box('schoolTile',u+side*(w/2+.08),floor+.176,v,.17,.16,d,'#97ccd3');
  }
  // The shallow bay ends at the inner rail. Only the upper treads
  // rise above the filled pool's waterline.
  const lip=a+1.61;
  W.box('schoolTile',a+.805,floor+.19,v-.76,1.61,.113,d-1.52,'#8bcbd8');
  W.box('schoolTile',lip,floor+.19,v-.76,.115,.16,d-1.52,'#a1d6df');
  for(let i=0;i<4;i++)
    W.box('schoolTile',a+.2+i*.4,floor+.195,B-.76,.4,.197-i*.052,1.52,'#99d6df');
  for(const z of [B-1.52,B-.025]){
    for(let j=0;j<2;j++)W.cyl('metal',a+.17+j*1.38,floor+.195,z,.025,.93-.23*j,steel,8);
    W.box('metal',a+.86,floor+.988,z,1.55,.045,.045,steel,0,0,-Math.atan(1/6));
  }
  // A single dark channel supports the slats. Only their tops show.
  W.box('white',u,floor+.194,B+.254,w,.06,.212,'#594e43');
  const trim=W.details?W.details.batch('white',u,B,W.Buf,false):W.buf('white',u,B);
  const uv=[[0,1],[1,1],[1,0],[0,0]];
  function strip(x,z,y,width,depth,color){
    trim.quad(...uv.map(([i,j])=>[x+(i-.5)*width,floor+y,z+(j-.5)*depth]),[0,1,0],uv,color);
  }
  for(let i=93;i<169;i++)strip(a+(i+.5)*w/169,B+.254,.259,.045,.212,[.56,.55,.52]);
  // Foam boards laid over the coping, with paired recessed grips.
  for(let i=0;i<21;i++){
    const x=a+.23+i*.338;
    W.box('white',x,floor+.26,B+.18,.313,.033,.437,white);
    for(const side of [-1,1])strip(x+side*.069,B+.218,.301,.082,.028,[.19,.18,.15]);
  }
  W.box('schoolTile',u,floor-.09,B+.607,w,.29,.49,'#cdbca9');
  W.box('hedge',u+1,floor+.026,B+1.177,w-2,.371,.68,[.97,.94,.52]);
  W.box('hedge',u+1,floor+.04,B+.943,w-2,.402,.224,[1.12,.46,.37]);
  W.box('hedge',u,floor+.12,b-.48,w,.59,.29,[.8,.78,.56]);
  for(let i=0;i<=64;i++){
    const x=a+i*w/64;
    W.box('white',x,floor+.224,b-.225,.086,.713,.058,white);
    W.cyl('white',x,floor+.927,b-.225,.055,.073,white,5,0);
  }
  for(const h of [.36,.774])W.box('white',u,floor+h,b-.223,w,.07,.089,white);
  for(let i=0;i<=4;i++)
    W.box('white',a+i*w/4,floor+.195,b-.183,.116,.87,.109,white);
  const x=a-.73,z=b+1.14;
  W.cyl('metal',x,floor,z,.046,2.39,'#524c43',9);
  W.cyl('plain',x,floor+2.18,z,1.067,.13,'#483a46',10,1.067);
  W.cyl('plain',x,floor+2.31,z,1.067,.29,'#807480',10,.139);
  W.solid(x,z,.1,.1);
  W.solid(u,v+.46,w+.64,d+2.12);
}
export function makeSchoolGrounds(W){
  const court=paving(W);
  schoolGate(W);climbingFrame(W);playhouse(W);splashPool(W);
  const lower=[[753,743],[756,743],[756,668],[723,668],[695,668],[691,676],[691,690],gatePoint(-9.43,-1.17)];
  const upper=[[774,649],[772,654],[772,728],[785,728]];
  W.fence(lower,1.86,4);
  W.fence(upper,1.52,4.2);
  W.fence([gatePoint(9.43,-1.17),[710.3,737.2],[717.1,744.7],[717.1,753.5],[755.8,753.5],[755.8,743]],1.63,4);
  lakesideGarden(W);
  return court;
}
