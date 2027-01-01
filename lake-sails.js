// South promenade, opposite the junction with road 331. The white columns
// and broad opening to the shelter are visible from 环湖南路 in May 2017.
import {clippedHedge} from './street-hedge.js';
import {sailGate} from './lake-sail-gate.js';
import {pierTop} from './lake-pier.js';

// Widths of the clearing, footpath under the trees and flared street mouth.
export const sailSections=[[798.7,7.65],[807.25,7.65],[812,7.65],[820,7.65],[824.7,2.04],[838,1.68],
  [840,3.04],[843,3.04],[845,1.87],[855.5,2.24],[858.3,4.94],[863.68,4.94]];
function width(z){
  for(let i=1;i<sailSections.length;i++){
    const [Z,b]=sailSections[i];
    if(z>Z)continue;
    const [a,w]=sailSections[i-1];
    return w+(b-w)*(z-a)/(Z-a);
  }
  return 0;
}
export function sailApproach(x,z){
  if(z<807.25||z>863.68||x<371.1||x>396)return false;
  return Math.abs(x-384)<=width(z)||z>=840&&z<=843;
}

export function sailFloor(x,z,ground,level){
  if(z<=807.25)return level+pierTop;
  // The lawn sits higher than the coping. Follow the surveyed rise to
  // the first row of dry ground, then join the existing sidewalk at grade.
  if(z<812){
    const top=level+pierTop;
    return top+(ground(x,812)+.105-top)*(z-807.25)/4.75;
  }
  const entry=Math.max(0,Math.min(1,(z-858.5)/5.18));
  return ground(x,z)+.105+.155*entry;
}

export function clearSailWalk(t){
  const {x,z}=t;
  if(t.k>2||t.y!=null||x<370||x>397||z<798||z>864)return;
  if(t.k===0&&x===388.1&&z===836.9){t.x=392.4;return}
  // West lawn. The palm stands behind the notice and to its left.
  if(t.k===1&&x===378.8&&z===863.1){t.x=376.05;t.z=861.37;return}
  if(t.k===1&&z>862&&x>385&&x<389){t.x=389.85;return}
  if(z>=839&&z<=844&&x>370.8&&x<396.5){
    t.z=z<841.5?838.17:844.85;
  }
  const r=Math.max(width(Math.max(807.25,t.z)),t.z>837&&t.z<846?3.04:0);
  if(Math.abs(x-384)>r+.99)return;
  // Preserve the row by moving obstructing trunks to the outer verge.
  t.x=384+(x<384?-1:1)*(r+1.12+1.42*Math.abs(Math.sin(x*3.22+t.z)));
}

const up=[0,1,0],uv=[[0,0],[1,0],[1,1],[0,1]];
const edge=[.426,.344,.251],border=[.215,.17,.128],mortar=[.349,.275,.199],deck=[.587,.497,.39];


