// Two open vehicle gates either side of the main portico on 学院路.
// The first and last straights on drive 409 have different bearings.
// See docs/academy-drive-gates.md for the views and inferred openings.
const X=251.5,iron='#22292b',edge='#43484a',ivory='#efeee7',cap='#cecac0';
const up=[0,1,0],uv=[[0,0],[1,0],[1,1],[0,1]];
const arms=[
  {dir:-1,x:239.5,z:-180.4,m:.4/17.8,booth:-184.5,end:-174.57},
  {dir:1,x:239.4,z:-128.1,m:-2.1/26.2,booth:-124.5,end:-134.33}
];
const line=(arm,x,side,r)=>arm.z+arm.m*(x-arm.x)+side*r;
const start=({dir},side)=>side===dir?249.32:dir===1?251.322:249.84;
const stop=255.06;
const outer=(arm,side)=>side===arm.dir?arm.booth:arm.end;
const kerb=(arm,x,side)=>line(arm,x,side,2.76);

export function driveWalk(x,z){
  if(x<249.32||x>stop)return false;
  const arm=arms[z< -155?0:1],side=z>line(arm,x,0,0)?1:-1;
  return x>=start(arm,side)&&side*(z-kerb(arm,x,side))>=0&&side*(z-outer(arm,side))<=0;
}

// A thin tile border against the kerb and the short square-tiled walk
// past the booth. The southern apron already reaches the umbrella.
function paving(W,arm,side,lift){
  // Align the sections with the ground grid crease at x=254. The
  // north booth also crosses z=-184. Its diagonal crease x+z=70
  // meets the inner edge of the border near x=254.41 and the outside at 254.5.
  const a=start(arm,side),north=arm.dir===-1&&side===-1;
  const xs=north?[a,254,254.41,254.5,stop]:[a,254,stop],n=xs.length-1,out=W.buf('pave',X,arm.z);
  const point=(j,t,h=lift)=>{
    const x=xs[j],z=t===.52&&north?-184:
      kerb(arm,x,side)*(1-t)+outer(arm,side)*t;
    return [x,W.ground(x,z)+h,z];
  };
  const tile=(q,c,N=up)=>out.quad(...q,N,q.map(([u,y,v])=>[u*.59,(v-y)*.59]),W.lin(c));
  for(let j=0;j<n;j++){
    for(const [l,r] of [[0,.076],[.076,.52],[.52,.94],[.94,1]])
      tile([point(j,l),point(j+1,l),point(j+1,r),point(j,r)],r-l<.1?'#aca79e':'#dbd7c9');
    for(const t of [0,1])tile([point(j,t),point(j+1,t),point(j+1,t,-.03),point(j,t,-.03)],
      '#948e81',[0,0,t?side:-side]);
  }
  for(const j of [0,n])tile([point(j,0),point(j,1),point(j,1,-.03),point(j,0,-.03)],
    '#948e81',[j?1:-1,0,0]);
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
  const z=x=>line(arm,x,side,3.09);
  const u=X+.232,v=u+2.91,span=v-u,slope=arm.m,yaw=-Math.atan(slope);
  const y=x=>W.ground(x,z(x))+lift;
  const H=y(u),L=y(v),rail=(h,rise,w)=>{
    const run=span*Math.hypot(1,slope),dy=L-H+rise;
    W.box('metal',(u+v)/2,(H+L+rise-w)/2+h,z((u+v)/2),
      Math.hypot(run,dy)+.05,w,w,iron,yaw,0,Math.atan2(dy,run));
  };
  // The upper rail climbs towards the latch above a row of square openings.
  for(const h of [.179,1.742,1.994])rail(h,0,.051);
  rail(1.994,.423,.058);
  for(let i=0;i<=16;i++){
    const t=i/16,x=u+t*span,w=i===0||i===16?.064:.027;
    W.box('metal',x,H+(L-H)*t+.165,z(x),w,1.846+.423*t,w,iron,yaw);
  }
  for(const h of [.32,1.83]){
    W.box('metal',X+.195,H+h,z(u),.202,.043,.076,edge);
    W.cyl('metal',u,H+h-.048,z(u),.048,.142,edge,8);
  }
  // In the north view each wheel sits one picket back from the meeting
  // stile. A short crosspiece closes the bolt pocket above the wheel.
  const axle=v-span/16;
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
    const z=line(arm,X,s,3.09),y=W.ground(X,z)+lift;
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
    if(s!==arm.dir){
      const a=z+.18*s,b=arm.end-.282*s,d=Math.abs(b-a);
      for(const h of [.191,1.729,1.977])W.box('metal',X,y+h,(a+b)/2,.06,.05,d,iron);
      const n=Math.ceil(d/.188);
      for(let i=0;i<=n;i++)W.box('metal',X,y+.174,a+(b-a)*i/n,.031,1.853,.031,iron);
      W.solid(X,(a+b)/2,.08,d);
    }else{
      // Only the south pier shows a blue plate below the fitting.
      if(s>0)W.box('metal',X-.19,y+1.56,z,.022,.267,.186,'#245082');
      const q=arm.booth+s*.229,H=W.ground(250.2,q);
      W.box('metal',249.986,H+1.335,q,.046,.332,.248,'#88734c');
      const plaque=W.buf('metal',249.954,q),p=(h,d)=>[249.954,H+h,q+d];
      for(const h of [1.412,1.487,1.562])
        plaque.quad(p(h,-.073),p(h,.073),p(h+.017,.073),p(h+.017,-.073),[-1,0,0],uv,W.lin('#393224'));
    }
  }
}
