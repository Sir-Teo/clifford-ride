// The three inward-facing entrance gardens before the southern gate.
// Coordinates in the frame of each 22 m front. See docs/horizon-south.md.
import {outlets,clay,slate} from './horizon-brick.js';
import {wallSeed} from './architecture.js';
import {segmentDistance} from './navigation.js';
import {cuiyiHydrant} from './cuiyi-east.js';

const faces=[
  [1153,'5座',6,1290.6,400.4,1311.4,407.8],
  [1151,'6座',9,1326.4,413.1,1347.2,420.6],
  [1152,'7座',6,1362.3,425.9,1383.1,433.4]
];
export function southLobby(name,p,bi){
  if(p.length!==16)return -1;
  for(const [id,n,k,x,z,X,Z] of faces)
    if((bi===undefined||id===bi)&&name===n&&p[k][0]===x&&p[k][1]===z&&
      p[k+1][0]===X&&p[k+1][1]===Z)return k;
  return -1;
}

const front=(e,u,d)=>[e.x+e.dx*u-e.dz*d,e.z+e.dz*u+e.dx*d];
const point=(e,u,h,d)=>[e.x+e.dx*u-e.dz*d,h,e.z+e.dz*u+e.dx*d];
const ivory=[.79,.79,.741],shadow=[.387,.361,.314],dark=[.053,.067,.065];
const rail=[.649,.662,.631],glass=[.145,.207,.223];
const room=[[.002,.002],[.246,.002],[.246,.246],[.002,.246]];

// The mouths of each garden path line up with the open colonnade.
// The brick path from 5 to 6 and stone path from 6 to 7 each have
// a smaller branch to the street beside a hydrant.
export function southPaths(e,r){
  const kerb=u=>{
    let a=0,b=16;
    for(let i=0;i<17;i++){
      const d=(a+b)*.5,p=front(e,u,d);
      if(r.p.some((q,j)=>j&&segmentDistance(...p,q,r.p[j-1])<r.w*.5+.13))b=d;
      else a=d;
    }
    return a;
  };
  const parts=[];
  function strip(a,b,d,end,brick=false){
    const n=Math.ceil((b-a)/.85);
    const edge=Array.from({length:n+1},(_,i)=>end??kerb(a+(b-a)*i/n));
    parts.push({a,b,d,edge,brick});
  }
  if(e.south===5){
    strip(-9.586,-7.93,0,undefined,true);
    strip(-14.328,-9.586,1.088,2.518,true);
    strip(-14.328,-12.898,-8.685,1.088,true);
  }
  if(e.south===7){
    strip(7.939,9.612,0);
    strip(3.64,7.939,3.62,5.274);
    strip(9.612,13.166,3.62,5.274);
    strip(11.632,13.166,-1.233,3.62);
  }else{
    const brick=e.south===5;
    strip(7.95,9.612,0,undefined,brick);
    strip(9.612,28.476,.971,2.511,brick);
    strip(28.476,30.148,0,undefined,brick);
    strip(18.041,19.604,2.511,undefined,brick);
  }
  return parts;
}
function end(p,u){
  const k=(u-p.a)*(p.edge.length-1)/(p.b-p.a);
  const i=Math.min(p.edge.length-2,Math.max(0,Math.floor(k)));
  return p.edge[i]+(p.edge[i+1]-p.edge[i])*(k-i);
}
export function southClears(e,u,d){
  if(e.south===5&&u> -20.69&&u< -10.44&&d> -11.3&&d<4.341)return true;
  return e.paths.some(p=>u>=p.a-.84&&u<=p.b+.84&&d>p.d-.5&&d<=end(p,u)+.41);
}
export function southLift(e,x,z){
  const u=(x-e.x)*e.dx+(z-e.z)*e.dz,d=(z-e.z)*e.dx-(x-e.x)*e.dz;
  return e.paths.some(p=>u>=p.a&&u<=p.b&&d>=p.d&&d<=end(p,u))?.067:0;
}

