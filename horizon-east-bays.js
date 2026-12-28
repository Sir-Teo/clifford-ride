// Parallel parking opposite the halls at 8 and 9, inside both gates.
// The bend shares the pergola frame. Here positive t points away from
// the towers towards the outer tree line. See docs/horizon-east-bays.md.
import {verge} from './horizon-pergola-plan.js';
import {inlet} from './road-wear.js';

export const eastPoint=(s,t)=>verge.frame.point(s,-t);
const marks=[409.94,415.54,421.27,426.78,432.54,438.24,445.13,451.48,
  457.21,462.88,468.57,474.21,479.86,485.43,490.94,496.49,501.87,506.99];
export const east={...verge,point:eastPoint,rows:[[marks[0],marks.at(-1),marks]]};
export function eastStation(x,z){
  if(x<1417||x>1490||z<351||z>436)return;
  const p=verge.frame.station(x,z,-5.72,-1.65);
  if(p&&p[0]>=409&&p[0]<=507)return [p[0],-p[1]];
}

const grey=[.211,.279,.332],silver=[.484,.526,.557],black=[.017,.022,.027];
const white=[.822,.838,.854],red=[.457,.021,.018],wine=[.077,.021,.018];
// In order from the south. Leave room between the hatchback and
// the red crossover for the pair of bins on the concrete covers.
export const eastPlaces=[
  [412.78,grey,0],[418.39,silver,0],[424.02,[.021,.046,.106],6],
  [429.63,white,3],[435.36,[.321,.018,.022],0],[441.11,[.019,.033,.058],2],
  [448.62,red,1],[454.35,black,1],[460.04,white,1],[465.76,white,1],
  [471.42,white,1],[477.08,[.289,.242,.214],0],[482.65,[.018,.032,.05],1],
  [488.21,black,1],[493.79,wine,1],[499.2,white,0],[504.41,wine,1]
];

export function clearedStation(x,z){
  const p=eastStation(x,z);
  return p&&p[1]<5.33?p[0]:null;
}

// Keep the original item slots. Replace the palms in the stalls with
// broadleaf trees directly behind the raised kerb.
export function eastTree(x,z){
  const s=clearedStation(x,z);
  if(s==null)return;
  const [X,Z]=eastPoint(s,5.449);
  return [Math.round(X*10),Math.round(Z*10),0,97+Math.round(9*Math.sin(1.47*s))];
}

function covers({buf,ground}){
  const v=(s,t,h)=>{
    const [x,z]=eastPoint(s,t);
    return [x,ground(x,z)+h,z];
  };
  const up=[0,1,0],uv=[[0,0],[0,1],[1,1],[1,0]];
  const face=(a,b,d,D,h,c)=>{
    const m=buf('plain',...eastPoint(a,d));
    m.quad(v(a,d,h),v(a,D,h),v(b,D,h),v(b,d,h),up,uv,c);
  };
  // Long covers at the foot of the kerb. Fade the line running
  // under the doors and keep the brighter end marks above it.
  const cuts=[...marks,verge.frame.spans[1].s,verge.frame.spans[2].s].sort((a,b)=>a-b);
  for(let j=1;j<cuts.length;j++){
    const a=cuts[j-1],b=cuts[j],n=Math.ceil((b-a)/.466);
    for(let i=0;i<n;i++){
      const s=a+(b-a)*i/n,S=a+(b-a)*(i+1)/n;
      const g=.352+.029*Math.sin(7.163*s);
      face(s+.009,S-.009,4.062,5.084,.151,[g,g-.011,g-.022]);
      if((j+3*i)%9)face(s,S,2.498,2.543,.151,[.498,.487,.446]);
    }
  }
  const plate=[[-.425,-.275],[-.425,.275],[.425,.275],[.425,-.275]];
  const m=buf('kerb',...eastPoint(415.67,3.052));
  for(const s of [415.32,416.15])
    m.quad(...plate.map(([u,d])=>v(s+u,3.052+.76*d,.164)),up,plate,[1,1,1],inlet);
}

function bin({ground,solid,box},s,c,lid,tag,bag=false){
  const [x,z]=eastPoint(s,4.731),[X,Z]=eastPoint(s+.1,4.731);
  const a=Math.atan2(z-Z,X-x),y=ground(x,z)+.152;
  const part=(u,t,h,w,d,H,col)=>{
    const [x,z]=eastPoint(s+u,4.731+t);
    box('plain',x,y+h,z,w,H,d,col,a);
  };
  solid(x,z,.543,.497,a);
  part(0,0,-.011,.482,.451,.783,c);
  part(0,0,.772,.561,.511,.065,lid);
  part(0,.013,.837,.461,.401,.034,lid);
  part(0,-.121,.871,.245,.064,.024,c);
  part(0,-.232,.357,.317,.017,.298,'#ded9ce');
  part(0,-.245,.593,.317,.011,.062,tag);
  part(0,-.245,.368,.261,.011,.04,'#aa4937');
  if(bag){
    part(-.388,.019,-.016,.202,.273,.527,'#c49843');
    part(-.388,.019,.511,.202,.268,.121,'#cc6429');
  }
}

export function eastVerge(W,items){
  covers(W);
  bin(W,444.367,'#166490','#327b9c','#282b31',true);
  bin(W,445.411,'#19497c','#235e9c','#23735e');
  // Fill the wider intervals between the twelve relocated trunks.
  for(const s of [415.34,419.08,422.46,428.88,435.23,438.41,441.73,
    447.85,453.98,460.61,467.34,473.16,479.33,485.73,490.89,496.18,499.37,502.89,506.04]){
    const [x,z]=eastPoint(s,5.436+.028*Math.sin(3*s));
    items.push({x,z,k:0,s:.937+.158*Math.sin(1.122*s)});
  }
  for(let i=0;i<90;i++){
    if(i%13===5||i%7===4)continue;
    const s=410.72+i*1.064,[x,z]=eastPoint(s,5.491);
    items.push({x,z,k:2,s:.46+.07*Math.cos(s*2.7),c:[.204,.397,.115]});
  }
}
