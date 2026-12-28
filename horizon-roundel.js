// A stone circle, curved seat and lattice beside Tianhu 10. Station
// numbers use road 241. Local d increases away from the brick walk.
import {passage as p,passageHeight,spurs,half} from './horizon-north.js';

export const centre=p(564.46,6.718),radius=3.139;
const end=spurs[0]-half,sectors=60,apothem=radius*Math.cos(Math.PI/sectors);
export const centreline=s=>{
  const t=Math.min(1,Math.max(0,(s-565)/(end-565)));
  return 7.92+2.487*t*t*(3-2*t);
};
const dx=centre[0],dz=centre[1];
const sinHalf=Math.sin(.56);
const seatEdge=s=>11.334-4.756*Math.sqrt(1-((s-573.8)/5.544)**2);
export function circleClear(s,d){
  return s>=559.4&&s<=581.12&&d>3.48&&d<14.22;
}

function linkLift(s,d,ground){
  const t=Math.max(0,(s-575.31)/(end-575.31));
  if(!t)return .108;
  const rise=passageHeight(end,d,ground)-ground(...p(end,d));
  return .108+t*(rise-.108);
}
export function circleLift(x,z,s,d,ground){
  if(s<559.4||s>end||d<3.378||d>12.02)return 0;
  if((x-dx)**2+(z-dz)**2<=apothem*apothem)return .157;
  if(s>=565&&Math.abs(d-centreline(s))<1.156)return linkLift(s,d,ground);
  if(Math.abs(s-573.8)<5.544*sinHalf&&d>=seatEdge(s)&&d<=centreline(s)-1.08)return .092;
  if(s>=563.41&&s<=565.41&&d<=4.83)return .105;
  return 0;
}

const up=[0,1,0],unit=[[0,0],[0,1],[1,1],[1,0]];
const tau=Math.PI*2,clay='#a87854',cream='#d6b185',shade='#855e45';
function circle({buf,ground,lin,rng},items){
  const tile=buf('plain',dx,dz),mortar=buf('pave',dx,dz),random=rng(1144);
  function vertex(a,r,h){
    const x=dx+r*Math.cos(a),z=dz+r*Math.sin(a);
    return [x,ground(x,z)+h,z];
  }
  // The two nearest panoramas show pink rays, a pale circular
  // fillet, and blue-grey stone fragments separated by dark grout.
  const rose=['#be8d78','#bb8b79','#b28c81'],grey=['#828782','#888d8b','#788185','#90928c'];
  const count=sectors,rows=10;
  const joint=(i,j)=>{
    const n=i%count;
    const a=tau*i/count,r=j*radius/rows;
    const wobble=Math.sin(n*51.782+j*918.73);
    return [a+(n%10&&j!==rows?.022*wobble:0),r+(j&&j!==rows&&j!==6?.063*Math.sin(n*2.57+j*37):0)];
  };
  function facet(a,b,c,d,h,col){
    const points=[a,b,c,d].map(v=>vertex(...v,h));
    tile.quad(...points,up,unit,lin(col));
  }
  for(let i=0;i<count;i++)for(let j=0;j<rows;j++){
    const t=i*tau/count,T=(i+1)*tau/count;
    const q=[joint(i,j),joint(i+1,j),joint(i+1,j+1),joint(i,j+1)];
    const stone=q.map(a=>vertex(...a,.145));
    mortar.quad(...stone,up,stone.map(([x,,z])=>[x*.47,z*.47]),[.283,.304,.283]);
    const a=q.reduce((r,v)=>r+v[0],0)/4,r=q.reduce((r,v)=>r+v[1],0)/4;

    const rays=(i%10<3||i%10>6)&&j<9;
    const colours=rays?rose:grey;
    const adjusted=q.map(([angle,d])=>[angle+(a-angle)*.053,d+(r-d)*.048]);
    facet(...adjusted,.16,colours[Math.floor(random()*colours.length)]);
    if(j===6||j===9){
      const inner=j===6?1.813:3.008,outer=j===6?1.934:radius;
      facet([t,inner],[T,inner],[T,outer],[t,outer],.178,j===6?'#d4b48e':'#b18e77');
    }
  }
  for(let i=0;i<count;i++){
    const a=i*tau/count,b=(i+1)*tau/count;
    tile.quad(vertex(a,radius,-.069),vertex(a,radius,.178),vertex(b,radius,.178),vertex(b,radius,-.069),
      [Math.cos(a),0,Math.sin(a)],unit,[.353,.256,.179]);
  }
  const [x,z]=p(563.21,8.384);
  items.push({x,z,k:5,s:2.922,c:[.18,.183,.17]});
}

