// The six visible levels of 综合楼 are based on the photograph linked in
// docs/estates-school.md. The attribution to the red roof facing the
// circular garden, and the details of its other three sides, are inferred.
import {streetGlazing} from './estates-glass.js';

const bone='#f5f3e8',white='#fffef9',shade='#b3b4ae',belt='#969a97',ink='#263839';
const base=12.43,lobby=4.18,floor=3.67,roof=base+lobby+5*floor;
const glass=['#557779','#95a9a7','#839b99','#537271','#b7bdb0','#768b8d'];
const uv=[[0,0],[1,0],[1,1],[0,1]],room=[[.003,.003],[.247,.003],[.247,.247],[.003,.247]];
const rect=(a,b,c,d)=>[[a,b],[a,d],[c,d],[c,b]];
export const generalRing=[[-718,-11.4],[-718,14],[-658,14],[-658,-11.4],[-679,-11.4],
  [-679,-13.5],[-697,-13.5],[-697,-11.4]];
export const generalBuilding=[7,6,1,'综合楼',generalRing.flat().map(q=>Math.round(q*10)),2];
export const mainFeatures={crown:rect(-697,-13.5,-679,-8),canopy:rect(-694.6,-17.3,-681.4,-13.5)};

function plane({box,buf,lin},x,z,X,Z){
  const length=Math.hypot(X-x,Z-z),dx=(X-x)/length,dz=(Z-z)/length,angle=Math.atan2(-dz,dx);
  const pos=(u,y,v)=>[x+u*dx-v*dz,y,z+u*dz+v*dx];
  const block=(u,y,v,w,h,d,c,m='plain')=>box(m,...pos(u,y,v),w,h,d,c,angle);
  const panel=(l,r,y,Y,v,c,id)=>buf(id==null?'plain':'dquPane',x,z).quad(
    pos(l,y,v),pos(r,y,v),pos(r,Y,v),pos(l,Y,v),[-dz,0,dx],id==null?uv:room,lin(c),id);
  return {length,block,panel,pos};
}

function light(f,u,y,w,h,id,central=false,grille=false){
  const {block,panel}=f,l=u-w/2,r=u+w/2;
  panel(l-.105,r+.105,y-.08,y+h+.1,.022,ink);
  if(f.sash)f.sash(u,y,.043,w,h,central?3:4,id,central);
  else panel(l,r,y,y+h,.043,glass[id%6],id);
  block(u,y-.11,.096,w+.32,.104,.33,shade);
  block(u,y+h,.081,w+.29,.085,.24,white);
  for(const s of [l,r])block(s,y-.05,.09,.093,h+.095,.14,bone);
  const cols=central?3:4;
  for(let i=1;i<cols;i++){
    const x=l+i*w/cols;
    panel(x-.027,x+.027,y,y+h,.079,central?white:'#c2c6c2');
  }
  for(const t of central?[.2,.77]:[.74]){
    const Y=y+h*t;
    panel(l,r,Y-.034,Y+.034,.089,white);
  }
  if(grille){
    for(let i=1;i<=12;i++){
      const x=l+i*w/13;
      panel(x-.013,x+.013,y,y+h,.117,'#7e8886');
    }
    for(const t of [.19,.51])panel(l,r,y+h*t,y+h*t+.04,.12,shade);
  }
}

