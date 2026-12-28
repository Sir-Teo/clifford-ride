// The next north-side block visible behind the tiled pier on 二街 and
// two opposite doorways. See docs/qingyi-west-homes.md for the address fit.
import {qingyiSite} from './qingyi-site.js';
import {planDiewuDoors} from './diewu-doors.js';
import {compactWalkupShell,compactWalkupGarden,compactPlates,qingyiTrim} from './qingyi-fronts.js';
import {qingluDoors} from './qinglu-doors.js';
import {wallSeed} from './architecture.js';
import {apartmentGlass} from './kangyi-walk.js';
import {yueFringe} from './yue-banks.js';

const frontages=[
  [338,'二街18栋',9,-357.8,-32.9],
  [352,'二街9栋',7,-343.6,-14.2],
  [351,'二街11栋',19,-367.1,-13.9]
];
const start=-378.8,end=-344.3,axis=x=>-22.6-(x+455)/240;
const uv=[[0,0],[1,0],[1,1],[0,1]],pane=uv.map(q=>q.map(v=>.0015+v*.247));
const pale='#f4f1e9',white='#ebe8df',lip='#c7bfaf';

function plans(W,grounds){
  const {D,inside,pts,roads}=W;
  if(!D.qiSecond||!D.estate?.[0]||!D.zones?.[6]||roads[573]?.n!=='青怡路')return;
  const estate=pts(D.estate[0]),zone=pts(D.zones[6][3]);
  const interior=([x,z])=>inside(estate,x,z)&&inside(zone,x,z);
  if(![[-380,-50],[-380,4],[-332,-50],[-332,4]].every(interior))return;
  const roofs=grounds?.blocks||W.tops,rows=[];
  for(const [bi,address,edge] of frontages){
    const b=D.buildings[bi];
    if(b?.[3]!==address)return;
    const qingyi=qingyiSite(b,roads),p=pts(b[4]);
    if(qingyi?.frontEdge!==edge||!p.every(interior))return;
    const key=p.join();
    const index=roofs.findIndex(t=>t.st===1&&t.floors===5&&Math.abs(t.top-t.lo-16.5)<.02&&
      t.p[0][0]===p[0][0]&&t.p.join()===key);
    if(index<0)return;
    rows.push({...roofs[index],index,bi,qingyi});
  }
  if(grounds)planDiewuDoors(rows,{...W,items:D.items});
  if(rows.every(({walkup:e},i)=>e&&e.edge===frontages[i][2]&&e.depth===4.5&&
    Math.abs(e.x-frontages[i][3])<.02&&Math.abs(e.z-frontages[i][4])<.02))return rows;
}

function compactHomes(W,rows,grounds){
  // Ground drawing has a disposable list. Water, sky, maps and navigation
  // continue to share the original three footprints.
  for(const i of rows.map(t=>t.index).sort((a,b)=>b-a))grounds.blocks.splice(i,1);
  for(const t of rows){
    for(let i=0;i<t.p.length;i++)W.walls.push([...t.p[i],...t.p[(i+1)%t.p.length]]);
    compactWalkupShell(W,t);
    compactWalkupGarden(W,t);
  }
  // Reuse the local address type without changing the other streets' UVs.
  const mats={};
  const plates=compactPlates({...W,mats,cv:(w,h)=>W.cv(w/4,h/4)},rows);
  W.mats.secondHomes=mats.qingyiNumber;
  qingluDoors(rows,{...W,plates,buf:(m,x,z)=>W.buf(m==='qingyiNumber'?'secondHomes':m,x,z)});
}

// The photograph shows two different heights of moulded band at the east
// end, a slim vertical row of condensers, and narrow dark inset windows.
function eastWing(W,{walkup:e,lo}){
  const {x,z,dx,dz,nx,nz}=e,angle=Math.atan2(-dz,dx);
  const P=(u,y,d)=>[x+dx*u+nx*d,lo+y,z+dz*u+nz*d];
  const block=(u,y,d,w,h,t,c)=>W.box('plain',...P(u,y,d),w,h,t,c,angle);
  const front=(m,l,r,y,Y,d,col,id)=>W.buf(m,x,z).quad(P(l,y,d),P(r,y,d),P(r,Y,d),P(l,Y,d),
    [nx,0,nz],id===undefined?uv:pane,col,id);
  const fittings=[];
  block(8.365,.01,.107,6.598,15.51,.219,white);
  const cornice=(u,y,w)=>{
    block(u,y-.174,.285,w,.082,.304,lip);
    block(u,y-.092,.309,w+.091,.112,.35,pale);
    block(u,y+.02,.319,w+.184,.109,.406,white);
    block(u,y+.129,.379,w+.256,.106,.469,pale);
  };
  for(const [u,course] of [[6.59,9.29],[10.04,6.19]]){
    for(const sign of [-1,1]){
      block(u+sign*1.058,.024,.276,.193,15.55,.224,pale);
      block(u+sign*1.185,course+.19,.217,.102,15.38-course,.125,lip);
    }
    cornice(u,course,2.446);
    cornice(u,15.53,2.526);
    for(let i=0;i<5;i++){
      const y=3.1*i+.801,w=i?1.343:1.395,H=1.652;
      front('plain',u-w/2-.053,u+w/2+.053,y-.044,y+H+.057,.221,[.135,.151,.153]);
      const seed=wallSeed(338,e.edge,(u>9?6:5)+64*i);
      front(apartmentGlass(W,seed),u-w/2,u+w/2,y,y+H,.239,[.071,.098,.093],seed);
      front('metal',u-.019,u+.019,y,y+H,.249,[.068,.067,.064]);
      front('metal',u-w/2,u+w/2,y+1.233,y+1.28,.249,[.068,.067,.064]);
      if(i<2&&u<9)fittings.push([1,...P(u,y+H/2,.262),angle,w,H,[.38,.41,.39]]);
    }
  }
  for(let i=1;i<=4;i++){
    const h=i*3.1+.692,u=8.325;
    block(u,h,.413,1.014,.111,.497,white);
    fittings.push([3,...P(u,h+.461,.296),angle,1,1,[.858,.837,.777]]);
  }
  // Replace the original fittings in their existing draw order. Appending
  // them after the rest of the estate hides fans when a batch fills up.
  let write=0,i=0;
  for(const f of W.fits){
    if(f[1]> -352.79&&f[1]< -346.11&&f[3]> -33.10&&f[3]< -32.70&&Math.abs(f[4]-angle)<.002){
      if(i<fittings.length)W.fits[write++]=fittings[i++];
    }else W.fits[write++]=f;
  }
  W.fits.length=write;
  while(i<fittings.length)W.fits.push(fittings[i++]);
  // Pale dots on the underside of the east balconies.
  for(let i=1;i<=4;i++){
    const u=e.width,H=3.1*i-.228;
    W.box('metal',...P(u,H,.595),.212,.027,.207,'#524f4a',angle);
    W.box('qingyiLantern',...P(u,H-.018,.595),.178,.021,.172,'#c8c5ae',angle);
  }
}

