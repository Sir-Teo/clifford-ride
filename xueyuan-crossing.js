// East is positive in the northbound rider's view. All longitudinal
// distances here run south from 鸿福路, as in school-approach.js.
import {approachSurface} from './school-approach.js';

function approachPaint(batch,road){
  const uv=[[0,0],[0,1],[1,1],[1,0]],up=[0,1,0],white=[1,1,1];
  const point=(d,e)=>road(d,-e,.012);
  // Small patches follow both the ramp and the crossfall at the junction.
  function strip(d,D,l,r,L=l,R=r){
    const rows=Math.ceil((D-d)/(l===L&&r===R?.78:.38)),cols=Math.ceil(Math.max(r-l,R-L)/.48);
    const p=(i,j)=>{
      const u=i/rows,v=j/cols;
      return point(d+(D-d)*u,(l+(r-l)*v)*(1-u)+(L+(R-L)*v)*u);
    };
    for(let i=0;i<rows;i++)for(let j=0;j<cols;j++)
      batch.quad(p(i,j),p(i+1,j),p(i+1,j+1),p(i,j+1),up,uv,white);
  }
  // The outer and inner lanes both have combination arrows. The
  // solid white line between them breaks farther back by the garage.
  strip(17.58,17.82,.33,5.23);
  strip(17.82,33.24,3.01,3.137);
  for(let i=0;i<3;i++)strip(34.1+4*i,36.25+4*i,3.01,3.137);
  function doubleArrow(x,side){
    const part=(a,b,l,r,L=l,R=r)=>{
      if(side<0)strip(a,b,x-r,x-l,x-R,x-L);
      else strip(a,b,x+l,x+r,x+L,x+R);
    };
    part(18.28,19.68,-.015,.015,-.335,.335);
    part(19.68,21.96,-.11,.11);
    part(19.67,19.99,.91,.938,.25,.87);
    part(19.99,20.32,.25,.87,.59,.8);
    part(20.32,20.92,.59,.8,.11,.32);
    part(20.92,21.16,.11,.32,.11,.13);
  }
  doubleArrow(1.81,-1);
  // Pull the short arm in just enough to leave the corner drain exposed.
  doubleArrow(3.944,1);
  // A separate straight arrow points into the southbound channel in
  // the gap after the last divider cone and just before the island.
  // Its twin west of the small gate island is in gate-island.js.
  strip(61.2,62.9,-2.5,-2.28);
  strip(62.9,64,-2.79,-1.99,-2.403,-2.377);
}

// The original advertisement changes over time. Paint a new treetop
// skyline and keep only the development and estate names on the panel.
function skyline(g,w,h){
  g.save();g.scale(w/512,h/256);
  const sky=g.createLinearGradient(0,0,0,100);
  sky.addColorStop(0,'#2f79b4');sky.addColorStop(.6,'#9cc4dc');sky.addColorStop(1,'#d5e0da');
  g.fillStyle=sky;g.fillRect(0,0,512,110);
  for(let i=0;i<46;i++){
    const x=i*11.8,y=72+6*Math.cos(i*1.73)-5*Math.sin(i*.4);
    g.fillStyle=i%3?'#b7c6cd':'#8aa5b4';g.fillRect(x,y,12,126-y);
  }
  // Wooded hills with three towers on the right.
  for(let j=0;j<7;j++)for(let i=0;i<43;i++){
    g.fillStyle=['#7f9f6b','#5f9250','#4c8a42','#3f7f3a','#377436','#2f6a31','#28602c'][j];
    const y=92+21*j+9*Math.sin(i*.41+j)+4*Math.cos(i*2.7);
    g.beginPath();g.arc(i*12.6,y,12,0,2*Math.PI);g.fill();g.fillRect(i*12.6-12,y,24,256-y);
    if(j===1&&!i)for(const x of [292,318,345]){
      g.fillStyle='#e6e2d3';g.fillRect(x,57,17,66);g.fillStyle='#8c9a98';g.fillRect(x+12,57,5,66);
      for(let v=61;v<122;v+=5)g.fillRect(x+2,v,9,1.5);
    }
  }
  g.fillStyle='#f7f5e6';g.textAlign='center';g.textBaseline='middle';
  g.font='bold 42px serif';g.fillText('半山天湖  推窗见林',256,161);
  g.font='600 22px sans-serif';g.fillText('祈福新邨封笔力作 不再有',190,206);
  g.fillRect(338,190,126,32);g.fillStyle='#2f6a31';g.font='bold 27px serif';g.fillText('盛大开盘',401,207);
  g.fillStyle='#f7f5e6';g.font='600 17px serif';g.fillText('祈福半山臻品',82,23);
  g.fillStyle='#ecd2ae';g.beginPath();g.arc(447,112,26,0,7);g.fill();g.restore();
}

