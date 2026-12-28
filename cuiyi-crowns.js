// Projecting fronts on 十六街 and 十七街. End points in the order of
// the joined ring, independent of which door leads to a garden path.
const crowns=new Map([
  ['8.3,-502.1,20.6,-502.1','pair'],['40.4,-502.1,52.7,-502.1','pair'],
  ['72.4,-501.9,84.7,-501.9','pair'],['84.4,-490.2,72.1,-490.2','pair'],
  ['52.4,-490.1,40,-490.1','pair'],['20.3,-490.1,8,-490.1','arch'],
  ['20.2,-550.6,7.8,-550.6','pair'],['52.2,-550.6,39.9,-550.6','pair'],
  ['84.7,-550.1,72.3,-550.1','pair'],['7.1,-563.6,19.5,-563.6','pair'],
  ['39.2,-563.6,51.6,-563.6','pair'],['71.7,-564,84,-564','pair']
]);
export const sixteenCrown=(a,b)=>crowns.get(a+','+b);
const uv=[[0,0],[1,0],[1,1],[0,1]],up=[0,1,0],down=[0,-1,0];
const chalk=[.83,.811,.774],stone=[.6,.561,.489],shadow=[.451,.411,.343];

// A curved central cap in front of the top stair. The curve is distinct
// from the much lower arch under it. The two cheeks meet at the window jambs.
export function stairCoping(Q,P,dx,half){
  const n=[0,0,dx],back=[0,0,-dx];
  const profile=[[-half,.386],[-2.1,.386]];
  for(let i=-7;i<=7;i++)profile.push([i*.3,.53+.36*Math.cos(i*Math.PI/14)**2]);
  profile.push([2.1,.386],[half,.386]);
  for(let i=1;i<profile.length;i++){
    const [a,y]=profile[i-1],[b,Y]=profile[i];
    if(a===b){
      const side=[a<0?-dx:dx,0,0];
      Q.quad(P(a,-1.125,y+.092),P(b,-1.125,Y+.092),P(b,.216,Y+.092),P(a,.216,y+.092),side,uv,chalk);
      Q.quad(P(a,-1.242,.386),P(a,-1.242,.622),P(a,-1.125,.622),P(a,-1.125,.386),side,uv,stone);
      continue;
    }
    const k=(Y-y)/(b-a),c=1/Math.hypot(1,k),normal=[-dx*k*c,c,0];
    Q.quad(P(a,-1.125,0),P(b,-1.125,0),P(b,-1.125,Y),P(a,-1.125,y),n,uv,chalk);
    Q.quad(P(a,.216,0),P(b,.216,0),P(b,.216,Y+.092),P(a,.216,y+.092),back,uv,stone);
    Q.quad(P(a,-1.242,y),P(b,-1.242,Y),P(b,-1.242,Y+.092),P(a,-1.242,y+.092),n,uv,stone);
    Q.quad(P(a,-1.242,y+.092),P(b,-1.242,Y+.092),P(b,.216,Y+.092),P(a,.216,y+.092),normal,uv,chalk);
    Q.quad(P(a,-1.242,y),P(b,-1.242,Y),P(b,-1.125,Y),P(a,-1.125,y),down,uv,shadow);
  }
  Q.quad(P(-half,-1.125,0),P(half,-1.125,0),P(half,0,0),P(-half,0,0),down,uv,shadow);
  for(const u of [-half,half]){
    const side=[Math.sign(u)*dx,0,0];
    Q.quad(P(u,-1.125,0),P(u,.216,0),P(u,.216,.386),P(u,-1.125,.386),side,uv,stone);
    Q.quad(P(u,-1.242,.386),P(u,.216,.386),P(u,.216,.478),P(u,-1.242,.478),side,uv,stone);
  }
}

export function stairArch({Q,P,n,course,roof,m}){
  const spring=roof-1.73;
  for(const sign of [-1,1]){
    const x=m+1.51*sign;
    course(x-.46,x+.46,roof-13.64,roof,1.125,chalk,true);
    for(const at of [roof-13.66,roof-7.31,roof-.82]){
      course(x-.532,x+.532,at,at+.115,1.193,stone,true);
      course(x-.553,x+.553,at+.115,at+.214,1.254,chalk,true);
    }
    course(x-.192,x+.192,roof-7.53,roof-.625,1.195,chalk,true);
  }
  const edge=(i,d)=>P(m-1.05*Math.cos(i*Math.PI/16),spring+.657*Math.sin(i*Math.PI/16),d);
  for(let i=0;i<16;i++){
    const a=edge(i,1.125),b=edge(i+1,1.125),dx=b[0]-a[0],dy=b[1]-a[1],k=Math.hypot(dx,dy);
    Q.quad(a,b,[b[0],roof,b[2]],[a[0],roof,a[2]],n,uv,chalk);
    Q.quad(edge(i,.06),a,b,edge(i+1,.06),[n[2]*dy/k,-Math.abs(dx)/k,0],uv,stone);
  }
}

