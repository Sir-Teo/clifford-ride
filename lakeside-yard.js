import {lakesideMap,angle,gatePoint,plunge,campusFloor} from './lakeside-site.js';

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
function play(W){
  climbingFrame(W);playhouse(W);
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
  // Entrance treads, two rails and the narrow grate above the overflow.
  for(let i=0;i<4;i++)
    W.box('schoolTile',a+.154+i*.306,floor+.198,v,.306,.209-i*.056,1.7,'#99d6df');
  for(const side of [-1,1]){
    const z=v+side*.855;
    for(let j=0;j<2;j++)W.cyl('metal',a+j*1.07,floor+.195,z,.025,.87-.165*j,steel,8);
    W.box('metal',a+.535,floor+.956,z,1.14,.045,.045,steel,0,0,-.153);
  }
  W.box('white',u,floor+.197,B+.226,w,.047,.175,'#725e50');
  for(let i=0;i<169;i++)W.box('metal',a+.039+i*w/169,floor+.242,B+.226,.045,.02,.177,steel);
  W.box('hedge',u+1,floor+.026,B+.81,w-2,.49,.84,[.97,.94,.52]);
  for(let i=0;i<=64;i++){
    const x=a+i*w/64;
    W.box('white',x,floor+.224,b-.225,.086,.713,.058,white);
    W.cyl('white',x,floor+.927,b-.225,.055,.073,white,5,.01);
  }
  for(const h of [.36,.774])W.box('white',u,floor+h,b-.223,w,.07,.089,white);
  for(const z of [b+.44,B-.44]){
    W.cyl('metal',a-.73,floor,z,.046,2.24,'#524c43',9);
    W.cyl('plain',a-.73,floor+2.19,z,1.067,.39,'#867267',10,.139);
  }
  W.solid(u,v+.36,w+.64,d+1.45);
}
export function makeSchoolGrounds(W){
  const court=paving(W);
  schoolGate(W);play(W);
  const lower=[[753,743],[756,743],[756,668],[723,668],[695,668],[691,676],[691,690],gatePoint(-9.43,-1.17)];
  const upper=[[774,649],[772,654],[772,728],[785,728]];
  W.fence(lower,1.86,4);
  W.fence(upper,1.52,4.2);
  W.fence([gatePoint(9.43,-1.17),[710.3,737.2],[717.1,744.7],[728,744.7],[728,743]],1.63,4);
  return court;
}
