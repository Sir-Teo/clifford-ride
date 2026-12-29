import {avenueLanding,landingLift} from './avenue-landing.js';
// Southbound 祈福大道. On the existing chord at z=-205, ease into
// the aisle between the two surviving parking rows. The last point
// is the next surveyed node west on the roundabout, road 119.
const path=[[-153.8+6.5*38.4/284.2,-205],[-153.1,-200],[-154.4,-187],
  [-155.2,-176],[-155.4,-168],[-155.4,15],[-155.6,26],[-156.4,43.5]];
const rows=[[-1632,-120],[-1476,115],[-1372,-115]];
// 2.9 m pitch in the source data. Leave the two pedestrian approaches
// open and a broader vehicle connection between the median heads.
const places=[];
for(const [x,a] of rows)for(let z=-2043;z<=105;z+=29){
  if(x===-1476&&z< -1880||x!==-1632&&z> -1060&&z< -860||z> -90&&z<10)continue;
  // Positive z was rounded down one decimetre in the export.
  places.push([x,z>0?z-1:z,a]);
}

export function avenueApproach(data){
  const lane=data.roads?.[7],circle=data.roads?.[119];
  if(!data.items||lane?.[1]!==7.6||lane[5]?.join()!=='-1550,-5757,-1538,-2434,-1473,408'||
    data.roads[8]?.[5]?.join()!=='-1272,414,-1283,194,-1308,-5784'||
    circle?.[5]?.slice(0,6).join()!=='-1372,400,-1473,408,-1564,435')return data;
  const free=new Set(places),moved=new Map(),waiting=[];
  for(const item of data.items){
    const [x,z,k,a]=item;
    if(z< -2060||z>345||x< -1668||x> -1330)continue;
    if(k===4){
      const bay=places.find(([u,v])=>x===u&&z===v);
      if(bay){
        free.delete(bay);
        // Give the northbound through lane three more decimetres.
        if(x===-1372)moved.set(item,[-1375,z,k,a]);
      }
      else waiting.push(item);
      continue;
    }
    // The exported western tree and lamp line followed the old road
    // edge through the new running lane. Keep their ordering and scale.
    if((k===0||k===2)&&x< -1450)
      moved.set(item,[Math.round(10*left(z/10))-(k===2?9:23),z,k,a]);
    else if(k===3&&x< -1400){
      const X=z===-1436?-166.74:z===-1758?-144.1:centre(z/10)+(x< -1500?-4.2:4.2);
      moved.set(item,[Math.round(X*10),z,k,a]);
    }
    // Centre the lamp on the vacant stall axis at the road edge.
    else if(k===3&&z===-1665)moved.set(item,[x,-1707,k,a]);
    else if(k===1&&x< -1500)moved.set(item,[-1695,z,k,a]);
    else if(k===1&&z> -1050&&z< -880)moved.set(item,[x,z< -960?-1066:-842,k,a]);
    else if(k===1&&z>130)moved.set(item,[z<200?-1441:-1425,120,k,a]);
  }
  if(waiting.length>free.size)return data;
  for(const item of waiting){
    const [x,z]=item;
    const score=([u,v])=>Math.abs(x-u)+Math.abs(z-v);
    const place=[...free].sort((a,b)=>score(a)-score(b))[0];
    const [u,v,a]=place;
    moved.set(item,[u===-1372?-1375:u,v,4,a]);
    free.delete(place);
  }
  // Stagger the replanted line around trunks at the back of the verge.
  const garden=[];
  for(const item of data.items){
    const [x,z,k]=item;
    if(k<4&&x< -1668&&x> -1710&&z>=-2060&&z<=370)garden.push(item);
  }
  for(const p of moved.values()){
    if(p[2]===4||p[0]> -1669)continue;
    while(garden.some(([x,z])=>(x-p[0])**2+(z-p[1])**2<64))p[0]-=9;
    garden.push(p);
  }
  const line=lane[5].slice(0,4).concat(path.flatMap(([x,z])=>[10*x,10*z]));
  const roads=data.roads.slice();
  roads[7]=[...lane.slice(0,5),line];
  return {...data,roads,items:data.items.map(t=>moved.get(t)??t),avenueApproach:true};
}

const apron=.137,up=[0,1,0],west=-166.4;
const islands=[[-205.9,-104.1],[-89.6,-4.28],[-1.27,16]];
function centre(z){
  let i=1;
  while(i<path.length-1&&z>path[i][1])i++;
  const [x,a]=path[i-1],[X,b]=path[i];
  return x+(X-x)*(z-a)/(b-a);
}
const left=z=>west-.37*Math.max(0,z-18);
const right=z=>-133.45+.055*Math.max(0,z-18);
export function avenueCut(x,z,id){
  return z>=-206&&z<=22.5&&(id===7||id===8&&x< -130);
}
export function avenueLift(x,z){
  if(z>22.5)return landingLift(x,z);
  if(z< -206||x<left(z)||x>right(z)||Math.abs(x-centre(z))<3.8)return 0;
  return apron;
}