// Centred, bowed loggias share a white divider. Flanking pairs of
// narrower windows have diagonal returns. Use the existing room atlas
// and the surveyed floor count on the entire front of each tower.
function balconies({buf,box},e){
  const lo=e.base,half=e.length*.5,P=(u,h,d)=>point(e,u,lo+h,d);
  const wall=buf('plain',e.x,e.z),pane=buf('dquPane',e.x,e.z),guard=buf('foyer',e.x,e.z);
  const uv=(w,h)=>[[0,0],[w,0],[w,h],[0,h]];
  function panel(a,b,d,D,y,Y,c,m=wall,id){
    const A=P(a,y,d),B=P(b,y,D),L=Math.hypot(b-a,D-d);
    m.quad(A,B,P(b,Y,D),P(a,Y,d),[(A[2]-B[2])/L,0,(B[0]-A[0])/L],
      m===pane?room:uv(L/(m===guard?1.21:3),(Y-y)/(m===guard?1:3)),c,id);
  }
  function slab(a,b,d,D,y,up){
    const q=[P(a,y,0),P(a,y,d),P(b,y,D),P(b,y,0)];
    if(!up)q.reverse();
    wall.quad(...q,[0,up?1:-1,0],uv((b-a)/3,(d+D)/6),up?ivory:shadow);
  }
  const yaw=Math.atan2(-e.dz,e.dx);
  panel(-half,half,0,0,6.2,54.1,ivory);
  box('plain',...P(0,6.08,1.088),.218,46.67,2.174,'#eeeee8',yaw);
  const rim=u=>2.336-.0378*u*u;
  const id=(f,u)=>wallSeed(faces[e.south-5][0],e.edge,20*f+u);
  for(let f=2;f<17;f++){
    const y=3.1*f;
    for(const s of [-1,1]){
      const a=s*1.984;
      panel(a-1.864,a+1.864,.022,.022,y+.13,y+2.785,glass,pane,id(f,s));
      panel(a-.042,a+.042,.026,.026,y+.13,y+2.785,dark);
      const u=s*4.19;
      panel(u,u,s>0?rim(u):.02,s>0?.02:rim(u),y+.12,y+1.112,rail,guard);
      for(const k of [5.798,9.153]){
        const x=k*s,outline=[[-1.227,0],[-.808,.682],[.808,.682],[1.227,0]];
        const seed=id(f,Math.round(x));
        for(let j=0;j<3;j++){
          const [l,d]=outline[j],[r,D]=outline[j+1];
          panel(x+l,x+r,d,D,y-.167,y+.739,ivory);
          panel(x+l,x+r,d,D,y+.739,y+2.933,j===1?glass:[.096,.157,.161],pane,seed);
          if(f===2)slab(x+l,x+r,d,D,y-.167,false);
          if(f===16){
            panel(x+l,x+r,d,D,y+2.933,y+3.172,ivory);
            slab(x+l,x+r,d,D,y+3.172,true);
          }
        }
      }
    }
    for(let j=0;j<4;j++){
      const a=(j-2)*2.095,b=a+2.095,d=rim(a),D=rim(b);
      panel(a,b,d,D,y-.166,y+.122,ivory);
      slab(a,b,d,D,y-.166,false);
      slab(a,b,d,D,y+.122,true);
      panel(a,b,d-.051,D-.051,y+.119,y+1.085,rail,guard);
      panel(a,b,d-.043,D-.043,y+1.083,y+1.145,dark);
      if(f===16){
        panel(a,b,d,D,y+2.932,y+3.149,ivory);
        slab(a,b,d,D,y+2.932,false);
        slab(a,b,d,D,y+3.149,true);
      }
    }
  }
}

