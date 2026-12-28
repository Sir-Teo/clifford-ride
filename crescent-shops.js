// 半山会所 · public-facing elevations. May 2017 Baidu panoramas, see
// docs/crescent-club.md. u follows the traced wall, d is positive outside.
import {shopPrint,printPane} from './crescent-print.js';
const white='#e8e7df',plaster='#d0cfc8',silver='#b5bcbb',iron='#394247',
  red='#912a29',wine='#662525',blue='#15527d',green='#476963',pi=Math.PI;
function frame(W,a,b){
  const L=Math.hypot(b[0]-a[0],b[1]-a[1]),x=(b[0]-a[0])/L,z=(b[1]-a[1])/L;
  const yaw=Math.atan2(z,-x);
  const p=(u,y,d)=>[a[0]+x*u+z*d,y,a[1]+z*u-x*d];
  function slab(u,y,d,w,h,s,c,m='plain',tilt=0){
    W.box(m,...p(u,y,d),w,h,s,c,yaw,tilt);
  }
  function text(t,u,y,d,w,h,fg='#f9f2df',opts={}){
    W.sign(t,...p(u,y,d),yaw,w,h,{fg,fill:.75,glow:.48,...opts});
  }
  function wall(u,v,d){
    const [X,,Z]=p(u,0,d),[xx,,zz]=p(v,0,d);
    W.walls.push([X,Z,xx,zz]);
  }
  // Separate panes, a dark reveal and a continuous transom. The glass
  // catches the sky, while the interior stays darker behind the framing.
  function glass(u,y,w,h,n,d=.1,c=green){
    slab(u,y-.06,d,w+.18,h+.1,.16,iron);
    for(let j=0;j<n;j++){
      const t=u-w/2+w*(j+.5)/n;
      slab(t,y,d+.093,w/n-.045,h,.049,j%3===1?'#324a4e':c,'foyer');
      slab(t,y+h-.68,d+.129,w/n-.04,.66,.045,'#8ca29b','foyer');
      if(c==='#403e34'||c==='#4d554f'||c===green)
        printPane(W,p,t,y+.095,d+.136,w/n-.057,h-.79,c==='#403e34'?6:7);
      slab(t-w/(2*n),y,d+.165,.057,h,.075,silver,'metal');
    }
    slab(u+w/2,y,d+.165,.061,h,.078,silver,'metal');
    for(const dy of [0,h-.68,h])slab(u,y+dy,d+.173,w+.11,.063,.09,white,'metal');
    slab(u,y-.12,d+.19,w+.24,.1,.27,plaster);
  }
  return {W,p,slab,glass,text,wall,L};
}

// Original poster miniatures. The small print in the source is illegible.
function menu({slab,W,p},u,y,d,id,w=1.09,h=1.55){
  slab(u,y,d,w+.09,h+.09,.095,'#a89b8b','metal');
  printPane(W,p,u,y+.04,d+.057,w,h-.04,id%6);
}

