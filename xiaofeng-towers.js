// Five-tower group west of 福怡路. See docs/xiaofeng.md for the photograph
// references and the distinction between roof centres and ground centres.
import {ShapeUtils,Vector2} from './lib/three.module.min.js';
import {wallSeed} from './architecture.js';
import {xiaofengSites} from './xiaofeng-site.js';

const pitch=3.04,levels=31,height=levels*pitch;
const chalk='#efefeb',sand='#c6a88f',sill='#d6d8d4',lip='#ecece7',dark='#495058',ink='#283640';
const uv=[[0,0],[1,0],[1,1],[0,1]],glassUV=uv.map(pair=>pair.map(t=>.003+t*.244));
const railUV=uv.map(([u,v])=>[u*1.42,v]);
const paints=['#50606e','#415567','#566978','#606873','#4a525e'];
function frontage(W,site,edge){
  const {p,x,z,y}=site,[a,b]=p[edge],[A,B]=p[(edge+1)%p.length],L=Math.hypot(A-a,B-b);
  const dx=(A-a)/L,dz=(B-b)/L,normal=[-dz,0,dx],base=y+.16;
  const P=(u,h,d)=>[a+dx*u-dz*d,base+h,b+dz*u+dx*d];
  const box=(u,h,d,w,t,v,c)=>W.box('plain',...P(u,h,d),w,t,v,c,Math.atan2(-dz,dx));
  const solid=(u,d,w,v)=>{const [X,,Z]=P(u,0,d);W.solid(X,Z,w,v,Math.atan2(-dz,dx))};
  const plain=W.buf('plain',x,z),glass=W.buf('dquPane',x,z),rail=W.buf('rail',x,z);
  const face=(l,r,h,H,d,c,seed)=> (seed===undefined?plain:glass).quad(P(l,h,d),P(r,h,d),P(r,H,d),
    P(l,H,d),normal,seed===undefined?uv:glassUV,W.lin(c),seed);
  // Build a section of a projecting gallery. Each arc segment has its
  // own normal. Slabs close against the wall on both sides.
  function bay(u,h,w,depth,seed,open){
    const n=open?5:4;
    let l=u-w/2,v=.016;
    for(let i=1;i<=n;i++){
      const t=i/n,r=u+w*(.5*t-.25-.25*Math.cos(t*Math.PI));
      const d=.016+depth*Math.sin(t*Math.PI),a=r-l,b=d-v,k=Math.hypot(a,b);
      const N=[(-b*dx-a*dz)/k,0,(-b*dz+a*dx)/k];
      const strip=(y,Y,c,m=plain,tex=uv,id)=>m.quad(P(l,y,v),P(r,y,d),P(r,Y,d),P(l,Y,v),N,tex,W.lin(c),id);
      const slab=(y,Y,c)=>{
        strip(y,Y,c);
        for(const s of [1,-1]){
          const j=s>0?Y:y;
          plain.quad(P(l,j,.002),P(r,j,.002),P(r,j,d),P(l,j,v),[0,s,0],uv,W.lin(s>0?sill:'#a09e97'));
        }
      };
      if(open){
        slab(h-.06,h+.21,lip);
        strip(h+.21,h+1.2,dark,rail,railUV);
        strip(h+1.18,h+1.25,ink);
      }else{
        slab(h+.44,h+.64,lip);
        strip(h+.64,h+2.65,paints[seed%5],glass,glassUV,seed);
        strip(h+2.65,h+2.78,sill);
        plain.quad(P(l,h+2.78,.002),P(r,h+2.78,.002),P(r,h+2.78,d),P(l,h+2.78,v),[0,1,0],uv,W.lin(sill));
      }
      l=r;v=d;
    }
  }
  function window(u,h,w,id,door=false){
    const lo=h+(door ? .17 : .83),hi=h+2.53;
    face(u-w/2-.09,u+w/2+.09,lo-.09,hi+.086,.025,dark);
    face(u-w/2,u+w/2,lo,hi,.043,paints[id%5],id);
    face(u-w/2-.12,u+w/2+.12,lo-.16,lo-.063,.104,sill);
    face(u-.031,u+.031,lo,hi,.07,ink);
  }
  function unit(u,h){
    box(u,h+.66,.266,.86,.60,.52,sill);
    face(u-.36,u+.21,h+.72,h+1.195,.534,'#646969');
    for(let j=0;j<3;j++)face(u-.36,u+.21,h+.79+j*.14,h+.818+j*.14,.54,'#acaeaa');
    box(u,h+.58,.28,.94,.08,.59,dark);
  }
  return {face,window,bay,box,solid,unit,L};
}