export function southCourt(W,e,items,scooters){
  const {ground,buf,lin,box,cyl,walls}=W,n=e.south;
  const plan=(u,d)=>front(e,u,d),at=(u,d)=>ground(...plan(u,d));
  const P=(u,y,d)=>point(e,u,y,d),angle=Math.atan2(-e.dz,e.dx);
  balconies(W,e);
  // Cast circular bosses cut across each radial fanlight.
  const detail=buf('metal',e.x,e.z),height=e.y+.327+3.386;
  for(const s of [-1,1])for(let j=0;j<16;j++){
    const pt=(t,r)=>P(1.883*s+Math.cos(t*Math.PI/8)*r,height+Math.sin(t*Math.PI/8)*r,.158);
    detail.quad(pt(j,.524),pt(j,.57),pt(j+1,.57),pt(j+1,.524),[-e.dz,0,e.dx],
      [[0,0],[0,1],[1,1],[1,0]],dark);
  }

  // A separate blue plate sits just below the horizontal stone joint.
  // None of its lettering is clear in the views from the street.
  const band=(w,h,H,d,c)=>{
    const y=e.y+.327+h;
    detail.quad(P(-w,y,d),P(w,y,d),P(w,y+H,d),P(-w,y+H,d),
      [-e.dz,0,e.dx],[[0,0],[1,0],[1,1],[0,1]],lin(c));
  };
  for(const h of [1.792,2.626])band(.74,h,.016,.009,'#8b7862');
  band(.165,1.636,.131,.022,'#21396b');

  const tile=buf('plain',e.x,e.z);
  for(const p of e.paths){
    const steps=Math.ceil((Math.max(...p.edge)-p.d)/.77),cols=p.edge.length-1;
    // Course along each edge of the brick paths in the 5–6 court.
    // Stop it at the three outlets, keeping the original kerb grade.
    if(p.brick){
      const cross=p.a===9.612,link=p.b===-9.586;
      const grid=(a,b,n,extra)=>[...Array.from({length:n+1},(_,j)=>a+(b-a)*j/n),...extra].sort((x,y)=>x-y);
      const [l,L,r,R]=outlets;
      const U=grid(p.a,p.b,cols,cross?[...outlets,18.041,19.604]:link?[-12.898]:[p.a+.116,p.b-.116]);
      const F=grid(0,1,steps,cross?[.116/1.54,1-.116/1.54]:link?[.116/1.43,1-.116/1.43]:[]);
      const pt=(u,f)=>{
        const d=p.d+(end(p,u)-p.d)*f;
        return P(u,at(u,d)+.067,d);
      };
      let prev=F.map(f=>pt(U[0],f));
      for(let i=1;i<U.length;i++){
        const u=U[i-1],v=U[i],next=F.map(f=>pt(v,f));
        for(let j=1;j<F.length;j++){
          const border=link?j===F.length-1||j===1&&u>=-12.898:cross?j===1&&(v<=l||u>=L&&v<=r||u>=R)||
            j===F.length-1&&(v<=18.041||u>=19.604):i===1||i===U.length-1;
          const pts=[prev[j-1],prev[j],next[j],next[j-1]];
          tile.quad(...pts,[0,1,0],pts.map(([x,,z])=>[x*.517,z*.517]),
            border?slate:clay[(i+j)%2]);
        }
        prev=next;
      }
      continue;
    }
    function row(i){
      const u=p.a+(p.b-p.a)*i/cols;
      return Array.from({length:steps+1},(_,j)=>{
        const d=p.d+(p.edge[i]-p.d)*j/steps;
        return P(u,at(u,d)+.067,d);
      });
    }
    let prev=row(0);
    for(let i=0;i<cols;i++){
      const next=row(i+1);
      for(let j=0;j<steps;j++){
        const pts=[prev[j],next[j],next[j+1],prev[j+1]];
        const c=(i+j)%3?'#c7bfa8':'#b6b29d';
        tile.quad(...pts,[0,1,0],pts.map(([x,,z])=>[x*.517,z*.517]),lin(c));
      }
      prev=next;
    }
  }
  const plant=(u,d,k,s)=>{
    const [x,z]=plan(u,d);
    items.push({x,z,k,s,stretch:1.02,azimuth:u*.63,...k===2?{c:[.49,.694,.214]}:{}});
  };
  const scooter=(u,d,turn,c)=>{
    const [x,z]=plan(u,d);
    scooters.push({x,z,k:5,s:angle+turn,lift:.067,c});
  };
  for(const s of [-1,1]){
    if(n!==6||s>0)plant(5.292*s,1.588,1,n===7?.676:.82);
    for(let j=0;j<4;j++)plant((5.043+j*.681)*s,n===5&&s>0?2.464:2.137,2,.683);
  }
  if(n<7){
    const h=n===5?3.072:4.053;
    plant(13.28,-1.147,0,.84);
    if(n===6)plant(25.431,-3.061,0,.84);
    else plant(23.63,-1.147,0,.84);
    for(let i=0;i<(n===5?8:10);i++)plant(10.328+i*.775,3.331,2,.684);
    for(let i=n===5?3:0;i<10;i++)plant(20.939+i*.747,h,2,.703);
    const [x,z]=plan(21.025,n===5?2.717:5.266);
    cuiyiHydrant({ground,cyl,box,solid:(x,z,w)=>walls.push([x-w/2,z,x+w/2,z])},x,z);
  }
  if(n===5){
    scooter(2.285,2.912,-.821,[.71,.121,.09]);
    plant(-13.67,3.14,0,.83);
    for(let i=0;i<6;i++)plant(-13.72+i*.651,3.132,2,.774);
  }else if(n===7){
    plant(-5.917,6.524,0,.912);
    plant(6.417,6.871,0,.892);
    for(let i=0;i<4;i++)plant(10.78+1.021*i,6.513,2,.925);
    scooter(2.021,3.015,.149,[.44,.032,.027]);
    scooter(-2.247,2.956,.38,[.037,.062,.104]);
    scooter(4.773,4.448,1.245,[.726,.674,.55]);
    const [x,z]=plan(10.441,7.342),y=ground(x,z);
    box('metal',x,y-.061,z,.171,.572,.171,'#252a24',angle);
    box('shoreLens',x,y+.514,z,.15,.143,.15,'#ece7ce',angle);
    box('metal',x,y+.657,z,.219,.059,.219,'#252a24',angle);
    walls.push([x-.094,z,x+.094,z]);
  }
}
