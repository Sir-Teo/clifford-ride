// Public footway between the end of path 475 and the 晓峰园 approach.
// The two white cabins visible from the bend are different structures.
// Only the one by the villa fence is placed here.
import {kornvillePanel} from './kangyi-stone.js';
import {hydrant} from './lakeview-verges.js';

const cx=-515.55,cz=825,r=15,half=1.1,mid=cx+r,L=mid-half,R=mid+half;
const mix=(x,a,b)=>Math.max(0,Math.min(1,(x-a)/(b-a)));
const east=x=>.086+.178*mix(x,-502.65,-497.98);
const south=z=>.13+.134*mix(z,841.1,843.7);
function height(x,z){
  if(z<777)return .13+(east(x)-.13)*mix(z,777,774);
  return south(z);
}

export function bendHeight(x,z){
  if(z<769.68||z>843.87||x<cx-half||x> -495.81)return 0;
  // The mapped 8 cm footpath continues under the public 26 cm walk.
  // Match its visible top through that overlap, avoiding a hidden step.
  if(z<=774&&x>=-502.65)return x> -497.82 ? .26:east(x);
  if(z<=cz)return x>=L&&x<=R?height(x,z):0;
  if(x<=cx+half&&z>=cz+r-half)return south(z);
  return x>=cx&&Math.abs(Math.hypot(x-cx,z-cz)-r)<=half ? .13:0;
}

// Leave a full route through the formerly overgrown shoulder. Separate
// the trunks and shrubs but retain their counts and their draw order.
const moves=new Map([
  [-5022,[-5051,8258]],[-5035,[-5048,8077]],[-5042,[-5085,8337]],
  [-5106,[-5119,8356]],[-5123,[-5191,8426]]
]);
export function bendPlant(t){
  const [x,z,k,s]=t;
  if(z<7570||z>8440||k>2||x< -5200||x> -4960)return t;
  if(k!==2&&moves.has(x))return [...moves.get(x),k,s];
  if(k===0&&x===-4983&&z===7738)return [-5056,7764,k,s];
  if(k===2&&x===-4972&&z===8355)return [-5011,8355,k,s];
  if(k===2&&x===-4994&&z<=7664)return [-5020,z,k,s];
  if(k===2&&z===7748)return [-5050,7748,k,s];
  if(k===2&&z>=7818&&z<=8243&&x>=-4993&&x<=-4992)return [-4986,z,k,Math.min(84,s)];
  if(k===2&&z===8422&&x===-5148)return [-5185,8417,k,s];
  return t;
}

export function bendFloor({ground,buf}){
  const stone=[.46,.366,.292],brick=[.448,.274,.226],sill=[.38,.34,.302];
  const p=(x,z)=>[x,ground(x,z)+height(x,z),z];
  const face=(a,b,c,d,col,n=[0,1,0])=>buf('pave',a[0],a[2]).quad(a,b,c,d,n,
    [a,b,c,d].map(([x,,z])=>[x*.58,z*.58]),col);
  const edge=(a,b)=>{
    const u=a[2]-b[2],v=b[0]-a[0],m=Math.hypot(u,v);
    const low=([x,y,z])=>[x,y-.31,z];
    face(a,low(a),low(b),b,sill,[u/m,0,v/m]);
  };
  const strip=(a,b,c,d,col)=>{
    face(a,b,c,d,col);
    edge(a,b);edge(c,d);
  };
  const landing=[-502.65,L,mid,R,-497.98,-497.82];
  for(let i=1;i<landing.length;i++){
    const a=landing[i-1],b=landing[i];
    for(const [t,z] of [[769.68,771.72],[771.72,774]]){
      face(p(a,t),p(a,z),p(b,z),p(b,t),stone);
      if(t===769.68)edge(p(b,t),p(a,t));
      if(z===774&&(a>=R||b<=L))edge(p(a,z),p(b,z));
    }
  }
  for(let z=774;z<cz;){
    const next=z+(z<777 ? .5:1.5);
    strip(p(L,z),p(L,next),p(R,next),p(R,z),brick);
    z=next;
  }
  const rim=(i,d)=>p(cx+(r+d)*Math.cos(i*Math.PI/36),cz+(r+d)*Math.sin(i*Math.PI/36));
  for(let i=0;i<18;i++){
    const a=rim(i,-half),b=rim(i+1,-half),d=rim(i,half),c=rim(i+1,half);
    face(a,b,c,d,brick);edge(a,b);
    edge(i<17?c:p(cx+half,cz+r+half),d);
  }
  for(const [a,b] of [[838.9,841.1],[841.1,842.1],[842.1,843.87]]){
    const x=cx-half,X=a===838.9?cx:cx+half;
    face(p(x,a),p(x,b),p(X,b),p(X,a),brick);
    edge(p(x,a),p(x,b));
    if(a<840)edge(p(X,a),p(x,a));
    if(a>840)edge(p(X,b),p(X,a));
  }
}

