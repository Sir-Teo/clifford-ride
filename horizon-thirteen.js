// Street side of the passage between 13座 and the atrium.
// The courtyard is aligned with the hall and the rear paving with 241.
// The two short risers join the existing sloping walk without moving
// its steel posts. See docs/horizon-thirteen.md.
import {passage as p,northStation,passageHeight,spurs,half,depth} from './horizon-north.js';

const ramp=spurs[1]-half,cell=(depth-3.6)/34;
export const near=3.6+10*cell,far=near+4*cell;
const entrance=696.9,exit=699.06,apron=693.56,back=13.607;
const steps=[699.492,699.925],rise=.111;
const lowered=(s,d,g,n=2)=>passageHeight(ramp,d,g)-n*rise+Math.min(0,s-697.36)*.031;
const local=(e,u,d)=>[e.x+e.dx*u-e.dz*d,e.z+e.dz*u+e.dx*d];
// At the junction the horizontal stations are a linear function of
// distance off the road. Clip the new tiles exactly to the old edge.
function joint(e,s){
  const distance=([x,z])=>(z-e.z)*e.dx-(x-e.x)*e.dz;
  const d=distance(p(s,8));
  return 8+(e.court.a-d)/(distance(p(s,9))-d);
}
export function aisleEnds(e){
  return [entrance,exit].map(s=>{
    const [x,z]=p(s,joint(e,s));
    return (x-e.x)*e.dx+(z-e.z)*e.dz;
  });
}
export function seatHeight(e,u,d,g){
  const {a,b}=e.court;
  const high=g(...local(e,u,b))+.072;
  const [s,t]=northStation(...local(e,u,a));
  const low=lowered(s,-t,g);
  return high+(low-high)*(b-d)/(b-a);
}
export function aisleLift(e,x,z,ground){
  const q=northStation(x,z);
  if(!q)return 0;
  const [s,t]=q,d=-t;
  if(s<apron||s>ramp||d<8||d>back)return 0;
  if(s>exit){
    if(d<near||d>far)return 0;
  }else if(d<(s<entrance?near:joint(e,s)))return 0;
  const n=s<steps[0]?2:s<steps[1]?1:0;
  return lowered(s,d,ground,n)-ground(x,z);
}

