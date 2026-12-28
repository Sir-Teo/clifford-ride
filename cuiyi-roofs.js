// 翠怡居, the five-storey paired blocks west of 绿怡东路.
// See docs/cuiyi-roofs.md for the overhead and street views.
import {sixteenCrown,stairCoping} from './cuiyi-crowns.js';
import {ShapeUtils,Vector2} from './lib/three.module.min.js';

// Indices name the first member of each pair. X points east and Z south.
// Small changes in the white areas between releases make the height and
// material of these additions ambiguous. Keep them close to the deck.
const patches=new Map([
  // owner, side, end, finish
  [49,[1,1,'silver']], [44,[1,1,'silver']], [50,[1,1,'cream']],
  [854,[1,-1,'clay']], [850,[1,1,'silver']], [849,[-1,1,'sand']],
  [848,[1,1,'cream']], [57,[1,-1,'cream']], [80,[-1,-1,'sand']],
  [79,[-1,1,'cream']], [87,[1,1,'blue']]
]);
const paint={cream:'#d8d3bc',silver:'#a0aeb2',sand:'#b3a38d',blue:'#6a88a2',clay:'#925e4e'};
const deck=['#766e65','#73736b','#7c786d','#77746b','#827e72','#716f69'];
const worn=new Set([42,854,66,90]);
const up=[0,1,0];
const uv=(w,h)=>[[0,0],[w,0],[w,h],[0,h]];
const at=([x,z],y)=>[x,y,z];
const along=([x,z],[u,v])=>{
  const l=Math.hypot(u-x,v-z);
  return [(u-x)/l,(v-z)/l,l];
};

// Intersect the offset lines at each mitre. The three mapped plan types
// have square corners, rounded to decimetres in the original export.
function inset(p,d){
  return p.map(([x,z],i)=>{
    const [ux,uz]=along(p[(i+p.length-1)%p.length],p[i]);
    const [vx,vz]=along(p[i],p[(i+1)%p.length]);
    const m=d/(1+ux*vx+uz*vz);
    return [x+(uz+vz)*m,z-(ux+vx)*m];
  });
}

function clip(p,axis,limit,sign){
  const out=[];
  for(const [i,a] of p.entries()){
    const b=p[(i+1)%p.length],s=(a[axis]-limit)*sign,t=(b[axis]-limit)*sign;
    if(s>=0)out.push(a);
    if(s*t<0)out.push(a.map((v,k)=>v+(b[k]-v)*s/(s-t)));
  }
  return out;
}

export function cuiyiRoofPlan(bi,p,site){
  if(site?.group!=='cuiyi'||![16,20].includes(p.length))return;
  const xs=p.map(a=>a[0]),zs=p.map(a=>a[1]);
  const left=Math.min(...xs),right=Math.max(...xs),width=right-left;
  const x=(left+right)/2,z=(Math.min(...zs)+Math.max(...zs))/2;
  const wide=p.length===16;
  if(Math.abs(width-(wide?26.6:width<21?19.95:23.15))>.25)return;
  // Only the projecting centre has the low gable. On some north-facing
  // blocks the street chosen for the door lies on the opposite face.
  const edge=wide?site.seams.find(i=>along(p[i],p[(i+1)%p.length])[2]<14):site.frontEdge;
  if(edge===undefined)return;
  const a=p[edge],b=p[(edge+1)%p.length];
  const [dx,dz,length]=along(a,b);
  if(Math.abs(dx)<.985||length<11)return;
  const front=(u,v)=>[(a[0]+b[0])/2+dx*u+dz*v,(a[1]+b[1])/2+dz*u-dx*v];
  const patch=patches.get(bi);
  let cover;
  if(patch){
    const [side,end,finish]=patch;
    const middle=!wide&&width>21?1.33:.98;
    const piece=clip(clip(inset(p,.46),0,x+side*middle,side),1,z+end*.39,end);
    cover={piece,side,end,finish};
  }
  return {x,z,wide,crown:wide?sixteenCrown(a,b):undefined,twin:!wide&&width>21,front,length,dx,dz,cover,edge,rim:inset(p,.23)};
}

