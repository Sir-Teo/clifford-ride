import {warehouseGlazing} from './warehouse-glazing.js';
import {clearFreightGate} from './freight-gate.js';
// Road 1064, east of the car showrooms. In local coordinates s runs
// northeast up the road and v points into the yard on its right.
const old=[
  [13475,-6333,13398,-6182,12525,-6627,12602,-6778],
  [13304,-6067,13204,-5871,12456,-6253,12556,-6449]
];
const first=[13357,-6159,13260,-5973,12396,-6422,12493,-6609];
const second=[13199,-5925,13106,-5746,12270,-6181,12364,-6360];
const length=Math.hypot(105.3,202.2),dx=105.3/length,dz=-202.2/length;

function onSite([X,Z,k]){
  if(k>5||k===3||X<12000||X>13600||Z< -7000||Z> -5550)return false;
  const x=X/10-1196.5,z=Z/10+578.1,s=x*dx+z*dz,v=z*dx-x*dz;
  if(k<=2&&s>43&&s<117&&Math.abs(v)<5)return true;
  if(k===4&&s>101&&s<118&&v>0&&v<9.8)return true;
  return s>46.2&&s<100.5&&v>0&&v<109;
}

export function warehouseSite(data){
  if(data.warehouse||data.roads?.[1064]?.[5]?.join()!=='11965,-5781,13018,-7803,13089,-7949')return data;
  const source=data.buildings?.slice(5360,5362);
  if(!old.every((p,i)=>source?.[i]?.[0]===4&&source[i][1]===2-i&&source[i][4].join()===p.join()))return data;
  // Preserve the blue canopy separately. The two concrete roofs are
  // immediately south of it, separated by a narrow entrance lane.
  const buildings=data.buildings.slice(),plan=[
    [4,1,1,'',old[0],2,{height:5.33}],
    [4,3,1,'中创汇 · 1栋',first,2,{height:11.21}],
    [4,3,1,'中创汇 · 2栋',second,2,{height:11.21}]
  ];
  buildings[5360]=plan[0];
  buildings[5361]=plan[1];
  buildings.push(plan[2]);
  const items=data.items.filter(t=>!onSite(t)&&!clearFreightGate(t));
  return {...data,buildings,items,warehouse:plan};
}

function match(t,plan){
  if(t?.st!==4||t.p.length!==4||!plan)return -1;
  return plan.findIndex(b=>t.floors===b[1]&&t.p.every(([x,z],i)=>
    b[4][6-i*2]/10===x&&b[4][7-i*2]/10===z));
}

export function warehouseShell(t,data){
  return match(t,data?.warehouse)>=0;
}

const red='#ac4436',wine='#732d29',ink='#262931',cream='#f2e5c6',white='#e2ddd3',trim='#817a77';

// The first edge of each clockwise footprint is the short wall facing
// the street. u increases to the right, v comes out towards the viewer.
function face(W,t,i){
  const [x,z]=t.p[i],[X,Z]=t.p[(i+1)%4];
  const w=Math.hypot(X-x,Z-z),a=(X-x)/w,b=(Z-z)/w,yaw=Math.atan2(-b,a);
  const p=(u,y,v)=>[x+a*u-b*v,y,z+b*u+a*v];
  const base=(u,v=0)=>W.ground(x+a*u-b*v,z+b*u+a*v)+.13;
  const box=(u,y,v,l,h,d,c,m='plain',pitch=0)=>W.box(m,...p(u,y,v),l,h,d,c,yaw,pitch);
  const board=(label,u,y,v,l,h,fg,bg,glow=.24)=>W.sign(label,...p(u,y,v),yaw,l,h,
    {fg,bg,glow,pixelsPerMetre:Math.min(95,426/l)});
  const stop=(u,v,l,d)=>W.solid(x+a*u-b*v,z+b*u+a*v,l,d,yaw);
  const normal=[-b,0,a];
  function sheet(m,left,y,v,l,h,c,U=0,V=0,R=512,T=128){
    const u=(U+1)/512,r=(R-1)/512,t=1-(V+1)/384,s=1-(T-1)/384;
    W.buf(m,x,z).quad(p(left,y,v),p(left+l,y,v),p(left+l,y+h,v),p(left,y+h,v),normal,
      [[u,s],[r,s],[r,t],[u,t]],typeof c==='string'?W.lin(c):c);
  }
  function pane(left,y,v,l,h,col=[1,1,1],u=0,r=512){
    sheet('warehouseGlass',left,y,v,l,h,col,u,0,r);
  }
  const line=(l,y,v,L,Y,V,size,c,m='metal')=>W.beam(m,W.V(...p(l,y,v)),W.V(...p(L,Y,V)),size,size,c);
  return {p,w,top:t.top,base,box,board,sheet,pane,stop,line,frame:{x,z,a,b,w}};
}

