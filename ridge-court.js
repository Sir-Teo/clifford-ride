// Tiled porticoes and stepped courts in the woods north of the bend on
// road 688. Only the roof outlines are traced. Elevations are estimates.
import {ShapeUtils,Vector2,PlaneGeometry,ConeGeometry} from './lib/three.module.min.js';
import {ridgeTennis,tennisLift} from './ridge-tennis.js';
import {ridgeRoof} from './ridge-roof.js';
import {ridgeGarden,gardenLift,gardenClear} from './ridge-garden.js';
import {ridgeRoofs,ridgePools,roundCourt} from './ridge-court-plan.js';

const ivory='#f1dfc2',shell='#dfc59a',trim='#ae8960',stone='#dabf97',teal='#446266';
const [cx,cz]=roundCourt;
const decks=[
  [721,251,750.9,286],[698,283,723,287.9],[697,265,701.4,283],
  [696,286,703.3,302],[699,298,729,302],[732,285,739.6,296],
  [721,245,750.9,251],[659,277,674,291],
  [650,271,659,288]
];
// End on the angled inner edge of the footway along road 688.
const mouth=x=>316.1-(x-cx)*.707;
const ramp=(x,z)=>.165+.092*Math.max(0,Math.min(1,(z-313)/(mouth(x)-313)));
function insideDeck(x,z,pad=0){
  return x>=732.6-pad&&x<=739.1+pad&&z>=311-pad&&z<=mouth(x)+pad||
    decks.some(([l,t,r,b])=>x>=l-pad&&x<=r+pad&&z>=t-pad&&z<=b+pad);
}
export function ridgeLift(x,z){
  if(x<648||x>824||z<207||z>320)return 0;
  if(x>751)return tennisLift(x,z);
  if(z<245)return gardenLift(x,z);
  if(Math.hypot(x-cx,z-cz)<=10.4)return .18;
  if(insideDeck(x,z))return z>311?ramp(x,z):.14;
  return 0;
}

export function ridgeClear(x,z){
  if(x<648||x>789||z<207||z>321)return false;
  if(z<245)return gardenClear(x,z);
  return insideDeck(x,z,1.47)||Math.hypot(x-cx,z-cz)<12||
    x>672&&x<724&&z<266.8||x>672&&x<687.5&&z<288||
    x>749&&z<282;
}

function wing(W,roof){
  const {p,lo}=roof,top=roof.top-1.4;
  W.tops.push(roof);
  const stonework=W.buf('plain',...p[0]),glass=W.buf('metal',...p[0]);
  const flat=ShapeUtils.triangulateShape(p.map(v=>new Vector2(...v)),[]),start=stonework.nv;
  for(const [x,z] of p)stonework.v(x,top-.24,z,0,1,0,x*.28,z*.28,...W.lin('#d6c3a7'));
  for(const tri of flat)stonework.tri(...tri.map(i=>i+start));
  for(const [i,[x,z]] of p.entries()){
    const [X,Z]=p[(i+1)%p.length],L=Math.hypot(X-x,Z-z),dx=(X-x)/L,dz=(Z-z)/L;
    const n=[dz,0,-dx],angle=Math.atan2(-dz,dx);
    W.walls.push([x,z,X,Z]);
    function panel(mesh,u,v,y,Y,d,color){
      const pt=(a,h)=>[x+dx*a+dz*d,h,z+dz*a-dx*d];
      mesh.quad(pt(u,y),pt(v,y),pt(v,Y),pt(u,Y),n,[[0,0],[(v-u)*.34,0],[(v-u)*.34,(Y-y)*.34],[0,(Y-y)*.34]],W.lin(color));
    }
    const strip=(y,w,h,t)=>W.box('plain',(X+x)*.5,y,(Z+z)*.5,L+w,h,w,t,angle);
    panel(stonework,0,L,lo-2,top,0,shell);
    strip(top-.38,.76,.42,ivory);
    strip(top-.67,.48,.28,trim);
    strip(top-4.3,.37,.26,ivory);
    strip(top-8.55,.43,.24,ivory);
    const count=Math.round(L/3.38),bay=L/count;
    for(let j=0;j<count;j++){
      const mid=(j+.5)*bay,w=Math.min(1.07,bay*.36);
      for(const y of [top-7.94,top-3.55]){
        panel(stonework,mid-w-.102,mid+w+.102,y-.12,y+2.57,.04,ivory);
        panel(glass,mid-w,mid+w,y,y+2.4,.062,teal);
        panel(stonework,mid-.041,mid+.041,y,y+2.4,.075,ivory);
        panel(stonework,mid-w,mid+w,y+1.72,y+1.81,.079,ivory);
      }
      // Shallow arched recesses on the exposed downhill base. Skip bays
      // buried in the hillside rather than building a third floor.
      const X=x+dx*mid,Z=z+dz*mid;
      const head=top-8.69;
      if(head-W.ground(X,Z)<.7)continue;
      const cap=(u,f)=>[x+dx*(mid+w*u)+dz*.06,head-.72*u*u-f,z+dz*(mid+w*u)-dx*.06];
      const uv=[[0,0],[1,0],[1,1],[0,1]];
      for(let k=0;k<4;k++){
        const a=k*.5-1,b=a+.5;
        const foot=u=>[cap(u,0)[0],lo-1,cap(u,0)[2]];
        stonework.quad(cap(a,0),cap(b,0),cap(b,.17),cap(a,.17),n,uv,W.lin(ivory));
        glass.quad(cap(a,.17),cap(b,.17),foot(b),foot(a),n,uv,W.lin('#4c5250'));
      }
      for(const s of [-1,1]){
        const a=mid+s*w;
        panel(stonework,a-.072,a+.072,lo-1,head-.68,.08,ivory);
      }
      panel(stonework,mid-.045,mid+.045,lo-1,head-.17,.081,trim);
      panel(stonework,mid-w,mid+w,head-1.13,head-1.02,.079,trim);
    }
  }
}

