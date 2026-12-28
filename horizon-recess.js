// The court between 天湖居 2座 and 3座 seen from the brick pavement.
// The louvres line up across a narrow vertical seam at the back.
import {wingElevation} from './horizon-seven.js';
import {bayFront} from './horizon-bays.js';
const cream='#f5f5f1',cap='#e8e6df',slab='#d6d5d0',trim='#3b504f',glass='#abbfbb';
const uv=[[0,0],[1,0],[1,1],[0,1]];
const stone=7.73,datum=23.68;
const bay=[[4.65,0],[5.142,.649],[7.281,.649],[7.768,0]];
const link=[[1279.1,326.1],[1277.9,330.2]];

export function recessFace(name,p,i){
  if(name==='1座'&&bayFront(name,p,9)&&p[7][0]===1265.4&&p[7][1]===255.3)
    return i===8?'wing':i===7?'vent':undefined;
  const two=name==='2座';
  if((!two&&name!=='3座')||!bayFront(name,p,9))return;
  if(two?p[0][0]!==1279.1||p[0][1]!==326.1:p[7][0]!==1277.9||p[7][1]!==330.2||
    p[8][0]!==1276.9||p[8][1]!==335.1)return;
  if(i===(two?10:8))return 'wing';
  if(i===(two?11:7))return 'vent';
}

// The compact white window cells cover the high repeats only. Model
// the lower windows, blades and piers once for both graphics profiles.
export function recessWall(W,p,i,lo,top,compact,garage=false){
  const rev=i<9,side=i===10||i===8,base=garage||side||p[9][0]===1256.8?lo:datum;
  const {x,z,pt,L,panel,orient,normal,flat,plain,window}=wingElevation(W,p,i,base,rev);
  const high=top-base,crown=high-7.6,start=15.5,step=(crown-start)/10;
  const sill=Math.min(W.ground(x,z),W.ground(...p[(i+1)%p.length]))-base-.52;
  panel(0,L,side?5.49:sill,high,0,cream);
  panel(0,L,crown,high-1.4,.022,'#ffffff',W.buf('solarium',x,z),.022,Math.round(L/3.4));
  if(compact){
    const room=(a,b,d=.048,D=d,id=13,hi=.771)=>{
      const A=pt(a,start,d),B=pt(b,start,D);
      W.buf('compactTower',x,z).quad(...orient(A,B,pt(b,crown,D),pt(a,crown,d)),normal(A,B),
        [[.229,5],[hi,5],[hi,15],[.229,15]],[1.796,1.89,1.972],i*240+id);
    };
    if(side){
      for(let k=0;k<3;k++)room(bay[k][0],bay[k+1][0],bay[k][1]+.026,bay[k+1][1]+.026,11);
      room(8.196,10.744);
    }else room(.471,4.532,.048,.048,13,2.771);
    return;
  }
  for(const [y,d]of [[crown,.311],[high-.728,.571]]){
    flat(0,L,y,d,0,'#a7a6a1');
    panel(0,L,y,y+.149,d,cap);
  }
  for(let j=0;j<10;j++){
    const h=start+step*j;
    if(side){
      for(let k=0;k<3;k++){
        const [u,d]=bay[k],[v,D]=bay[k+1];
        panel(u,v,h,h+.532,d,cap,plain,D);
        panel(u,v,h+.532,h+2.701,d,glass,window,D);
        panel(u,v,h+2.701,h+step,d,cream,plain,D);
      }
      panel(8.196,10.744,h+.742,h+2.473,.061,glass,window,.061,2);
      panel(8.132,10.807,h+.644,h+.739,.159,slab);
    }else{
      panel(.419,4.549,h+.727,h+2.414,.056,glass,window,.056,3);
      panel(.348,4.602,h+.629,h+.721,.142,slab);
    }
  }
}