function paving({ground,buf}){
  const lane=buf('plain',...p(573,8.531));
  const v=(s,d,y)=>{const [x,z]=p(s,d);return [x,y,z]};
  const at=(s,d)=>ground(...p(s,d));
  const stops=[565,574.9639934192725,end];
  for(let k=1;k<stops.length;k++){
    const a=stops[k-1],b=stops[k],n=Math.ceil((b-a)/.43);
    const top=(s,l)=>{
      const d=centreline(s)+l;
      return v(s,d,at(s,d)+linkLift(s,d,ground));
    };
    const cols=[-1.156,-1.049,-.528,0,.528,1.049,1.156];
    for(let i=0;i<n;i++){
      const s=a+(b-a)*i/n,S=a+(b-a)*(i+1)/n;
      for(let j=1;j<cols.length;j++){
        const c=cols[j-1],C=cols[j];
        lane.quad(top(s,c),top(S,c),top(S,C),top(s,C),up,unit,
          j===1||j===6?[.385,.278,.186]:(j+i)%2?[.517,.456,.377]:[.52,.468,.391]);
      }
      for(const k of [-1,1]){
        const w=k*1.156,h=t=>v(t,centreline(t)+w,at(t,centreline(t)+w)-.09);
        const q=top(s,w),Q=top(S,w),L=Math.hypot(Q[0]-q[0],Q[2]-q[2]);
        const edge=[h(s),q,Q,h(S)];
        lane.quad(...(k===1?edge:edge.reverse()),[k*(Q[2]-q[2])/L,0,k*(q[0]-Q[0])/L],unit,[.34,.294,.227]);
      }
    }
  }
  // Rectangular service covers bridge the small gap to the pavement.
  const lid=buf('metal',...p(564.41,3.7));
  for(let i=0;i<4;i++)for(let j=0;j<5;j++){
    const s=563.41+i*.5,d=3.31+j*.304;
    const plate=(pad,y,colour)=>{
      const a=s+pad,b=s+.5-pad,c=d+pad,C=d+.304-pad;
      const q=(u,w)=>v(u,w,at(u,w)+y);
      lid.quad(q(a,c),q(b,c),q(b,C),q(a,C),up,unit,colour);
    };
    plate(0,.098,[.108,.107,.109]);
    plate(.015,.108,[.269,.265,.249]);
  }
}

function curvedSeat({ground,buf,lin,walls}){
  const arc=buf('plain',...p(574,6.07));
  function point(i,r,h){
    const t=-.56+i*.07,s=573.8+5.544*Math.sin(t),d=11.334-r*Math.cos(t);
    const [x,z]=p(s,d);
    return [x,ground(...p(s,11.334-4.931*Math.cos(t)))+h,z];
  }
  const front=lin(clay),cap=lin(cream);
  for(let i=0;i<16;i++){
    const a=point(i,4.994,0),b=point(i+1,4.994,0);
    const row=(j,k)=>{
      const s=573.8+5.544*Math.sin((i+j)*.07-.56);
      const d=seatEdge(s)+(centreline(s)-1.08-seatEdge(s))*k/4;
      const [x,z]=p(s,d);
      return [x,ground(x,z)+.092,z];
    };
    for(let k=0;k<4;k++){
      arc.quad(row(0,k),row(1,k),row(1,k+1),row(0,k+1),up,unit,[.49,.425,.342]);
      if(i===0||i===15){
        const j=i===0?0:1,edge=(x=>[x[0],x[1]-.214,x[2]]);
        const u=row(j,k),v=row(j,k+1),pts=[edge(u),u,v,edge(v)];
        arc.quad(...(j?pts.reverse():pts),[j?-1:1,0,0],unit,front);
      }
    }
    walls.push([a[0],a[2],b[0],b[2]]);
    for(const [r,R,h,H,col] of [[4.79,5.21,-.31,.394,front],[4.71,5.29,.394,.49,cap]]){
      const q=(j,x,y)=>point(i+j,x,y);
      arc.quad(q(0,r,H),q(0,R,H),q(1,R,H),q(1,r,H),up,unit,col);
      for(const k of [r,R]){
        const u=q(0,k,H),v=q(1,k,H),m=(k===R?1:-1)/Math.hypot(v[0]-u[0],v[2]-u[2]);
        const f=[q(0,k,h),u,v,q(1,k,h)];
        arc.quad(...(k===R?f:f.reverse()),[m*(u[2]-v[2]),0,m*(v[0]-u[0])],unit,col);
      }
      if(i===0)arc.quad(q(0,r,h),q(0,R,h),q(0,R,H),q(0,r,H),[1,0,0],unit,col);
      if(i===15)arc.quad(q(1,r,h),q(1,r,H),q(1,R,H),q(1,R,h),[-1,0,0],unit,col);
    }
  }
}