function numberedEnd(f,id,compact){
  const {w,top,box,pane,sheet,board}=f;
  const corner=2.06;
  for(const h of [top-6.37,top-3.12]){
    const tip=h>top-5;
    for(const u of [0,w-corner]){
      pane(u,h,.036,corner,2.17,[1.06,1.07,1.11],tip?213:42,tip?299:128);
      box(u+corner/2,h-.167,.056,corner+.06,.167,.206,trim);
      box(u+corner/2,h+2.17,.055,corner+.04,.051,.112,ink,'metal');
    }
    // Six slit vents beside the dark metal building number.
    for(let i=0;i<6;i++){
      const y=h+.07+.383*i;
      sheet('white',2.87,y,.028,1.18,.165,'#3c1919');
      if(!compact)box(3.46,y,.044,1.18,.033,.087,wine);
    }
    for(const u of [w*.409,w*.627]){
      const span=w*.196;
      sheet('warehouseGlass',u-span/2,h,.041,span,2.17,[.9,.91,.96],0,128,256,256);
      box(u,h-.149,.173,span+.105,.175,.416,trim);
      for(let j=0;j<12;j++)
        box(u-span*.5+.04+j*(span-.08)/11,h,.174,.093,2.17,.291,cream);
      if(!compact)box(u,h+1.734,.14,span,.067,.111,cream);
    }
    sheet('white',w-4.43,h+.38,.028,1.33,.786,ink);
    for(let i=0;i<4;i++)box(w-4.376+.408*i,h+.38,.124,.089,.786,.226,cream);
  }
  board(id+'栋',5.154,top-1.896,.082,1.79,1.14,'#312628',undefined,.085);
  box(w/2,top-.085,.038,w+.09,.085,.124,'#ccaf92','metal');
}

