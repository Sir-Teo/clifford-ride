// West campus edge, visible roof and basin silhouettes only.
// 2019 photographs and projected measurements in docs/west-works.md.
import {MeshStandardMaterial,Vector2} from './lib/three.module.min.js';

const oldRoof=[-8520,80,-8520,380,-9080,380,-9080,80];
const hall=[[-905,5],[-905,36],[-846,36],[-846,5],[-871,5],[-871,.9],[-880,.9],[-880,5]];
const apron=[[-911,-35],[-911,38],[-844,38],[-844,-35]];
const N=72,R=14.6;
const circles=[-893,-860].map(x=>Array.from({length:N},(_,i)=>{
  const a=i*2*Math.PI/N;
  return [x+R*Math.cos(a),-15+R*Math.sin(a)];
}));

export function westWorksPlan(data){
  const b=data.buildings?.[5768];
  if(b?.[0]!==4||b[1]!==2||b[2]!==1||b[3]!==''||b[5]!==2||
    b[4]?.length!==oldRoof.length||oldRoof.some((n,i)=>b[4][i]!==n))return null;
  return {old:[b],plan:[[4,1,1,'',hall.flat().map(n=>Math.round(n*10)),2]]};
}
export const westWorksMap={decks:[apron],circles};
export function westWorksPaved(x,z){
  return x>=-911&&x<=-844&&z>=-35&&z<=38;
}

const ivory='#eee7d7',grey='#a7a59d',white='#ecebe4',iron='#38413f',
  silver='#aeb8bb',shade='#727974',plaster='#deded5';
const uv=(w,h)=>[[0,0],[w,0],[w,h],[0,h]];
const floor=15.56,eave=19.67,top=20.91;

function elevation(e,a,b){
  const [x,z]=a,[X,Z]=b,w=Math.hypot(X-x,Z-z);
  const dx=(X-x)/w,dz=(Z-z)/w,ry=Math.atan2(-dz,dx);
  const Q=e.buf('plain',x,z);
  const pos=(u,y,t)=>[x+u*dx-t*dz,y,z+u*dz+t*dx];
  function panel(u,y,t,W,h,c){
    const l=u-W/2,r=u+W/2;
    Q.quad(pos(l,y,t),pos(r,y,t),pos(r,y+h,t),pos(l,y+h,t),
      [-dz,0,dx],uv(W/3,h/3),e.lin(c));
  }
  function slab(u,y,t,W,h,d,c,mat='plain'){
    e.box(mat,...pos(u,y,t),W,h,d,c,ry);
  }
  return {w,pos,panel,slab};
}

function facade(e,index){
  const a=hall[index],b=hall[(index+1)%hall.length];
  const {w,pos,panel,slab}=elevation(e,a,b);
  const bay=index>=4&&index<=6,y=bay?top-.22:eave;
  e.walls.push([...a,...b]);
  panel(w/2,11.5,0,w,floor-11.5,'#98968e');
  panel(w/2,floor,0,w,y-floor,plaster);
  slab(w/2,floor-.08,.023,w,.32,.084,grey);
  panel(w/2,y-.24,.021,w,.21,'#c3c1b8');
  // Distinct central volume, with taller openings than the two shoulders.
  const n=bay?(index===5?3:1):Math.floor(w/4.15),step=w/n;
  for(let j=0;j<n;j++){
    const u=step*(j+.5),l=bay?1.57:step-.87;
    const sill=bay?floor+1.16:eave-1.38,h=bay?2.42:.74;
    panel(u,sill-.05,.043,l+.15,h+.12,shade);
    panel(u,sill,.074,l,h,iron);
    panel(u,sill+.06,.088,l-.11,h-.12,(index+j)%4?'#4a5656':'#626f6b');
    panel(u,sill,.109,.054,h,grey);
    if(bay)panel(u,sill+h-.54,.112,l,.053,grey);
    slab(u,sill-.085,.095,l+.21,.078,.26,white);
    if(j&&!bay){
      slab(step*j,floor+.24,.043,.143,eave-floor-.25,.135,white);
      const [x,,z]=pos(step*j,0,0);
      const low=e.ground(x,z)+.13;
      panel(step*j,low,.033,.042,floor-low,shade);
    }
    if(!bay&&(index*7+j)%4===1){
      const u0=u-l*.48;
      // Rainwater staining below occasional sills.
      for(let k=0;k<4;k++){
        const d=.31+.47*Math.abs(Math.cos(u+k));
        panel(u0+k*.076,sill-.09-d,.035,.061,d,k%2?'#cdcdc3':'#d6d6c9');
      }
    }
  }
  if(index===3||index===7||index===1){
    for(const q of [step*.21,w-step*.21]){
      const [x,,z]=pos(q,0,.15),lo=e.ground(x,z)+.067;
      slab(q,lo,.18,.13,y-lo,.144,grey,'metal');
      for(const h of [floor+.57,y-.3])slab(q,h,.183,.18,.063,.182,shade,'metal');
    }
  }
}