function side(e,edge,k,n){
  const f=plane(e,...edge),{length:L,block,panel}=f,step=L/n;
  const north=k===0||k===4;
  if(north)f.sash=streetGlazing(e,f.pos,[0,0,-1],true);
  block(L/2,11.4,.025,L,1.38,.13,shade);
  for(let i=0;i<n;i++){
    const a=(i+.5)*step;
    if(i===0||i===n-1||i%3===0){
      block(a-step/2+.2,base,.13,.42,roof-base,.3,bone);
      block(a-step/2+.2,base,.27,.13,roof-base,.12,'#c5c8c2','metal');
    }
    light(f,a,base+1.02,step*.65,2.19,k*17+i,false,true);
  }
  for(let j=0;j<5;j++){
    const y=base+lobby+j*floor;
    block(L/2,y-.11,.12,L,.212,.34,white);
    if(j%2===0){
      block(L/2,y+.15,.082,L,.143,.22,belt);
      block(L/2,y+.44,.079,L,.114,.213,belt);
    }
    for(let i=0;i<n;i++){
      const u=(i+.5)*step,id=k*77+i*19+j*31,blind=i===(k===4?1:n-2)&&j<4&&k!==2;
      if(blind){
        panel(u-step*.39,u+step*.39,y+.44,y+floor-.32,.045,'#dbdbd1');
      }else light(f,u,y+(j===4?1.1:.78),step*(j===4?.48:.72),j===4?1.97:2.32,id,false,j===0);
      if(j<4){
        block(i*step+.19,y,.16,.37,floor,.38,white);
        block(u,y+floor-.39,.175,step,.3,.43,shade);
        if((north&&j!==1&&i!==2)||(!north&&!blind&&id%8<2)){
          block(u-.19,y+.09,.39,1.18,.59,.62,'#deded6','metal');
          if(north){
            block(u-.18,y+.68,.387,1.235,.044,.641,'#edefe5','metal');
            panel(u+.13,u+.32,y+.44,y+.51,.719,'#47677c');
            if(blind)block(u+.66,y+.19,.161,.069,2.91,.101,'#9ca9a0','metal');
          }
          for(let m=0;m<7;m++)panel(u-.65,u+.24,y+.18+.06*m,y+.215+.06*m,.71,'#838e88');
          for(const s of [-.69,.26])block(u+s,y+.035,.43,.075,.08,.73,ink,'metal');
        }
      }
    }
  }
  // At each end a raised service bay continues the outer stair tower.
  if(north){
    const u=k===0?2.1:L-2.1;
    block(u,roof-.05,-1.83,4.22,2.37,4.19,bone);
    block(u,roof+2.24,-1.82,4.45,.213,4.36,white);
    for(const t of [1.48,2.46,3.37])block(u+t-2.46,roof+.34,.302,.062,1.23,.133,shade);
  }
  block(L/2,roof-.22,.13,L+.19,.31,.61,shade);
  block(L/2,roof,-.075,L,.83,.3,bone);
  block(L/2,roof+.83,-.026,L+.34,.105,.55,white);
}

function seal(g,w,h){
  const size=Math.min(w,h);
  g.save();g.translate(w/2,h/2);g.scale(size,size);
  for(const [r,c]of [[.49,'#135988'],[.46,'#9ac9d5'],[.39,'#1c6697'],[.31,'#eff7eb']]){
    g.beginPath();g.arc(0,0,r,0,Math.PI*2);g.fillStyle=c;g.fill();
  }
  g.fillStyle='#126090';
  for(const s of [-1,1]){
    g.beginPath();g.moveTo(0,-.06);g.lineTo(.235*s,-.14);
    g.lineTo(.22*s,.108);g.lineTo(0,.178);g.fill();
  }
  g.fillRect(-.018,-.2,.036,.37);
  g.strokeStyle='#246797';g.lineWidth=.038;
  for(const dx of [-.08,.08]){
    g.beginPath();g.arc(dx,-.067,.106,0,Math.PI*2);g.stroke();
  }
  g.fillStyle='#b8dcdf';
  for(let i=0;i<19;i++){
    const a=Math.PI*.877+i*.215;
    g.beginPath();g.arc(.355*Math.cos(a),.355*Math.sin(a),.017,0,Math.PI*2);g.fill();
  }
  g.fillStyle='#286e96';
  g.beginPath();g.moveTo(-.49,.44);g.quadraticCurveTo(0,.273,.49,.44);
  g.lineTo(.407,.354);g.quadraticCurveTo(0,.166,-.407,.354);g.fill();
  g.restore();
}
function centre(e){
  const {box,sign,solid,ball}=e,x=-688,z=-13.5;
  const f=plane(e,-679,z,-697,z),{block}=f;
  f.sash=streetGlazing(e,f.pos,[0,0,-1],false);
  for(let i=0;i<4;i++){
    const u=5.25+i*2.5;
    for(let j=0;j<5;j++)light(f,u,base+lobby+j*floor+.33,2.13,2.49,174+i*17+j*7,true,j===0);
  }
  for(let i=0;i<=4;i++)block(4+2.5*i,base+lobby,.18,.22,roof-base-lobby,.44,white);
  for(const u of [2,16]){
    block(u,base,.13,3.8,roof-base,.34,'#e9eae3');
    for(const y of [base+lobby,base+lobby+floor,base+lobby+2*floor,base+lobby+3*floor,base+lobby+4*floor]){
      for(const Y of [y,y+.38])block(u,Y,.324,3.84,.16,.096,belt);
    }
  }
  block(9,roof-.32,.18,18.46,.3,.85,'#989f99');
  block(9,roof-.02,.19,18.33,.085,.64,white);
  block(9,roof-.01,-.64,18.05,3.47,1.55,bone);
  block(9,roof+2.24,-.6,18.38,.183,1.86,shade);
  block(9,roof+3.36,-.6,18.68,.18,2.02,white);
  block(9,roof+3.54,-.59,18.94,.138,2.2,belt);
  for(const u of [.64,6.22,11.78,17.36]){
    block(u,roof+2.38,.19,.56,.55,.48,white);
    const [X,Y,Z]=f.pos(u,roof+3.09,.212);
    ball('plain',X,Y,Z,.225,white);
  }
  sign('',x+4.58,roof+1.04,z-.17,Math.PI,1.8,1.8,{draw:seal,day:.11});
  sign('祈 福 新 邨 学 校',x-.98,roof+1.39,z-.17,Math.PI,8.51,1.05,
    {serif:true,fill:.93,fg:'#1e272b',weight:800});
  sign('CLIFFORD ESTATES SCHOOL',x-.98,roof+.56,z-.17,Math.PI,8.73,.63,
    {serif:true,fill:.88,fg:'#27302e'});
  // Recessed glass, two banks of doors and a cantilevered rain canopy.
  block(9,base-.14,.11,15.46,3.92,.26,'#314e51','estatesEntry');
  for(let i=-5;i<=5;i++)block(9+i*1.33,base,.28,.096,3.65,.15,'#a7b9b6','metal');
  for(const j of [1.1,2.69,3.55])block(9,base+j,.28,15.52,.097,.17,white);
  for(const u of [6.34,9,11.66]){
    for(const s of [-1,1])block(u+s*.13,base+.89,.43,.057,.92,.051,'#ece4da','metal');
  }
  block(9,base+2.48,.38,.87,.98,.17,'#e6e2d7');
  for(const k of [-4,-2,0,2,4])block(9+k*1.328,base-.08,.324,.099,2.81,.211,'#e8e9dc','metal');
  sign('2',x,base+2.97,z-.534,Math.PI,.73,.69,{fg:'#e8e4cf',fill:.73,draw(g,w,h){
    g.fillStyle='#1c3835';g.beginPath();g.arc(w/2,h/2,h*.44,0,Math.PI*2);g.fill();
    g.fillStyle='#ece9dc';g.fillText('2',w/2,h*.53);
  }});
  for(const s of [-1,1]){
    box('plain',x+s*4.65,12.15,-16.42,1.06,3.86,.87,bone);
    solid(x+s*4.65,-16.42,1.06,.87);
    for(const h of [0,.95,1.9,2.85])box('plain',x+s*4.65,base+h,-16.42,1.09,.05,.9,shade);
  }
  block(9,base+3.53,1.79,13.2,.67,4.04,white);
  block(9,base+3.457,1.79,13.19,.073,4.02,'#d7d4c9','estatesSoffit');
  block(9,base+4.2,1.79,13.42,.114,4.35,belt);
  sign('综 合 楼    GENERAL BUILDING',x,base+3.864,-17.346,Math.PI,9.35,.656,
    {fg:'#30312d',serif:true,fill:.85,weight:800});
  for(let i=-2;i<=2;i++)block(9+2.2*i,base+3.424,2.49,1.29,.052,.28,'#f6ebc9','estatesTube');
}

