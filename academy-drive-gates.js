// Two open vehicle gates either side of the main portico on 学院路.
// The first and last straights on drive 409 run between them.
// See docs/academy-drive-gates.md for the views and inferred openings.
import {drivePier,schoolGatehouses as lodge,gate,piers} from './academy-entrance-plan.js';
const X=drivePier.x,reach=drivePier.side,iron='#22292b',edge='#43484a',ivory='#efeee7',cap='#cecac0';
const up=[0,1,0],uv=[[0,0],[1,0],[1,1],[0,1]];
// `booth` is the wall of the gatehouse, `end` the last column of the portico.
const arms=[
  {dir:-1,x:239.5,z:-175.3,m:-.3/17.8,booth:lodge.north+lodge.depth/2,end:gate.z-piers.at(-1)},
  {dir:1,x:239.4,z:-130.7,m:-.3/26.2,booth:lodge.south-lodge.depth/2,end:gate.z+piers.at(-1)}
];
const line=(arm,x,side,r)=>arm.z+arm.m*(x-arm.x)+side*r;
const start=({dir},side)=>side===dir?X-2.2:X-.25;
const stop=X+3.6;
const outer=(arm,side)=>side===arm.dir?arm.booth:arm.end;
const kerb=(arm,x,side)=>line(arm,x,side,2.76);

export function driveWalk(x,z){
  if(x<X-2.2||x>stop)return false;
  const arm=arms[z< -155?0:1],side=z>line(arm,x,0,0)?1:-1;
  return x>=start(arm,side)&&side*(z-kerb(arm,x,side))>=0&&side*(z-outer(arm,side))<=0;
}

// Cut a convex piece of paving along the creases of the 12 m terrain
// grid, so every part lies flat on one triangle of the ground.
function creased(poly,emit){
  for(const f of [p=>p[0]-254,p=>p[1]+184,p=>p[0]+p[1]-82]){
    const v=poly.map(p=>f(p)/12),lo=Math.min(...v),hi=Math.max(...v);
    for(let k=Math.ceil(lo+1e-6);k<hi-1e-6;k++){
      const half=s=>poly.flatMap((p,i)=>{
        const q=poly[(i+1)%poly.length],a=s*(v[i]-k),b=s*(v[(i+1)%poly.length]-k),t=a/(a-b);
        return [...a>=0?[p]:[],...a*b<0?[[p[0]+(q[0]-p[0])*t,p[1]+(q[1]-p[1])*t]]:[]];
      });
      creased(half(1),emit);creased(half(-1),emit);
      return;
    }
  }
  for(let i=1;i<poly.length-1;i+=2)emit([poly[0],poly[i],poly[i+1],poly[i+2]??poly[i+1]]);
}

// A thin tile border against the kerb and the short square-tiled walk
// past the booth. The southern apron already reaches the umbrella.
function paving(W,arm,side,lift){
  const a=start(arm,side),out=W.buf('pave',X,arm.z);
  const at=(x,t)=>[x,kerb(arm,x,side)*(1-t)+outer(arm,side)*t],high=([x,z],h=lift)=>[x,W.ground(x,z)+h,z];
  const tile=(q,c,N=up)=>out.quad(...q,N,q.map(([u,y,v])=>[u*.59,(v-y)*.59]),W.lin(c));
  for(const [l,r] of [[0,.076],[.076,.94],[.94,1]])
    creased([at(a,l),at(stop,l),at(stop,r),at(a,r)],q=>tile(q.map(p=>high(p)),r-l<.1?'#aca79e':'#dbd7c9'));
  for(const t of [0,1])for(let i=0;i<2;i++){
    const [p,q]=[0,1].map(j=>at(a+(stop-a)*(i+j)/2,t));
    tile([high(p),high(q),high(q,-.06),high(p,-.06)],'#948e81',[0,0,t?side:-side]);
  }
  for(const x of [a,stop])tile([high(at(x,0)),high(at(x,1)),high(at(x,1),-.06),high(at(x,0),-.06)],
    '#948e81',[x===a?-1:1,0,0]);
}

// Face-on fitting on the pier and a thinner iron hub in each castor.
function wheel(W,x,y,z,r,pier=false){
  const B=W.buf('white',x,z),ring=W.lin(iron),hub=W.lin('#968868');
  const p=(j,d,t)=>[x+t,y+r*d*Math.sin(j*Math.PI/6),z+r*d*Math.cos(j*Math.PI/6)];
  for(let j=0;j<12;j++){
    const t=(j+.5)*Math.PI/6;
    B.quad(p(j,1,-.024),p(j+1,1,-.024),p(j+1,1,.024),p(j,1,.024),
      [0,Math.sin(t),Math.cos(t)],uv,ring);
    for(const s of pier?[-1]:[-1,1]){
      const a=s*.024;
      B.quad(p(j,1,a),p(j+1,1,a),p(j+1,.44,a),p(j,.44,a),[s,0,0],uv,ring);
      if(j<5)B.quad(...[0,2*j+1,2*j+2,2*j+3].map(i=>p(i,.44,a)),[s,0,0],uv,hub);
    }
  }
}

