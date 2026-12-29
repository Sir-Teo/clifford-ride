// No. 1 south entrance. Opposite the north garden's pedestal fountain,
// this low basin has an interrupted terracotta rim and a clipped outer ring.
import {eastBay} from './hospital-aisle.js';
import {westAccessKerb} from './hospital-west-drive.js';
import {facade,arch,emblem} from './hospital-west.js';
import {wallSeed} from './architecture.js';

const axis=-375.9,front=-699.1,island=-685.16,radius=3.81;
const ivory='#fff9ea',stone='#d8cdb8',bronze='#333631',glass='clinicLink';
const uv=[[0,0],[1,0],[1,1],[0,1]],tau=Math.PI*2,up=[0,1,0];
const windowUV=[[18,846],[114,846],[114,970],[18,970]].map(([x,y])=>[x/1024,y/1024]);

export function roundBlocked(x,z){
  return x>axis-20&&x<axis+21.5&&z> -701&&z< -679||
    x> -387&&x< -364&&z>= -679&&z< -635.32;
}
export function roundLift(x,z){
  if(z> -673.9&&z< -636.2){
    if(x> -384.8&&x< -377.48)return .113;
    if(x> -372.61&&x< -368.68)return z< -661?.109:.183;
  }
  return x>axis-18&&x<axis+18&&z> -699.76&&z< -680.08?.119:0;
}
export function roundDriveKerb(i,x,z){
  return i===601&&eastBay(x,z)||i===612&&x< -303&&z> -691&&z< -633||i===609&&x> -319&&z> -693.6-(x+301.7)*.424||
    westAccessKerb(i,x,z)||i===609&&Math.abs(x-axis)<18&&z< -679||
    i===608&&z> -673.9&&z< -636.2&&(x< -376||z< -661);
}

// In the approach views a dark saloon is parked parallel to the kerb.
// Cars beyond it turn into bays under the trees, right off the road.
function approach(W,plants){
  const pave=W.buf('kerb',axis,-652),walk=W.buf('pave',axis,-652);
  const tile=(mesh,a,b,l,r,h,c)=>{
    const q=[[a,l],[a,r],[b,r],[b,l]].map(([x,z])=>[x,W.ground(x,z)+h,z]);
    mesh.quad(...q,up,q.map(([x,,z])=>[x/3,z/3]),W.lin(c));
  };
  const station=i=>i<8?-673.9+i*12.9/8:-661+(i-8)*24.8/16;
  for(let i=0;i<24;i++){
    const a=station(i),b=station(i+1);
    for(const x of [-384.8,-381.14])tile(pave,x,x+3.66,a,b,.113,'#bcb9b2');
    if(i<8)tile(pave,-372.61,-368.68,a,b,.109,'#b4b0a6');
    else {
      tile(walk,-372.61,-368.68,a,b,.183,'#ac8370');
      tile(walk,-371.72,-371.43,a,b,.193,'#dfba70');
      W.box('kerb',-372.38,W.ground(-372.38,(a+b)/2)+.065,(a+b)/2,.18,.202,b-a,
        i%2?'#393630':'#d6a442');
    }
  }
  for(const [x,z,a,model] of [[-379.53,-642.22,0,5],[-379.42,-650.74,Math.PI,3],
      [-381.41,-665.26,1.79,1],[-381.51,-668.31,1.77,0],[-381.47,-671.35,1.795,2]])
    plants.push({x,z,k:4,s:a,parkModel:model});
  for(let j=0;j<4;j++)plants.push({x:-385.36,z:-641-j*8.74,k:0,s:.94+.08*Math.sin(j)});
  for(let j=0;j<6;j++){
    const z=-638.64-4.05*j,x=-369.09,g=W.ground(x,z);
    W.box('plain',x,g-.204,z,.26,1.33,4.09,'#edeadf');
    W.box('hedge',x-.51,g+.077,z,.92,.82,4.02,'#739258');
    if(j%2===0)plants.push({x:x+.67,z,k:0,s:.55});
  }
  W.solid(-369.29,-648.8,1.1,24.3);
  const z=-671.9,y=W.ground(-364.65,z);
  W.box('plain',-364.65,y-.24,z,9.22,1.46,.24,'#edeadd');
  W.solid(-364.65,z,9.22,.24);
  for(const x of [-367.65,-364.76,-361.46])plants.push({x,z:z-.92,k:0,s:.62});
  W.sign('P',-366.12,y+.885,z+.14,0,.64,.63,{bg:'#2660ae',fg:'white',glow:.26});
}