function beds(W){
  // Layered shrubs and pointed burgundy leaves in front of the iron fence.
  // The gate gap and the tree trunks stay off the paved approaches.
  for(let i=0;i<10;i++){
    const x=-352.82+i*.687;
    yueFringe(W,x,-30.222+.107*Math.sin(i),i*.622,.666,.596+.11*Math.cos(i*2),true);
    yueFringe(W,x-.12,-29.763+.194*Math.sin(3*i),i*.76,.687,.482+.111*Math.sin(4*i));
  }
  for(let i=0;i<5;i++)yueFringe(W,-363.31+i*.61,-30.157,i,.703,.836-.1*i);
  // The garden pier nearest the corner has two projecting pale courses.
  const X=-346.09,Z=-31.30,Y=W.ground(X,Z);
  for(const [h,w,H,c] of [[.116,.411,1.434,white],[1.55,.456,.116,lip],[1.666,.537,.086,pale]])
    W.box('plain',X,Y+h,Z,w,H,w,c);
}

// Private paving runs up to the existing 二街 pier strip. Compute each
// return from its own stair normal to keep the three walks centred.
function paving({ground,buf},rows){
  const up=[0,1,0],Q=buf('pave',-358,-23),grey=[.384,.477,.592],brick=[.512,.271,.247];
  function band(P,n,m,col,h){
    const corner=(i,j)=>{
      const [x,z]=P(i/n,j/m);
      return [x,ground(x,z)+h,z];
    };
    for(let i=0;i<n;i++)for(let j=0;j<m;j++){
      const p=[corner(i,j+1),corner(i+1,j+1),corner(i+1,j),corner(i,j)];
      Q.quad(...p,up,p.map(([x,,z])=>[x*.555,z*.555]),col);
    }
  }
  for(const [l,r,c,m] of [[-2.3,-2.11,brick,1],[-2.11,2.11,grey,5],[2.11,2.3,brick,1]])
    band((u,v)=>{const x=start+u*(end-start);return [x,axis(x)+l+v*(r-l)]},38,m,c,.114);
  const paths=rows.map(({walkup:e})=>{
    const {x,z,dx,dz,nx,nz,depth}=e;
    const L=(axis(x)-z-2.22*Math.sign(nz))/(nz+nx/240);
    const p=(u,d)=>[x+dx*u+nx*d,z+dz*u+nz*d];
    band((a,b)=>p((a-.5)*1.88,depth-.055+(L-depth+.055)*b),2,4,[.62,.625,.564],.085);
    return {...e,L};
  });
  return (x,z)=>{
    if(x<start||x> -342.5||z< -31.7||z> -15.2)return 0;
    if(x<=end&&Math.abs(z-axis(x))<=2.3)return .114;
    for(const e of paths){
      const u=x-e.x,v=z-e.z,d=u*e.nx+v*e.nz;
      if(d>=1.37&&d<=e.L&&Math.abs(u*e.dx+v*e.dz)<=.94)return d<e.depth-.055?.055:.085;
    }
    return 0;
  };
}

export function westHomePlant({x,z,k}){
  return k<=1&&((x===-343.9&&z===-16.1)||(x===-354.6&&z===-21.3)||
    (x===-364.7&&z===-22.6)||(x===-346.8&&z===-29));
}

export function westHomes(W,grounds){
  const rows=plans(W,grounds);
  if(!rows)return;
  if(grounds)compactHomes(W,rows,grounds);
  for(const t of rows)qingyiTrim(W,t);
  eastWing(W,rows[0]);
  beds(W);
  const trees=[[-347.02,-18.297,.918],[-353.52,-18.834,.874],[-364.7,-28.56,.915],
    [-353.843,-28.833,1.096]].map(([x,z,s])=>({x,z,s,k:0}));
  return {rows,trees,lift:paving(W,rows)};
}
