// Garage exit and brick walk on the inside of 祈福天湖一街.
// The pictured chain, raised strip and drain stop at the apron.
import {exitPlan,mouth,lipBreaks,strip,width,walk,kerb,turn,leftEnd} from './horizon-south-drive.js';
import {garageShell} from './horizon-garage.js';
import {kerbstone} from './road-wear.js';
const {C,S,p,w,L}=exitPlan;
const up=[0,1,0],slab=[.608,.582,.546],grey=[.462,.435,.388];
const ink=[.105,.094,.085],gold=[.772,.552,.043];
function apron({ground,buf},{lane,pt,deck,floor}){
  // Carry each nine-point section through to the next chord. Keep the
  // same triangle diagonal used by the wheel height checks.
  const vertex=([x,z])=>lane.v(x,ground(x,z)+.133,z,0,1,0,x*.5,z*.5,...slab);
  const limit=-1.84;
  for(let k=1;k<lipBreaks.length;k++){
    const a=lipBreaks[k-1],b=lipBreaks[k],n=Math.ceil((b-a)/.886);
    for(let i=k===1?0:1;i<=n;i++){
      const u=a+(b-a)*i/n,d=mouth(u);
      for(let j=0;j<=8;j++){
        const v=vertex(p(u,d+(limit-d)*j/8));
        if(i&&j)lane.tri(v-10,v-9,v,v-10,v,v-1);
      }
    }
  }
  lane.tri(vertex(turn[0]),vertex(turn[2]),vertex(turn[1]));
  for(const [a,b] of [[limit,-1.009],[-1.009,-.503],[-.503,0]])
    for(let i=0;i<8;i++)deck(-w+i*w/4,-w+(i+1)*w/4,a,b,0,slab,lane);
  // The grate lies on a straight crossfall. Sample both ends once
  // per row and interpolate across the twelve slotted plates.
  const drain=buf('plain',...p(0,-.3)),slot=[.042,.043,.041];
  const row=d=>{
    const a=floor(-w,d),b=floor(w,d);
    return (u,h)=>pt(u,d,a+(b-a)*(u+w)/(2*w)+h);
  };
  const low=row(-.493),high=row(-.115),near=row(-.426),far=row(-.182);
  const rect=(a,b,l,r,h,col)=>{
    const q=[l(a,h),r(a,h),r(b,h),l(b,h)];
    drain.quad(...q,up,q.map(([x,,z])=>[x*.5,z*.5]),col);
  };
  const pitch=w/6;
  rect(-w,w,low,high,.004,slot);
  for(let i=0;i<12;i++){
    const u=-w+i*pitch;
    rect(u+.009,u+pitch-.009,low,high,.009,i%2?[.238,.225,.204]:[.202,.198,.181]);
    for(let j=0;j<6;j++){
      const x=u+pitch*(j+1)/7;
      rect(x-.021,x+.021,near,far,.014,slot);
    }
  }
  for(const u of [-w+.133,w-.133]){
    for(let d=0;d<4;d+=.5)deck(u-.074,u+.074,d,d+.5,.009,gold);
    deck(u-.074,u+.074,-.95,-.51,.007,gold);
  }
  // Six bleached yellow pairs separated by charcoal rubber and
  // dark end caps. The rider follows the bevel on both sides.
  for(let i=0;i<26;i++){
    const u=-width+2*i*width/26,U=u+2*width/26;
    const colour=i%4===2||i%4===3?[.673,.462+.008*i,.094+.011*i]:ink;
    for(let j=0;j<3;j++)deck(u,U,strip[j],strip[j+1],.002,colour,lane);
    for(const s of [-.063,.063]){
      const v=(u+U)*.5+s;
      deck(v-.014,v+.014,-1.437,-1.409,.005,ink);
    }
  }
}
function footway({ground,buf}){
  const concrete=buf('kerb',...p(-w,0)),brick=buf('yihuBond',...p(-w,0));
  const v=([x,z],h)=>[x,ground(x,z)+h,z];
  function edge([a,b,c],[A,B,D]){
    const x=a[1]-A[1],z=A[0]-a[0],l=Math.hypot(x,z);
    const q=[v(a,.211),v(A,.211),v(A,.017),v(a,.017)];
    const uv=h=>[[0,.14],[l,.14],[l,h],[0,h]];
    concrete.quad(q[1],q[0],q[3],q[2],[x/l,0,z/l],uv(0),grey,kerbstone);
    concrete.quad(q[0],q[1],v(B,.211),v(b,.211),up,uv(.31),grey,kerbstone);
    if(c){
      const r=[v(b,.191),v(B,.191),v(D,.191),v(c,.191)];
      brick.quad(...r,up,r.map(([x,,z])=>[(x-1445)*.296,(z-396)*.296]),[.863,1.06,1.2]);
    }
  }
  for(let i=1;i<walk.length;i++)edge(walk[i-1],walk[i]);
  const left=t=>[w,w+kerb].map(u=>p(u,leftEnd*t));
  for(let j=14;j>0;j--)edge(left(j/14),left((j-1)/14));
}
function fittings(W,{floor,pt,piece,front,line,bottom}){
  const {cyl,walls}=W,post=2.522,d=-.988,h=floor(post,d);
  const yellow='#dcaf2e',black='#393631',white='#f2ebe0';
  piece(post,d,h-.008,.193,.277,.068,'#807b73');
  cyl('metal',...pt(post,d,h+.06),.046,.855,black,8);
  for(const i of [1,3])cyl('metal',...pt(post,d,h+.06+i*.171),.05,.171,yellow,8);
  walls.push([...p(post-.09,d),...p(post+.09,d)]);
  // A short pale chain to the left. Keep it away from the street.
  const end=-6.48;
  const low=floor(w,end)+.097;
  const link=t=>[post+(w-post)*t,d+(end-d)*t,h+.713+(low-h-.713)*t-.043*Math.sin(Math.PI*t)];
  for(let i=0;i<4;i++)line(link(i/4),link((i+1)/4),.018,white);
  walls.push([...p(post,d),...p(w,end)]);
  // One red disc at the right of a blue panel. Only the white bar
  // can be read reliably in the image.
  const x=-.344,y=bottom+2.982;
  piece(.334,L-.022,y-.258,.532,.037,.511,'#193568');
  const sign=W.buf('plain',...p(x,L)),red=[.399,.034,.024];
  const dot=(a,b)=>sign.v(...pt(x+a,L-.056,y+b),...front,a,b,...red);
  const centre=dot(0,0);
  for(let j=0;j<16;j++){
    const a=j*Math.PI/8;
    dot(.247*Math.cos(a),.247*Math.sin(a));
    sign.tri(centre,centre+(j+1)%16+1,centre+j+1);
  }
  piece(x,L-.073,y-.042,.379,.021,.085,white);
  for(const k of [-1,1])piece(k*(w-.021),L-1.189,bottom+.943,.059,.239,.402,'#33445c');
}