function arcade(W,p,rev,base=rev?22.95:24.41,floor=base===27.59?-.209:-.017){
  const {pt,panel,flat,window,plain,a,b,L}=wingElevation(W,p,rev?8:10,base,rev);
  const yaw=Math.atan2(-b,a);
  const block=(u,y,d,w,h,D,c,m='plain')=>W.box(m,...pt(u,y,d),w,h,D,c,yaw);
  // Open the corner back to the existing porch pier, above the plinth.
  panel(stone,L,-2.995,5.49,0,cream);
  panel(2.441,stone,-.213,5.641,-2.521,'#928b79');
  panel(stone,stone,-.256,5.611,-2.564,'#c7bfae',plain,0);
  flat(2.434,stone,5.49,.017,-2.641,'#bcb8aa');
  flat(2.47,stone,floor,-2.519,0,'#d2c8b9');
  panel(0,stone,-2.992,floor,.009,'#cab79e');
  panel(0,stone,floor-.136,floor+.008,.026,'#b4a28d');
  for(const u of [3.157,6.947]){
    block(u,-2.646,-.441,1.055,8.14,.941,'#f1eadc','shoreStone');
    block(u,5.327,-.427,1.134,.152,1.011,'#d8cdbc');
  }
  block(L/2,5.481,0,L+.158,.753,.188,'#e9e8e2');
  block(L/2,6.163,.051,L+.19,.079,.324,'#bdb9ad');
  // Small guardrail across the gap between the rear columns.
  for(const u of [3.652,4.581,5.493,6.457])block(u,floor+.021,-.208,.037,.826,.041,trim,'metal');
  for(const v of [.101,.445,.816])block(5.057,v+floor+.017,-.205,2.796,.036,.041,trim,'metal');
  for(const h of [1.117,6.94,10.04,13.14]){
    panel(8.157,10.783,h-.069,h+1.799,.041,trim);
    panel(8.201,10.739,h,h+1.732,.064,glass,window,.064,2);
    for(const u of [8.679,10.276])panel(u-.025,u+.025,h,h+1.737,.086,trim);
    panel(8.208,10.737,h+1.332,h+1.378,.087,trim);
    block(9.461,h-.102,.091,2.789,.103,.184,slab);
  }
  for(let k=0;k<3;k++){
    const [u,d]=bay[k],[v,D]=bay[k+1];
    for(const h of [6.2,9.3,12.4]){
      panel(u,v,h,h+.532,d,cap,plain,D);
      panel(u,v,h+.532,h+2.701,d,glass,window,D);
      panel(u,v,h+2.701,h+3.1,d,cream,plain,D);
      panel(u,v,h+2.396,h+2.453,d+.027,trim,plain,D+.027);
    }
  }
  flat(5.142,7.281,6.212,.646,0,'#bdbab3');
  for(let j=0;j<10;j++){
    const h=15.5+j*3.1;
    panel(2.615,3.805,h+.372,h+.514,.593,slab);
    if(j%4!==2)panel(2.704,3.704,h+.514,h+1.178,.567,'#b8b8ae');
  }
  for(const h of [6.2,9.3,12.4]){
    for(const u of [5.149,6.49,7.274])block(u,h+.526,.669,.049,2.198,.061,trim);
    block(3.158,h+.325,.298,1.236,.14,.604,cap);
    W.fits.push([3,...pt(3.158,h+.882,.062),yaw,1,1,[.841,.855,.851]]);
  }
}

