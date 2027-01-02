// Original pictures for the meeting room, the guidance office and the reading
// room, painted on one sheet of eight. Subjects and colours echo the frames
// in the school's photographs. None of them copies a pupil's work.
import {pearl,ink,pi} from './school-fittings.js';

const W=256,H=192;
export const picture=i=>{
  const x=i%4/4,y=1-(Math.floor(i/4)+1)/2;
  return [[x+.003,y+.004],[x+.247,y+.004],[x+.247,y+.496],[x+.003,y+.496]];
};
export function paintings(g){
  let seed=911;const r=()=>(seed=seed*16807%2147483647)/2147483647;
  const rect=(x,y,w,h,c)=>{g.fillStyle=c;g.fillRect(x,y,w,h)};
  const oval=(x,y,a,b,t,c)=>{g.fillStyle=c;g.beginPath();g.ellipse(x,y,a,b,t,0,2*pi);g.fill()};
  const wash=(...stops)=>{const a=g.createLinearGradient(0,0,0,H);stops.forEach((c,i)=>a.addColorStop(i/(stops.length-1),c));rect(0,0,W,H,a)};
  // Short loaded strokes, so that a painting still reads as paint up close.
  const strokes=(n,x,y,w,h,cols,len=14,tilt=0)=>{for(let i=0;i<n;i++){
    g.save();g.translate(x+w*r(),y+h*r());g.rotate(tilt+(r()-.5)*.5);g.globalAlpha=.35+.5*r();
    rect(0,0,len*(.5+r()),1.5+2.6*r(),cols[Math.floor(r()*cols.length)]);g.restore()}};
  const hill=(y,a,f,c,k=0)=>{g.fillStyle=c;g.beginPath();g.moveTo(0,H);for(let x=0;x<=W;x+=4)g.lineTo(x,y+a*Math.sin(x*f+k)+a*.4*Math.sin(x*f*2.7+k*3));g.lineTo(W,H);g.fill()};
  const scenes=[
    // Blossom branch on a pale ground.
    ()=>{wash('#e8d9cf','#dcc2b6');strokes(160,0,0,W,H,['#f1e6dc','#d9b4a8','#e6cabc'],20,.3);
      g.strokeStyle='#4a3330';for(let k=0;k<5;k++){g.lineWidth=7-k;g.beginPath();g.moveTo(20+k*30,H-k*22);g.quadraticCurveTo(90+k*18,120-k*16,150+k*22,30+k*18);g.stroke()}
      for(let i=0;i<90;i++){const t=r(),x=40+t*190+22*(r()-.5),y=170-t*140+40*(r()-.5);for(let k=0;k<5;k++)oval(x+4*Math.cos(k*1.26),y+4*Math.sin(k*1.26),3.6,3.1,0,['#d9566f','#ee94a1','#f7c8cb'][i%3]);oval(x,y,1.7,1.7,0,'#f2d873')}},
    // Swirls of red, green and blue.
    ()=>{wash('#1b3f8f','#122a63');for(let k=0;k<34;k++){g.strokeStyle=['#d33a3f','#e8743a','#2f9a58','#2a6fc2','#f0c84a','#7fc06a'][k%6];g.lineWidth=5+7*r();g.globalAlpha=.85;g.beginPath();g.arc(128+34*Math.sin(k),98+22*Math.cos(k*1.7),12+k*4.6,k*.7,k*.7+1.5+r());g.stroke()}g.globalAlpha=1;strokes(120,0,0,W,H,['#ffffff55','#0b1b4588'],18,.8)},
    // A snow mountain in blue.
    ()=>{wash('#0f3350','#2b6c8c','#a8cfd6');g.fillStyle='#dfeef2';g.beginPath();for(const p of [[20,H],[92,70],[118,92],[150,28],[190,96],[214,80],[250,H]])g.lineTo(...p);g.fill();
      strokes(260,30,60,200,120,['#5f93aa','#b9d6df','#3c7590','#ffffff'],15,.95);hill(168,7,.05,'#17394a');for(let i=0;i<26;i++){const x=10*i,h=24+16*r();g.fillStyle='#0e2a36';g.beginPath();g.moveTo(x-7,H);g.lineTo(x,H-h);g.lineTo(x+7,H);g.fill()}},
    // Towers and lights over dark water at sunset.
    ()=>{wash('#2c2450','#b6414b','#f0993f','#3a2745');for(let i=0;i<14;i++){const w=10+10*r(),x=i*18,h=34+70*r();rect(x,128-h,w,h,i%2?'#251c33':'#35253f');for(let k=0;k<h/7;k++)for(let j=0;j<w/4;j++)if(r()>.4)rect(x+2+j*4,131-h+k*7,1.8,3,'#f6cf76')}
      rect(0,128,W,64,'#2b2039');strokes(190,0,130,W,60,['#f0a24a','#c9534d','#5b3b63','#f6d27e'],19)},
    // Night beach.
    ()=>{wash('#071d57','#0e4b9b','#1e93c9','#e7c98c');oval(206,34,10,10,0,'#f6f3d2');for(let i=0;i<50;i++)oval(W*r(),80*r(),.9,.9,0,'#dfe9ff');
      strokes(210,0,92,W,52,['#1c7fbd','#56c3da','#0d5b9e','#aee5e6'],24);hill(150,5,.035,'#dcbf85',1);strokes(150,0,154,W,38,['#f0dbaa','#c9a468','#e9cc92'],15);strokes(40,0,142,W,9,['#ffffff','#dff5f3'],24);
      g.strokeStyle='#0a2a2c';g.lineWidth=4;g.beginPath();g.moveTo(18,182);g.quadraticCurveTo(26,90,52,40);g.stroke();for(let k=0;k<8;k++){g.save();g.translate(52,40);g.rotate(k*.78);g.fillStyle='#0c3a33';g.beginPath();g.ellipse(24,0,25,4.4,.12,0,2*pi);g.fill();g.restore()}},
    // Two dancers as loops of colour.
    ()=>{wash('#f2e7c9','#e7cf97');for(const [x,c] of [[88,'#2d6f8f'],[168,'#bd3e44']]){g.strokeStyle=c;g.lineWidth=12;g.lineCap='round';g.beginPath();g.moveTo(x,66);g.quadraticCurveTo(x+14,104,x-6,128);g.lineTo(x-26,174);g.moveTo(x-6,128);g.lineTo(x+26,172);g.moveTo(x,80);g.quadraticCurveTo(x+30,62,x+38,34);g.moveTo(x,80);g.quadraticCurveTo(x-28,86,x-40,62);g.stroke();oval(x,48,13,15,0,c)}strokes(130,0,0,W,H,['#ffffff66','#c9a45d55'],20,1)},
    // Blue and white coast, round frame in the reading room.
    ()=>{wash('#e9f2f2','#cfe3ea');hill(74,18,.04,'#2b6fa6');hill(104,14,.05,'#f3f2ea',2);hill(126,13,.045,'#2f8fb5',1);hill(150,10,.06,'#e3a44d',3);strokes(170,0,60,W,130,['#ffffffaa','#1f5d90aa','#73b6cc99'],17,.2)},
    // Lotus leaves.
    ()=>{wash('#23453d','#2f6557');for(let i=0;i<22;i++)oval(W*r(),H*r(),22+18*r(),12+8*r(),r(),['#4f8a5d','#6fa56b','#2f6a4d','#8dbb78'][i%4]);for(const [x,y] of [[74,66],[170,104],[214,48]])for(let k=0;k<9;k++)oval(x+9*Math.sin(k*.7),y-6*Math.cos(k*.7),5,13,k*.7,k%2?'#f2b7c4':'#e0859f');strokes(90,0,0,W,H,['#ffffff33','#12302a66'],16)}
  ];
  for(let i=0;i<8;i++){g.save();g.translate(i%4*W,Math.floor(i/4)*H);g.beginPath();g.rect(0,0,W,H);g.clip();scenes[i]();g.globalAlpha=1;g.restore()}
}
export function addPaintings(T){
  const k=T.compact?.5:1;
  T.art('paintings',1024*k,384*k,g=>{g.scale(k,k);paintings(g)});
}
// A hung picture: moulding, mount where there is one, and its shadow line.
export function hang(T,i,x,y,z,w,h,yaw,{frame=ink,mount=0,bar=.035}={}){
  const s=Math.sin(yaw),c=Math.cos(yaw),b=(d,u,v,a,e,t,col)=>T.box('plain',x+c*u+s*d,y+v,z-s*u+c*d,a,e,t,col,yaw);
  if(bar){
    for(const k of [-1,1]){b(.018,k*(w/2-bar/2),0,bar,h,.036,frame);b(.018,0,k>0?h-bar:0,w-2*bar,bar,.036,frame)}
    b(.006,0,bar*.5,w-bar,h-bar,.012,mount?pearl:frame);
  }else b(.012,0,0,w,h,.024,'#e6e1d4');
  const q=bar+mount;
  T.panel('paintings',x+s*.0255,y+q,z+c*.0255,w-2*q,h-2*q,yaw,pearl,picture(i));
}