function beds({ground,buf,walls},{floor,top,pt},items){
  // The garden rises to the rails. Keep the hedge level with the wall
  // where the sampled ground falls away behind the entrance.
  const h=buf('hedge',...p(0,L*.5)),shade=[.57,.736,.541];
  for(const k of [-1,1]){
    const u=k*(w+.673),a=floor(k*w,0)+.605;
    const level=d=>a+(top-a)*d/L+.04;
    const corner=(i,d,bottom=false)=>{
      const v=u+k*i*.339;
      return pt(v,d,bottom?ground(...p(v,d))-.307:level(d));
    };
    const quad=(q,n,m,l,reverse)=>h.quad(...(reverse?q.reverse():q),n,
      [[0,0],[0,l],[m,l],[m,0]],shade);
    for(let i=0;i<4;i++){
      const d=L*i/4,D=d+L/4;
      quad([corner(-1,d),corner(-1,D),corner(1,D),corner(1,d)],up,.67,D-d,k<0);
      quad([corner(1,d,true),corner(1,D,true),corner(1,D),corner(1,d)],[k*C,0,-k*S],1.7,D-d,k>0);
    }
    for(const d of [0,L]){
      const sign=d===L?1:-1;
      quad([corner(-1,d,true),corner(-1,d),corner(1,d),corner(1,d,true)],
        [S*sign,0,C*sign],.67,1,k*sign>0);
    }
    for(let j=0;j<13;j++){
      const d=.45+.9*j,[x,z]=p(u,d);
      items.push({x,z,k:2,s:.809,y:level(d)-.1,c:k<0?[.268,.431,.16]:[.41,.59,.18]});
    }
    walls.push([...p(u,0),...p(u,L)]);
  }
  // The group of small trees at the bend.
  for(const [u,d,s] of [[-5.34,4.02,1.086],[-6.913,8.909,.961],[-8.006,11.8,.961]]){
    const [x,z]=p(u,d);
    items.push({x,z,k:0,s});
  }
}
export function southGarage(W,items){
  const shell=garageShell(W,exitPlan,true);
  apron(W,shell);
  footway(W);
  fittings(W,shell);
  beds(W,shell,items);
}