// Long cream sheets with a slight fall and two longitudinal seams.
// No building or roof label is inferred from the adjacent works.
function roofing(e){
  const {box}=e;
  for(const sign of [-1,1]){
    const width=16.04,rise=.68,angle=sign*Math.atan2(rise,width);
    const z=20.5+sign*width/2,d=Math.hypot(rise,width);
    box('plain',-875.5,eave+.34,z,60.06,.19,d,ivory,0,angle);
    for(let i=0;i<=52;i++){
      box('metal',-905.4+i*1.15,eave+.524,z,.043,.051,d,'#d6d3c6',0,angle);
    }
    box('plain',-875.5,eave+.65,20.5+sign*5.13,60.04,.078,.13,'#b9b9af',0,angle);
    box('metal',-875.5,eave-.004,20.5+sign*16,60.08,.19,.14,grey);
  }
  // Close the shallow gable at each end. The eaves meet
  // the top of the plaster wall, with a darker drip below the fascia.
  for(const x of [-905,-846]){
    const Q=e.buf('plain',x,20),normal=x< -900?-1:1,k=Q.nv;
    for(const [z,y] of [[5,eave],[20.5,eave+.756],[36,eave]]){
      Q.v(x,y,z,normal,0,0,z/3,y/3,...e.lin(plaster));
    }
    if(normal>0)Q.tri(k,k+1,k+2);else Q.tri(k,k+2,k+1);
  }
  box('plain',-875.5,eave+.85,20.5,60.11,.094,.27,white);
  box('plain',-875.5,top-.22,3.09,9.34,.174,4.71,white);
  box('plain',-875.5,top-.046,3.09,8.95,.046,4.38,'#a68b78');
  box('metal',-875.5,top-.29,.74,9.32,.086,.11,grey);
  // The projecting bay returns to the main roof behind the parapet.
  const f=elevation(e,[-880,5],[-871,5]);
  f.panel(4.5,19.47,0,9,top-.22-19.47,plaster);
}

function apronSurface(e){
  const P=e.buf('pave',-880,0),[x,z]=apron[0],nx=45,nz=49;
  const dx=67/nx,dz=73/nz;
  const at=(i,j)=>{
    const u=x+dx*i,v=z+dz*j;
    return [u,e.ground(u,v)+.075,v];
  };
  const col=e.lin('#b5a68f');
  for(let i=0;i<nx;i++)for(let j=0;j<nz;j++){
    const u=x+(i+.5)*dx,v=z+(j+.5)*dz;
    // Omit hidden pavement only when the entire quad is under a roof or disc.
    if((u> -904&&u< -847&&v>6&&v<35)||Math.hypot(u+893,v+15)<13||Math.hypot(u+860,v+15)<13)continue;
    const a=at(i,j),b=at(i,j+1),c=at(i+1,j+1),d=at(i+1,j);
    const xx=(a[1]-d[1])/dx,zz=(a[1]-b[1])/dz,r=Math.hypot(xx,1,zz);
    P.quad(a,b,c,d,[xx/r,1/r,zz/r],[a,b,c,d].map(([x,,z])=>[x/3,z/3]),col);
  }
}