// The continuous fascia in views 09004800011705031025199679B and
// 09004800011705031025212759B is above both window heads. The street
// climbs five metres along the wall. Estimate a shallow fall towards
// the low entrance while keeping the original eight step levels.
export const shopRoof=33.77,shopRise=3.29;
function display(side,u,y,w,h,n,blue){
  const {slab,text}=side;
  slab(u,y-.06,.128,w+.14,h+.12,.18,iron);
  slab(u,y,.235,w,h,.061,blue?'#195490':'#882c2d','plain');
  // The wrapping spans multiple panes. Suggest the skyline, packages
  // and reflection strips without making up discounts or tiny type.
  const l=u-w/2;
  for(let i=0;i<11;i++){
    const H=h*(.184+.42*((i*13)%7)/7);
    const x=l+w*(.361+.057*i);
    slab(x,y+h*.146,.277,w*.049,H,.024,
      (blue?['#7993af','#95aaba','#376282']:['#906050','#b0a391','#473f45'])[i%3]);
    slab(x,y+h*.146+H,.28,w*.05,.039,.024,'#b9bbb5');
    for(let j=1;j<5;j++)slab(x,y+h*.142+H*j/5,.292,w*.037,.023,.008,'#c6c4ac');
  }
  if(blue)text('新鲜 · 丰富',l+w*.233,y+.464*h,.299,w*.38,h*.169,'#eec49a',{glow:.06});
  else text('品味生活',l+w*.18,y+.394*h,.299,w*.247,h*.125,'#eee2ca',{glow:.06});
  for(let i=0;i<n;i++){
    const x=l+w*(i+.5)/n;
    slab(x,y+h*.837,.306,w/n*.556,.017,.012,'#d9d8c9','white');
    slab(x-.19,y+h*.703,.308,w/n*.24,.012,.012,'#c3beb4');
  }
  for(let i=0;i<=n;i++)slab(l+w*i/n,y,.351,.045,h,.051,silver,'metal');
  for(const t of [0,.211,.792,1])slab(u,y+h*t,.366,w+.065,.044,.058,silver,'metal');
}
function retail(W,bar){
  const f=frame(W,bar[0],bar[1]),{slab,text,L,glass,wall,p}=f;
  const base=28.51;
  slab(L/2,25.33,-.055,L,8.23,.12,plaster);
  slab(L/2,32.85,.155,L+.31,.85,.33,white);
  // Brown granite steps turn the corner and continue down the west face.
  for(let i=0;i<8;i++){
    const y=base-.165*i;
    slab(4.41,26.49,1.05,10.41+i*.58,y-26.49,2.13+i*.58,'#837369');
    slab(4.41,y-.057,2.13+i*.29,10.45+i*.58,.058,.072,'#b5a696');
  }
  wall(-2.85,11.2,4.14);
  // White portal, blue/yellow convenience-store fascia, illuminated entry.
  slab(5.34,28.49,.22,5.83,6.4,.63,white);
  slab(5.34,34.89,.29,6.09,.19,.83,plaster);
  glass(5.34,base+.03,4.98,3.98,5,.54,'#403e34');
  slab(5.34,32.58,.62,5.15,1.68,.22,blue);
  slab(5.34,32.4,.69,5.15,.41,.15,'#c09329');
  text('你我他',5.34,33.56,.757,4.2,1.3,['#65a344','#e17748','#efbb33'],{fill:.93});
  for(const s of [-1,1])slab(5.34+.16*s,29.34,.84,.052,.92,.063,silver,'metal');
  for(let i=0;i<3;i++)slab(5.34,31.49+i*.21,.82,4.81,.046,.034,'#e8d7aa','white');
  for(let j=0;j<9;j++)slab(2.62+j*.68,34.44,1.32,.062,.074,1.75,silver,'metal');
  slab(5.34,34.39,1.34,5.55,.06,1.69,'#bfcdc6','foyer');
  menu(f,1.57,base+.8,.16,0);
  for(const [u,i]of [[3.25,0],[7.29,2],[8.42,1]]){
    menu(f,u,base+.11,1.73,i,.88,1.51);
    for(const s of [-1,1])slab(u+s*.36,base,1.67,.055,1.78,.095,iron,'metal');
  }
  // Recessed neighbouring frontage below a deep teal awning.
  glass(13.91,28.02,7.62,3.68,7,.09);
  slab(13.91,31.77,1.29,8.28,.21,2.63,'#26484a');
  for(let i=0;i<10;i++)slab(10.12+i*.84,28.01,.46,.04,3.62,.054,'#899191','metal');
  for(const u of [1,9.45,17.92]){
    slab(u,31.26,.21,.13,.34,.25,iron,'metal');
    slab(u,31.28,.33,.12,.19,.075,'#e0cc92','white');
  }
  // A single-storey service elevation along the rising road.
  const side=frame(W,bar[3],bar[0]);
  const rise=u=>shopRise*(1-u/side.L);
  display(side,5.257,33.591,7.324,2.536,8,true);
  display(side,20.274,31.572,7.59,2.435,8,false);
  for(let j=0;j<5;j++)menu(side,side.L-1.62-j*1.53,30.247,.16,j+1,1.13,1.86);
  for(const [u,i]of [[11.1,3],[14.02,0]])menu(side,u,33.042,.16,i,2.15,1.39);
  for(const v of [1.2,9.2,16.1,24.7,32.17]){
    side.slab(v,26.8,.117,.22,6.12+rise(v),.24,white);
    if(v>1.2){
      const h=32.28+rise(v);
      side.slab(v,h,.279,.1,.272,.141,iron,'metal');
      side.slab(v,h+.016,.347,.06,.148,.041,'#efdaa1','white');
    }
  }
  for(let i=0;i<14;i++){
    const u=1.25+i*2.31,[x,,z]=side.p(u,0,1.25),y=W.ground(x,z);
    for(let j=0;j<2;j++)side.slab(u,y-.35,1.05+j*1.17,2.325,1.16-j*.33,1.21,[.59,.69,.52],'hedge');
  }
  side.wall(.1,32.9,2.84);
  // The rear and street-side walls close up to the same four roof
  // corners. Box depth is measured along the horizontal wall normal.
  for(const [a,b,H,Y] of [[bar[1],bar[2],0,shopRise],[bar[2],bar[3],shopRise,shopRise],
    [bar[3],bar[0],shopRise,0]]){
    const f=frame(W,a,b);
    f.slab(f.L/2,25.78,-.075,f.L,7.91+Math.min(H,Y),.15,white);
    const ang=Math.atan2(a[1]-b[1],b[0]-a[0]);
    const tilt=Math.atan2(Y-H,f.L),l=Math.hypot(f.L,Y-H);
    if(Y!==H){
      const [A,,B]=f.p(f.L/2,0,.009);
      W.box('plain',A,29.79+(H+Y)/2,B,l+.44,4.008,.103,plaster,ang,0,tilt);
    }
    const [X,,Z]=f.p(f.L/2,0,.115);
    W.box('plain',X,33.41+(H+Y)/2,Z,l+.09,.455,.314,white,ang,0,tilt);
  }
  // Keep the five plant housings seated on the sloping roof, with
  // level lids and separate dark grille fins facing the road.
  for(let j=0;j<5;j++){
    const u=4.1+4.15*j,y=shopRoof+rise(u);
    side.slab(u,y-.17,-5.52,1.64,1.01,1.28,'#a4a9a7');
    side.slab(u,y+.84,-5.52,1.72,.066,1.35,white,'metal');
    for(let i=0;i<7;i++)side.slab(u,y+.2+i*.069,-4.862,1.417,.031,.042,'#666b68','metal');
  }
  return [12.59,13.57,14.56,15.61].map((u,i)=>{
    const [x,,z]=p(u,0,3.33+.26*Math.sin(i));return {x,z,k:5,s:.32+i*.05};
  });
}

