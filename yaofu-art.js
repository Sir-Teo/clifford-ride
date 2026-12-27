// Painted relief and the two distinct 2021 hoardings on 耀福街.
// All graphics are redrawn, including the trees on the retaining walls.
import {MeshBasicMaterial,RepeatWrapping} from './lib/three.module.min.js';

function fill(g,color,x,y,w,h){g.fillStyle=color;g.fillRect(x,y,w,h)}
function gradient(g,h,colors){
  const grad=g.createLinearGradient(0,0,0,h);
  colors.forEach((c,i)=>grad.addColorStop(i/(colors.length-1),c));
  return grad;
}
function oval(g,col,x,y,w,h,angle=0){
  g.fillStyle=col;g.beginPath();g.ellipse(x,y,w,h,angle,0,Math.PI*2);g.fill();
}
function pool(g,x,y,w,h,alpha){
  g.save();g.translate(x,y);g.scale(w,h);
  const grad=g.createRadialGradient(0,0,0,0,0,1);
  grad.addColorStop(0,'rgba(238,247,255,'+alpha+')');grad.addColorStop(1,'#d2f0ff00');
  fill(g,grad,-1,-1,2,2);g.restore();
}
export function yaofuAtlas({cv,tx,mats,rng}){
  const [c,g]=cv(1024,512),rand=rng(567);
  fill(g,gradient(g,320,['#566574','#b7b7a9','#b6b3a4','#77746d']),0,0,1024,320);
  // Two bands of distant hills with a dry-stone base.
  for(let i=0;i<2;i++){
    g.beginPath();g.moveTo(0,318);
    for(let x=0;x<=1024;x+=4){
      const a=x*Math.PI/512;
      g.lineTo(x,218+i*15+11*Math.sin(4*a+i*3)+6*Math.sin(8*a));
    }
    g.lineTo(1024,318);g.fillStyle=i?'#4a7569':'#849788';g.fill();
  }
  fill(g,'#918e7e',0,260,1024,60);
  for(let i=0;i<36;i++){
    g.fillStyle=['#596357','#697961','#505657','#535649'][i%4];
    g.beginPath();g.roundRect(i*28.5,258,27,23,4);g.fill();
  }
  fill(g,'#50433a',0,253,1024,8);
  fill(g,'#514d43',0,281,1024,39);
  for(const [x,h,tint] of [[53,132,0],[117,99,1],[225,165,2],[390,155,1],
    [463,178,1],[523,121,0],[651,86,1],[689,169,0],[821,137,1],[954,111,2]]){
    g.save();g.translate(x,255);g.scale(h/160,h/160);
    const tone=['#8a988e','#456755','#58849b'][tint];
    // Rounded clusters in distinct tiers on forked rust-coloured trunks.
    fill(g,'#55413a',-2.8,-140,5.6,140);
    for(const side of [-1,1])for(let j=0;j<4;j++){
      const b=32-j*5,y=-43-j*26;
      g.strokeStyle='#55413a';g.lineWidth=3.2;g.beginPath();g.moveTo(0,y+16);
      g.quadraticCurveTo(side*(b-4),y+10,side*b,y-6);g.stroke();
      for(let i=0;i<3;i++){
        g.fillStyle=tone;g.beginPath();g.roundRect(side>0?4+i*b/3:-3-b+i*b/3,y-17+i*2,b/3-1,20,3);g.fill();
      }
    }
    oval(g,tone,0,-149,10,12);g.restore();
  }
  for(let i=0;i<2000;i++)fill(g,'#4c443913',rand()*1024,rand()*265,rand()*13,rand()*5);
  fill(g,'#282723',0,0,1024,10);
  fill(g,'#242628',0,320,1024,192);
  for(let i=0;i<8;i++){
    fill(g,'#151718',i*128,321,1,190);fill(g,'#373935',i*128+1,321,1,190);
  }
  for(let i=0;i<3;i++){
    const x=(i+.5)*1024/3;
    pool(g,x,35,163,204,.52);pool(g,x,22,57,68,.58);
    for(const y of [331,501])pool(g,x,y,80,30,.36);
  }
  const map=tx(c);map.wrapS=RepeatWrapping;
  mats.yaofuPaint=new MeshBasicMaterial({map,vertexColors:true});
  mats.yaofuLamp=new MeshBasicMaterial({vertexColors:true});
}