function leaf(W,arm,side,lift){
  const z=x=>line(arm,x,side,reach);
  const u=X+.232,v=u+3.2,span=v-u,slope=arm.m,yaw=-Math.atan(slope);
  const y=x=>W.ground(x,z(x))+lift;
  const H=y(u),L=y(v),rail=(h,rise,w)=>{
    const run=span*Math.hypot(1,slope),dy=L-H+rise;
    W.box('metal',(u+v)/2,(H+L+rise-w)/2+h,z((u+v)/2),
      Math.hypot(run,dy)+.05,w,w,iron,yaw,0,Math.atan2(dy,run));
  };
  // The upper rail climbs towards the latch above a row of square openings.
  for(const h of [.179,1.742,1.994])rail(h,0,.051);
  rail(1.994,.423,.058);
  for(let i=0;i<=18;i++){
    const t=i/18,x=u+t*span,w=i===0||i===18?.064:.027;
    W.box('metal',x,H+(L-H)*t+.165,z(x),w,1.846+.423*t,w,iron,yaw);
  }
  for(const h of [.32,1.83]){
    W.box('metal',X+.195,H+h,z(u),.202,.043,.076,edge);
    W.cyl('metal',u,H+h-.048,z(u),.048,.142,edge,8);
  }
  // In the north view each wheel sits one picket back from the meeting
  // stile. A short crosspiece closes the bolt pocket above the wheel.
  const axle=v-span/18;
  W.box('metal',axle,y(axle)+.115,z(axle),.096,.117,.063,edge,yaw);
  wheel(W,axle,y(axle)+.083,z(axle),.083);
  W.box('metal',(axle+v)/2,L+.414,z((axle+v)/2),.198,.035,.081,edge,yaw);
  for(const s of [-1,1]){
    W.box('metal',v-.091,L+.92,z(v)+s*.075,.196,.028,.023,edge);
    W.box('metal',v-.021,L+.908,z(v)+s*.039,.043,.051,.097,edge);
  }
  W.cyl('metal',v-.09,L+.024,z(v-.09)-side*.04,.014,.445,edge,7);
  W.solid((u+v)/2,z((u+v)/2),span+.11,.14,yaw);
}

export function driveGates(W){
  const lift=W.roadY(5)+.11;
  for(const arm of arms)for(const s of [-1,1]){
    const z=line(arm,X,s,reach),y=W.ground(X,z)+lift;
    paving(W,arm,s,lift);
    W.box('white',X,y-.39,z,.367,2.776,.361,ivory);
    // Both north views show a flared shoulder under the thin cap.
    // Only the four sloping faces are exposed between shaft and slab.
    const shoulder=W.buf('white',X,z);
    for(const [a,b] of [[1,0],[0,1],[-1,0],[0,-1]]){
      const corner=(s,h,r)=>[X+(a-s*b)*r,y+h,z+(b+s*a)*(r-.003)];
      shoulder.quad(corner(-1,2.386,.1835),corner(1,2.386,.1835),
        corner(1,2.506,.2735),corner(-1,2.506,.2735),[.8*a,-.6,.8*b],uv,W.lin(cap));
    }
    W.box('white',X,y+2.506,z,.605,.068,.599,ivory);
    W.solid(X,z,.367,.361);
    wheel(W,X-.202,y+2.002,z,.119,true);
    leaf(W,arm,s,lift);
    if(s===arm.dir){
      // Only the south pier shows a blue plate below the fitting.
      if(s>0)W.box('metal',X-.19,y+1.56,z,.022,.267,.186,'#245082');
      const q=arm.booth+s*.93,x=lodge.x-lodge.width/2+.21,H=W.ground(x,q);
      W.box('metal',x+.032,H+1.335,q,.046,.332,.248,'#88734c');
      const plaque=W.buf('metal',x,q),p=(h,d)=>[x,H+h,q+d];
      for(const h of [1.412,1.487,1.562])
        plaque.quad(p(h,-.073),p(h,.073),p(h+.017,.073),p(h+.017,-.073),[-1,0,0],uv,W.lin('#393224'));
    }
  }
}
