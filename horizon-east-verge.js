// Road 241 at 8座 and 9座. The brick walk is raised all the way
// past the shared scooter recess. The cream porches meet the road
// through four rounded ends. See docs/horizon-east-verge.md.
import {verge,vergePoint as point} from './horizon-pergola-plan.js';
import {kerbstone,inlet} from './road-wear.js';

// Projected ends of eastOutline at 2.426 m from the road centre.
export const halls=[[439.743,447.044],[457.367,464.669]];
const start=416.006,end=verge.walkStart,outer=2.256,inner=2.426;
const radius=.473,turn=outer+radius,returnEnd=3.046;
const stations=(x,z)=>x>1420&&x<1474&&z>366&&z<425&&verge.frame.station(x,z,2.04,returnEnd);
export function hallCut(x,z){
  const p=stations(x,z);
  return !!p&&p[0]>=start-.21&&p[0]<=end+.04;
}
export function hallLift(x,z){
  const p=stations(x,z);
  if(!p)return 0;
  const [s,t]=p;
  if(s<start||s>=end||t<outer)return 0;
  for(const [a,b] of halls){
    const q=Math.max(a-s,s-b);
    if(q<0)return t<=inner?.146:0;
    if(q<radius){
      // In plan the stones turn through a quarter circle and finish
      // perpendicular to the street. The corner outside is flush.
      const r=Math.hypot(radius-q,Math.max(0,turn-t));
      if(r>radius)return t<=inner?.14:0;
      return r>=turn-inner?.211:0;
    }
  }
  return t<=inner?.211:0;
}

const up=[0,1,0],stone=[.47,.438,.392],wear=[.36,.341,.307],white=[1,1,1];
const vertex=ground=>(s,t,h)=>{
  const [x,z]=point(s,t);
  return [x,ground(x,z)+h,z];
};
export function hallKerbs({ground,buf}){
  const v=vertex(ground);
  const kerb=buf('kerb',...point(452,2.35));
  function span([s,t,u,w],[S,T,U,W]){
    const P=v(s,t,.211),Q=v(S,T,.211),x=P[2]-Q[2],z=Q[0]-P[0],l=Math.hypot(x,z);
    const N=[x/l,0,z/l],r=v(u,w,.211),R=v(U,W,.211);
    const joints=(a,b)=>[[s,a],[S,a],[S,b],[s,b]];
    kerb.quad(v(s,t,.045),v(S,T,.045),Q,P,N,joints(0,.15),wear,kerbstone);
    kerb.quad(P,Q,R,r,up,joints(.15,.33),stone,kerbstone);
    kerb.quad(r,R,v(U,W,.044),v(u,w,.044),[-N[0],0,-N[2]],joints(.33,.49),wear,kerbstone);
  }
  function line(a,b){
    const n=Math.ceil((b-a)/.862);
    const section=i=>{
      const s=a+(b-a)*i/n;
      return [s,outer,s,inner];
    };
    for(let i=1;i<=n;i++)span(section(i-1),section(i));
  }
  const tile=buf('plain',...point(452,2.33));
  function band(a,b,y,c){
    const n=Math.ceil((b-a)/.537);
    for(let j=0;j<n;j++){
      const s=a+(b-a)*j/n,S=a+(b-a)*(j+1)/n;
      tile.quad(v(s,outer,y),v(S,outer,y),v(S,inner+.001,y),v(s,inner+.001,y),
        up,[[s,0],[S,0],[S,.17],[s,.17]],c);
    }
  }
  function round(s,k){
    const x=s+k*radius;
    const section=i=>{
      const a=i*Math.PI/12,u=k*Math.sin(a),t=Math.cos(a);
      return [x-radius*u,turn-radius*t,x-(turn-inner)*u,turn-(turn-inner)*t];
    };
    const ends=[s,returnEnd,s+k*(inner-outer),returnEnd];
    const row=Array.from({length:7},(_,i)=>section(i));
    row.push(ends);
    if(k>0)row.reverse();
    for(let j=1;j<row.length;j++)span(row[j-1],row[j]);
    band(Math.min(s,x),Math.max(s,x),.14,[.219,.226,.237]);
  }
  let last=start;
  for(const [a,b] of halls){
    line(last,a-radius);
    round(a,-1);
    band(a,b,.146,[.046,.044,.049]);
    round(b,1);
    last=b+radius;
  }
  line(last,end);
}

// Keep applied street details in the same pass as the two grates
// across the road. They do not support the wheels of parked cars.
export function hallCovers({ground,buf}){
  const v=vertex(ground);
  const kerb=buf('kerb',...point(452,2.35)),tile=buf('plain',...point(452,2.33));
  // Slotted drains beside the centre garden and at each end of the chain.
  // The round covers have light collars, except for the worn one
  // downhill of the door. Reuse the metal texture and its cut-out.
  const plate=[[-.425,-.275],[.425,-.275],[.425,.275],[-.425,.275]];
  for(const s of [448.47,469.51,485.142])
    kerb.quad(...plate.map(([a,b])=>v(s+a,2.012+.792*b,.149)),up,plate,white,inlet);
  const iron=buf('iron',...point(459,1));
  for(const [s,t] of [[443.14,.693],[462.38,.82],[467.74,1.097],[485.51,.994]]){
    const corners=[[-1,-1],[1,-1],[1,1],[-1,1]];
    if(s!==467.74){
      const rim=i=>[Math.cos(i*Math.PI/8),Math.sin(i*Math.PI/8)];
      for(let j=0;j<16;j++){
        const q=[rim(j),rim(j+1)];
        const at=(i,r)=>v(s+r*q[i][0],t+r*q[i][1],.151);
        tile.quad(at(0,.329),at(0,.496),at(1,.496),at(1,.329),up,corners,[.58,.572,.541]);
      }
    }
    iron.quad(...corners.map(([a,b])=>v(s+a*.364,t+b*.364,.157)),up,
      [[0,0],[1,0],[1,1],[0,1]],white);
  }
}