// Rows of projecting louvres flank a pair of narrow windows. The
// mouldings line up between the two towers despite the sloping lawn.
function screen(W,p,rev,top,base=datum,garage=false){
  const {pt,panel,window,plain,a,b,L,n,orient}=wingElevation(W,p,rev?7:11,base,rev);
  const block=(u,y,d,w,h,D,c)=>W.box('plain',...pt(u,y,d),w,h,D,c,Math.atan2(-b,a));
  const vent=(l,r,y,h,D)=>{
    panel(l,r,y,y+h,.088,'#555950');
    const count=Math.ceil(h/.109);
    for(let k=0;k<count;k++){
      const H=y+.021+k*(h-.061)/count;
      plain.quad(...orient(pt(l,H,D),pt(r,H,D),pt(r,H+.074,D-.053),pt(l,H+.074,D-.053)),
        [n[0]*.813,.582,n[2]*.813],uv,W.lin('#bdbcb3'));
    }
    for(const u of [l-.051,r+.051])block(u,y-.063,D/2,.091,h+.129,D,cap);
    for(const z of [y-.077,y+h])block((r+l)/2,z,D*.5,r-l+.241,.082,D+.018,slab);
  };
  for(const u of [.077,.206,.335]){
    block(u,-2.786,.108,.081,18.222,.087,cap);
    for(let j=0;j<5;j++)block(u,j*3.1+.428,.116,.096,.077,.104,'#aca99c');
  }
  block(L/2,4.694,.042,L,.12,.157,slab);
  block(L/2,6.033,.069,L,.127,.194,slab);
  if(!garage)vent(.991,4.376,-1.492,1.181,.153);
  for(let j=0;j<10;j++){
    const h=15.5+j*(top-base-7.6-15.5)/10;
    panel(1.073,2.566,h+.617,h+2.522,.429,'#aaaba2');
    for(let k=0;k<5;k++)panel(1.093,2.544,h+.748+k*.357,h+.831+k*.357,.456,cap);
  }
  for(const h of [1.119,6.2,9.3,12.4]){
    const y=h+.739;
    panel(.427,4.576,y-.052,y+1.735,.046,trim);
    panel(.472,4.528,y,y+1.679,.078,glass,window,.078,3);
    panel(3.541,3.597,y,y+1.697,.108,trim);
    if(h===6.2)panel(2.649,3.563,y+1.136,y+1.18,.128,trim);
    block(2.505,y-.093,.074,4.279,.084,.192,slab);
    vent(1.066,2.581,y-.086,1.857,.483);
  }
}

function seam(W){
  // Keep both mapped caps distinct above the vertical joint. Only
  // the photographed elevation is fitted across the gap in the plan.
  const {pt,L,panel,window,a,b}=wingElevation(W,link,0,datum);
  const block=(u,y,d,w,h,D,c)=>W.box('plain',...pt(u,y,d),w,h,D,c,Math.atan2(-b,a));
  block(L*.5,-3.1,-.163,L+.063,48.771,.326,cream);
  for(const s of [-1,1])block(L*.5+.058*s,-2.54,.021,.093,48.21,.096,cap);
  for(const y of [4.694,6.033,45.562])block(L*.5,y,.053,L+.032,.121,.174,slab);
  for(const u of [.93,L-.93])for(let k=1;k<15;k++){
    const y=k===1?1.937:k*3.1+(k===14?.387:.822);
    panel(u-.277,u+.277,y-.023,y+1.63,.035,trim);
    panel(u-.228,u+.228,y+.044,y+1.578,.068,'#8a9e9e',window);
    panel(u-.245,u+.245,y+.883,y+.937,.103,trim);
    panel(u-.362,u+.362,y+1.622,y+1.696,.126,slab);
  }
  W.walls.push(link.flat());
}

export function recessArcades(W){
  const wings=[];
  for(const i of [1150,1149]){
    const b=W.D.buildings[i];
    if(b?.[1]!==17||b[3]!==(i===1150?'2座':'3座'))continue;
    const p=W.pts(b[4]),rev=i===1149;
    if(!recessFace(b[3],p,rev?8:10))continue;
    arcade(W,p,rev);
    screen(W,p,rev,rev?77.05:78.51);
    wings.push(i);
  }
  if(wings.length===2)seam(W);
  const b=W.D.buildings[1148];
  if(b?.[1]!==17||b[3]!=='1座')return;
  const p=W.pts(b[4]);
  if(!recessFace(b[3],p,8))return;
  arcade(W,p,true,27.59);
  screen(W,p,true,81.69,27.59);
}

// The same pair of casements and projecting screen face the parking ramp.
export function rampCorner(W,p,rev,base,floor){
  arcade(W,p,rev,base,floor);
  screen(W,p,rev,base+54.1,base,true);
}
