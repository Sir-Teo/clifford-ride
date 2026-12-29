// 康怡雅园. Two hipped volumes meet above the open terrace. The shorter
// ridge runs into the front plane, with a valley on each inset shoulder.
// Pitch, clay shades and locations of the occasional collectors are inferred.
import {kangyiPlan} from './kangyi-house.js';

const eave=9.45,lip=.17;
const fall=site=>.408+.003*(site.seed&15);
export function kangyiHeight(site){
  return eave+fall(site)*(kangyiPlan(site)[0].d/2+lip)+.083;
}

export function kangyiRoof({block,quad,rng},site){
  const [rear,wing]=kangyiPlan(site);
  const random=rng(site.seed+915);
  const pitch=fall(site),scale=Math.hypot(1,pitch)/2.52;
  // Vary firing tone by roof, keeping the main pitch and return together.
  // Both pale orange and weathered rust appear in the northern rows.
  // The sixth house east of 1100 is pale in the drone view and all
  // three overheads. Its front apron and porch retain their old finish.
  const pale=site.row==='C'&&site.index===71;
  const finish=pale?'#e2e0da':[.95+random()*.37,.65+random()*.22,.58+random()*.17];

  // Stop the return at the outer edge of each band. Overlapping the
  // rectangles here would leave two coplanar soffits in the inside corners.
  for(const [offset,y,h,c] of [[.11,-.16,.09,'#d4d3c9'],[.23,-.07,.07,'#faf7ec']]){
    block(rear.u,eave+y,rear.v,rear.w+2*offset,h,rear.d+2*offset,c,'white');
    block(wing.u,eave+y,wing.v+offset,wing.w+2*offset,h,wing.d,c,'white');
  }

  const L=rear.u-rear.w/2-lip,R=rear.u+rear.w/2+lip;
  const B=rear.v-rear.d/2-lip,F=rear.v+rear.d/2+lip,H=(F-B)/2;
  const X=wing.u,W=wing.w/2+lip,A=X-W,C=X+W,T=wing.v+wing.d/2+lip;
  const at=(u,v,rise=0)=>[u,eave+pitch*rise,v];
  const p=at(L,B),q=at(R,B),l=at(L,F),r=at(R,F);
  const left=at(L+H,rear.v,H),right=at(R-H,rear.v,H);
  const knee=at(X,F-W,W),tip=at(X,T-W,W);
  const a=at(A,F),b=at(A,T),c=at(C,T),d=at(C,F);
  const s=at(L+W,F-W,W),t=at(R-W,F-W,W);

  // Texture courses stay horizontal and the same size in metres even
  // on the hips. Split a triangular end into three true quads.
  function face(axis,P,Q,U,V){
    function sheet(points){
      quad(pale?'white':'tile',points,finish,points.map(p=>[p[axis]/2.52,(p[1]-eave)/pitch*scale]));
    }
    if(V)return sheet([P,Q,U,V]);
    const mid=(a,b)=>a.map((x,i)=>(x+b[i])/2);
    const centre=P.map((x,i)=>(x+Q[i]+U[i])/3);
    const ab=mid(P,Q),bc=mid(Q,U),ca=mid(U,P);
    sheet([P,ab,centre,ca]);sheet([Q,bc,centre,ab]);sheet([U,ca,centre,bc]);
  }
  face(0,q,p,left,right);
  face(2,p,l,left);
  face(2,r,q,right);
  face(0,s,t,right,left);
  if(A-L>.001)face(0,l,a,knee,s);
  if(R-C>.001)face(0,d,r,t,knee);
  face(2,a,b,tip,knee);
  face(2,c,d,knee,tip);
  face(0,b,c,tip);

  // A rounded bedding cap follows each convex seam. On a flush L plan
  // the upper hip ends at the knee, leaving one uninterrupted side slope.
  function cap(from,to){
    const du=to[0]-from[0],dv=to[2]-from[2],len=Math.hypot(du,dv);
    const edge=(p,k,h)=>[p[0]+dv*k/len,p[1]+h,p[2]-du*k/len];
    const ring=p=>[edge(p,-.075,-.036),edge(p,-.054,.054),
      edge(p,0,.083),edge(p,.054,.054),edge(p,.075,-.036)];
    const start=ring(from),end=ring(to);
    for(let j=0;j<4;j++)
      quad('plain',[start[j],end[j],end[j+1],start[j+1]],pale?'#ebebe7':'#b65538');
    if(from[1]===eave)
      quad('plain',[start[0],start[1],start[3],start[4]],pale?'#babcb8':'#8f442c');
  }
  cap(left,right);
  cap(p,left);cap(q,right);
  cap(A-L>.001?l:knee,left);
  cap(R-C>.001?r:knee,right);
  cap(knee,tip);cap(b,tip);cap(c,tip);

  // Dark rectangular units are visible on a subset of the main slopes.
  // Lay a slim framed collector along the rear fall, clear of both hips.
  if(!pale&&random()<.17){
    const centre=rear.u+(random()-.5)*1.34;
    const P=(u,v,h)=>[centre+u,eave+pitch*v+h,B+v];
    function panel(u,v,U,V,h,colour){
      quad('metal',[P(u,V,h),P(U,V,h),P(U,v,h),P(u,v,h)],colour);
    }
    panel(-1.02,.59,1.02,2.18,.032,'#d0ccc2');
    for(const side of [-1,1]){
      const m=side*.493;
      panel(m-.47,.641,m+.47,2.13,.044,'#3e555f');
      for(let j=1;j<=4;j++){
        const v=.64+j*.298;
        panel(m-.47,v,m+.47,v+.013,.05,'#728687');
      }
    }
  }
}