function paving({buf,ground,mats},level){
  const stone=buf(mats.lakeStone?'lakeStone':'plain',384,810),walk=buf('pave',384,836);
  const P=(x,z)=>[x,sailFloor(x,z,ground,level),z];
  const foot=(p,d)=>[p[0],p[1]-d,p[2]];
  const uvAt=p=>p.map(([x,,z])=>[x*.62,z*.62]);
  // Small, warm stone flags and darker margins under the roof. Subdivide
  // the deck so the existing mast lights reach the paving after sunset.
  const shade=([u,,v])=>{
    const under=1-Math.min(1,Math.hypot(u-382,(v-807)*.63)/5.4);
    const contact=Math.min(Math.abs(u-376.7),Math.abs(u-391.3),Math.abs(v-799.065));
    return 1-.38*under-.23*Math.max(0,1-contact/.55);
  };
  function strip(x,X,z,Z,n,mesh,cap){
    const N=n+4;
    const row=(x,z)=>[x,x+.27,x+.377,...Array.from({length:n-1},(_,i)=>
      x+.377+(384-x-.377)*2*(i+1)/n),768-x-.377,768-x-.27,768-x].map(u=>P(u,z));
    const a=row(x,z),b=row(X,Z);
    for(let j=0;j<N;j++){
      const p=[a[j],b[j],b[j+1],a[j+1]],outer=Math.min(j,N-j-1);
      const entrance=z>=858.3;
      const col=outer===0?edge:outer===1?border:mesh===stone?deck:
        entrance?[.88,.618,.582]:[.76,.697,.597];
      if(mesh===stone&&outer>=2){
        const q=[P(p[0][0]+.007,z+.006),P(p[1][0]+.007,Z-.006),
          P(p[2][0]-.007,Z-.006),P(p[3][0]-.007,z+.006)];
        const hue=.94+.047*Math.sin(j*4.64-z*3.88);
        mesh.quad(...p.map(v=>foot(v,.009)),up,uvAt(p),mortar,undefined,p.map(shade));
        mesh.quad(...q,up,uvAt(q),col,undefined,q.map(v=>hue*shade(v)));
      }else{
        const tile=entrance?p.map(([u,,v])=>[u*1.7,v*1.7]):uvAt(p);
        mesh.quad(...p,up,tile,col,undefined,p.map(shade));
      }
    }
    if(!cap)return;
    for(const j of [0,N]){
      const q=[a[j],b[j],foot(b[j],cap),foot(a[j],cap)];
      stone.quad(...(j?q:q.reverse()),[j?1:-1,0,0],uv,edge);
    }
  }
  const legs=sailSections;
  for(let j=1;j<legs.length;j++){
    const [z,w]=legs[j-1],[Z,W]=legs[j],m=Math.ceil((Z-z)/(z<812?1.08:1.66));
    const n=z<812?14:w>6?9:w>3?5:3,mesh=z<812?stone:walk;
    for(let i=0;i<m;i++){
      const t=i/m,T=(i+1)/m;
      strip(384-w-(W-w)*t,384-w-(W-w)*T,z+(Z-z)*t,z+(Z-z)*T,n,mesh,
        z===840?0:z<812?1.37:.28);
    }
  }
  // Narrow cross-path to the sand clearing. Its borders meet the two
  // straight sides of the wider central junction without overlapping.
  for(const [a,b] of [[371.1,380.96],[387.04,396]])for(let i=0;i<9;i++){
    const x=a+(b-a)*i/9,X=a+(b-a)*(i+1)/9;
    for(const [z,Z,col] of [[840,840.29,edge],[840.29,842.71,[.74,.66,.55]],[842.71,843,edge]]){
      const q=[P(x,z),P(x,Z),P(X,Z),P(X,z)];
      walk.quad(...q,up,uvAt(q),col);
    }
  }
}

// 环湖南路, 2 May 2017. Only the large 2 is legible on the west
// lawn. Keep the smaller lines schematic, in the existing metal batch.
function sailNotice({ground,box,solid,buf}){
  const x=377,z=862.52,y=ground(x,z);
  box('metal',x,y-.04,z-.02,.031,1.75,.031,'#796f52');
  box('metal',x,y+1.442,z,.534,.414,.034,'#c1c7b9');
  solid(x,z,.534,.071);
  const panel=buf('metal',x,z);
  function ink(a,b,w,h,shift=0,back=false){
    const p=(u,v)=>[x+u,y+1.442+v,z+(back?.02:.023)];
    panel.quad(p(a,b),p(a+w,b),p(a+w+shift,b+h),p(a+shift,b+h),[0,0,1],
      [[0,0],[1,0],[1,1],[0,1]],back?[.006,.093,.109]:[.65,.74,.7]);
  }
  ink(-.254,.012,.508,.39,0,true);
  ink(-.12,.224,.084,.019);
  ink(-.12,.243,.023,.071,.061);
  ink(-.059,.314,.023,.041);
  ink(-.116,.355,.08,.019);
  ink(-.116,.333,.018,.022);

  for(const u of [-.005,.072])for(const h of [.236,.264,.296])ink(u,h,.052,.02);
  for(const [h,n,w] of [[.134,8,.045],[.06,5,.078]])
    for(let i=0;i<n;i++)ink(-.211+i*.427/n,h,w,.023);
}

function entrance(site,level){
  const {ground,beam,V,items}=site;
  sailNotice(site);
  sailGate(site,(x,z)=>sailFloor(x,z,ground,level));
  for(const sign of [-1,1]){
    const mid=384+sign*8.32;
    clippedHedge(site,()=>861.56,mid-3.28,mid+3.28,3.43,.836,[.754,.934,.487],-.14,true);
    const p=z=>V(384+sign*2.8,ground(384+sign*2.8,z)+.31,z);
    beam('hedge',p(846.4),p(854.9),1.24,.84,'#859a6e');
    // Reuse the street shrub meshes at the edge of the clipped rows.
    // Fixed tints and headings keep planting elsewhere unchanged.
    for(let i=0;i<14;i++){
      const z=846.28+i*.67,x=384+sign*(2.52+.17*Math.cos(i*2.4));
      items.push({x,z,k:2,s:.88+.23*Math.cos(2.23*i+sign),y:ground(x,z)+.41,
        azimuth:z*2.61,c:[.71,.92,.54]});
    }
  }
}

