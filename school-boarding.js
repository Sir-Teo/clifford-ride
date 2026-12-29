// Unoccupied display room based on the August 2020 Clifford dorm gallery.
// Isolated, local coordinates. See docs/boarding.md for evidence and limits.
import {RepeatWrapping} from './lib/three.module.min.js';

export const boardingViews=[
  [.977,1.22,.89,354,-4.8,43],
  [2.39,1.62,-.34,282,-11,69],
  [-2.35,1.31,.39,48,-7,64],
  [.54,1.21,-.29,18,-24,53],
  [-1.81,1.56,-.73,142,-10,63],
  [.69,1.48,.02,255,-5,75]
];
const pi=Math.PI, ivory='#f3e5c6',cream='#eee0c7',steel='#938e8e';
const beds=[1.26,-.34,-1.94];
const sides=[-1,1];
const unit=[[0,0],[1,0],[1,1],[0,1]];

// The photographs show a cotton print with repeating curled silhouettes,
// small dots, green checks and patches of pale pink and yellow. Draw the
// motifs from scratch so the same cloth can wrap around each fold.
function cotton(g,r){
  g.fillStyle='#e9dfe6';
  g.fillRect(0,0,768,768);
  const dot=(x,y,w,h,c,t=0)=>{
    g.fillStyle=c;g.beginPath();g.ellipse(x,y,w,h,t,0,2*pi);g.fill();
  };
  for(let y=2;y<768;y+=6)for(let x=2;x<768;x+=6){
    if(r()<.47)g.fillStyle='#9c738327';
    else g.fillStyle='#ffffff80';
    g.fillRect(x,y,2.1,2.3);
  }
  for(let j=-1;j<7;j++)for(let i=-1;i<7;i++){
    const h=(i+6)%6,k=(j+6)%6;
    const col=['#244d85','#e2b846','#7697ba','#d99ea9','#4f886d','#91a1b2'][(h+k*2)%6];
    g.save();
    g.translate(i*128+(k%2?101:37),j*128+62);
    g.rotate(.51*Math.sin((h+k)*1.9));
    dot(2,-22,51,36,k%2?'#efd1ca94':'#cbd8d4ab',.27);
    for(let l=0;l<16;l++)dot(5+l*3,-28+l%4*5,1.7,1.8,'#ae847939');
    g.scale(1.14,1.27);
    if(k%2)g.scale(-1,1);
    // Small curling wave and a bird, alternating gingham and solid.
    g.lineCap='round';g.strokeStyle=col;g.lineWidth=18;
    g.beginPath();g.moveTo(4,13);g.bezierCurveTo(-48,50,-68,-9,-37,-16);
    g.bezierCurveTo(-17,-19,-14,5,-30,1);g.stroke();
    dot(7,6,32,23,col,-.31);
    dot(30,-9,16,18,col);
    dot(2,5,15,11,'#ffffff32',-.4);
    if((h+k)%2===0){
      g.save();g.beginPath();g.ellipse(7,6,32,23,-.31,0,2*pi);g.clip();
      g.fillStyle='#fff8da78';
      for(let n=-32;n<40;n+=6){
        g.fillRect(n,-25,2.7,60);
        g.fillRect(-30,n,80,2.3);
      }
      g.restore();
    }
    dot(35,-13,2.3,2.3,'#1d2437');
    dot(46,-7,5,2,'#c48d52');
    dot(-37,43,4,4,'#8094a2');
    dot(16,-36,3,3,'#af9581');
    dot(-8,48,3,3,col);
    g.restore();
  }
}