export function atriumGarden({buf,lin,ground,walls,cyl},e,items,scooters){
  const base=buf('plain',e.x,e.z),pave=buf('pave',e.x,e.z);
  const uv=[[0,0],[1,0],[1,1],[0,1]],up=[0,1,0];
  const vertex=(s,d,n=2)=>{
    const [x,z]=p(s,d);
    return [x,lowered(s,d,ground,n),z];
  };
  const wall=(s,d,S,D)=>walls.push([...p(s,d),...p(S,D)]);
  function edge(a,b,h){
    const down=([x,y,z])=>[x,h?y-h:ground(x,z)-.097,z];
    const dx=b[0]-a[0],dz=b[2]-a[2],l=Math.hypot(dx,dz);
    base.quad(down(a),down(b),b,a,[-dz/l,0,dx/l],uv,lin(h?'#a29c8c':'#a89779'));
  }
  // The rear walk opens into a parking recess, then up two shallow
  // steps between small boulders on the side of the broader path.
  function band(a,b,d,D,n,left,right,start,end){
    const A=vertex(a,d,n),B=vertex(b,d,n);
    const C=vertex(b,D,n),E=vertex(a,D,n);
    const c=n===1?[1.23,1.36,1.64]:[1.01,1.14,1.39];
    pave.quad(A,B,C,E,up,[A,B,C,E].map(([x,,z])=>[x*.53,z*.53]),c);
    if(left)edge(E,A);
    if(right)edge(B,C);
    if(start)edge(A,B);
    if(end)edge(C,E);
  }
  const cut=j=>j===5?back:near+j*cell;
  for(const [a,b,k] of [[apron,entrance,6],[entrance,exit,4]]){
    for(let i=0;i<k;i++){
      const s=a+(b-a)*i/k,S=a+(b-a)*(i+1)/k;
      for(let j=0;j<5;j++)band(s,S,cut(j),cut(j+1),2,
        !i&&a===apron,i+1===k&&b===exit&&j===4,!j&&a===apron,j===4);
      if(a!==entrance)continue;
      const y=(s,j)=>joint(e,s)+(near-joint(e,s))*j/4;
      for(let j=0;j<4;j++){
        const A=vertex(s,y(s,j)),B=vertex(S,y(S,j)),C=vertex(S,y(S,j+1)),E=vertex(s,y(s,j+1));
        pave.quad(A,B,C,E,up,[A,B,C,E].map(([x,,z])=>[x*.53,z*.53]),[1.01,1.14,1.39]);
        if(!i)edge(E,A);
        if(i+1===k)edge(B,C);
      }
    }
  }
  wall(entrance,joint(e,entrance),entrance,near);
  wall(exit,joint(e,exit),exit,near);
  wall(apron,near,entrance,near);wall(apron,near,apron,back);
  wall(apron,back,exit,back);wall(exit,back,exit,far);
  const cuts=[exit,...steps,700.721,ramp];
  for(let i=0;i+1<cuts.length;i++){
    const a=cuts[i],b=cuts[i+1],n=Math.max(2-i,0);
    for(let j=0;j<4;j++){
      const d=cut(j),D=cut(j+1);
      band(a,b,d,D,n,false,false,!j,j===3);
      if(i>0&&i<=2)edge(vertex(a,D,n),vertex(a,d,n),rise+.032);
    }
  }
  wall(exit,near,ramp,near);wall(exit,far,ramp,far);
  // The gold scooter faces the building. Use the parking solver's
  // paving material at both tyre contacts, also in compact graphics.
  const [x,z]=p(695.888,12.766),[X,Z]=p(694.888,12.766);
  scooters.push({x,z,k:5,s:Math.atan2(X-x,Z-z),c:[.976,.581,.013]});
  function plant(s,d,k,size,c,lift=0){
    const [x,z]=p(s,d);
    items.push({x,z,k,s:size,c,lift,stretch:k===2?.87:.97,azimuth:d*s});
  }
  const lime=[.644,.752,.113],ivy=[.258,.472,.219];
  // A red standpipe and low capped light between the stone pier and the
  // lawn. The silver guard at the path mouth belongs to horizon-paths.
  function post(s,d,light){
    const [x,z]=p(s,d),h=ground(x,z),c=light?'#292d29':'#c73529';
    cyl('metal',x,h-.123,z,.059,.717,c,8);
    if(light)cyl('shoreLens',x,h+.588,z,.061,.133,'#fff2d3',8);
    cyl('metal',x,h+(light?.721:.581),z,.093,.083,c,8,.048);
    walls.push([x-.055,z,x+.055,z]);
  }
  post(692.281,7.392,false);post(693.05,6.298,true);
  // Low fieldstones beside the two steps and under the yellow hedge.
  // The bottom course extends down to the slope beneath the paving.
  function rock(s,d,r,h,bottom){
    const [x,z]=p(s,d);
    // Two sloping faces share an off-level ridge through corners 0 and 3.
    // Keep the foot buried even where the paving bridges the grass bank.
    const foot=[],top=[],low=ground(x,z)-.129;
    for(let i=0;i<6;i++){
      const a=i*Math.PI/3,R=1+.147*Math.sin(s+2*i);
      const u=r*R*Math.cos(d+a),v=-r*R*.843*Math.sin(d+a);
      foot.push([x+u,low,z+v]);
      const drop=R*(.109*Math.cos(a)+.419*Math.abs(Math.sin(a)));
      top.push([x+.758*u,bottom+h*(.89-drop),z+.758*v]);
    }
    const facet=(a,b,c,d,col)=>{
      const [u,v,w]=b.map((x,i)=>x-a[i]),[U,V,W]=d.map((x,i)=>x-a[i]);
      const n=[v*W-w*V,w*U-u*W,u*V-v*U],l=Math.hypot(...n);
      base.quad(a,b,c,d,n.map(v=>v/l),uv,lin(col));
    };
    for(let i=0;i<6;i++){
      const j=(i+1)%6;
      facet(foot[i],foot[j],top[j],top[i],i%2?'#665f57':'#766f63');
    }
    facet(top[0],top[1],top[2],top[3],'#948d7e');
    facet(top[3],top[4],top[5],top[0],'#80796b');
    walls.push([x-r*.7,z,x+r*.7,z]);
  }
  for(const [s,d,r,h] of [[699.706,9.692,.365,.324],[700.286,9.727,.399,.219],
    [699.657,13.069,.343,.269],[700.167,13.14,.432,.351]])
    rock(s,d,r,h,lowered(s,d,ground,1));
  function lawn(u,d){
    const [x,z]=local(e,u,d);
    const [s,t]=northStation(x,z);
    return [s,-t,seatHeight(e,u,d,ground)];
  }
  for(const [u,d,r,h] of [[13.331,-1.472,.479,.354],[13.973,-1.874,.377,.221]]){
    const [s,v,y]=lawn(u,d);
    rock(s,v,r,h,y);
  }
  for(let i=0;i<6;i++)for(const d of [-2.136,-2.67]){
    const [s,v,y]=lawn(12.731+i*.465,d);
    plant(s,v,2,.695,[1.815,2.173,.207],y-ground(...p(s,v))+.065);
  }
  // Hold the narrow lime hedge on the shelf between both pavements.
  const bed=(s,d)=>{
    const [x,y,z]=vertex(s,d);
    return [x,y-.103,z];
  };
  const A=bed(692.684,8.541),B=bed(696.865,8.541),C=bed(696.865,near),E=bed(692.684,near);
  base.quad(A,B,C,E,up,uv,lin('#5d4a32'));
  edge(A,B);edge(E,A);edge(B,C);edge(C,E);
  for(let j=0;j<4;j++)for(let i=0;i<6;i++){
    const s=693.112+i*.589,d=8.699+j*.368;
    plant(s,d,2,.725,lime,lowered(s,d,ground)-ground(...p(s,d))-.072);
  }
  for(let j=0;j<3;j++)for(let i=0;i<9;i++)plant(692.93+i*.715,13.972+j*.705,2,.741,ivy);
  for(let j=0;j<7;j++)plant(692.974,10.142+j*.524,2,.722,ivy);
  for(let i=0;i<8;i++)plant(699.831,4.306+i*.673,2,.692,ivy,.233);
  plant(699.994,16.71,0,.845,[.841,.935,.728]);
  for(const [s,d] of [[693.167,13.778],[695.548,14.352],[697.907,14.785],[700.287,8.636],[700.21,14.531]]){
    const [x,z]=p(s,d),y=ground(x,z);
    cyl('plain',x,y-.15,z,.054,2.094,'#584a37',7,.031);
    for(const a of [-1,1])for(const b of [-1,1]){
      const u=s+a*.241,v=d+b*.251;
      plant(u,v,2,.871,[.692,.778,.476],1.783+y-ground(...p(u,v)));
    }
    walls.push([x-.05,z,x+.05,z]);
  }
}