export function sailPromenade(site,level){
  paving(site,level);
  entrance(site,level);
}

// The protected deck lies above the water polygon. The rear balustrades
// climb with the paving to avoid clipping through the grass.
export function sailRail({ground,V,solid,buf,mats},level){
  const height=(x,z)=>sailFloor(x,z,ground,level);
  const mesh=buf(mats.lakeStone?'lakeStone':'plain',384,806);
  const dark=[.22,.172,.126],light=[.42,.336,.276];
  // Taper the foot and flare the cap from the same square shaft.
  // The three courses meet along shared outlines with no buried lids.
  const cap=[.738,.61,.434],corners=[[-1,-1],[-1,1],[1,1],[1,-1]];
  function post({x,y,z}){
    const p=(u,v,h,r)=>[x+u*r,y+h,z+v*r];
    function course(h,r,H,R,col){
      const slope=(r-R)/(H-h),k=.5/Math.hypot(1,slope);
      for(const [u,v] of corners)
        mesh.quad(p(u,v,h,r),p(v,-u,h,r),p(v,-u,H,R),p(u,v,H,R),
          [(u+v)*k,2*slope*k,(v-u)*k],uv,col);
    }
    course(-.061,.187,.126,.153,[.25,.178,.122]);
    course(.126,.153,.838,.153,[.54,.402,.27]);
    course(.838,.153,.915,.186,cap);
    mesh.quad(...corners.map(([u,v])=>p(u,v,.915,.186)),up,uv,cap);
  }
  // A small bevel faces the walk. End faces are buried in the stone.
  const profile=[[.0535,-.0595],[.0535,.0425],[.0365,.0595],[-.0535,.0595],[-.0535,-.0595]];
  const wood=[.188,.093,.069];
  function rails(a,b){
    const dx=b.x-a.x,dz=b.z-a.z,len=Math.hypot(dx,dz),u=dx/len,v=dz/len,slope=(b.y-a.y)/len;
    const B=profile.map(([r,h])=>[a.x-v*r,a.y+h,a.z+u*r]);
    const C=profile.map(([r,h])=>[b.x-v*r,b.y+h,b.z+u*r]);
    for(let j=0;j<5;j++){
      const k=(j+1)%5,r=profile[k][0]-profile[j][0],h=profile[k][1]-profile[j][1];
      const scale=Math.hypot(h,r,r*slope);
      const n=[(u*slope*r-v*h)/scale,-r/scale,(v*slope*r+u*h)/scale];
      for(const y of [.35,.696]){
        const q=[B[j],C[j],C[k],B[k]].map(([x,H,z])=>[x,H+y,z]);
        mesh.quad(...q,n,uv,wood,undefined,j===1?[1,1,1,1]:[.78,.78,.94,.94]);
      }
    }
  }
  for(const side of [-1,0,1]){
    const point=(u,h)=>{
      const x=side?384+7.3*side:376.7+u,z=side?799.065+u:799.065;
      return V(x,height(x,z)+h,z);
    };
    const runs=side?[0,1.637,3.274,4.911,6.548,8.185,9.77,11.36,12.935,14.22]:
      Array.from({length:10},(_,i)=>i*14.6/9);
    const c=point(runs.at(-1)/2,0);
    solid(c.x,c.z,side?.36:14.94,side?14.58:.36);
    let prev;
    for(let j=0;j<runs.length;j++){
      const A=point(runs[j],0);
      if(!side||j)post(A);
      if(prev)side===-1?rails(A,prev):rails(prev,A);
      prev=A;
    }
    // Recessed joints and algae-darkened course across all three visible
    // sides of the retaining wall. No additional texture or material.
    const L=side?14.65:15,N=18;
    const wall=(u,h)=>[side?384+side*7.657:376.47+u,level+h,side?798.82+u:798.815];
    for(let i=0;i<N;i++){
      const a=i*L/N+.009,b=(i+1)*L/N-.009;
      const q=[wall(a,.204),wall(a,.593),wall(b,.593),wall(b,.204)];
      const lightness=.85+.115*Math.sin(i*3.71+side);
      mesh.quad(...(side===-1?q.reverse():q),[side,0,side?0:-1],uv,light,undefined,
        [.74,1,1,.74].map(v=>v*lightness));
      const tide=[wall(a,-.06),wall(a,.179),wall(b,.179),wall(b,-.06)];
      mesh.quad(...(side===-1?tide.reverse():tide),[side,0,side?0:-1],uv,dark,undefined,
        [.47,.9,.9,.47].map(v=>v*lightness));
    }
  }
}