function forecourt(W,plants){
  const paving=W.buf('pave',axis,island),paint=W.buf('white',axis,island);
  for(let i=-12;i<12;i++)for(let j=0;j<13;j++){
    const a=axis+i*1.5,b=a+1.5,l=-699.76+19.68*j/13,r=l+19.68/13;
    const q=[[a,l],[a,r],[b,r],[b,l]].map(([x,z])=>[x,W.ground(x,z)+.119,z]);
    const shade=q.map(([x,,z])=>{
      const d=Math.max(0,Math.abs(x-axis)-11,z+692.27);
      const t=Math.max(0,Math.hypot(x-axis,z-island)-3.68);
      return (.66+.34*Math.min(d/2.05,1))*(.65+.35*Math.min(t*.69,1));
    });
    const col=j<2&&Math.abs(i+.5)<2.1?'#984637':j<2?'#b59079':(i+j)%2?'#bdb5a7':'#c5bdb0';
    paving.quad(...q,up,q.map(([x,,z])=>[(x+z)/2.5,(x-z)/2.5]),W.lin(col),undefined,shade);
  }
  // Short crossing on the east arm just beyond the island.
  for(let i=-3;i<=3;i++){
    const x=axis+14.33+i*.79,z=-678.06-(i*.79)*.083;
    const q=[[-.184,-2.41],[-.184,2.41],[.184,2.41],[.184,-2.41]].map(([u,v])=>{
      const a=x+u+v*.083,b=z+v-u*.083;
      return [a,W.ground(a,b)+.143,b];
    });
    paint.quad(...q,up,uv,W.lin('#e4dece'));
  }
  for(const s of [-1,1]){
    for(let k=0;k<7;k++)plants.push({k:2,x:axis+s*(5.15+k*.49),z:-696.9+.16*Math.sin(k*4),
      s:1.22+.26*Math.sin(k),c:[.88,1.1,.85],lift:.11});
    const x=axis+s*12.44,z=-695.99;
    W.box('hedge',x,W.ground(x,z)+.05,z,9.89,.87,4.42,'#779c58');
    W.solid(x,z,9.9,4.42);
    for(let j=0;j<3;j++){
      const X=axis+s*(9.84+2.88*j);
      plants.push({k:1,x:X,z:z+.72-.39*j,s:1.18+.06*Math.cos(s*.37+j),stretch:1.23});
      for(let k=0;k<5;k++)plants.push({k:2,x:X+.56*(k-2),z:z+1.86+.13*Math.sin(k),s:.72+.17*Math.cos(j+k),
        c:[.95,1.16,.8],lift:.47});
    }
    for(let i=0;i<8;i++){
      const X=axis+s*(7.95+(i+.5)*1.22),Z=z+2.24;
      W.box('kerb',X,W.ground(X,Z)+.011,Z,1.22,.29,.18,i%2?'#333235':'#d7a742');
    }
  }
}

function basin(W){
  const y=W.ground(axis,island)+.13,count=W.compact?32:48;
  const pt=(i,r,h)=>[axis+Math.sin(tau*i/count)*r,y+h,island+Math.cos(tau*i/count)*r];
  const wall=W.buf('kerb',axis,island),ring=W.buf('hedge',axis,island);
  const ochre='#b57d50',rim='#ca9460';
  // Tiled radial sectors around the annular slots. Three distinct levels
  // of water meet the lower hedge, the radial cutouts and the centre cap.
  for(let i=0;i<count;i++){
    const angle=tau*(i+.5)/count,dx=Math.sin(angle),dz=Math.cos(angle);
    function turn(sheet,r,h,R,H,c){
      const length=Math.hypot(H-h,r-R),a=(H-h)/length;
      const p=[pt(i,r,h),pt(i+1,r,h),pt(i+1,R,H),pt(i,R,H)];
      sheet.quad(...p,[dx*a,(r-R)/length,dz*a],uv,W.lin(c));
    }
    turn(ring,radius,-.147,radius,.28,'#799c53');
    turn(ring,radius,.28,radius-.24,.33,'#b3be65');
    turn(ring,radius-.24,.33,radius-.38,.12,'#8ca245');
    turn(wall,3.48,.06,3.48,.327,ochre);
    turn(wall,3.48,.327,3.31,.327,rim);
    turn(wall,3.31,.327,3.31,.126,ochre);
    const step=count/8;
    const slot=i%step===0;
    turn(wall,2.55,.19,2.55,.681,'#55402f');
    if(slot)turn(wall,2.83,.19,2.83,.685,ochre);
    turn(wall,2.86,.683,2.86,.827,slot?'#736957':ochre);
    turn(wall,2.86,.827,2.21,.82,slot?'#9e916d':rim);
    turn(wall,1.67,.78,1.67,1.12,ochre);
    turn(wall,1.67,1.12,1.53,1.14,rim);
    turn(wall,1.53,1.14,1.53,1.06,ochre);
    if(i%2===0){
      const [x,,z]=pt(i,radius,0),[X,,Z]=pt(i+2,radius,0);
      W.walls.push([x,z,X,Z]);
    }
  }
  for(const [r,h] of [[3.32,.185],[2.215,.799],[1.535,1.073]])
    W.cyl('clinicWater',axis,y+h-.02,island,r,.02,'#ace1de',count);
  W.cyl('metal',axis,y+1.062,island,1.505,.178,'#777967',count,.079);
  // The small circular blue discs face arriving vehicles.
  for(const a of [0,-1.41]){
    const x=axis+Math.sin(a)*3.48,z=island+Math.cos(a)*3.48;
    W.cyl('metal',x,y+.18,z,.034,1.06,'#747570',8);
    W.sign('',x+Math.sin(a)*.058,y+1.19,z+Math.cos(a)*.058,a,.654,.654,{
      draw(g,w,h){
        g.translate(w*.5,h*.5);g.scale(w/2,h/2);
        g.fillStyle='#2157ad';g.beginPath();g.arc(0,0,.987,0,tau);g.fill();
        for(let j=0;j<3;j++){
          g.rotate(tau/3);g.strokeStyle='white';g.lineWidth=.156;
          g.beginPath();g.arc(0,0,.618,.03,1.31);g.stroke();
          g.fillStyle='white';g.beginPath();g.moveTo(.35,.18);g.lineTo(.77,.18);g.lineTo(.54,-.26);g.fill();
        }
      },glow:.23
    });
  }
}