export function bendGarden(W){
  const {ground,box,solid,cyl}=W;
  for(let i=1;i<=4;i++)kornvillePanel(W,-502.74,753.57+3.9*i,0,3.9);
  hydrant(W,-500.74,765.3,.01);
  const x=-503.02,z=775.51,y=ground(x,z),white='#ede8d9',sand='#c4b9a5';
  const part=(u,h,v,w,H,d,c=white)=>box('plain',x+u,y+h,z+v,w,H,d,c);
  part(0,-.25,0,1.86,.43,1.84,sand);
  part(0,.18,0,1.68,2.36,1.66);
  part(0,2.54,0,1.92,.093,1.84,sand);
  part(0,2.633,0,1.87,.091,1.81);
  const front=W.buf('plain',x,z);
  for(const s of [-1,1]){
    // Two inset panels below the paired panes, visible from both ends.
    // Keep the clipped corners open to the dark reveal behind them.
    const strip=(u,h,H,a,b,col,v=.882)=>{
      const q=[[u-a,h],[u+a,h],[u+b,H],[u-b,H]];
      if(s<0)q.reverse();
      front.quad(...q.map(([i,j])=>[x+i,y+j,z+s*v]),[0,0,s],q,col);
    };
    part(0,.275,s*.842,1.313,1.998,.057,sand);
    for(const h of [.31,.706]){
      strip(0,h,h+.053,.524,.575,[.85,.81,.72]);
      strip(0,h+.053,h+.306,.575,.575,[.737,.71,.63]);
      strip(0,h+.306,h+.36,.575,.524,[.53,.493,.426]);
    }
    part(0,1.116,s*.871,1.145,1.1,.035,'#b8beb7');
    for(const u of [-.265,.265])strip(u,1.18,2.148,.227,.227,[.047,.074,.073],.896);
    part(0,2.29,s*.834,.49,.18,.033,'#963b32');
    part(.842,1.06,s*.288,.033,1.18,.51,'#465453');
  }
  solid(x,z,1.84,1.84);
  // Dark bins at the two openings. Both are outside the turning line.
  for(const [a,b] of [[-498.48,769.03],[-517.69,842.04]]){
    const h=ground(a,b);
    cyl('metal',a,h-.086,b,.206,.748,'#394244',9);
    cyl('metal',a,h+.656,b,.301,.171,'#697379',9,.05);
    solid(a,b,.492,.492);
  }
  // The low border changes direction with the paving. Preserve the gap
  // at the landing and the existing line of separately planted shrubs.
  let last;
  for(let i=-32;i<=17;i++){
    const q=i<0?[-498.58,cz+1.48*i]:[cx+16.97*Math.cos(i*Math.PI/36),cz+16.97*Math.sin(i*Math.PI/36)];
    if(last&&i!==-4){
      const [u,v]=last,[U,V]=q,a=(u+U)/2,b=(v+V)/2;
      box('hedge',a,ground(a,b)-.188,b,Math.hypot(U-u,V-v)+.044,.572,.725,[.946,1.165,.55],Math.atan2(v-V,U-u));
    }
    last=q;
  }
}