// Original blue-grey landscapes in the formats of the two visible canvases.
function painting(g,r,coast){
  const wash=(z,h,a,b)=>{
    const c=g.createLinearGradient(0,z,0,z+h);
    c.addColorStop(0,a);c.addColorStop(1,b);
    g.fillStyle=c;g.fillRect(0,z,384,h);
  };
  const dab=(x,y,w,h,col,t=0)=>{
    g.fillStyle=col;g.beginPath();g.ellipse(x,y,w,h,t,0,pi*2);g.fill();
  };
  if(coast){
    wash(0,78,'#7ca2bc','#d5e1db');wash(78,178,'#214061','#7799af');
    for(let k=0;k<3100;k++){
      const x=r()*384,y=r()*256,d=y-15*Math.sin(x/90);
      const swatch=y<78?['#e6eae5','#d8ddd6','#7fa1bd']:
        d>212?['#bbbba1','#6f6d69','#414249']:['#142d40','#567094','#8da2b9'];
      dab(x,y,2+r()*19,1+r()*4,swatch[r()*3|0]+'70',-.144+.31*r());
    }
    for(const y of [114,148,204]){
      for(let j=0;j<500;j++){
        const x=r()*384;
        dab(x,y+8*Math.sin(x*.03)+r()*14,1+r()*6,1+r()*3,'#eae4d884',r()-.6);
      }
    }
    g.fillStyle='#192534';g.fillRect(158,38,2,50);
    g.beginPath();g.moveTo(133,84);g.lineTo(189,84);g.lineTo(177,92);
    g.lineTo(145,92);g.closePath();g.fill();
    for(const s of sides){
      g.fillStyle=s<0?'#d7d4ca':'#f4efe2';
      g.beginPath();g.moveTo(159+s,41);g.lineTo(159+s*22,81);
      g.lineTo(159+s,78);g.closePath();g.fill();
    }
  }else{
    wash(0,384,'#abc4d9','#ede8df');
    for(const s of sides)for(let i=8;i>=0;i--){
      const x=126+s*(15+i*16),y=132-i*11;
      g.fillStyle=i%2?'#9aadc1':'#91a4b9';g.fillRect(x,y,18,225-y);
      g.fillStyle='#74869d';g.fillRect(x,y-4,18,5);
      for(let h=y+6;h<210;h+=12)g.fillRect(x+4,h,4,6);
    }
    for(let j=0;j<6;j++){
      const x=21+37*j;
      g.fillStyle='#697b94';g.fillRect(x-2,125,5,136);
      for(let k=0;k<371;k++){
        const b=r()*2*pi,d=r()*.67+.32;
        dab(x+Math.cos(b)*d*29,151+Math.sin(b)*d*41,3+r()*9,3+r()*5,['#53698c','#677c9f','#a5b4c6'][k%3]+'60');
      }
    }
    for(let k=0;k<1750;k++){
      const x=r()*256,y=159+r()*112;
      dab(x,y,2+r()*8,r()*9,['#466388','#dbeaf5','#8ba3b9'][k%3]+'49');
    }
    for(let k=0;k<500;k++){
      const x=r()*256,y=218+r()*171;
      dab(x,y,(y-179)*.025,r()*7,['#2d4059','#616d7e','#c7d0de'][k%3]+'ae',.4);
    }
  }
}

function finishes(W,r){
  const {art,mats}=W;
  art('bedding',768,768,g=>cotton(g,r));
  mats.bedding.map.wrapT=mats.bedding.map.wrapS=RepeatWrapping;
  art('coast',384,256,g=>painting(g,r,true));
  art('street',256,384,g=>painting(g,r,false));
  art('tabs',384,64,g=>{
    g.fillStyle='#e0daca';g.fillRect(0,0,384,64);
    g.fillStyle='#2a5d9c';g.font='bold 39px sans-serif';g.textAlign='center';
    for(let i=0;i<6;i++)g.fillText(String(i+1),32+64*i,47);
  });
  art('dormTiles',640,640,g=>{
    g.scale(640/5.4,640/6.2);g.translate(2.7,3.1);
    g.fillStyle='#ada395';g.fillRect(-2.7,-3.1,5.4,6.2);
    for(let i=0;i<9;i++)for(let j=-5;j<=5;j++){
      const x=-2.7+i*.6,y=j*.6-.3;
      g.fillStyle=['#c6b59e','#cbbba8','#c7b7a2'][r()*3|0];
      g.fillRect(x,y,.593,.593);
      g.fillStyle='#fbf9ec5e';g.fillRect(x,y,.592,.007);
    }
    const haze=(x,z,w,h,c)=>{
      g.save();g.translate(x,z);g.scale(w,h);
      const a=g.createRadialGradient(0,0,0,0,0,1);
      a.addColorStop(0,c);a.addColorStop(.38,c);a.addColorStop(1,'#0000');
      g.fillStyle=a;g.fillRect(-1,-1,2,2);g.restore();
    };
    haze(-2.4,0,2.6,1.9,'#f4f7ff8f');
    for(const s of sides){
      haze(0,s*3.14,5,1.38,'#482f256d');
      for(const x of beds){
        haze(x,s*2.12,1.07,1.88,'#2a1a24a4');
        haze(x+.81,s*2.83,.62,.78,'#34282ba9');
        for(const d of sides)haze(x+d*.443,s*1.073,.225,.145,'#37232688');
      }
    }
  });
  art('glazing',128,256,g=>{
    const c=g.createLinearGradient(0,0,0,256);
    c.addColorStop(0,'#edf6fd');c.addColorStop(.52,'#fffff8');c.addColorStop(1,'#c7dfce');
    g.fillStyle=c;g.fillRect(0,0,128,256);
  },true);
}