export function makeGeneralBuilding(e){
  const {tops,walls,box}=e;
  for(let i=0;i<generalRing.length;i++){
    walls.push([...generalRing[i],...generalRing[(i+1)%generalRing.length]]);
  }
  tops.push({p:generalRing,st:7,lo:base,top:roof+3.678,floors:6,name:'综合楼',estatesSchool:true,general:true});
  box('plain',-688,10.94,1.3,60,roof-10.94,25.4,bone);
  box('plain',-688,10.93,-12.42,18,roof-10.93,2.16,bone);
  box('plain',-688,roof,1.3,59.8,.076,25.2,'#b77156');
  box('plain',-688,roof,-12.34,17.99,.078,2.24,shade);
  for(const [k,edge]of [[-679,-11.4,-658,-11.4],[-658,-11.4,-658,14],
    [-658,14,-718,14],[-718,14,-718,-11.4],[-718,-11.4,-697,-11.4]].entries()){
    // Edges above run clockwise when seen from the ground plane.
    const [a,b,c,d]=edge;
    side(e,[c,d,a,b],k,k===2?14:k%2?6:5);
  }
  centre(e);
  for(const x of [-712.6,-663.4]){
    box('plain',x,roof,-2.3,6.21,2.13,11.52,shade);
    box('plain',x,roof+2.13,-2.3,6.53,.21,11.94,white);
    for(let j=0;j<9;j++)box('metal',x,roof+2.34,-7.72+j*1.35,6.36,.057,.1,belt);
    for(let j=0;j<4;j++)box('metal',x,roof+.68+j*.263,-8.16,4.84,.129,.18,ink);
  }
  for(const x of [-698.2,-677.8]){
    box('plain',x,roof+.068,1.23,.32,.32,24.97,bone);
    box('plain',x,roof+.388,1.23,.45,.07,25.2,white);
  }
  for(const z of [-8.1,10.8]){
    box('plain',-688,roof+.076,z,18.4,.5,3.33,shade);
    for(let i=0;i<9;i++)box('metal',-696+i*2,roof+.58,z,1.69,.135,2.8,
      i%3?'#637773':'#8b9491');
  }
}
