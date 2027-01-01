// Unoccupied display room based on Clifford dorm photographs published in 2019–21.
// The east jambs meet the west dormitory portico. See docs/boarding.md for evidence and limits.
import {switches} from './school-room-fittings.js';
import {RepeatWrapping} from './lib/three.module.min.js';

export const boardingViews=[
  // Headboards, recessed fronts and pictures in the full 2019 frame.
  [1.205,1.496,.936,348.45,-8.34,45.95,{widen:.38,turn:-.5}],
  [2.39,1.62,-.34,282,-11,69],
  [-2.35,1.31,.39,48,-7,64],
  [.54,1.21,-.29,18,-24,53],
  [-1.81,1.56,-.73,142,-10,63],
  // The paired window bays in 舒心宿舍.
  [2.1,1.028,0,270,-1.95,51,{widen:.25}]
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
    const kind=(h+k*2)%6;
    const col=['#224877','#ebc450','#88a2c0','#e7acb7','#45856b','#8ba1ad'][kind];
    g.save();
    g.translate(i*128+(k%2?101:37),j*128+62);
    g.rotate(.51*Math.sin((h+k)*1.9));
    dot(2,-22,51,36,k%2?'#efd1ca94':'#cbd8d4ab',.27);
    for(let l=0;l<16;l++)dot(5+l*3,-28+l%4*5,1.7,1.8,'#ae847939');
    g.scale(1.14,1.27);
    if(k%2)g.scale(-1,1);
    // Curling tails, gingham and dotted wings in the folding close-up.
    if(kind===0||kind===4){
      g.lineCap='round';g.strokeStyle=col;g.lineWidth=18;
      g.beginPath();g.moveTo(4,13);g.bezierCurveTo(-48,50,-68,-9,-37,-16);
      g.bezierCurveTo(-17,-19,-14,5,-30,1);g.stroke();
    }else{
      dot(-21,4,12,8,col,.48);
      for(let j=0;j<5;j++)dot(-34+8*Math.sin(j*1.257),-28+8*Math.cos(j*1.257),5,5,'#fef8e1');
      dot(-34,-28,5,5,kind===1?'#efa36a':'#ecc952');
    }
    dot(7,6,32,23,col,-.31);
    dot(30,-9,16,18,col);
    dot(2,5,15,11,'#ffffff32',-.4);
    if(kind===4||kind===5){
      g.save();g.beginPath();g.ellipse(7,6,32,23,-.31,0,2*pi);g.clip();
      g.fillStyle='#fff8da78';
      for(let n=-32;n<40;n+=6){
        g.fillRect(n,-25,2.7,60);
        g.fillRect(-30,n,80,2.3);
      }
      g.restore();dot(2,-8,13,6,'#1f578c',-.32);
    }else if(kind!==0){
      dot(2,5,21,16,kind===2?'#667989':'#fff6dc80',-.41);
      for(let j=-1;j<=1;j++)for(let i=-2;i<=2;i++)dot(i*7,j*8+5,1.42,1.42,'#fff5de');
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
  // Leave space for the view beyond the two new windows.
  art('bedding',736,736,g=>{g.scale(736/768,736/768);cotton(g,r)});
  mats.bedding.map.wrapT=mats.bedding.map.wrapS=RepeatWrapping;
  // Turn the portrait a quarter turn to pack both paintings and all
  // six numbers and the aqua wall decoration into the same sheet.
  art('prints',384,576,g=>{
    for(const coast of [true,false]){
      g.save();
      g.beginPath();g.rect(0,coast?0:256,384,256);g.clip();
      if(!coast){g.translate(384,256);g.rotate(pi/2)}
      painting(g,r,coast);
      g.restore();
    }
    g.fillStyle='#ebe6db';g.fillRect(0,512,384,64);
    g.fillStyle='#22497c';g.font='bold 41px sans-serif';g.textAlign='center';
    for(let i=0;i<6;i++)g.fillText(String(i+1),24+48*i,560);
    // A mint curl and green petals on white tile above the paired cabinet.
    g.fillStyle='#e6e9ef';g.fillRect(288,512,96,64);
    g.fillStyle='#bcdcd6';g.strokeStyle='#587687';g.lineWidth=1.45;
    g.beginPath();g.ellipse(328,545,18,26,-.37,0,pi*2);g.fill();g.stroke();
    g.beginPath();g.arc(320,536,10,pi*1.1,pi*1.9);
    g.moveTo(313,547);g.quadraticCurveTo(330,568,345,532);g.stroke();
    g.fillStyle='#5c926d';
    for(const [x,y] of [[351,521],[362,559]])for(const d of sides)for(const t of sides){
      g.beginPath();g.arc(x+2*d,y+2*t,2.4,0,pi*2);g.fill();
    }
  });
  const size=W.compact?448:576;
  art('dormTiles',size,size,g=>{
    g.scale(size/5.4,size/6.2);g.translate(2.7,3.1);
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
    haze(-2.46,0,.42,.66,'#2a1a24a4');
    for(const s of sides){
      haze(-2.4,s*1.54,2.6,1.61,'#f4f7ff8f');
      haze(0,s*3.14,5,1.38,'#482f256d');
      for(const x of beds){
        haze(x,s*2.12,1.07,1.88,'#2a1a24a4');
        haze(x+.81,s*2.83,.62,.78,'#34282ba9');
        for(const d of sides)haze(x+d*.443,s*1.073,.225,.145,'#37232688');
      }
    }
  });
  art('glazing',256,144,g=>{
    // The overexposed opposite wall and a second row of windows, behind
    // the square-and-diagonal safety grille of each lower pane.
    const c=g.createLinearGradient(0,0,0,144);
    c.addColorStop(0,'#d4e5fd');c.addColorStop(.6,'#fcfcfe');c.addColorStop(1,'#d6dce1');
    g.fillStyle=c;g.fillRect(0,0,256,144);
    for(let j=0;j<2;j++){
      g.fillStyle='#bbc5ce';g.fillRect(0,25+58*j,128,36);
      g.fillStyle='#8793a266';g.fillRect(0,24+58*j,128,5);
      g.fillStyle='#a8b3c5';g.fillRect(161,50+46*j,98,31);
      g.fillStyle='#fff9';g.fillRect(154,49+46*j,98,5);
      for(let i=0;i<20;i++)g.fillRect(i*7,26+58*j,1.4,35);
      for(let i=0;i<4;i++)g.fillRect(166+i*28,50+46*j,3,30);
    }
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
    for(let k=0;k<=2;k++){
      const n=a+k*pi/4;
      pts.push([X*dx,Z*dz,Math.cos(n),Math.sin(n)]);
    }
    const segments=depth>1?(j%2?5:3):pillow?3:2;
    for(let k=1;k<segments;k++){
      const t=1-2*k/segments;
      pts.push(j%2?[X*dx,Z*dz*t,dx,0]:[X*dx*t,Z*dz,0,dz]);
    }
  }
  // A ring of shared vertices at each bend preserves the rolled lip.
  // Use one indexed fan for the centre instead of a collapsed last ring.
  const n=pts.length;
  let start;
  for(const [t,s,normalY,f] of [[0,.16,-.55,1],[.27,.9,-.23,1],[.61,1,.1,1],
    [.91,.69,.79,1],[1,0,1,1],[1,0,1,.55]]){
    const next=batch.nv,side=Math.sqrt(1-normalY*normalY),m=height*(1-t)*1.25;
    for(const [cx,cz,h,k] of pts){
      const a=cx+h*radius*s,b=cz+k*radius*s;
      const wrinkle=Math.sin(13*a+37*b+num)*Math.cos(19*a-11*b);
      const lift=(pillow?.062:.008)*(1-f*f);
      const shade=.53+.47*t+wrinkle*f*.034;
      batch.v(x+f*a,y+t*height+lift+wrinkle*.008*f,z+f*b,h*side,normalY,k*side,
        u+(f*a+m*h)/1.16,v-(f*b+m*k)/1.16,.77*shade,.81*shade,.89*shade);
    }
    if(start!=null)for(let i=0;i<n;i++){
      const j=(i+1)%n;
      batch.tri(start+i,start+j,next+j,start+i,next+j,next+i);
    }
    start=next;
  }
  const middle=batch.v(x,y+height+(pillow?.062:.008),z,0,1,0,u,v,.77,.81,.89);
  for(let i=0;i<n;i++)batch.tri(start+i,start+(i+1)%n,middle);
}

// The raised head rail rolls down to a short vertical step. Its bottom
// and the end against the headboard never face the aisle.
function guard(W,x){
  const b=W.buf('plain'),col=W.lin(ivory),base=.373;
  const p=(s,t,y)=>[x+s*.024,y,t];
  let a=2.097,h=base;
  for(const [z,y] of [[a,.447],[2.104,.471],[2.124,.489],[2.145,.493],[2.99,.493]]){
    const l=Math.hypot(z-a,y-h);
    b.quad(p(-1,z,y),p(1,z,y),p(1,a,h),p(-1,a,h),[0,(z-a)/l,(h-y)/l],unit,col);
    if(z>a)for(const s of sides){
      const u=p(s,z,base),v=p(s,a,base),w=p(s,a,h),q=p(s,z,y);
      b.quad(...(s>0?[u,v,w,q]:[v,u,q,w]),[s,0,0],unit,col);
    }
    a=z;h=y;
  }
}

const numberUV=id=>unit.map(([p,q])=>[((id-1)*48+1+46*p)/384,(2+q*60)/576]);

function row(W,sign){
  const {box,panel}=W;
  const yaw=sign<0?0:pi;
  const front=(m,x,y,z,w,h,col,uv)=>panel(m,x,y,sign*z,w,h,yaw,col,uv);
  const block=(x,y,z,w,h,d,col,m='plain')=>box(m,x,y,z*sign,w,h,d,col);
  const tab=(x,y,z,id,w)=>{
    front('prints',x,y,z,w,w,'#f1e6d8',numberUV(id));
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
      front('metal',b+s*.004,h*.526,2.445,.011,.09,steel);
      front('plain',b,h*.505,2.444,.009,.065,'#554b42');
      front('metal',b,h*.417,2.448,.028,.022,'#ada89a');
      front('plain',b,h*.417+.005,2.447,.017,.009,'#393634');
      tab(a,h-.129,2.459,s>0?id:id+1,.043);
    }
  }
  for(const [i,x] of beds.entries()){
    const id=(sign>0?4:1)+i;
    // Cream headboard, low side rails, inset supports and numbered foot.
    block(x,0,3.021,1.026,.756,.062,ivory);
    block(x,.011,1.05,1.029,.427,.047,ivory);
    // Both ends of the platform and rails are inside the boards.
    box('plain',x,.262,2.03*sign,.97,.046,1.97,'#a99b84',0,0,0,true);
    for(const s of sides){
      box('plain',x+s*.483,.179,2.031*sign,.048,.195,1.943,cream,0,0,0,true);
      // Image 02 shows raised half-rails, absent in the wide room view.
      if(sign>0)guard(W,x+s*.483);
      block(x+s*.488,.011,1.021,.052,.427,.012,ivory);
      block(x+s*.438,0,1.097,.072,.233,.095,'#dbcaac');
    }
    block(x,.316,1.021,.927,.122,.012,ivory);
    block(x,.011,1.021,.927,.072,.012,ivory);
    tab(x,.376,1.013,id,.044);
    fabric(W,x,.307,sign*2.036,.929,1.912,.093,id);
    const stackX=x+.028*Math.sin(i+sign);
    const layers=sign>0?3:2,fold=.224/layers;
    for(let j=0;j<layers;j++){
      fabric(W,stackX+.013*j,.397+fold*j,sign*(2.65+.022*j),.728,.537,fold+.003,id+2*j);
    }
    fabric(W,x-.053,.398,sign*1.333,.69,.388,.071,id+1,true);
    if(i)locker(x+.8,.552,.594,2*i-1);
  }
  locker(2.235,.822,.91,5);
  if(sign===-1){
    for(const [x,w,h,m] of [[.78,.861,.584,'coast'],[-1.31,.614,.818,'street']]){
      block(x,1.924-h*.5,3.064,w+.012,h+.012,.033,'#b9b4ad');
      const coords=unit.map(([u,v])=>m==='coast'?[u,(321+v*254)/576]:[v,(319-u*254)/576]);
      front('prints',x,1.932-h*.5,3.041,w,h,'#f9f8fb',coords);
    }
  }else front('prints',-1.14,.823,3.073,.352,.241,'#fff',
    unit.map(([u,v])=>[(289+94*u)/384,(1+62*v)/576]));
}

// The 2021 school pictures show an exposed white tower between two
// banks of sliding panes. Their lower grilles have narrow waists.
function windowWall(W){
  const {box,panel,lin}=W,grey='#93989b',trim='#aab0b2';
  const face=(m,x,y,z,w,h,c)=>panel(m,x,y,z,w,h,pi/2,c);
  const bar=(z,a,b,y,t)=>{
    const f=.008/Math.hypot(t-y,b-a),u=(t-y)*f,v=(a-b)*f;
    const p=(d,h,s)=>[-2.626,h+s*v,z+d+s*u];
    W.buf('metal').quad(p(a,y,1),p(a,y,-1),p(b,t,-1),p(b,t,1),[1,0,0],unit,lin('#778186'));
  };
  for(const s of sides){
    const z=1.52*s;
    panel('glazing',-2.645,1.032,z,1.732,1.834,pi/2,'#ffffff',
      unit.map(([u,v])=>[(u+(s<0?1:0))/2,v]));
    for(const k of [-1,0,1]){
      box('metal',-2.587,1.01,z+.87*k,.092,1.883,.052,grey);
      face('metal',-2.537,1.02,z+.87*k-.015,.01,1.853,'#e6e9e4');
    }
    for(const y of [1.01,1.55,2.103,2.85])
      box('metal',-2.59,y,z,.091,.046,1.781,trim,0,0,0,true);
    box('plain',-2.602,.957,z,.121,.064,1.84,'#edeae3');
    for(const d of sides){
      const c=z+.43*d;
      for(const k of sides){
        face('metal',-2.627,1.04,c+.286*k,.014,1.071,'#788183');
        face('metal',-2.627,1.43,c+.096*k,.014,.273,'#788183');
        bar(c,.286*k,.096*k,1.2,1.43);
        bar(c,.096*k,.286*k,1.703,1.944);
      }
      for(const y of [1.2,1.43,1.7,1.936])face('metal',-2.627,y,c,y>1.25&&y<1.9?.21:.584,.015,'#788183');
    }
  }
  box('metal',-2.468,2.916,0,.038,.029,5.21,steel);
  // Narrow pleats at the rail fan out into the scalloped hem.
  const b=W.buf('plain'),cotton=lin('#99b6d6');
  for(const z of [-2.38,.608,2.38]){
    // In the 2021 window photograph only the right curtain pools
    // on the tall cupboards. Gather its outer pleats over the sill.
    const point=(i,v)=>{
      const wave=Math.cos(i*pi*.65),t=i/15-.5;
      if(z<0&&v<=0){
        const u=.5+.5*wave;
        return v===0?[-2.508+.038*u,1.018+.065*(t+.5)+.021*wave,z+t*.463]:
          [-2.459+.029*u,.954+.014*u,z+.026+t*.574];
      }
      return [-2.466+wave*(.044-.031*v),
        .76+v*2.171+(1-v)*(.019*wave+.035*Math.sin(i*.52)),
        z+t*(.457-.148*v)+(1-v)*.133*(z<0?-1:z>1?1:0)+.021*Math.sin(i*.47+v)];
    };
    const tone=i=>.77+.225*Math.cos(i*.65*pi-.4);
    for(let i=0;i<15;i++){
      const l=tone(i),r=tone(i+1);
      b.quad(point(i+1,0),point(i,0),point(i,1),point(i+1,1),[1,0,0],unit,cotton,
        undefined,[r*.92,l*.92,l,r]);
      if(z<0)b.quad(point(i+1,-1),point(i,-1),point(i,0),point(i+1,0),[.8,.6,0],unit,cotton,
        undefined,[r*.63,l*.63,l,r]);
    }
  }
  box('plain',-2.526,.057,0,.292,1.88,.532,'#e0e4e6');
  box('metal',-2.513,0,0,.271,.061,.493,'#acb3b5');
  face('plain',-2.376,.091,0,.446,1.819,'#fafbf9');
  face('metal',-2.374,1.534,0,.424,.317,'#a3b1bb');
  for(let i=0;i<9;i++)face('plain',-2.372,1.534+i*.035,0,.424,.026,'#fafaf9');
  face('plain',-2.374,1.36,-.158,.08,.127,'#e1dfd2');
  face('plain',-2.372,1.438,-.158,.08,.037,'#7096b8');
  // Short cupboard then two taller pairs below the right-hand sill.
  // Keep these shallow to clear the last bed in the six-bed layout.
  for(const [z,h,count] of [[-.66,.613,1],[-1.84,.934,2]]){
    const w=count===1?.6:.822;
    box('plain',-2.569,0,z,.194,h,w*count,'#9e9c91');
    box('plain',-2.564,h,z,.209,.018,w*count+.009,'#c3c0b8');
    for(let j=0;j<count;j++)for(const d of sides){
      const seam=z+w*(j-(count-1)/2);
      face('plain',-2.469,.04,seam+d*w*.25,w*.5-.012,h-.055,'#bfbbb0');
      face('metal',-2.466,h*.44,seam+d*.041,.026,.104,'#736f69');
      face('metal',-2.464,h*.449,seam+d*.041,.012,.092,'#dbd9d1');
      // The short pair starts the run of number tabs in the window photo.
      const id=(count===1?1:5-2*j)+(d<0?1:0);
      panel('prints',-2.466,h-.104,seam+d*w*.33,.043,.043,pi/2,'#f1e6d8',numberUV(id));
    }
  }
}

function shell(W){
  const {box,panel,plane}=W;
  const white='#f1f2f6',tile='#e6e9ef';
  plane('dormTiles',0,0,0,5.4,6.2,'#eee5da');
  box('plain',0,3.12,0,5.6,.087,6.34,white);
  // Split the east wall, its tile skin, skirting and cap around the
  // opening. The folded leaves are on the garden side of the reveal.
  const end=(side,start,finish)=>{
    const d=finish-start,z=(start+finish)/2;
    // Recess the hidden back face by 25 mm on the east. The surveyed
    // building tapers by 0.4 m in 69 m along this wall.
    const thickness=side>0?.115:.14;
    box('plain',side*(2.7+thickness/2),0,z,thickness,3.12,d,white);
    box('plain',side*2.69,0,z,.02,1.28,d,tile);
    box('plain',side*2.667,0,z,.031,.069,d,steel);
    box('plain',side*2.674,1.276,z,.016,.006,d,'#deddd9');
  };
  end(-1,-3.105,3.105);
  for(const s of sides){
    end(1,s<0?-3.105:.834,s<0?-.834:3.105);
    box('plain',0,0,s*3.17,5.5,3.12,.14,white);
    box('plain',0,0,s*3.09,5.4,1.28,.02,tile);
    const yaw=s<0?0:pi;
    for(let j=-13;j<=13;j++){
      const x=j*.202;
      panel('plain',x,0,s*3.078,.004,1.28,yaw,'#d5d6d9');
      if(s<0||Math.abs(x)>.84)panel('plain',s*2.678,0,x,.004,1.28,-s*pi/2,'#d5d6d9');
    }
    for(const y of [.326,.648,.968])panel('plain',0,y,s*3.077,5.4,.003,yaw,'#d4d8dc');
    box('plain',0,0,s*3.067,5.4,.069,.031,steel);
    box('plain',0,1.276,s*3.074,5.4,.006,.016,'#deddd9');
    box('plain',-1.04*s,3.038,0,.214,.082,1.27,'#cbcbc7');
    for(const k of sides)box('glow',-1.04*s+.052*k,3.032,0,.064,.017,1.225,'#fffcf0');
    box('plain',2.738,0,s*.807,.176,2.35,.064,'#793836');
  }
  box('plain',2.7575,2.414,0,.115,.706,1.668,white);
  box('plain',2.738,2.35,0,.176,.064,1.676,'#793836');
  box('metal',2.765,0,0,.15,.004,1.55,'#b4ada4');
  // Low white socket and pale plinth visible in the CA corridor, 00:20.
  panel('plain',2.675,.226,1.169,.135,.12,-pi/2,'#fcf9ee');
  for(const s of sides)panel('plain',2.673,.252,1.169+s*.024,.008,.023,-pi/2,'#6e6d6d');
  panel('plain',2.673,.293,1.169,.008,.02,-pi/2,'#6e6d6d');
  windowWall(W);
}

export function makeBoarding(W){
  let seed=207;
  finishes(W,()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296));
  shell(W);
  for(const s of sides)row(W,s);
  switches(W,2.699,1.17,-pi/2,2,1.36);
  // Indoor slippers left at the foot of four beds. Inferred.
  for(const [i,s,c] of [[0,1,'#7fa6c4'],[2,1,'#d98f8f'],[1,-1,'#86ab7d'],[0,-1,'#c9b06b']])
    for(const k of sides){
      const x=beds[i]-.16+k*.062,z=s*(.9-.018*k),a=.07*k+.05*i;
      W.box('plain',x,0,z,.08,.016,.215,'#4f5a66',a);
      W.box('plain',x,.02,z+s*.028,.084,.014,.115,c,a,s*.2);
    }
}
