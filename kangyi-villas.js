// 康怡雅园, the two street angles and doorway in docs/kangyi-villas-evidence.md.
// All positions are local to the house. Positive v points towards the lane.
import {wallSeed} from './architecture.js';
import {kangyiPlan} from './kangyi-house.js';

export function terraceShade({block,quad,lin},site){
  const {width,depth,mirror:m,seed}=site;
  // The corner view shows a lightweight cover on the open side of the
  // upper room. Other houses have open terraces. Align the outer stanchion
  // with the rail pier and seat the inner edge against the projecting room.
  if(seed%7>1)return;
  const [rear,wing]=kangyiPlan(site);
  const left=-width/2+.13,right=m*wing.u-wing.w/2;
  const back=rear.d-depth/2,front=depth/2-.34;
  const color=lin(['#46625c','#626d6a','#848d89'][site.index%3]),trim=lin('#e2e3da');
  const span=right-left,run=front-back;
  const low=8.82,high=9.285;
  const pt=(u,v,y=0)=>[m*u,low+(high-low)*(u-left)/span+y,v];
  const strip=(a,b,v,V,h,c)=>{
    const q=[pt(a,V,h),pt(b,V,h),pt(b,v,h),pt(a,v,h)];
    quad('plain',m>0?q:q.reverse(),c);
  };
  strip(left,right,back,front,0,color);
  block(m*left,7.43,front,.08,low-7.43,.08,trim,'metal');
  block(m*left,low-.095,(back+front)/2,.11,.116,run+.108,trim,'metal');
  const n=Math.ceil(run/1.21);
  for(let j=1;j<=n;j++){
    const v=back+run*j/n;
    strip(left,right,v-.027,v+.027,.011,trim);
    strip(left,right,v-.027,v+.027,-.073,trim);
    const q=[pt(left,v+.027,-.075),pt(right,v+.027,-.075),pt(right,v+.027),pt(left,v+.027)];
    quad('metal',m>0?q:q.reverse(),trim);
  }
}

// A continuous curved tile end reads from below, where the pitched faces
// themselves disappear behind the stone fascia. Roll the clay over the
// projecting edge and darken the recess below each crest.
export function porchTiles({quad,block,lin},site,compact){
  const b=site.depth/2,f=b+.86,w=1.19,y=2.928;
  const cap=lin(['#a24b32','#ad5541','#95422e','#b35b3a'][site.index%4]);
  const tint=cap.map(c=>c*1.13),shadow=cap.map(c=>c*.42);
  block(0,2.774,b+.402,2.54,.154,.835,'#cabfae');
  const back=[-.546,3.422,b],rear=[.546,3.422,b];
  const l=[-w,y,f],r=[w,y,f];
  quad('tile',[back,l,r,rear],[1.12,.8,.7],[[.24,.47],[0,0],[.86,0],[.62,.47]]);
  for(const s of [-1,1]){
    const end=s<0?l:r,start=s<0?back:rear;
    const a=[s*w,y,b],m=[s*w,y,b+.43];
    const face=s<0?[m,end,start,a]:[m,a,start,end];
    const uv=[[.18,0],[0,0],[.36,.34],[.36,0]];
    quad('tile',face,[1.12,.8,.7],uv);
  }
  const n=10,pitch=2*w/n;
  for(let i=0;i<n;i++){
    const a=-w+pitch*i,r=a+pitch/2;
    const at=(x,h,d=0)=>[x,y+h+d*.494/.86,f+.016-d];
    // Pressed tile mouths form a scallop against the white wall.
    const edge=[at(a,0),at(r-.042,.064),at(r+.042,.064),at(a+pitch,0)];
    quad('white',edge.slice().reverse(),shadow);
    if(compact)continue;
    const run=(i===0||i===n-1)?.041:.214;
    for(let j=0;j<3;j++){
      const p=edge[j],q=edge[j+1],k=at(p[0],p[1]-y,run),t=at(q[0],q[1]-y,run);
      quad('white',[p,q,t,k],j===1?tint:cap);
    }
  }
}

// Clipped fronts on the garden side of a gate. Set the hedge behind the
// bars, between the lamp post and end pier, and follow the cross slope.
export function gardenBorder({ground,point,quad},site){
  const {mirror,gate,base,seed,width}=site;
  const a=mirror*1.455,b=mirror*(width/2-.39),l=Math.min(a,b),r=Math.max(a,b);
  const f=gate-.092,h=.69+((seed>>>2)%7)*.04;
  const top=[1.11,1.13,.85],green=[.93,.88,.79];
  const ring=u=>{
    const [x,,z]=point(u,0,f-.23),y=ground(x,z)-base;
    return [[u,y-.13,f],[u,y+h-.108,f],[u,y+h,f-.081],
      [u,y+h,f-.404],[u,y+h-.106,f-.482],[u,y-.13,f-.482]];
  };
  // A straight cut between the two posts follows the sampled terrain
  // within 14 mm across all 222 plots. Keep the original UV distance.
  const p=ring(l),q=ring(r),t=[0,.7,.82,1.16,1.28,1.99];
  for(let k=0;k<5;k++)
    quad('hedge',[p[k],q[k],q[k+1],p[k+1]],k===2?top:green,
      [[0,t[k]],[r-l,t[k]],[r-l,t[k+1]],[0,t[k+1]]]);
  for(const end of [p,q]){
    for(const face of [[end[0],end[1],end[4],end[5]],[end[1],end[2],end[3],end[4]]])
      quad('hedge',end===p?face:face.reverse(),green,[[0,0],[0,h],[.45,h],[.45,0]]);
  }
}

// Frame a single cut from an existing compactHome cell. Use only square
// bays from that sheet. Rows with arches and balcony bars are excluded.
export function compactKornvilleGlass({quad},site){
  let opening=0;
  return (u,y,v,w,h,divisions,color,direction=1)=>{
    const id=wallSeed(site.seed,opening++),edge=Math.abs(direction)===2;
    const sign=Math.sign(direction),narrow=divisions<3;
    const point=(x,t,d)=>edge?[u+sign*d,y+t,v+x]:[u+x,y+t,v+sign*d];
    const panel=(l,r,t,T,d,material,tint,uv)=>{
      const pts=[point(l,t,d),point(r,t,d),point(r,T,d),point(l,T,d)];
      if(edge?sign>0:sign<0){pts.reverse();uv?.reverse()}
      quad(material,pts,tint,uv,id);
    };
    const cell=narrow?3:[0,2,4,10,12,14][id%6];
    const x=(cell%4)*128+(narrow?34:20),a=x/512,b=(x+(narrow?60:88))/512;
    const Y=(3-(cell>>2))*.1875;
    const c=Y+.045,d=Y+.15;
    const tint=[[.67,.79,.76],[.83,.88,.84],[.67,.71,.74],[.75,.77,.68]][(id>>5)%4];
    panel(-w/2,w/2,0,h,.05,'compactHome',tint,[[a,c],[b,c],[b,d],[a,d]]);
    if(!edge)panel(-w/2-.047,w/2+.047,-.06,.007,.105,'white','#d9d5c9');
  };
}
