// Poolside fittings. The Ctrip photo shows groups of blue rubber mats
// along the south edge. Ladder and rescue stand locations are inferred.
import {lagoon} from './club-water.js';

const tau=2*Math.PI,deck=33.26,ivory='#fff3d7',steel='#d8e0df';
const uv=[[0,0],[1,0],[1,1],[0,1]];
// Positive u follows the pool lip. Positive d points onto the deck.
function frame(i){
  const [x,z]=lagoon[i],[X,Z]=lagoon[i+1];
  const l=Math.hypot(X-x,Z-z),a=(X-x)/l,b=(Z-z)/l;
  const at=(u,d,h)=>[(x+X)/2+a*u+b*d,deck+h,(z+Z)/2+b*u-a*d];
  const dir=(u,d,h)=>[a*u+b*d,h,b*u-a*d];
  return {at,dir,yaw:Math.atan2(-b,a)};
}

// Each strip has its own split normals and colour, including the four
// contrasting bands around the buoy. Cross-sections close in the index.
function tube(b,m,n,point,colour){
  for(let j=0;j<m;j++){
    const c=colour(j),start=b.nv;
    for(let r=0;r<=1;r++)for(let i=0;i<n;i++){
      const [p,N]=point((j+r)/m,i*tau/n);
      b.v(...p,...N,0,0,...c);
    }
    for(let i=0;i<n;i++){
      const k=start+i,q=start+(i+1)%n;
      b.tri(k,q,k+n,q,q+n,k+n);
    }
  }
}

function ladder({buf,lin,box,cyl},i){
  const {at,dir,yaw}=frame(i);
  const b=buf('metal',...lagoon[i]),c=lin(steel);
  // A pair of 48 mm tubes each with one continuous bend. Start at the
  // submerged rung and finish in a bolted flange outside the coping.
  for(const u of [-.285,.285]){
    tube(b,14,8,(v,t)=>{
      const a=Math.PI*Math.min(1,Math.max(0,(v*14-1)/12));
      const d=.184-.416*Math.cos(a),h=v===0?-.23:v===1?.024:.534+.416*Math.sin(a);
      const N=dir(Math.sin(t),-Math.cos(a)*Math.cos(t),Math.sin(a)*Math.cos(t));
      const p=at(u,d,h);
      return [p.map((x,k)=>x+N[k]*.024),N];
    },()=>c);
    cyl('metal',...at(u,.6,.019),.077,.033,steel,10,.053);
  }
  box('metal',...at(0,-.232,-.054),.57,.039,.156,steel,yaw);
  box('white',...at(0,-.232,-.015),.48,.009,.111,'#405864',yaw);
}

function rescue({buf,lin,box}){
  const {at,dir,yaw}=frame(126),b=buf('white',...lagoon[126]);
  // Backplate and fork with open centre. The ring hangs towards the pool.
  const d=3.04;
  const part=(u,v,h,w,H,D,c)=>box('metal',...at(u,d+v,h),w,H,D,c,yaw);
  part(0,.14,-.017,.542,.062,.419,'#6b7477');
  part(0,.14,.045,.084,.756,.084,steel);
  part(0,.14,.77,.524,.065,.087,steel);
  for(const s of [-1,1]){
    part(s*.217,.14,.77,.05,.61,.053,steel);
    part(s*.217,.033,.77,.053,.048,.205,steel);
    part(s*.217,-.053,.77,.053,.108,.04,'#f3672e');
  }
  const orange=lin('#fc5318'),white=lin(ivory);
  // A slightly flattened cross-section and the grab line passing into
  // each reflective band. The rope bows away from the body between them.
  function ring(rope){
    tube(b,48,rope?4:10,(u,t)=>{
      const a=u*tau,R=rope?.365+.049*Math.sin(2*a)**2:.289;
      const f=R+(rope?.009:.084)*Math.cos(t);
      const p=at(f*Math.sin(a),d+(rope?.009:.069)*Math.sin(t),1.113+f*Math.cos(a));
      return [p,dir(Math.sin(a)*Math.cos(t),Math.sin(t),Math.cos(a)*Math.cos(t))];
    },j=>rope||(j+1)%12<2?white:orange);
  }
  ring(false);ring(true);
}

// Align the rubber to the same curve as the coping, rather than running
// rectangles across its tighter bends. Small pale joints between panels
// break up the elongated blue reflections in the poolside photograph.
function mat({buf,lin},from,until,depth){
  const b=buf('white',...lagoon[from]);
  function corner(i,d,h){
    const [x,z]=lagoon[i],[X,Z]=lagoon[i+1],[a,c]=lagoon[i-1];
    const k=d/Math.hypot(X-a,Z-c);
    return [x+(Z-c)*k,deck+h,z-(X-a)*k];
  }
  for(let i=from;i<until;i++){
    const p=(t,d,h=.027)=>{
      const a=corner(i,d,h),b=corner(i+1,d,h);
      return a.map((x,k)=>x+(b[k]-x)*t);
    };
    const {dir}=frame(i),blue=lin(i%2?'#185ea4':'#1a59a0'),edge=lin('#133d70');
    const left=.395,right=left+depth;
    b.quad(p(.014,left),p(.986,left),p(.986,right),p(.014,right),[0,1,0],uv,blue);
    for(const d of [left,right]){
      const sign=d===left?-1:1;
      b.quad(p(.014,d),p(.986,d),p(.986,d,-.005),p(.014,d,-.005),dir(0,sign,0),uv,edge);
    }
    for(const t of [.014,.986]){
      b.quad(p(t,left),p(t,right),p(t,right,-.005),p(t,left,-.005),dir(t>.5?1:-1,0,0),uv,edge);
    }
  }
}

export function clubCoping(env){
  for(const [a,b,w] of [[15,18,1.58],[99,105,1.96],[111,115,1.59],[122,126,1.58]])
    mat(env,a,b,w);
  for(const i of [16,124])ladder(env,i);
  rescue(env);
}
