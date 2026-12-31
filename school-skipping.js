// The two peaks overlap in the end-line shot at 02:41. From the north
// the desks face the open red infield, with the striped turf behind them.
import {Vector3} from './lib/three.module.min.js';
import {shelter,shelterBlocks} from './school-sports-day.js';

const bays=[304.12,306.88],z=-548.95,deskZ=z-.32;
const stools=[[303.76,z+.23,1],[304.48,z+.23,1],[305.04,z-.23,3],
  [306.62,z+.23,1],[307.36,z+.23,1],[307.97,z-.58,2]];
const blue='#304ad7',white='#e7ecec',iron='#38424c';

export function skippingBlocks(block){
  for(const x of bays){
    shelterBlocks(block,x,z);
    block(x,deskZ,1.48,.64);
  }
  for(const [x,Z] of stools)block(x,Z,.36,.36);
}

// Use the existing field paint for contact shade. Coordinates here are
// relative to the north-west corner of the 93 by 173 metre track patch.
export function shadeStation(g){
  g.save();
  g.translate(-259,578);
  for(const x of bays)for(const t of [-.1,.16,.48]){
    g.fillStyle='rgba(20,20,52,.15)';
    g.fillRect(x-1.32+t,z-1.45+t,2.64-2*t,2.9-2*t);
  }
  for(const [x,Z] of stools)g.fillRect(x-.2,Z-.2,.4,.4);
  g.restore();
}

function bar({beam},a,b,d,c){
  beam('metal',new Vector3(...a),new Vector3(...b),d,d,c);
}

// Splayed legs and the stacked lips visible beside the desks.
function stool(env,x,y,Z,n){
  const {box}=env;
  for(const a of [-1,1])for(const b of [-1,1]){
    bar(env,[x+.154*a,y+.014,Z+.154*b],[x+.121*a,y+.395,Z+.121*b],.047,blue);
    box('plain',x+.154*a,y,Z+.154*b,.052,.022,.052,iron);
  }
  for(const s of [-1,1]){
    box('plain',x,y+.105,Z+.147*s,.292,.028,.03,blue);
    box('plain',x+.147*s,y+.105,Z,.03,.028,.292,blue);
  }
  for(let i=0;i<n;i++){
    const h=y+.364+.053*i;
    box('plain',x,h,Z,.317,.036,.317,blue);
    box('plain',x,h+.036,Z,.323,.012,.323,'#5073ed');
  }
}

function desk({box,cyl,buf,lin},x,y,i){
  const top=y+.764;
  for(const s of [-1,1]){
    const X=x+s*.635;
    // 02:35.6–02:37.5, pale T foot beside the spare rope.
    box('metal',X,y,deskZ,.062,.038,.541,'#898683');
    box('metal',X,y+.038,deskZ,.053,.666,.062,'#98948d');
    box('plain',x,y+.584,deskZ+s*.274,1.36,.123,.029,'#aa8b75');
  }
  box('metal',x,y+.251,deskZ,1.28,.023,.03,'#898683');
  box('plain',x,y+.704,deskZ,1.48,.06,.64,'#d4b293');
  // A few sheets on a clipboard and a pen.
  const u=x+(i?.245:-.127);
  box('plain',u,top,deskZ,.246,.012,.323,'#935c3d');
  box('white',u,top+.012,deskZ,.218,.007,.302,white);
  box('metal',u,top+.019,deskZ-.135,.092,.007,.029,iron);
  const ink=buf('plain',u,deskZ),rule=(a,b)=>[u+a,top+.021,deskZ+b];
  for(let j=0;j<7;j++){
    const v=-.095+j*.032;
    ink.quad(rule(-.09,v),rule(-.09,v+.003),rule(.09,v+.003),rule(.09,v),
      [0,1,0],[[0,0],[0,1],[1,1],[1,0]],lin('#7e95a9'));
  }
  box('plain',u+.158,top,deskZ,.013,.012,.152,'#345497');
  // A pair of bottles catches the light above the near leg at 02:35–37.
  for(const offset of i?[.501,.624]:[-.568]){
    const X=x+offset,Z=deskZ-(offset>.6?.124:.087);
    cyl('plain',X,top,Z,.048,.187,'#96b2bf',6);
    cyl('plain',X,top+.06,Z,.049,.068,white,6);
    cyl('plain',X,top+.187,Z,.048,.036,'#c8d7db',6,.023);
    cyl('plain',X,top+.223,Z,.023,.026,i?'#934850':blue,6);
  }
}

// Lay the long team rope down between rounds, with one end curling
// back on itself. The low cord and handles can be stepped over.
function rope(env,y,points){
  for(let i=1;i<points.length;i++){
    const a=points[i-1],b=points[i],handle=i===1||i===points.length-1;
    const p=([x,z,h=0])=>[x,y+.017+h,z];
    bar(env,p(a),p(b),handle?.034:.021,handle?'#283773':i%4===0?white:blue);
  }
}

export function skippingStation(env,y){
  bays.forEach((x,i)=>{
    shelter(env,x,y,z,i);
    desk(env,x,y,i);
  });
  for(const [x,Z,n] of stools)stool(env,x,y,Z,n);
  // The two handles point toward the east tent post beside the desk.
  const spareZ=z-1.21;
  const spare=[[307.74,spareZ-.127]];
  for(let j=0;j<=24;j++){
    const a=j*Math.PI/8;
    spare.push([307.46-.23*Math.sin(a)+.002*j,spareZ-.10*Math.cos(a),.0004*j]);
  }
  spare.push([307.735,spareZ+.075]);
  rope(env,y,spare);
  const loose=[[307.86,-553.21]];
  for(let j=0;j<=24;j++){
    const t=j/24;
    loose.push([307.67-4.37*t,-553.16+.88*Math.sin(t*3.4)+.125*Math.sin(t*9)]);
  }
  loose.push([303.12,-553.49]);
  rope(env,y,loose);
}
