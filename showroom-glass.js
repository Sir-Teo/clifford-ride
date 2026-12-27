// One continuous reflection across the dealerships beside 耀福街. The
// tower outlines, showroom display cars and lights are procedural.
import {MeshStandardMaterial} from './lib/three.module.min.js';

export function showroomGlass({mats,night,cv,tx,rng}){
  const [c,g]=cv(512,128),[l,e]=cv(256,64),random=rng(157618);
  e.scale(.5,.5);
  const fill=(p,x,y,w,h,c)=>{p.fillStyle=c;p.fillRect(x,y,w,h)};
  const sky=g.createLinearGradient(0,0,0,128);
  for(const [k,col] of [[0,'#354356'],[.38,'#7498b5'],[.6,'#a3b1ba'],[.69,'#344b56'],[.85,'#192530'],[1,'#5c6570']])sky.addColorStop(k,col);
  fill(g,0,0,512,128,sky);
  fill(e,0,0,512,128,'#0b0e17');
  for(const [x,w,h] of [[6,27,49],[31,27,36],[60,21,42],[184,18,45],[201,16,40],[234,22,40],[390,38,25],[441,21,33]]){
    fill(g,x,h,w,86-h,'#1e3244ac');
    fill(g,x,h,w*.25,86-h,'#a0adad86');
    for(let i=x+1;i<x+w-3;i+=4)for(let j=h+2;j<86;j+=4)
      fill(g,i,j,2.5,2.5,random()<.35?'#8ca3b08c':'#16263275');
  }
  for(let j=0;j<320;j++){
    const x=random()*512;
    const y=84-Math.sin(x*.089)**2*13+random()*12;
    g.beginPath();g.ellipse(x,y,3+random()*4,2+random()*6,.29,0,7);
    g.fillStyle=j%2?'#27363499':'#1424299c';g.fill();
  }
  for(let j=0;j<16;j++){
    const x=32*j;
    fill(g,x,0,31,128,j%3?'#14192a15':'#e4ebf12b');
    for(const p of [e,g]){
      const on=p===e;
      for(const h of [18,73]){
        fill(p,x+1,h+3,30,39,on?'#404040':'#0e192726');
        for(let k=0;k<3;k++){
          fill(p,x+4+9*k,h+6,6,1.4,on?'#f7ead1':'#fcf5df7e');
          fill(p,x+6+9*k,h+13,3,1.1,on?'#eee7d9':'#dfe1df82');
        }
      }
      if(j%2||j===8)continue;
      // The lower display has a row of cars behind the curtain wall.
      const y=103+(j*7)%4;
      const shape=(color,points)=>{
        p.fillStyle=color;p.beginPath();
        for(const [u,v] of points)p.lineTo(x+u,y+v);
        p.closePath();p.fill();
      };
      p.save();p.globalAlpha=.47;
      shape(['#667485','#a0a3a5','#844642','#3c4658'][j/2%4],
        [[5,13],[6,7],[13,6],[20,0],[35,0],[44,6],[49,7],[53,9],[54,14],[48,15],[7,14]]);
      shape('#152733',[[15,6],[21,1],[26,1],[26,6]]);
      shape('#212b35',[[28,6],[28,1],[35,1],[42,6]]);
      fill(p,x+6,y+7,45,.62,'#b2bec8');
      fill(p,x+6,y+7,4,2,'#9d4a42');fill(p,x+49,y+8,4,2,'#eee2cb');
      for(const q of [17,44])for(const r of [4,2]){
        p.fillStyle=r===2?'#858e93':'#15181d';
        p.beginPath();p.arc(x+q,y+13,r,0,7);p.fill();
      }
      fill(p,x+5,y+17,53,2,'#15212b');
      p.restore();
    }
  }
  const m=mats.showroom=new MeshStandardMaterial({map:tx(c),vertexColors:true,roughness:.18,metalness:.33,
    emissiveMap:tx(l),emissive:0xfff1dd,emissiveIntensity:.05});
  night.push([m,.94,.05]);
}

// Both the freestanding marker and the wall use the same compact symbol.
export function vwMark(g,w,h){
  const r=Math.min(w,h)*.462;
  g.save();g.translate(w/2,h/2);g.scale(r,r);
  g.fillStyle='#18386a';g.beginPath();g.arc(0,0,1,0,Math.PI*2);g.fill();
  g.lineWidth=.105;g.strokeStyle='#f3f5f8';g.beginPath();g.arc(0,0,.881,0,Math.PI*2);g.stroke();
  g.lineWidth=.131;g.beginPath();
  g.moveTo(-.39,-.8);g.lineTo(-.054,-.085);g.lineTo(.054,-.085);g.lineTo(.39,-.8);
  g.moveTo(-.764,-.439);g.lineTo(-.279,.775);g.lineTo(0,.099);g.lineTo(.279,.775);g.lineTo(.764,-.439);
  g.stroke();g.restore();
}