export function billboard(g,w,h,south){
  g.save();g.scale(w/1120,h/290);
  fill(g,gradient(g,290,south?['#559568','#69a682','#518aa8','#306b90']:
    ['#202655','#293c71','#5276a4','#2f3150']),0,0,1120,290);
  if(south){
    for(let j=0;j<3;j++){
      g.fillStyle=['#5c9550','#3e7852','#295e4e'][j];
      g.beginPath();g.moveTo(0,290);
      for(let i=0;i<=1120;i+=10)g.lineTo(i,159+j*39+22*Math.sin(i/115+j*4)+8*Math.sin(i/40));
      g.lineTo(1120,290);g.fill();
    }
    for(let i=0;i<12;i++)fill(g,'#deb79b',33+Math.sin(i/8)*26,i*22,18,17);
    oval(g,'#e9e3cc',210,178,67,66);oval(g,'#34704e',210,178,63,62);
  }else{
    pool(g,204,179,185,43,.66);
    for(let i=0;i<64;i++){
      const H=15+(i*29%39)+Math.max(i-34,0)*1.2;
      fill(g,'#1e2c4b',i*18,241-H,16,H);
      for(let j=3;j<H;j+=7)fill(g,'#afb8bb',i*18+4,241-H+j,9,1);
    }
  }
  fill(g,'#15233668',0,245,1120,45);
  function words(text,x,y,f){
    g.font='600 '+f+'px "PingFang SC","Noto Sans SC",sans-serif';
    g.fillStyle='#f7f6e6';g.shadowColor='#0b172a77';g.shadowBlur=2;g.fillText(text,x,y);
  }
  words(south?'祈福南湾半岛':'祈福·名望天下',168,41,26);
  if(south)words('不跟随',210,177,31);
  words(south?'墅有不同　果岭为尊':'名门所望　天下尽览',south?692:655,86,59);
  words(south?'城市果岭独栋　大花园':'天际豪宅　耀世登场',south?722:653,168,39);
  words(south?'佛山桂丹路南海高尔夫':'地铁口　名校旁　国际医院　大夫山',539,268,22);
  g.restore();
}

export function portalSigns(g,w,h,south){
  g.save();g.scale(w/1320,h/114);
  for(let x=0;x<1320;x+=20)fill(g,['#c9b6a6','#b29e91','#c8b09e','#d3bfb1'][x/20%4],x,0,19,114);
  const circle=(x,r,c)=>oval(g,c,x,58,r,r);
  const red='#b02223',blue='#1c5d9b',white='#f3f3ee';
  circle(290,36,white);circle(290,34,red);fill(g,white,266,52,48,12);
  const speed=south?1012:1030,arrow=south?1090:955;
  circle(speed,35,red);circle(speed,29,white);
  g.fillStyle='#1d2221';g.font='bold 40px sans-serif';g.fillText('30',speed,58);
  circle(arrow,35,blue);
  function direction(x,y,a){
    g.save();g.translate(x,y);g.rotate(a);fill(g,white,-4,-14,8,38);
    g.beginPath();g.moveTo(-13,-12);g.lineTo(13,-12);g.lineTo(0,-27);g.fill();g.restore();
  }
  direction(arrow-(south?0:6),58,0);
  if(!south)direction(arrow+3,63,Math.PI/2);
  else{
    g.fillStyle='#ebc978';g.strokeStyle='#433e33';g.lineWidth=4;
    g.beginPath();g.moveTo(937,23);g.lineTo(901,88);g.lineTo(973,88);g.closePath();g.fill();g.stroke();
    g.beginPath();g.moveTo(931,46);g.lineTo(931,77);g.moveTo(942,46);g.lineTo(942,56);g.lineTo(949,66);g.lineTo(949,77);g.stroke();
  }
  g.restore();
}