function facadeWings(W,base){
  for(const i of [15,16,17,20,21]){
    // The longer tower chords at 20–21 project up to 0.30 m
    // through the podium chords below. Bring the facing clear of both.
    const point=j=>[base.p[j][0],base.p[j][1]+(j===20||j===21?.375:0)];
    const A=point(i),B=point(i+1),F=facade(W,A,B);
    const {panel,block,L}=F,step=L/3,y=Math.min(W.ground(...A),W.ground(...B))-.34;
    panel(0,L,y,base.top,.054,ivory,'plain',[[0,0],[L/3,0],[L/3,7],[0,7]]);
    for(let j=0;j<3;j++){
      const s=(j+.5)*step,r=step*.363,t=base.top;
      panel(s-r,s+r,y+.86,t-6.18,.111,[.65,1.12,1.03],glass);
      for(const h of [t-6.03,t-10.35,t-14.67])block(s,h,.157,r*2+.23,.46,.31,stone);
      for(let k=-1;k<=1;k++)panel(s+k*r/2-.039,s+k*r/2+.039,y+.86,t-6.16,.156,bronze,'metal');
      arch(F,s,t-5.33,r*2,3.97,1.08,.109,glass);
      block(s-step/2,y,.122,.43,base.top-y,.57,ivory);
    }
    block(L/2,base.top-.55,.36,L+.26,.56,1.18,ivory);
    block(L/2,base.top-.86,.22,L+.15,.21,.91,stone);
  }
}

// The upper wing is stepped back behind uninterrupted balcony lips.
// Keep the ward windows on the survey chords and project the piers.
function wards(W,base,tower){
  const top=tower.top,lo=base.top+2.85,step=(top-lo-.97)/14;
  for(let i=6;i<=11;i++){
    const F=facade(W,tower.p[i],tower.p[(i+1)%tower.p.length]),{panel,block,L}=F;
    const n=L>16?4:2,span=L/n;
    panel(0,L,base.top-.15,top,.063,ivory,'plain',[[0,0],[L/3,0],[L/3,17],[0,17]]);
    for(let j=0;j<14;j++){
      const y=lo+j*step;
      for(let k=0;k<n;k++){
        const a=span*k;
        panel(a+.28,a+span-.28,y+.28,y+step-.32,.098,[.71,.77,.79],'hosp',windowUV,wallSeed(920,200+i*5+k,j));
      }
      block(L/2,y,.75,L+.25,.86,1.69,ivory);
      block(L/2,y-.121,.725,L+.17,.13,1.54,'#b4ada0');
    }
    for(let j=0;j<n;j++)block(j*span,lo,.83,.78,top-lo,1.78,ivory);
    block(L/2,lo-.67,.58,L+.37,.68,1.85,ivory);
    block(L/2,top-.99,.74,L+.44,.82,2.02,stone);
    block(L/2,top-.16,.77,L+.68,.29,2.34,ivory);
  }
}