// A pierced panel stands forward of the shorter wall with four
// rectangular windows. Keep the two bases level across the slope.
function screen({ground,box,walls,V,beam,buf,rng},items){
  const [x,z]=p(573.82,11.865),angle=-.041,C=Math.cos(angle),S=Math.sin(angle);
  const pos=(u,v)=>[x+C*u+S*v,z-S*u+C*v];
  const y=ground(x,z),pt=(u,h,v)=>[x+C*u+S*v,y+h,z-S*u+C*v];
  const piece=(u,h,v,w,H,d,c)=>box('plain',...pt(u,h,v),w,H,d,c,angle);
  piece(0,-.29,0,2.644,.678,.304,shade);
  piece(0,.273,0,2.681,.133,.347,clay);
  piece(0,1.274,0,2.631,.202,.299,clay);
  piece(0,1.472,0,2.744,.076,.367,cream);
  for(const k of [-1,1])piece(k*1.241,.389,0,.178,.913,.329,clay);
  walls.push([...pos(-1.34,0),...pos(1.34,0)]);
  // Clip both families of diagonal battens to the reveal, leaving
  // real diamond openings between them.
  for(const k of [-1,1])for(let i=-9;i<=9;i++){
    const u=i*.163,a=Math.max(-.447,-1.164-u),b=Math.min(.447,1.164-u);
    const end=t=>V(...pt(u+t,.84+k*t,k*.031));
    beam('plain',end(a),end(b),.058,.055,clay);
  }
  piece(0,-.539,.851,5.856,.913,.317,shade);
  piece(0,.337,.851,5.856,.086,.349,clay);
  piece(0,.916,.851,5.851,.164,.334,clay);
  piece(0,1.07,.851,5.95,.064,.38,cream);
  piece(0,.421,.851,3.164,.496,.334,clay);
  for(const sign of [-1,1])for(const u of [2.143,2.817])
    piece(sign*u,.421,.851,.224,.496,.334,clay);
  walls.push([...pos(-2.914,.851),...pos(2.914,.851)]);
  // Loose buff aggregate across the foot of the screen.
  const gravel=buf('plain',x,z),random=rng(4382);
  for(let i=0;i<42;i++)for(let j=0;j<5;j++){
    const u=(i-21)*.117+random()*.054,v=-.966+j*.147+random()*.092;
    const [X,Z]=pos(u,v);
    const h=ground(X,Z)-y+.054+.028*random();
    const c=random()*.425+.192;
    gravel.quad(pt(u-.097,h,v),pt(u-.017,h+.013,v+.091),pt(u+.084,h,v+.026),pt(u+.005,h-.015,v-.115),
      up,unit,[c,c*.818,c*.571]);
  }
  const bed=(a,b)=>{
    const [x,z]=pos(a,b);
    return [x,ground(x,z)+.039,z];
  };
  for(let i=0;i<12;i++){
    const u=(i-6)*.42;
    gravel.quad(bed(u,-1.086),bed(u,-.116),bed(u+.42,-.116),bed(u+.42,-1.086),up,unit,[.262,.211,.151]);
  }
  for(let j=-4;j<=4;j++){
    const [x,z]=pos(.31*j,2.01+.051*j);
    items.push({x,z,k:2,s:1.681+.153*Math.cos(j*3.44),c:[.382,.581,.235]});
  }
}

function covers({ground,cyl,box}){
  for(const [s,d] of [[578.51,5.446],[579.77,4.611]]){
    const [x,z]=p(s,d),y=ground(x,z);
    cyl('plain',x,y-.174,z,.417,.25,'#a99c80',14);
    cyl('metal',x,y+.075,z,.327,.026,'#585749',14);
    for(const u of [-.154,.154])box('plain',x+u,y+.099,z,.037,.009,.079,'#252720');
  }
}
export function roundelGarden(W,items){
  circle(W,items);
  paving(W);
  curvedSeat(W);
  screen(W,items);
  covers(W);
  for(const [s,d,h] of [[559.92,5.302,.69],[570.159,4.461,.842],[578.81,12.42,.842],[562.64,12.227,.776]]){
    const [x,z]=p(s,d);
    items.push({x,z,k:0,s:h,azimuth:s});
  }
  for(let j=0;j<7;j++){
    const [x,z]=p(565.916+.624*j,11.247+.17*Math.sin(j*3.92));
    items.push({x,z,k:2,s:1.115+.193*Math.cos(j*4.33),c:[.246,.432,.199]});
  }
  for(const [s,d,h] of [[567.39,11.613,.585],[569.12,12.48,.699],[577.89,12.14,.611]]){
    const [x,z]=p(s,d);
    items.push({x,z,k:1,s:h});
  }
}