// On the other five houses a pair of moulded caps stands proud of the
// shallow ridge behind. A recessed lower step and two thinner rolls run
// continuously around the front and the two ends of each projection.
export function balconyCrown({Q,P,dx,n,roof,l,r,course}){
  const layers=[
    [-.57,1.31,.054,stone],[-.49,1.345,.085,chalk],[-.388,1.156,.004,shadow],
    [.438,1.156,.004,chalk],[.488,1.226,.062,stone],[.583,1.226,.062,chalk],
    [.643,1.327,.129,stone],[.765,1.327,.129,chalk],[.854,1.425,.202,stone],
    [.969,1.425,.202,chalk],[1.02,1.565,.298,shadow],[1.129,1.565,.298,chalk]
  ];
  const point=([h,d,w],side,rear=false)=>P(side<0?l-w:r+w,roof+h,rear?.152:d);
  for(let j=1;j<layers.length;j++){
    const a=layers[j-1],b=layers[j],[y,v,u,c]=b;
    const h=y-a[0],d=v-a[1],w=u-a[2],k=Math.hypot(h,d),q=Math.hypot(h,w);
    Q.quad(point(a,-1),point(a,1),point(b,1),point(b,-1),[0,-d/k,n[2]*h/k],uv,c);
    if(y>0)Q.quad(point(a,-1,true),point(a,1,true),point(b,1,true),point(b,-1,true),[0,0,-n[2]],uv,stone);
    for(const s of [-1,1])Q.quad(point(a,s,true),point(a,s),point(b,s),point(b,s,true),[dx*s*h/q,-w/q,0],uv,c);
  }
  for(const a of [layers[0],layers.at(-1)])Q.quad(point(a,-1,true),point(a,1,true),point(a,1),point(a,-1),
    a===layers[0]?down:up,uv,a===layers[0]?shadow:chalk);

  // Thin brow projecting above the top balcony rail.
  course(l+.39,r-.39,roof-1.045,roof-.948,1.255,stone,true);
}

export function balconyRelief({Q,P,n,hi,floor,l,r}){
  const m=(l+r)/2,y=hi+floor*2+.446;
  const face=(u,h,d)=>P(m+u,y+h,1.304+d-.37*(2*u/(r-l))**2);
  for(let i=0;i<8;i++){
    const a=(r-l)*(i/8-.5),b=a+(r-l)/8;
    for(const [h,H,d,c] of [[-.714,-.658,.067,stone],[-.658,.674,0,chalk],[.674,.777,.085,stone],[.777,.91,.148,chalk]]){
      Q.quad(face(a,h,d),face(b,h,d),face(b,H,d),face(a,H,d),n,uv,c);
      if(d>0)for(const t of [h,H])Q.quad(face(a,t,d),face(b,t,d),face(b,t,-.028),face(a,t,-.028),t===h?down:up,uv,stone);
    }
    for(const t of [-.714,.91])Q.quad(face(a,t,0),face(b,t,0),P(m+b,y+t,.078),P(m+a,y+t,.078),t<0?down:up,uv,stone);
  }
  for(const side of [-1,1]){
    const u=side*(r-l)/2;
    Q.quad(face(u,-.714,0),face(u,.91,0),P(m+u,y+.91,.078),P(m+u,y-.714,.078),[side*n[2],0,0],uv,stone);
  }
  const ring=(i,r,d)=>face(r*Math.cos(i*Math.PI/10),r*Math.sin(i*Math.PI/10),d);
  for(let j=0;j<20;j++){
    for(const [a,b,d,D,c] of [[.516,.568,0,.094,stone],[.568,.616,.094,.094,chalk],[.616,.68,.094,0,shadow]]){
      const t=(j+.5)*Math.PI/10,K=Math.hypot(b-a,D-d),p=(d-D)/K;
      Q.quad(ring(j,a,d),ring(j,b,D),ring(j+1,b,D),ring(j+1,a,d),
        [n[2]*p*Math.cos(t),p*Math.sin(t),n[2]*(b-a)/K],uv,c);
    }
  }
}

// Dense drying rails either side of the arch near X 14.
// The colour groups and floor placement come from the street view.
// Individual garments are illustrative. No changes to the row's seeds.
const colours=[
  [.75,.066,.092],[.89,.86,.81],[.042,.041,.076],[.155,.27,.48],
  [.54,.15,.38],[.82,.43,.09],[.2,.52,.46]
];
export function stairWashing({M,C,P,n,left,right,y,j,f}){
  const pattern=j===0?(f===3?'102513204151201':f===2?'223142':''):f===3?'20123123':f===2?'413':'';
  if(!pattern)return;
  const a=left+.26,b=right-.26,h=y+2.26;
  const bar=[.19,.17,.141];
  const pt=k=>P(a+(b-a)*k,h-.044*Math.sin(k*Math.PI),1.305);
  for(const s of [a,b])M.quad(P(s,h+.225,.77),P(s,h+.27,.77),P(s,h+.02,1.335),P(s,h-.024,1.335),[n[2],0,0],uv,bar);
  for(let k=0;k<5;k++){
    const A=pt(k/5),B=pt((k+1)/5);
    M.quad(A,B,[B[0],B[1]+.025,B[2]],[A[0],A[1]+.025,A[2]],n,uv,bar);
  }
  for(let k=0;k<pattern.length;k++){
    const pos=(k+.5)/pattern.length,x=a+(b-a)*pos,t=pt(pos)[1],d=1.303-.037*(k%3);
    const w=.158+.014*(k%4),l=.733+.127*((k+1)%4),u=((k+1)%4)/4;
    M.quad(P(x-.01,t-.103,d),P(x+.01,t-.103,d),P(x+.01,t,1.305),P(x-.01,t,1.305),n,uv,bar);
    C.quad(P(x-w+.04,t-l,d-.026),P(x+w+.08,t-l+.057,d-.018),P(x+w,t,d),P(x-w,t,d),n,
      [[u+.004,0],[u+.246,0],[u+.246,1],[u+.004,1]],colours[pattern[k]]);
  }
}