export function cuiyiRoof({bi,p,site,Q,top,par,lin,buf,cx,cz,frontOnly=false}){
  const plan=cuiyiRoofPlan(bi,p,site);
  if(!plan)return false;
  const {x,z,wide,twin,front,length,dx,dz,cover,rim}=plan;
  const floor=top+.05,lip=top+par;
  const chalk=lin('#e2dfd4'),cap=lin('#d2cbbb'),inner=lin('#958c7e'),seam=lin('#53504a');
  function slab(ring,y,color,weather=false){
    const start=Q.nv;
    const v=ring.map(([a,b],j)=>{
      // Discolouration follows the joints in the mapped ring. No extra
      // coplanar skin over the concrete, even on the patched roofs.
      const t=weather ? .58+.28*Math.abs(Math.sin(53*bi+17*j)):1;
      const bleach=weather&&worn.has(bi)&&a<x&&j%3!==2 ? .49:0;
      const c=color.map((k,i)=>k*t+(cap[i]-k)*bleach);
      Q.v(a,y,b,0,1,0,a/3,b/3,...c);
      return new Vector2(a,b);
    });
    for(const [a,b,c] of ShapeUtils.triangulateShape(v,[]))Q.tri(start+a,start+b,start+c);
    if(weather){
      // Darken the concrete at the foot of the wall, keeping the inner
      // edge continuous with the shaded vertices of the main surface.
      const edge=Q.nv;
      for(const [a,b] of rim)Q.v(a,y,b,0,1,0,a/3,b/3,...seam);
      for(let i=0;i<rim.length;i++){
        const j=(i+1)%rim.length;
        Q.tri(start+i,start+j,edge+j,edge+j,edge+i,start+i);
      }
    }
  }
  function wall(a,b,y,Y,color,sign=1){
    const [u,v,l]=along(a,b);
    Q.quad(at(a,y),at(b,y),at(b,Y),at(a,Y),[-v*sign,0,u*sign],uv(l/3,(Y-y)/3),color);
  }
  function raised(ring,y,Y,color,roof){
    for(let i=0;i<ring.length;i++)wall(ring[i],ring[(i+1)%ring.length],y,Y,color);
    slab(ring,Y,roof);
  }

  // On 绿怡十七街 the compact deck and back stay exactly as before.
  if(frontOnly)return projection();

  // The existing wall loop supplies the outside faces and the sloping
  // tile verge. Close the inner cheeks and join each return of the cap.
  slab(inset(p,.65),floor,lin(deck[bi%deck.length]),true);
  for(let i=0;i<p.length;i++){
    const j=(i+1)%p.length;
    Q.quad(at(p[i],lip),at(p[j],lip),at(rim[j],lip),at(rim[i],lip),up,
      uv(along(p[i],p[j])[2]/3,.08),cap);
    wall(rim[i],rim[j],floor,lip,inner,-1);
    // Bevel the gap where two projecting cornices meet at a convex
    // corner. Short returns under 2 m carry no projecting trim.
    const [a,b,l]=along(p[(i+p.length-1)%p.length],p[i]),[c,d,w]=along(p[i],p[j]);
    if(l>=2&&w>=2&&Math.abs(a*d-b*c)>.85){
      const [X,Z]=p[i],A=[X-.24*b,Z+.24*a],B=[X-.24*d,Z+.24*c];
      if(a*d>b*c){
        // At a re-entrant corner two thin ledges cross. A folded cap
        // falls towards both exposed edges and closes the mitre.
        const e=lip-.035;
        Q.quad(at(p[i],lip),at(A,e),[A[0]+B[0]-X,e,A[1]+B[1]-Z],at(B,e),up,uv(.08,.08),cap);
        continue;
      }
      wall(A,B,lip-.22,lip-.035,cap);
      for(const [y,sign] of [[lip-.035,1],[lip-.22,-1]]){
        const k=Q.nv;
        for(const [u,v] of [A,B,p[i]])Q.v(u,y,v,0,sign,0,u/3,v/3,...cap);
        Q.tri(k,k+1,k+2);
      }
    }
  }
  if(cover){
    const y=floor+(cover.finish==='cream' ? .48:.23);
    raised(cover.piece,floor,y,inner,lin(paint[cover.finish]));
  }
  // The small central square is roughly four pixels across at zoom 19.
  const square=r=>[[x-r,z-r],[x-r,z+r],[x+r,z+r],[x+r,z-r]];
  raised(square(.77),floor,floor+.12,seam,inner);
  raised(square(.53),floor+.12,floor+.51,inner,cap);
  raised(square(.61),floor+.51,floor+.62,cap,chalk);

  if(twin){
    // Paired narrow white returns start on the side facing the street.
    for(const side of [-1,1]){
      const u=side*1.12;
      raised([front(u-.1,.22),front(u-.1,4.22),front(u+.1,4.22),front(u+.1,.22)].reverse(),
        floor,lip-.04,inner,chalk);
    }
  }
  return wide?projection():true;

  function projection(){
    // On the stepped wall only, run a short hip round the outer
    // corner of each wing. The long flat elevation uses the shared trim.
    const tile=buf('tile',cx,cz),dye=[.30,.25,.25];
    const low=lip-.035,high=lip+.58,outer=inset(p,-.2),corners=inset(p,.94);
    for(const side of [-1,1]){
      const indices=[2,3].map(n=>(plan.edge+n*side+p.length)%p.length);
      for(const i of indices){
        const j=(i+1)%p.length,[u,v,w]=along(p[i],p[j]),l=Math.hypot(1.14,high-low);
        const a=outer[i],b=outer[j],c=corners[j],d=corners[i];
        const rise=(high-low)/l;
        tile.quad(at(a,low),at(b,low),at(c,high),at(d,high),[-v*rise,1.14/l,u*rise],uv(w/2.18,l/2.18),dye);
        wall(d,c,low,high,inner,-1);
      }
      const ends=side<0?[indices[1],indices[0]+1]:[indices[0],indices[1]+1];
      for(const k of ends){
        const i=k%p.length,a=outer[i],b=corners[i],[u,v,l]=along(a,b),start=Q.nv;
        const sign=k===ends[0]?-1:1;
        for(const [q,h,s,t] of [[a,low,0,0],[b,low,l/3,0],[b,high,l/3,.21]])
          Q.v(...at(q,h),-v*sign,0,u*sign,s,t,...cap);
        Q.tri(start,start+1,start+2);
      }
    }
    // The shallow masonry pediment sits over both balcony crowns. Its
    // coping projects over the sloping fascia on either side of the ridge.
    const P=(u,v,h)=>at(front(u,v),lip+h);
    const half=length/2-.04;
    if(plan.crown==='arch'){
      stairCoping(Q,P,dx,half);
      return true;
    }
    const riseBy=plan.crown==='pair'?.43:1.12;
    Q.quad(P(-half,-.49,0),P(half,-.49,0),P(half,0,0),P(-half,0,0),
      [0,-1,0],uv(length/3,.16),inner);
    for(const sign of [-1,1]){
      const end=half*sign;
      const slope=Math.hypot(half,riseBy),rise=riseBy*sign/slope;
      const N=[dx*rise,half/slope,dz*rise];
      for(const [v,c,s] of [[-.49,chalk,1],[.22,inner,-1]]){
        Q.quad(P(end,v,0),P(0,v,0),P(0,v,.65+riseBy),P(end,v,.65),
          [-dz*s,0,dx*s],uv(half/3,.48),c);
      }
      Q.quad(P(end,-.49,0),P(end,.22,0),P(end,.22,.65),P(end,-.49,.65),
        [dx*sign,0,dz*sign],uv(.25,.25),cap);
      Q.quad(P(end,-.61,.51),P(end,-.49,.51),P(end,-.49,.65),P(end,-.61,.65),
        [dx*sign,0,dz*sign],uv(.04,.05),cap);
      Q.quad(P(end,-.49,.65),P(0,-.49,.65+riseBy),P(0,.22,.65+riseBy),P(end,.22,.65),N,uv(slope/3,.24),cap);
      Q.quad(P(end,-.61,.51),P(0,-.61,.51+riseBy),P(0,-.61,.65+riseBy),P(end,-.61,.65),
        [-dz,0,dx],uv(slope/3,.05),chalk);
      for(const h of [.51,.65])Q.quad(P(end,-.61,h),P(0,-.61,h+riseBy),
        P(0,-.49,h+riseBy),P(end,-.49,h),h>.6?N:N.map(v=>-v),uv(slope/3,.04),h>.6?chalk:inner);
    }
    return true;
  }
}