// Fixed silhouettes visible in the overhead and 2019 exterior photographs.
function span(e,x,y,angle){
  const {box,cyl}=e,dx=Math.cos(angle),dz=-Math.sin(angle);
  const bridge=(q,b,t,w,h,d,c,roll=0)=>box('metal',x+q*dx-t*dz,y+b,
    -15+q*dz+t*dx,w,h,d,c,angle,0,roll);
  cyl('plain',x,y-.54,-15,1.68,.48,grey,28);
  cyl('plain',x,y-.06,-15,1.74,.163,plaster,28);
  bridge(7.93,.132,0,13.83,.144,1.04,'#6f7778');
  for(const s of [-1,1]){
    const v=s*.51;
    bridge(7.93,.276,v,13.83,.076,.085,shade);
    bridge(7.93,1.27,v,13.83,.069,.063,silver);
    for(let j=0;j<=9;j++){
      const q=1.015+j*1.537;
      bridge(q,.31,v,.063,.974,.064,silver);
      if(j<9)bridge(q+.7685,.763,v,1.794,.053,.052,silver,(j%2?-1:1)*.534);
    }
  }
}
function basin(e,i){
  const ring=circles[i],x=i?-860:-893,y=i?14.41:15.52;
  const concrete=e.buf('plain',x,-15),water=e.buf('westMirror',x,-15);
  const at=(j,r,h)=>[x+(ring[j][0]-x)*r/R,y+h,-15+(ring[j][1]+15)*r/R];
  const k=water.nv,h=-.42;
  const color=e.lin('#455853');
  const vertex=([u,v,w])=>water.v(u,v,w,0,1,0,u/11,w/11,...color);
  vertex([x,y+h,-15]);
  for(let j=0;j<N;j++)vertex(at(j,R-.42,h));
  for(let j=0;j<N;j++){
    const next=(j+1)%N,t=(j+.5)*2*Math.PI/N,dx=Math.cos(t),dz=Math.sin(t);
    e.walls.push([...ring[j],...ring[next]]);
    water.tri(k,k+1+next,k+1+j);
    // A pale coping catches the light above a darker stained outer skirt.
    const side=(r,lo,hi,c,dir=1)=>concrete.quad(at(next,r,lo),at(j,r,lo),at(j,r,hi),at(next,r,hi),
      [dx*dir,0,dz*dir],uv(.6,(hi-lo)/2),e.lin(c));
    side(R,11-y,-.33,j%6?'#89887c':'#888679');
    side(R,-.33,-.129,'#605f53');
    side(R+.034,-.129,0,grey);
    side(R-.46,-.5,0,'#958e7e',-1);
    concrete.quad(at(j,R+.034,0),at(j,R-.46,0),at(next,R-.46,0),at(next,R+.034,0),
      [0,1,0],uv(.2,.47),e.lin(j%8?'#dfd4bc':'#cec5b2'));
    if(!(j%3)){
      const a=at(j,R+.019,0);
      e.box('plain',a[0],y-.13,a[2],.034,.131,.043,'#a6a192');
    }
  }
  span(e,x,y,i ? .39 : -.69);
}

export function makeWestWorks(W){
  const works=W.D.west?.works;
  if(!works)return;
  W.mats.westMirror??=new MeshStandardMaterial({normalMap:W.waterMat?.normalMap??null,
    normalScale:new Vector2(.086,.086),vertexColors:true,roughness:.165,metalness:.16});
  apronSurface(W);
  for(let i=0;i<hall.length;i++)facade(W,i);
  roofing(W);
  basin(W,0);
  basin(W,1);
  W.tops.push({west:true,st:4,p:hall,lo:floor,top,floors:1,name:works.plan[0][3]});
}