function groundFloor(f,id,compact){
  const {w,top,base,box,board,pane,line,sheet,stop}=f;
  const beam=top-7.37,shop=id===1;
  const edge=shop?w*.48:w*.54;
  const stall=(u,v,off)=>Math.min(base(u),base(v))-off;
  const left=stall(0,edge,.29),right=stall(edge,w,.25);
  if(shop){
    sheet('warehouseGlass',.27,left,.045,edge-.51,beam-left-.3,[.46,.53,.51],0,256,512,384);
    for(const u of [.26,edge-.24])box(u,left,.099,.21,beam-left,.23,wine);
    board('欣欣便利店',edge*.5,beam-.956,.136,6.5,.891,'#8a191a','#e9dbc9',.63);
    box(edge/2,beam-.441,.81,edge-.028,.085,1.73,'#aa6758','plain',.22);
    box(edge/2,beam-.736,1.625,edge-.028,.24,.089,'#8c4b44');
    for(let i=0;i<4;i++)line(.19+i*(edge-.38)/3,beam-.135,.098,.19+i*(edge-.38)/3,beam-.57,1.65,.054,trim);
    // Glazed entrance between the displays, low drinks chests and
    // the hanging edge of the awning.
    const u=edge*.507,step=base(u,.36);
    box(u,step-.47,.198,2.58,.646,.62,'#8a7971');
    box(u,step+.176,.176,2.36,beam-1.54-step,.251,ink,'metal');
    pane(u-1.121,step+.27,.311,2.24,beam-step-1.692,[.53,.51,.53],300,385);
    for(const side of [-1,1]){
      const a=u+side*3.18,h=base(a,.484);
      box(u+side*.109,step+.96,.368,.04,.644,.081,'#beb7a2','metal');
      box(a,h-.31,.488,2.79,1.153,.699,side>0?'#ccc3a9':'#305795','metal');
      box(a,h+.843,.488,2.842,.067,.732,white,'metal');
      box(a,h+.91,.47,2.51,.043,.631,'#42484f','metal');
      stop(a,.488,2.79,.699);
    }
    box(u,step+.176,.328,.057,beam-step-1.54,.053,trim,'metal');
    // The red service poster fills the right display. Its headings
    // and rows of yellow type are too small to transcribe at this scale.
    const leftPanel=edge-3.34,foot=step+1.04;
    sheet('plain',leftPanel,foot,.064,2.89,beam-foot-1.45,'#912423');
    sheet('plain',leftPanel,beam-1.72,.074,2.89,.27,'#daa239');
    for(let i=0;i<6;i++)for(const d of [0,1.44])
      sheet('plain',leftPanel+d+.14,beam-1.89-i*.15,.074,1.13,.064,'#efc362');
    // Two overlapping strips per scallop keep the hem visible from
    // the street without closing each tab with a full box.
    if(!compact)for(let j=0;j<31;j++){
      const w=edge/31;
      sheet('plain',(j+.04)*w,beam-.79,1.672,w*.92,.06,'#98544e');
      sheet('plain',(j+.19)*w,beam-.824,1.672,w*.62,.034,'#98544e');
    }
    // Deep horizontal corrugations at the closed vehicle workshop.
    sheet('warehouseGlass',edge+.19,right,.06,w-edge-.64,beam-right,[.91,.94,.97],256,128,512,256);
    box((w+edge)/2,beam-.12,.132,w-edge-.36,.134,.235,ink,'metal');
    if(!compact)for(let h=beam-.32;h>right;h-=.31)
      sheet('metal',edge+.2,h,.098,w-edge-.66,.018,'#817e76');
    // Single pale notice on the closed shutter in the 2022 view.
    sheet('plain',edge+(w-edge)*.24,right+1.73,.104,.237,.329,'#dedbdd');
    box(w-.43,right,.437,.715,beam-right+1.92,.64,'#bcb7a8','metal');
    board(['中','创','汇'],w-.43,beam-.298,.767,.687,2.28,'#233882','#e9c950',.48);
    stop(w-.43,.437,.715,.64);
  }else{
    box(edge/2,left,.039,edge-.382,beam-left,.078,'#d5cfc2');
    box((w+edge)/2,right,.068,w-edge-.25,beam-right,.136,'#c6b4a2');
    pane(edge+.51,beam-2.73,.161,w-edge-1.43,1.68,[.61,.61,.61]);
    box(edge-.89,left,.12,1.15,beam-left,.206,ink,'metal');
    box(edge-.89,left+.18,.251,1.032,beam-left-.29,.052,'#363d41');
    box(edge-.586,left+1.65,.313,.044,.376,.082,trim,'metal');
    for(let i=0;i<6;i++){
      const u=1+i*1.58;
      box(u,beam+.066,.067,.091,.56,.142,wine);
    }
    for(let j=0;j<4;j++)box(edge/2,beam+.124*j,.112,edge,.036,.083,'#963a34','metal');
    // Offset security booth with a shallow roof and black corner glazing.
    const y=base(.8,.99);
    box(.76,y-.51,1.21,2.39,3.11,2.29,'#ded9d2');
    pane(-.361,y+.811,2.364,2.23,1.474,[.67,.67,.68],256,384);
    box(-.432,y+.811,1.21,.036,1.474,2.126,'#3a464b','metal');
    box(.76,y+2.55,1.21,2.77,.132,2.53,ink,'metal');
    stop(.76,1.21,2.39,2.29);
    board('P',3.23,beam-.95,.18,.64,.83,'#e7ece5','#154470',.32);
  }
  for(const u of [.155,edge,w-.174]){
    const y=base(u)-.37;
    box(u,y,.08,.298,beam-y+.03,.24,red);
  }
  // Lintel conduit and the paired drain pipes on the corner return.
  if(!compact){
    for(const u of [.27,.43]){
      const y=base(u)-.31;
      box(u,y,.239,.078,beam-y,.087,'#c1aea4','metal');
    }
    box(w/2,beam+.087,.099,w,.041,.044,'#e0c7a2','metal');
    box(edge,beam-.178,.28,.234,.11,.45,'#e6e1d4','metal',.2);
  }
}