export function xueyuanCrossing(env,r,y,compact){
  const {ground,buf,box,walls,sign}=env,road=approachSurface(env,r,y,compact);
  approachPaint(buf('paint',...r.p[0]),road);

  // At the northern end, the portable frame faces the crossing. A dark
  // ballast block sits just inside its two short turned feet.
  const [x,base,z]=road(16.19,0,0),ivory='#e4e0d3';
  for(const side of [-1,1]){
    const a=x+.256*side;
    box('metal',a,base-.008,z,.046,.063,.48,ivory);
    box('metal',a,base+.05,z,.036,1.001,.038,ivory);
  }
  box('metal',x,base+.565,z,.513,.48,.034,ivory);
  box('metal',x,base+.037,z-.078,.467,.114,.239,'#433d34');
  box('plain',x,base+.122,z-.095,.386,.068,.173,'#5a5447');
  walls.push([x-.256,z,x+.256,z]);

  // Skyline board behind the hedge of the rounded corner, turned towards the
  // crossing, from stop 0820326696P.
  const a=231.05,b=-575.75,Y=ground(a,b),frame='#393639',yaw=1.9,u=[Math.cos(yaw),-Math.sin(yaw)],n=[Math.sin(yaw),Math.cos(yaw)];
  for(const t of [-1.84,1.84])box('metal',a+u[0]*t,Y-.2,b+u[1]*t,.13,3.1,.17,frame,yaw);
  box('metal',a-n[0]*.03,Y+.62,b-n[1]*.03,3.7,2.24,.1,frame,yaw);
  // Plain frame and braces on the villa side.
  for(const t of [-1.2,0,1.2])box('metal',a+u[0]*t-n[0]*.1,Y+.5,b+u[1]*t-n[1]*.1,.06,2.4,.06,'#6d6f6d',yaw);
  sign('',a+n[0]*.06,Y+1.74,b+n[1]*.06,yaw,3.5,2.05,
    {bg:'#0b402d',draw:skyline,glow:0,pixelsPerMetre:compact?76:132});
  walls.push([a-u[0]*1.9,b-u[1]*1.9,a+u[0]*1.9,b+u[1]*1.9]);
  sign('',x,base+.804,z-.041,Math.PI,.478,.431,
    {bg:'#1e3052',draw:directionBoard,streetPlate:true,pixelsPerMetre:198,glow:.08});
  // Pale glass board with arrows, then a green and a grey post. The small
  // print cannot be read, so only its layout is drawn.
  {
    const a=229.75,b=-578.05,y=ground(a,b),yaw=2.35,u=[Math.cos(yaw),-Math.sin(yaw)],n=[Math.sin(yaw),Math.cos(yaw)];
    const part=(mat,t,h,o,w,H,d,c)=>box(mat,a+u[0]*t+n[0]*o,y+h,b+u[1]*t+n[1]*o,w,H,d,c,yaw);
    part('white',0,.35,0,.78,2.6,.06,'#6fb3ad');part('white',0,.4,.03,.72,2.5,.02,'#8cc8c0');part('metal',0,.35,-.05,.1,2.6,.05,'#6d6f6d');
    for(let j=0;j<8;j++){
      part('white',-.1,.62+j*.28,.045,.4-.07*(j%3),.045,.012,'#dcebe5');part('white',.23,.61+j*.28,.045,.13,.07,.012,'#e9f2ee');
    }
    walls.push([a-u[0]*.4,b-u[1]*.4,a+u[0]*.4,b+u[1]*.4]);
    for(const [X,Z,h,w,c] of [[229.05,-578.6,7.2,.15,'#2f8a68'],[228.35,-579.35,6.4,.09,'#b9bbb6']]){
      box('metal',X,ground(X,Z)-.1,Z,w,h,w,c);walls.push([X-.1,Z,X+.1,Z]);
    }
  }
}


// Left and right are as seen approaching from 鸿福路.
export function directionBoard(g,w,h){
  g.save();g.scale(w/96,h/86);
  g.fillStyle='#ca4337';g.beginPath();g.arc(23,43,20,0,2*Math.PI);g.fill();
  g.fillStyle='#f4f0d9';g.fillRect(7,40,32,6);g.fillRect(47,0,2,86);
  g.fillRect(67,31,11,41);g.beginPath();g.moveTo(55,38);
  g.lineTo(72.5,11);g.lineTo(90,38);g.fill();g.restore();
}