function restaurant(W,wing){
  const start=27.13;
  for(let i=13;i<25;i++){
    const f=frame(W,wing[i+1],wing[i]),{slab,glass,L}=f,m=L/2;
    slab(m,25.5,-.047,L+.016,10.94,.115,plaster);
    if(i===13)continue;
    glass(m,start,L-.162,3.77,3,.066,'#4d554f');
    slab(m,30.99,.145,L+.06,.47,.45,white);
    slab(m,31.46,.14,L+.058,4.76,.44,i===24?'#883632':red);
    if(i>=17&&i<=21){
      slab(m,32.28,.386,L,3.09,.104,'#272831','foyer');
      for(let j=0;j<11;j++)slab(m,32.51+j*.23,.506,L,.036,.12,iron,'metal');
      for(const u of [0,m])slab(u,32.26,.499,.059,3.11,.086,iron,'metal');
    }
    if(i===18){
      slab(m,27.11,.3,L+.12,3.85,.22,'#482a20');
      slab(m,27.15,.47,L-.46,3.22,.17,'#232527','foyer');
      slab(m,31.05,.81,L+1.06,.29,1.54,'#593d30');
      for(const u of [.1,L-.1]){
        const [x,,z]=f.p(u,0,1.29);
        W.cyl('metal',x,30.52,z,.032,.57,silver,6);
        W.ball('plain',x,30.38,z,.35,'#a52219',.83);
        W.cyl('metal',x,29.99,z,.127,.13,'#c39239',8);
      }
    }else if(i>=19&&i<=22)menu(f,m,27.95,.32,i%4,.92,1.48);
    slab(m,25.94,.83,L+.084,start-25.94,1.78,'#aba394');
    if(i>=19){
      slab(m,27.18,1.68,L+.145,.85,.062,i===24?blue:wine);
      for(const h of [27.16,28.02])slab(m,h,1.68,L+.146,.055,.083,silver,'metal');
      slab(.12,27.08,1.68,.052,1,.078,silver,'metal');
      f.wall(0,L,1.69);
    }
  }
  const sign=frame(W,wing[21],wing[18]);
  sign.slab(sign.L/2,35.23,.68,sign.L+.1,1.34,.32,red);
  sign.text('品蜀园',sign.L/2,35.94,.868,4.2,1.29);
  const end=frame(W,wing[17],wing[14]);
  end.text('烤鱼',end.L/2,33.64,.683,4.2,2.21);
}