function returnWall(f,inner,reverse,compact){
  const {w,top,base,box,pane,sheet}=f;
  const along=u=>reverse?w-u:u;
  const panel=(u,y,v,l,h,c)=>sheet('white',along(u+l*.5)-l*.5,y,v,l,h,c);
  // Corner glass turns back down the long wings. The unpainted returns
  // seen across the lane retain two high ribbons of black metal windows.
  const start=inner?4.78:2.5,end=w-3.64;
  panel(0,top-7.57,.03,start,7.5,red);
  for(const h of [top-6.37,top-3.12]){
    pane(along(1.039)-1.04,h,.049,2.08,2.17,[1,1,1],171,257);
    box(along(1.039),h-.167,.063,2.1,.167,.21,trim);
    if(inner)for(let j=0;j<5;j++)panel(3.091,h+.104+j*.41,.061,1.2,.21,'#482428');
    for(let u=start,i=0;u<end;u+=8,i++){
      const l=Math.min(8,end-u),x=((i*3+(h>top-5?2:0))%5)*512/12;
      pane(along(u+l*.5)-l*.5,h,.039,l,2.14,[.88,.896,.91],x,x+l*512/12);
    }
    box(along((start+end)/2),h-.177,.058,end-start,.177,.19,trim);
  }
  const count=Math.ceil((end-start)/6.31),step=(end-start)/count;
  for(let i=0;i<count;i++){
    const u=start+(i+.5)*step,d=along(u),low=base(d)-.59;
    if(inner&&(i%4===0||i===1)){
      const colour=i%4===0?'#39739a':'#ae4b39';
      panel(u-step/2,top-.94,.039,step,.84,colour);
      panel(u-step/2,top-4.207,.04,step,1.013,colour);
    }
    if(inner||!compact){
      const h=top-7.85-low;
      const x=[85,256,384,0,128,86,382][i%7];
      pane(d-step*.5+.26,low,.037,step-.521,h,[.36,.374,.397],x,x+128);
      box(d-step*.5,low,.181,.34,h+.46,.38,'#b3aca3');
    }
  }
  box(w/2,top-7.76,.205,w,.22,.49,'#767677');
  box(w/2,top-.12,.07,w,.111,.14,'#beb2a3');
}

function office(W,t,id,compact){
  const front=face(W,t,0),depth=face(W,t,1).w;
  const {w,top,box}=front;
  const low=Math.min(...t.p.map(a=>W.ground(...a)))-1.3;
  // Use the four exact edges instead of extruding a rectangle from
  // the front. Decimetre rounding at the back can hide the glass.
  for(let i=0;i<4;i++){
    const f=face(W,t,i);
    f.sheet('plain',0,low,0,f.w,top-low,i?white:red);
    f.box(f.w/2,top-.295,-.119,f.w+.13,.295,.169,'#bca89b');
  }
  const q=t.p.map(([x,z])=>[x,top-.224,z]);
  W.buf('plain',...t.p[0]).quad(...q,[0,1,0],t.p.map(([x,z])=>[x/3,z/3]),W.lin('#aba599'));
  for(const u of [.041,w-.041])box(u,low,-.07,.178,top-low-.074,.182,red);
  numberedEnd(front,id,compact);
  groundFloor(front,id,compact);
  returnWall(face(W,t,1),id===1,false,compact);
  returnWall(face(W,t,3),id===2,true,compact);
  const rear=face(W,t,2);
  for(const h of [top-6.37,top-3.12])for(let i=0;i<2;i++)
    rear.pane(.51+i*w/2,h,.106,w/2-1.02,2.14,[.74,.74,.76]);
}