function portico(W,x,z,y){
  const roof=new ConeGeometry(Math.SQRT1_2,1,4,1).rotateY(Math.PI/4);
  const uv=roof.attributes.uv;
  for(let i=0;i<uv.count;i++)uv.setXY(i,uv.getX(i)*6,uv.getY(i)*2.8);
  W.put('tile',roof,W.at(x,y+1.58,z,0,0,0,[8.2,3.16,14.4]),'#edab82');
  W.box('plain',x,y-.39,z,7.94,.42,14,ivory);
  W.box('plain',x,y-.52,z,7.37,.14,13.61,trim);
  for(const side of [-1,1])for(let i=-1;i<=1;i++){
    const X=x+side*3.11,Z=z+i*5.9,h=W.ground(X,Z);
    W.cyl('plain',X,h-.18,Z,.29,y-h-.18,ivory,10,.235);
    W.box('plain',X,h-.14,Z,.84,.91,.84,stone);
    W.box('plain',X,y-.94,Z,.72,.42,.72,ivory);
    W.solid(X,Z,.84,.84);
  }
}

export function ridgeCourt(W){
  const {box,buf,lin,ground,solid,water}=W;
  ridgeGarden(W);
  ridgeTennis(W);
  for(const roof of ridgeRoofs())wing(W,roof);
  ridgeRoof(W);
  portico(W,699.41,292,51.84);
  portico(W,cx,291.4,53.11);
  const paving=buf('pave',cx,cz),light=lin('#eed8ae'),dark=lin('#bd9368');
  const at=(x,z,h)=>[x,ground(x,z)+h,z];
  const tile=(p,t)=>paving.quad(...p,[0,1,0],p.map(([x,,z])=>[x*.42,z*.42]),t);
  // Subdivide at terrain cell boundaries. Use the same diagonal as the
  // height query so the surface stays flush on the steeper return.
  const axis=(a,b,base)=>{
    const r=[a];
    for(let x=base+12*Math.ceil((a-base)/12);x<b-.001;x+=12)if(x>a+.001)r.push(x);
    r.push(b);
    const out=[a];
    for(let i=1;i<r.length;i++){
      const steps=Math.ceil((r[i]-r[i-1])/2.2);
      for(let j=1;j<=steps;j++)out.push(r[i-1]+(r[i]-r[i-1])*j/steps);
    }
    return out;
  };
  for(const [i,[l,t,r,b]] of decks.entries()){
    const xs=axis(l,r,2),zs=axis(t,b,8);
    const pt=(x,z)=>at(x,z,.135+i*.002);
    for(let j=1;j<zs.length;j++)for(let k=1;k<xs.length;k++){
      const x=xs[k-1],X=xs[k],z=zs[j-1],Z=zs[j];
      tile([pt(x,Z),pt(x,z),pt(X,z),pt(X,Z)],i===8?dark:light);
    }
  }
  const toe=(i,j)=>{
    const x=732.6+6.5*i/8,z=311+(mouth(x)-311)*j/8;
    return at(x,z,ramp(x,z));
  };
  for(let i=0;i<8;i++)for(let j=0;j<8;j++)
    tile([toe(i,j),toe(i+1,j),toe(i+1,j+1),toe(i,j+1)],light);
  for(const [[x,z],,[X,Z]] of ridgePools){
    const w=X-x,d=Z-z,u=x+w/2,v=z+d/2,y=ground(u,v)+.19;
    const plane=new PlaneGeometry(w,d).rotateX(-Math.PI/2),uv=plane.attributes.uv;
    for(let i=0;i<4;i++)uv.setXY(i,uv.getX(i)*w/6,uv.getY(i)*d/6);
    water(plane,u,y,v);
    solid(u,v,w+.37,d+.37);
    if(w>20){
      // A thin curved pale line crosses the north end in both early
      // aerials. Keep it at the surface, with no implied crossing.
      const band=(i,d)=>{
        const t=i/16;
        return [x+w*t,y+.026,z+3.6+3.7*(2*t-1)**2+d];
      };
      for(let i=0;i<16;i++)paving.quad(band(i,0),band(i+1,0),band(i+1,.18),band(i,.18),
        [0,1,0],[[0,0],[1,0],[1,.15],[0,.15]],lin('#afd7cd'));
    }
    for(const side of [-1,1]){
      box('plain',u,y-.17,v+side*d/2,w+.43,.32,.39,ivory);
      box('plain',u+side*w/2,y-.17,v,.39,.32,d,ivory);
    }
  }
  // Open lattice over the small western terrace.
  for(const x of [651,658])for(const z of [272,279.5,287]){
    const y=ground(x,z);
    box('metal',x,y-.3,z,.16,44-y,.16,trim);
    solid(x,z,.18,.18);
  }
  for(const x of [651,658])box('metal',x,43.64,279.5,.16,.24,16.5,trim);
  for(let i=0;i<=11;i++)box('metal',654.5,43.86,271.5+1.47*i,8.2,.23,.13,trim);
  box('foyer',654.5,43.79,279.5,7.12,.059,16.16,'#547977');

  const ring=(r,i,h)=>at(cx+r*Math.cos(i*Math.PI/16),cz+r*Math.sin(i*Math.PI/16),h);
  const path=(r,i)=>ring(r,i,.185);
  const bands=[[5.28,6.12,dark],[6.12,7.08,light],[7.08,8.05,light],
    [8.05,9.02,light],[9.02,9.98,light],[9.98,10.4,dark]];
  for(let i=0;i<32;i++){
    for(const [r,R,t] of bands)for(const a of [i,i+.5])
      tile([path(r,a),path(R,a),path(R,a+.5),path(r,a+.5)],t);
    const p=ring(5.55,i,0),q=ring(5.55,i+1,0);
    W.walls.push([p[0],p[2],q[0],q[2]]);
    // Follow the steep incline at both ends of each section.
    const a=Math.PI*(i+.5)/16,uv=[[0,0],[1,0],[1,1],[0,1]];
    for(const [mat,r,R,h,color] of [['plain',5.14,5.55,.55,ivory],['hedge',3.6,5.03,1.09,'#73913d']]){
      const mesh=buf(mat,cx,cz),c=lin(color);
      mesh.quad(ring(r,i,h),ring(R,i,h),ring(R,i+1,h),ring(r,i+1,h),[0,1,0],uv,c);
      for(const [s,k] of [[r,-1],[R,1]])
        mesh.quad(ring(s,i,-.19),ring(s,i+1,-.19),ring(s,i+1,h),ring(s,i,h),
          [k*Math.cos(a),0,k*Math.sin(a)],uv,c);
    }
  }
}