function lobby({box,face,solid,L}){
  const u=L/2;
  face(u-5.3,u+5.3,0,3.12,.035,'#917861');
  face(u-3.21,u+3.21,.045,2.8,.056,'#20313b',11845);
  for(const s of [-1,1]){
    for(const i of [1.24,3.27])box(u+s*i,0,.121,.11,2.82,.17,'#997e58');
    box(u+s*.106,.69,.136,.05,1.07,.08,'#c5ab78');
    box(u+s*3.94,-.21,1.99,.53,3.06,.6,'#aa8e79');
    solid(u+s*3.94,1.99,.54,.61);
  }
  box(u,-.19,1.56,9.3,.21,3.12,'#c2b8ac');
  box(u,2.83,1.55,9.16,.22,3.26,'#624c3c');
  box(u,3.05,1.55,9.5,.145,3.44,'#ddc7a2');
}

function elevation(W,site,j,index){
  const f=frontage(W,site,j),{L,face,window,bay,box,unit}=f;
  const {p}=site;
  W.walls.push([...p[j],...p[(j+1)%p.length]]);
  const broad=j===0||j===20,wing=[8,14,26,32].includes(j),rib=[9,13,27,31].includes(j);
  const recess=[3,6,11,16,17,23,24,29,34,37].includes(j);
  face(0,L,-8,0,0,'#998b7f');
  face(0,L,0,5*pitch,0,sand);
  face(0,L,5*pitch,height,0,chalk);
  box(L/2,5*pitch-.078,0,L,.132,.175,'#96887e');
  box(L/2,height,-.117,L,.65,.235,lip);
  box(L/2,height+.65,-.117,L+.04,.096,.32,sill);
  if(rib){
    for(let n=2;n<levels;n+=5)face(0,L,pitch*n-.038,pitch*n+.04,.011,'#a4a3a0');
    box(.26,0,0,.19,height,.19,lip);
    return;
  }
  if(!broad&&!wing&&!recess&&L<4.5)return;
  if(broad){
    const start=j===0?3.19:.16;
    box(L/2,start,.67,.276,height-start,1.39,lip);
    for(const s of [-1,1])box(L/2+s*3.99,start,.54,.183,height-start,1.13,lip);
  }
  for(let n=0;n<levels;n++){
    const h=n*pitch,id=wallSeed(31531+index,j,n);
    if(!n&&j===0){lobby(f);continue}
    if(broad){
      for(const s of [-1,1]){
        const u=L/2+s*2;
        face(u-1.83,u+1.83,h+.03,h+2.96,.013,'#697173');
        window(u,h,3.19,id, true);
        bay(u,h,3.69,1.48,id,true);
      }
      bay(1.52,h,2.63,.88,id,false);
      window(L-1.91,h,2.86,id);
      box(L-1.91,h+.59,.17,3.19,.148,.48,sill);
      box(L-1.91,h+2.63,.17,3.19,.094,.46,sill);
    }else if(wing){
      bay(1.39,h,2.52,.88,id,false);
      const count=L>12?2:1;
      for(let i=0;i<count;i++)window(2.98+(L-6.56)*(i+.5)/count,h,1.87,id);
      window(L-1.78,h,2.68,id,true);
      bay(L-1.78,h,3.31,1.34,id,true);
    }else if(recess){
      window(L/2,h,L-1.18,id);
    }else{
      window(L*.57,h,Math.min(3.16,L*.46),id);
      if(n)unit(L*.145,h);
    }
  }
}

function crown(W,{x,z,y,p}){
  const top=y+.16+height,b=W.buf('plain',x,z),k=b.nv,col=W.lin('#989690');
  for(const [u,v] of p)b.v(u,top,v,0,1,0,u/4,v/4,...col);
  for(const t of ShapeUtils.triangulateShape(p.map(q=>new Vector2(...q)),[]))b.tri(...t.map(i=>i+k));
  const box=(u,h,v,w,H,d,c,a=0)=>W.box('plain',x+u,top+h,z+v,w,H,d,c,a);
  // The diamond core and slatted projecting end crowns are distinct in plan.
  box(0,0,0,8.16,2.9,8.16,sill,Math.PI/4);
  box(0,2.9,0,8.58,.18,8.58,sand,Math.PI/4);
  box(0,3.08,0,7.83,.04,7.83,'#87847d',Math.PI/4);
  for(const s of [-1,1]){
    const end=s<0?-21:19.5;
    for(const i of [-1,1])box(i*6.88,0,end-3*s,.54,3.86,6.22,sand);
    box(0,3.86,end-2.84*s,15.28,.27,7.27,sand);
    box(0,4.13,end-2.84*s,15.64,.13,7.59,lip);
    for(let j=-5;j<=5;j++)box(j*1.19,0,end-.12*s,.24,3.88,.49,lip);
    box(0,0,end-5.88*s,12.76,1.44,.28,sill);
    box(s*16,0,s*.54,4.38,1.76,4.96,sill);
    box(s*16,1.76,s*.54,4.7,.16,5.28,lip);
  }
}
export function makeXiaofengTowers(W){
  if(!W.D.xiaofeng)return;
  for(const [index,site] of xiaofengSites.entries()){
    const {p,y}=site;
    W.tops.push({p,st:2,lo:y+.16,top:y+.16+height+4.26,floors:levels,name:'',xiaofeng:true});
    p.forEach((_,j)=>elevation(W,site,j,index));
    crown(W,site);
  }
}