function canopy(W,y){
  const out=W.buf('white',axis,front),half=11.18,count=20;
  const lip=u=>6.33-.65*(u/half)**2;
  const p=(u,d,h)=>[axis+u,y+h,front+d];
  for(let i=0;i<count;i++){
    const l=2*half*(i/count-.5),r=l+2*half/count,a=lip(l),b=lip(r);
    const q=(u,d)=>p(u,d,.09);
    out.quad(q(l,.72),q(l,a),q(r,b),q(r,.72),up,uv,W.lin(i%2?'#92afa6':'#a3bbb2'));
    out.quad(p(l,a,-.22),p(r,b,-.22),p(r,b,.29),p(l,a,.29),[0,0,1],uv,W.lin('#b9bab3'));
    W.box('metal',axis+l,y-.122,front+(a+.63)/2,.097,.15,a-.63,'#636864');
    if(i%2===1)W.box('clinicLight',axis+l+.53,y-.091,front+2.23,.325,.067,.334,ivory);
  }
  for(const d of [1.42,3.21,5.27])W.box('metal',axis,y-.135,front+d,22.36,.178,.102,'#454948');
  for(const s of [-1,1]){
    W.box('metal',axis+s*half,y-.184,front+3.18,.091,.36,5.09,'#717574');
    const a=.88,b=lip(5.2),rise=4.95,L=Math.hypot(b-a,rise);
    W.box('metal',axis+s*5.2,y+rise*.5-L*.5,front+(a+b)/2,.089,L,.091,'#656864',0,-Math.atan2(b-a,rise));
  }
}

function entry(W,base){
  const F=facade(W,[axis-1,front],[axis+1,front]);
  const {block,panel}=F,y=W.ground(axis,front)+.119,t=base.top;
  block(1,y-.42,.071,20.1,t-y+2.66,1.38,ivory);
  block(1,t-1.37,.76,19.95,.264,.72,stone);
  block(1,t+2.11,.53,20.71,.36,1.53,ivory);
  block(1,y+3.32,.857,7.71,2.44,.38,'#ddd0ba');
  for(const s of [-1,1]){
    const a=1+s*7.5;
    arch(F,a,y+.24,4.4,t-y-2.21,1.92,.819,glass);
    block(1+s*4.84,y-.25,.806,.93,t-y-1.24,.68,ivory);
    block(1+s*3.94,y-.27,1.18,.67,5.4,1.12,stone);
    W.solid(axis+s*4.15,front+1,1.21,1.48);
  }
  arch(F,1,y+5.87,8.33,t-y-7.78,3.02,.824,glass,true);
  panel(-2.6,4.6,y,y+3.49,.833,[.78,.8,.77],'clinicNorth');
  for(let i=-2;i<=2;i++)block(1+i*1.19,y,.876,.064,3.53,.08,bronze,'metal');
  for(const h of [1.08,1.15])block(1,y+h,.882,7.16,.039,.052,'#dce5de');
  block(1,y+3.42,.917,7.26,.143,.171,bronze);
  block(1,y+3.54,.977,6.98,.058,.159,ivory,'clinicLight');
  W.solid(axis,front+.37,7.19,.92);
  canopy(W,y+5.67);
  for(const [h,d,w] of [[t+.31,1.186,15.2],[y+4.45,1.065,4.36]]){
    for(const s of [-1,1]){
      W.sign(s<0?'祈 福':'医 院',axis+s*w*.204,h+w*.037,front+d,0,w*.265,w*.081,
        {fg:'#262b2b',fill:.94,glow:.68});
      W.sign(s<0?'CLIFFORD':'HOSPITAL',axis+s*w*.251,h-w*.035,front+d,0,w*.382,w*.052,
        {fg:'#252829',fill:.93,glow:.56});
    }
    W.sign('',axis,h,front+d+.02,0,w*.133,w*.133,{draw:emblem,glow:.65});
  }
  W.sign('1',axis+4.77,y+2.96,front+1.173,0,1.08,1.15,{fg:'#235175',fill:.91,glow:.56});
}

export function hospitalRound(W){
  const tower=W.tops.find(t=>t.st===8&&t.floors===19&&t.p[0][0]===-327.3);
  const base=W.tops.find(t=>t.st===8&&t.name==='一号楼'&&t.floors===4);
  if(!tower||!base||!W.mats.clinicLink||!W.mats.clinicNorth)return [];
  const plants=[];
  approach(W,plants);
  forecourt(W,plants);
  basin(W);
  facadeWings(W,base);
  wards(W,base,tower);
  entry(W,base);
  return plants;
}