function lobby(W,p){
  const f=frame(W,p[25],p[26]),{slab,text,glass,L,wall}=f,m=L/2;
  slab(m,25.56,-.051,L,13.95,.132,white);
  // The roof at the entry is set back from a lower curved parapet.
  glass(m,32.68,L-.79,3.49,11,.14,'#395d5e');
  slab(m,36.26,.216,L-.44,2.58,.43,'#351f23');
  text('焖喜  Cook Well',m,37.54,.47,L-1.8,2.17,white,{serif:true});
  glass(m,27.23,L-.46,4.63,10,.12);
  slab(m+.51,27.1,.43,5.13,4.63,.42,'#b7aa94');
  slab(m+.51,27.2,.71,4.26,3.28,.19,'#262b28','foyer');
  text('半 山 会 所',m+.51,31.07,.71,3.94,.91,'#594c39');
  for(const t of [-1,1]){
    slab(m+.51+t*.052,27.17,.84,.072,3.26,.069,iron,'metal');
    slab(m+.51+t*.22,28.11,.93,.046,.92,.087,'#c7aa72','metal');
    menu(f,m+.51+t*2.66,27.36,.88,t===1?0:1,1.11,1.91);
  }
  slab(2.13,30.29,.42,3.86,1.33,.31,blue);
  slab(2.13,30.79,.603,2.39,.127,.04,'#9dbec6');
  for(let i=0;i<4;i++)slab(m,26.01,1.07,L-.11,1.25-i*.126,2.22+.64*i,'#978570');
  wall(.06,L-.06,3.08);
  for(const u of [.16,L-.12]){
    const [x,,z]=f.p(u,0,.08);
    W.cyl('plain',x,25.72,z,.73,13.86,white,20);
  }
  // Tapered, glazed porch with a white edge, narrow intermediate rails
  // and a triangular truss above each end of the fan.
  const outer=10.19,mid=m+.62;
  for(let i=0;i<=12;i++){
    const t=(i-6)/6,d=outer-.53*t*t,u=mid+t*6.7;
    const [x,,z]=f.p(u,0,d);
    const length=Math.hypot(d,t*2.35);
    const [a,,b]=f.p(mid+t*4.35,0,0);
    W.box('metal',(a+x)/2,32.13,(b+z)/2,.112,.164,length,white,Math.atan2(x-a,z-b));
    const v=t+1/6;
    if(i<12){
      const corner=(j,s)=>f.p(mid+j*(4.35+2.35*s),32.22,(outer-.53*j*j)*s);
      W.buf('foyer',x,z).quad(corner(t,0),corner(v,0),corner(v,1),corner(t,1),[0,1,0],
        [[0,0],[1,0],[1,1],[0,1]],W.lin('#a3bbb5'));
    }
    if(i===1||i===11){
      W.box('plain',x,26,z,.3,7.65,.3,white);
      wall(u-.21,u+.21,d);
    }
  }
  for(let i=0;i<=7;i++){
    const s=i/7;
    slab(mid,32.09,outer*s,8.83+4.74*s,.15,.112,white,'metal');
  }
  for(const s of [-1,1]){
    const u=mid+s*5.58;
    const from=f.p(u,33.64,9.82);
    for(const [v,d]of [[mid,10.19],[u*.87+mid*.13,.19],[mid+s*6.7,9.69]]){
      const to=f.p(v,32.23,d),[dx,dy,dz]=to.map((q,k)=>q-from[k]),l=Math.hypot(dx,dy,dz);
      W.box('metal',from[0]+dx/2,from[1]+dy/2-.055,from[2]+dz/2,.1,.11,l,white,
        Math.atan2(dx,dz),-Math.asin(dy/l));
    }
  }
}

export function clubShops(W,wing,main,bar){
  shopPrint(W);
  restaurant(W,wing);
  lobby(W,main);
  return retail(W,bar);
}
