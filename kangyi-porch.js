// The shared gate, shallow hip and two-colour walk in the front view at
// docs/kangyi-evidence.md. Work in local wall/up/out coordinates. The door
// follows the steps, but the top of the tiled roof meets the stair light.
const uv=[[0,0],[1,0],[1,1],[0,1]];
const iron=[.018,.021,.023],bronze=[.46,.326,.138],cream=[.86,.823,.738];
const shadow=[.246,.218,.181],stone=[.58,.501,.421],base=[.43,.375,.316];

export function kangyiPorch(entry,lo,{box,buf,ground,numberPlate,p}){
  const {x,z,dx,dz,nx,nz,y,width,steps,grade,low,depth}=entry;
  const normal=[nx,0,nz],angle=Math.atan2(-dz,dx);
  const point=(s,h,d)=>[x+dx*s+nx*d,y+h,z+dz*s+nz*d];
  const block=(s,h,d,w,H,D,c,m='plain')=>box(m,...point(s,h,d),w,H,D,c,angle);
  const face=(s,h,d,w,H,c,m='plain',tex=uv)=>buf(m,x,z).quad(
    point(s-w/2,h,d),point(s+w/2,h,d),point(s+w/2,h+H,d),point(s-w/2,h+H,d),
    normal,tex,c);
  const rise=lo-y,soffit=rise+2.407,eave=rise+2.576;
  // Rendered jamb returns, the recessed gate and a narrow glazed transom.
  face(0,low-y-.08,.015,width-.024,lo-low+3.389,[.63,.59,.51]);
  face(0,0,.043,1.892,2.208,iron,'metal');
  face(0,.064,.062,1.795,1.903,[.115,.148,.136],'foyer');
  face(0,.064,.082,1.795,1.903,iron,'walkupIron',[[0,0],[2,0],[2,1],[0,1]]);
  face(0,2.018,.067,1.795,.134,[.077,.091,.084],'foyer');
  face(0,2.018,.085,1.795,.134,iron,'rail',[[0,0],[1.5,0],[1.5,1],[0,1]]);
  face(0,.033,.097,.064,1.981,iron,'metal');
  face(0,2.218,.053,1.936,soffit-2.218,stone);
  const label=2.226+rise*.5;
  if(!numberPlate?.(p,entry,label,.067)){
    // Keep the generic 入口 sign if no house number can be matched.
    const blue=[.016,.063,.208];
    face(0,label,.067,.351,.17,cream);
    face(0,label+.013,.073,.325,.144,blue,'metal');
    face(.065,label+.038,.079,.099,.094,cream,'metal');
    face(.065,label+.053,.083,.069,.064,blue,'metal');
    for(const [l,r,a,b,d] of [[-.132,-.109,-.074,-.054,.079],[-.038,-.017,-.099,-.078,.081]]){
      buf('metal',x,z).quad(point(l,label+.036,d),point(r,label+.036,d),
        point(b,label+.134,d),point(a,label+.134,d),normal,uv,cream);
    }
  }
  for(const side of [-1,1]){
    for(const h of [.531,1.489]){
      const s=side*.464,diamond=(w,d,c)=>buf('metal',x,z).quad(
        point(s,h-w,d),point(s+w,h,d),point(s,h+w,d),point(s-w,h,d),normal,uv,c);
      diamond(.188,.09,bronze);
      diamond(.161,.096,iron);
    }
    const grip=side*.079;
    face(grip,.854,.158,.028,.376,bronze,'metal');
    for(const edge of [-1,1]){
      const s=grip+edge*.014;
      const q=[point(s,.854,.158),point(s,.854,.064),point(s,1.23,.064),point(s,1.23,.158)];
      buf('metal',x,z).quad(...(edge<0?q.reverse():q),[edge*dx,0,edge*dz],uv,shadow);
    }
  }
  // A flush intercom below the right lamp.
  face(1.103,1.105,1.124,.122,.296,iron,'metal');
  face(1.103,1.28,1.129,.087,.085,[.21,.28,.255],'metal');
  for(let j=0;j<3;j++)face(1.103,1.135+j*.049,1.135,.062,.017,bronze,'metal');

  // Pale square supports. The bottom of each pier follows the entrance
  // grade, so the bases do not hang above the bottom step on slopes.
  for(const side of [-1,1]){
    const s=side*1.103;
    block(s,low-y-.08,.632,.346,soffit+y-low+.08,.953,cream);
    block(s,low-y-.08,.632,.41,.503,1.014,base);
    block(s,soffit-.123,.632,.418,.123,1.014,stone);
    face(s,low-y+.423,1.112,.25,soffit+y-low-.548,[.736,.693,.612]);
    // Each tapered lantern sits against the pier. Use its wall as
    // the back, with folded side returns under the projecting cap.
    const metal=buf('metal',x,z);
    const pair=(h,w,d)=>[point(s-w,h,d),point(s+w,h,d)];
    metal.quad(...pair(1.486,.064,1.267),...pair(1.799,.09,1.267).reverse(),normal,uv,iron);
    metal.quad(...pair(1.486,.064,1.10),...pair(1.486,.064,1.267).reverse(),[0,-1,0],uv,iron);
    buf('lobbyGlass',x,z).quad(...pair(1.537,.045,1.271),...pair(1.776,.074,1.271).reverse(),normal,
      [[.065,.667],[.131,.667],[.131,.767],[.065,.767]],[1.46,1.11,.802]);
    metal.quad(...pair(1.799,.12,1.282),...pair(1.933,.025,1.152).reverse(),
      [nx*.718,.696,nz*.718],uv,iron);
    for(const sign of [-1,1]){
      const panel=(a,b,c,d,n,t)=>{
        const corners=sign>0?[b,a,d,c]:[a,b,c,d];
        metal.quad(...corners,[sign*dx*n,t,sign*dz*n],uv,iron);
      };
      const at=(w,h,d)=>point(s+sign*w,h,d);
      panel(at(.064,1.486,1.10),at(.064,1.486,1.267),
        at(.09,1.799,1.267),at(.09,1.799,1.10),.997,-.083);
      panel(at(.12,1.799,1.10),at(.12,1.799,1.282),
        at(.025,1.933,1.152),at(.025,1.933,1.10),.816,.578);
    }
  }

  // Overhanging stone cornice with a recessed shadow course.
  block(0,soffit,.609,2.59,eave-soffit,1.234,cream);
  face(0,soffit+.048,1.232,2.59,.037,shadow);
  face(0,soffit+.085,1.233,2.59,.036,stone);
  face(0,eave-.025,1.23,2.59,.025,base);
  // The sloping apron narrows at the stair. Return both hips to the
  // wall independently, keeping the surfaces clear of the first glazing.
  const peak=rise+3.309,H=peak-eave,front=Math.hypot(H,1.183),hip=Math.hypot(H,.407);
  buf('tile',x,z).quad(point(-1.295,eave,1.226),point(1.295,eave,1.226),
    point(.888,peak,.043),point(-.888,peak,.043),[nx*H/front,1.183/front,nz*H/front],
    [[0,0],[1.357,0],[1.144,.711],[.213,.711]],[.896,.718,.609]);
  const masonry=buf('plain',x,z);
  masonry.quad(point(-.888,peak,.043),point(.888,peak,.043),
    point(.888,peak,0),point(-.888,peak,0),[0,1,0],uv,[.486,.16,.083]);
  for(const side of [-1,1]){
    const A=1.295*side,B=.888*side;
    const points=[point(A,eave,1.226),point(A,eave,0),point(B,peak,0),point(B,peak,.043)];
    masonry.quad(...(side<0?points.reverse():points),
      [side*dx*H/hip,.407/hip,side*dz*H/hip],uv,[.486,.16,.083]);
  }
  // Fold the treads and risers out of one strip. Close only the two
  // exposed cheeks rather than stacking a box inside each wider step.
  const under=low-y-.16;
  let prev=under;
  for(let i=0;i<steps;i++){
    const D=1.37-.28*i,B=i===steps-1?0:D-.28,h=(grade-y)*(steps-i-1)/steps;
    face(0,prev,D,2.072,h-prev-.032,base);
    face(0,h-.032,D,2.072,.032,cream);
    masonry.quad(point(-1.036,h,D),point(1.036,h,D),point(1.036,h,B),
      point(-1.036,h,B),[0,1,0],uv,stone);
    for(const side of [-1,1]){
      const s=side*1.036;
      const q=[point(s,under,D),point(s,under,B),point(s,h,B),point(s,h,D)];
      masonry.quad(...(side<0?q.reverse():q),[side*dx,0,side*dz],uv,base);
    }
    prev=h;
  }

  // Rectangular red borders around the faded green squares. Give
  // neighbouring courses the same ground samples all along the join.
  const pad=buf('pave',x,z),count=Math.ceil((depth-1.25)/1.32);
  const foot=(s,d)=>{
    if(entry.ends){
      const [l,r]=entry.ends;
      d+=(l+(r-l)*(s+.94)/1.88-depth)*(d-1.25)/(depth-1.25);
    }
    const p=point(s,0,d);
    p[1]=ground(p[0],p[2])+.055;
    return p;
  };
  const edge=[.64,.345,.286],inside=[.454,.673,.578];
  const strip=(a,b,l,r,c)=>{
    const q=[foot(r,a),foot(l,a),foot(l,b),foot(r,b)];
    pad.quad(...q,[0,1,0],q.map(([X,,Z])=>[X*.86,Z*.86]),c);
  };
  for(let i=0;i<count;i++){
    const a=1.25+(depth-1.25)*i/count,b=1.25+(depth-1.25)*(i+1)/count;
    strip(a,a+.096,-.94,.94,edge);
    for(const [l,r] of [[-.94,-.809],[-.809,.809],[.809,.94]]){
      strip(a+.096,b,l,r,l<0&&r>0?inside:edge);
    }
  }
}