function panel(W,m,a,b,c,d,h,tint){
  const P=([x,z])=>[x,W.ground(x,z)+h,z];
  W.buf(m,...a).quad(P(a),P(b),P(c),P(d),up,[a,b,c,d].map(([x,z])=>[x*.21,z*.21]),tint);
}
function paving(W){
  // Tie the parking apron, open median crossover and roundabout flare
  // together. Tuck both edges just below the existing carriageways.
  for(const [A,B,n] of [[left,z=>centre(z)-3.64,6],[z=>centre(z)+3.64,right,14]]){
    const point=(z,i)=>[A(z)+(B(z)-A(z))*i/n,z];
    for(let z=-206;z<22.5;z++){
      const next=Math.min(z+1,22.5);
      for(let i=0;i<n;i++)
        panel(W,'lane',point(z,i),point(next,i),point(next,i+1),point(z,i+1),apron,[.805,.79,.756]);
    }
  }
  for(const [u,v,a] of places){
    const x=u===-1372?-137.5:u/10,z=v/10,lean=1/Math.tan(a/100);
    const point=(t,h)=>[x+t,z+h+lean*t];
    for(const d of [-1.45,1.45]){
      if(z+d< -204.75||d>0&&places.some(([q,r])=>q===u&&r>v&&r-v<=29))continue;
      for(let i=-2.5;i<2.5;i+=1)
        panel(W,'paint',point(i,d-.05),point(i,d+.05),point(i+1,d+.05),point(i+1,d-.05),
          apron+.008,[.83,.819,.786]);
    }
  }
  // Yellow bars just before the rubber modules on both carriageways.
  for(const [a,b] of [[-166,-144.9],[-139.9,-123.4]]){
    for(let x=a;x+.39<=b;x+=.82)for(let i=0;i<3;i++){
      const z=-4+.8*i;
      const lane=Math.abs(x+.195+155.4)<3.8||x> -134;
      panel(W,'plain',[x,z],[x,z+.8],[x+.39,z+.8],[x+.39,z],lane?.166:.148,[.87,.48,.043]);
    }
  }
}

function median(W,a,b){
  // Rounded granite noses and two low bands of clipped foliage around
  // the existing palms. Leave the walk and vehicle opening unblocked.
  const x=-142.48,w=2.24;
  const course=[[a,.2],[a+.12,1],[a+.45,1.73],[a+1.1,2.13],[a+1.8,w]];
  for(let z=a+3;z<b-2;z+=1.5)course.push([z,w]);
  course.push([b-1.8,w],[b-1.1,2.13],[b-.45,1.73],[b-.12,1],[b,.2]);
  for(let i=1;i<course.length;i++){
    const [z,l]=course[i-1],[Z,L]=course[i];
    const stone=[.42,.4,.368],green=[.73,.94,.61],red=[1.38,.125,.31];
    const p=(u,v,y)=>[u,W.ground(u,v)+y,v];
    // Low green border in front of the taller burgundy bed on the
    // north island. Ease the shoulder back to zero at both curved ends.
    const inset=(u,v)=>a===islands[0][0]?(u-x)*Math.min(1,(v-a)/2,(b-v)/2)*.19:0;
    const crown=v=>a===islands[0][0]?.81+.06*Math.sin(v*5):.81;
    const face=(u,v,U,V)=>{
      const dx=U-u,dz=V-v,d=Math.hypot(dx,dz);
      W.walls.push([u,v,U,V]);
      const r=u-inset(u,v),R=U-inset(U,V);
      if(r!==u||R!==U)panel(W,'hedge',[u,v],[U,V],[R,V],[r,v],.56,green);
      for(const [mat,y,Y,c,L,H] of [['plain',.036,.31,stone,u,U],['hedge',.31,.56,green,u,U],
        ['hedge',.56,0,red,r,R]])
        W.buf(mat,u,v).quad(p(L,v,y),p(H,V,y),p(H,V,Y||crown(V)),p(L,v,Y||crown(v)),[-dz/d,0,dx/d],
          [[0,0],[d,0],[d,.32],[0,.32]],c);
    };
    face(x-l,z,x-L,Z);face(x+L,Z,x+l,z);
    if(i===1)face(x+l,z,x-l,z);
    if(i===course.length-1)face(x-L,Z,x+L,Z);
    const top=[[x-l,z],[x-L,Z],[x+L,Z],[x+l,z]].map(([u,v])=>[u-inset(u,v),v]);
    W.buf('hedge',x-l,z).quad(...top.map(([u,v])=>p(u,v,crown(v))),up,top.map(([u,v])=>[u*.21,v*.21]),red);
  }
}

// The delivery scooter occupies the open stall behind the shifted
// lamp. Use the same model and wheel fit as the other parked scooters.
export function avenueMoped(){
  return {x:-138.4,z:-169.1,s:-1.15,k:5,fitTyres:true,c:[.024,.031,.039]};
}

function rearBox(W){
  const {x,z,s}=avenueMoped(),c=Math.cos(s),d=Math.sin(s),y=W.ground(x,z)+apron;
  const block=(u,h,w,t,l,col)=>W.box('plain',x+c*u-d*.61,y+h,z-d*u-c*.61,w,t,l,col,s);
  for(const side of [-.12,.12])block(side,.56,.028,.23,.03,'#474849');
  block(0,.766,.49,.043,.41,'#353939');
  block(0,.809,.46,.27,.39,'#e2c559');
  block(0,1.025,.471,.075,.405,'#4c9071');
  block(0,1.1,.49,.04,.423,'#3a5350');
}

export function avenueStreet(W){
  paving(W);
  avenueLanding(W);
  rearBox(W);
  for(const [a,b] of islands)median(W,a,b);
}