// Rows of lights and the sliding concertina gate remain visible under
// the steel roof. The gate marks the collision boundary of the workshop.
function workshop(W,t,compact){
  const {w,top,box,base,p,board,line,sheet}=face(W,t,0),depth=face(W,t,1).w;
  const low=Math.min(...t.p.map(a=>W.ground(...a)))-.81;
  const mid=w/2,blue='#346499',iron='#40454f';
  box(mid,low,-(depth+13)/2,w,top-low-1.39,depth-13,'#485463','metal');
  box(mid,low,-12.921,w-.18,top-low-1.43,.17,'#19202a');
  for(let i=0;i<3;i++){
    sheet('metal',.135,top-2.67-i*.36,-12.76,w-.27,.16,'#323e47');
    sheet('metal',.085,top-2.7-i*.36,-12.717,w-.17,.043,iron);
  }
  for(const u of [.129,w-.129]){
    box(u,low,-6.63,.26,top-low-1.19,12.69,'#596169','metal');
    for(const d of [-.154,-4.33,-8.6,-12.94])
      box(u,low,d,.245,top-low-1.03,.243,'#adb0b0','metal');
  }
  // The corrugated side flashing and the roof share the ridge slope.
  const length=Math.hypot(mid+.32,1.18),angle=Math.atan2(1.18,mid+.32);
  for(const sign of [-1,1]){
    const [x,y,z]=p(mid+sign*(mid+.32)/2,top-.761,.54-depth/2);
    const yaw=Math.atan2(t.p[0][1]-t.p[1][1],t.p[1][0]-t.p[0][0]);
    W.box('metal',x,y,z,length,.145,depth+1.94,blue,yaw,0,-sign*angle);
    const [X,Y,Z]=p(mid+sign*(mid+.32)/2,top-.928,1.462);
    W.box('metal',X,Y,Z,length,.285,.131,'#28588b',yaw,0,-sign*angle);
    for(let i=sign<0?0:1;i<=(compact?4:9);i++){
      const u=i/(compact?4:9);
      box(mid+sign*u*(mid+.32),top-.103-1.18*u,.54-depth/2,.067,.055,depth+1.955,'#527da2','metal');
    }
    for(const d of [-.47,-4.57,-8.81,-12.81]){
      const edge=mid+sign*mid;
      line(edge,top-1.49,d,mid,top-.256,d,.093,iron);
      line(edge,top-1.49,d,mid,top-1.49,d,.106,iron);
      line(mid+sign*mid*.48,top-1.49,d,mid,top-.32,d,.056,iron);
      box(mid+sign*3,top-1.58,d-.92,.112,.061,1.86,'#e6e7dc','white');
    }
  }
  board('P',1.15,top-2.16,.226,1.18,.67,'#f4f4ef','#395780');
  const step=w/25;
  for(let i=0;i<25;i++){
    const u=i*step,y=base(u),Y=base(u+step);
    box(u,y-.13,.08,.051,1.59,.062,'#939291','metal');
    line(u,y+.12,.102,u+step,Y+1.24,.102,.041,'#858787');
    line(u,y+1.24,.094,u+step,Y+.12,.094,.041,'#858787');
  }
}

// Overlap the 13 cm roadway by a hand's width under its outer edge.
// The fronts and the road differ slightly in bearing.
const paving=.112,gratePitch=.277,apronDepth=6.5;

export function warehouseKerb(x,z){
  const s=(x-1196.5)*dx+(z+578.1)*dz;
  return s>69.7&&s<76.85&&(z+578.1)*dx-(x-1196.5)*dz>0;
}

export function warehouseLift(x,z,site){
  if(!site||x<1200||x>1360||z< -690||z> -550)return 0;
  const {x:X,z:Z,a,b,w}=site;
  const u=(x-X)*a+(z-Z)*b,v=(z-Z)*a-(x-X)*b;
  if(v<0)return v>= -94&&u>=w&&u<=w+4*1.731?paving:0;
  if(v>apronDepth||u< -2||u>w+29)return 0;
  const left=u-w-.38;
  if(left<0||left>18*gratePitch||v<.17||v>1.28)return paving;
  const s=left%gratePitch;
  if(s>=.04&&s<=.202)for(let j=0;j<3;j++)
    if(v>=.26+j*.33&&v<=.315+j*.33)return paving+.027;
  return paving+.018;
}