// The top surface and all four rolled edges share the print. Carry each
// corner's tangent round a fillet, then tuck the cloth under the mattress.
function fabric(W,x,y,z,width,depth,height,num,pillow=false){
  const batch=W.buf('bedding');
  const radius=Math.min(.065,height*.53),u=.36*num,v=.85*num;
  const [X,Z]=[width*.5-radius,depth*.5-radius];
  const pts=[];
  for(let j=0;j<4;j++){
    const a=j*pi/2;
    const dx=Math.sign(Math.cos(a+.3)),dz=Math.sign(Math.sin(a+.3));
    for(let k=0;k<=3;k++){
      const n=a+k*pi/6;
      pts.push([X*dx,Z*dz,Math.cos(n),Math.sin(n)]);
    }
    for(let k=1;k<5;k++){
      const t=1-k*.4;
      pts.push(j%2?[X*dx,Z*dz*t,dx,0]:[X*dx*t,Z*dz,0,dz]);
    }
  }
  const get=([cx,cz,h,k],t,s,f)=>{
    const a=cx+h*radius*s,b=cz+k*radius*s;
    const wrinkle=Math.sin((13*a+37*b)+num)*Math.cos(19*a-11*b);
    const lift=(pillow?.062:.008)*(1-f*f);
    const r=t*height+lift+wrinkle*.008*f;
    const m=height*(1-t)*1.25;
    return {p:[x+f*a,y+r,z+f*b],uv:[u+(f*a+m*h)/1.16,v-(f*b+m*k)/1.16]};
  };
  const bands=[[0,.16,1],[.11,.68,1],[.33,.92,1],[.61,1,1],[.84,.81,1],[.96,.45,1],[1,0,1],[1,0,.69],[1,0,.37],[1,0,0]];
  let prev;
  for(const [t,s,f] of bands){
    const row=pts.map(p=>get(p,t,s,f));
    if(prev)for(let i=0;i<pts.length;i++){
      const j=(i+1)%pts.length;
      const q=[prev[i],prev[j],row[j],row[i]];
      const dir=n=>W.V(...q[n].p).sub(W.V(...q[0].p));
      const n=dir(3).cross(dir(1)).normalize();
      batch.quad(...q.map(p=>p.p),n.toArray(),q.map(p=>p.uv),[.77,.81,.89],
        undefined,[.48+.52*t,.48+.52*t,.64+.36*t,.64+.36*t]);
    }
    prev=row;
  }
}