function driveway(W,one,two){
  // The road climbs towards the south. Drape the driving surface,
  // drainage grate and temporary rails over the existing terrain.
  const f=face(W,one,0),g=face(W,two,0);
  const {base,p,w,box,stop,line}=f;
  function strip(u,U,v,V,col,h=0,m='lane'){
    const q=[[u,v],[u,V],[U,V],[U,v]].map(([a,b])=>p(a,base(a,b)-.13+paving+h,b));
    W.buf(m,...one.p[0]).quad(...q,[0,1,0],q.map(([x,,z])=>[x*.3,z*.3]),col);
  }
  for(let a=-2;a<w+29;a+=2)for(let d=0;d<apronDepth;d+=1.5)
    strip(a,Math.min(a+2,w+29),d,Math.min(d+1.5,apronDepth),[.78,.746,.713]);
  for(let i=0;i<4;i++)for(let d=0;d> -94;d-=2)
    strip(w+1.731*i,w+1.731*(i+1),d-2,d,[.697,.694,.64]);
  for(let i=0;i<18;i++){
    const u=w+.38+i*gratePitch;
    strip(u,u+gratePitch,.17,1.28,[.19,.18,.166],.018,'metal');
    for(let j=0;j<3;j++)strip(u+.04,u+.202,.26+j*.33,.315+j*.33,[.04,.039,.03],.027,'white');
  }
  // Three red and silver portable barriers in front of the roller bay.
  for(const u of [w*.55,w*.698,w*.85]){
    const y=base(u,1.531),v=1.531;
    for(const k of [-1,1]){
      const a=u+k*.959,h=base(a,v);
      box(a,h-.079,v,.033,y-h+.851,.033,'#b3b4ac','metal');
      box(a,h-.034,v,.076,.065,.57,'#727675','metal');
      for(const Y of [.337,.68])box(a,y+Y,v,.041,.105,.042,red);
      line(a,y+.768,v,a-.106*k,y+.892,v,.036,'#cecfc9');
    }
    for(const k of [-.5,0,.5])box(u+k,y+.247,v,.023,.636,.022,'#aaa9a2','metal');
    for(const Y of [.247,.892])box(u,y+Y,v,Y>.8?1.728:1.92,.039,.037,'#cbc9be','metal');
    stop(u,v,1.96,.45);
  }
  // Low planters along the gate return and a lifted access arm beside
  // the booth. Leave a full lane open between the two fixed bases.
  for(const v of [-1,-3.15,-5.3]){
    const u=w+.391,y=base(u,v);
    box(u,y-.165,v,.68,.578,1.847,'#53463e');
    box(u,y+.341,v,.754,.081,1.91,'#383734');
    box(u,y+.413,v,.618,.453,1.84,[.79,.92,.53],'hedge');
    stop(u,v,.754,1.91);
  }
  const arm=g.base(-1.02,1.36);
  g.box(-1.02,arm-.2,1.36,.344,1.34,.429,'#333436','metal');
  g.box(-1.02,arm+.658,1.36,.35,.402,.437,cream);
  g.stop(-1.02,1.36,.344,.429);
  for(let i=0;i<11;i++)
    g.line(-1.02-i*.087,arm+.91+i*.362,1.36,-1.02-(i+1)*.087,arm+.91+(i+1)*.362,1.36,.098,i%2?red:white,'white');
  {
    const u=1.95,v=2.296;
    for(let j=0;j<=6;j++){
      const y=g.base(u+j*2.4,v);
      g.box(u+j*2.4,y-.16,v,.043,1.127,.043,'#bdbfbd','metal');
      if(j)g.line(u+(j-1)*2.4,g.base(u+(j-1)*2.4,v)+.961,v,u+j*2.4,y+.961,v,.051,'#a3aaa8');
    }
    g.stop(u+7.2,v,14.44,.065);
  }
  return f.frame;
}

export function warehouseFronts(W,compact){
  if(!W.D.warehouse)return;
  const rows=[];
  for(const t of W.tops){
    const id=match(t,W.D.warehouse);
    if(id>=0)rows[id]=t;
  }
  if(!rows[0]||!rows[1]||!rows[2])return;
  warehouseGlazing(W);
  workshop(W,rows[0],compact);
  for(let i=1;i<3;i++)office(W,rows[i],i,compact);
  return driveway(W,rows[1],rows[2]);
}