function row(W,sign){
  const {box,panel}=W;
  const yaw=sign<0?0:pi;
  const front=(m,x,y,z,w,h,col,uv)=>panel(m,x,y,sign*z,w,h,yaw,col,uv);
  const block=(x,y,z,w,h,d,col,m='plain')=>box(m,x,y,z*sign,w,h,d,col);
  const tab=(x,y,z,id,w)=>{
    const coords=unit.map(([p,q])=>[(id-1+p)/6,q]);
    front('tabs',x,y,z,w,w,'#f1e6d8',coords);
  };
  function locker(x,w,h,id){
    const gap=.012;
    block(x,.012,2.785,w,h-.01,.557,'#aaa29c');
    block(x,h,2.78,w+.016,.022,.578,'#d4cdc2');
    block(x,.016,2.498,w-.031,h-.039,.034,'#756e67');
    block(x,0,2.79,w-.042,.038,.549,'#8e8378');
    for(const s of sides){
      const a=x+s*w*.242,b=x+s*.059;
      block(a,.033,2.477,w*.482-gap,h-.066,.029,'#c4bcb2');
      block(b,h*.52,2.455,.02,.099,.019,'#655f5b','metal');
      block(b+s*.008,h*.526,2.443,.011,.09,.013,steel,'metal');
      block(b,h*.505,2.444,.009,.065,.014,'#554b42');
      block(b,h*.417,2.456,.016,.016,.015,'#ada89a','metal');
      tab(a,h-.129,2.459,s>0?id:id+1,.035);
    }
  }
  for(const [i,x] of beds.entries()){
    const id=(sign>0?4:1)+i;
    // Cream headboard, low side rails, inset supports and numbered foot.
    block(x,0,3.021,1.026,.756,.062,ivory);
    block(x,.011,1.045,1.029,.427,.057,ivory);
    block(x,.262,2.03,.97,.046,1.97,'#a99b84');
    for(const s of sides){
      block(x+s*.483,.179,2.031,.048,.195,1.943,cream);
      block(x+s*.438,0,1.097,.072,.233,.095,'#dbcaac');
    }
    block(x,.306,1.014,.966,.005,.011,'#deceae');
    block(x,.096,1.014,.966,.005,.011,'#deceae');
    tab(x,.376,1.013,id,.041);
    fabric(W,x,.307,sign*2.036,.929,1.912,.093,id);
    const stackX=x+.028*Math.sin(i+sign);
    for(let j=0;j<2;j++){
      fabric(W,stackX+.013*j,.397+.109*j,sign*(2.65+.022*j),.728,.537,.112,id+2*j);
    }
    fabric(W,x-.053,.398,sign*1.333,.69,.388,.071,id+1,true);
    if(i)locker(x+.8,.552,.594,id-1);
  }
  locker(2.235,.822,.91,sign<0?1:4);
  if(sign===-1){
    for(const [x,w,h,m] of [[.78,.861,.584,'coast'],[-1.31,.614,.818,'street']]){
      block(x,1.84-h*.5,3.064,w+.012,h+.012,.033,'#b9b4ad');
      front(m,x,1.848-h*.5,3.041,w,h,'#f9f8fb');
    }
  }
}

function shell(W){
  const {box,panel,plane}=W;
  const white='#f1f2f6',tile='#e6e9ef';
  plane('dormTiles',0,0,0,5.4,6.2,'#eee5da');
  box('plain',0,3.12,0,5.6,.087,6.34,white);
  for(const s of sides){
    box('plain',0,0,s*3.17,5.5,3.12,.14,white);
    box('plain',s*2.77,0,0,.14,3.12,6.21,white);
    box('plain',0,0,s*3.09,5.4,1.28,.02,tile);
    box('plain',s*2.69,0,0,.02,1.28,6.18,tile);
    for(let j=-13;j<=13;j++){
      const x=j*.202;
      box('plain',x,0,s*3.079,.0028,1.28,.004,'#d5d6d9');
      box('plain',s*2.679,0,x,.004,1.28,.0028,'#d5d6d9');
    }
    box('plain',0,0,s*3.067,5.4,.069,.031,steel);
    box('plain',s*2.667,0,0,.031,.069,6.19,steel);
    box('plain',0,1.276,s*3.074,5.4,.006,.016,'#deddd9');
    box('plain',s*2.674,1.276,0,.016,.006,6.19,'#deddd9');
    box('plain',-1.04*s,3.038,0,.214,.082,1.27,'#cbcbc7');
    for(const k of sides)box('glow',-1.04*s+.052*k,3.032,0,.064,.017,1.225,'#fffcf0');
  }
  // Diffuse daylight only. No view of a particular room or location.
  panel('glazing',-2.605,.85,0,2.74,1.612,pi/2);
  for(let k=-3;k<=3;k++)box('metal',-2.586,.813,k*.452,.076,1.682,.048,'#e7e6df');
  for(const y of [.79,1.274,1.966,2.444])box('metal',-2.58,y,0,.094,.047,2.769,'#e7e6df');
  box('plain',-2.554,.762,0,.234,.052,2.87,'#e9e5dc');
  box('plain',2.634,0,0,.09,2.328,1.039,'#c5c4bb');
  box('plain',2.574,.023,0,.058,2.243,.928,'#e8e2d8');
  box('metal',2.532,.945,.332,.04,.146,.053,steel);
  box('metal',2.499,1.016,.259,.026,.024,.174,steel);
  box('plain',2.561,2.514,0,.261,.294,1.114,'#e7e2d8');
  box('plain',2.421,2.53,0,.022,.061,1.035,'#575854');
  for(let k=0;k<3;k++)box('plain',2.405,2.534+k*.019,0,.015,.007,1.032,steel);
}

export function makeBoarding(W){
  let seed=207;
  finishes(W,()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296));
  shell(W);
  for(const s of sides)row(W,s);
}
