// Two narrow stepping-stone walks behind the end piers of 十六街.
// The garden openings are not surveyed streets and add no routing edges.
import {clippedRows} from './cuiyi-east.js';

const north=[[-523.126,61.68],[-517,62.35],[-512,61.86],[-505.25,61.46],[-499.68,62.04]];
const south=[[-492.04,62.04],[-487,62.56],[-479.4,61.74],[-474,62.02],[-467.5,62.97],[-462.733,62.17]];
const X=59.45,Z=-466.62,west=-2.96,east=2.53,depth=1.76;
export function steppingX(z){
  const points=z< -497?north:south;
  let i=1;
  while(i<points.length-1&&z>points[i][0])i++;
  const [a,x]=points[i-1],[b,y]=points[i],t=Math.max(0,Math.min(1,(z-a)/(b-a)));
  return x+(y-x)*t*t*(3-2*t);
}
function rise(z){
  const near=z< -497?-499.68-z:z+492.04,far=z< -497?z+523.126:-462.733-z;
  return .036+.094*Math.max(0,1-near/1.49)+.054*Math.max(0,1-far/.94);
}
export function steppingLift(x,z){
  if(x<X-3||x>64||z< -523.126||z> -462.733)return 0;
  if(x>X+west&&x<X+east&&Math.abs(z-Z)<depth)return .069;
  return (z<=-499.68||z>=-492.04)&&Math.abs(x-steppingX(z))<.375?rise(z):0;
}

const up=[0,1,0],uv=[[0,0],[0,1],[1,1],[1,0]];
function stones({ground,buf,lin},rand,line){
  const z0=line[0][0],z1=line.at(-1)[0],n=Math.round((z1-z0)/.512);
  const colors=['#a69680','#b6aa91','#b3a187','#a5967f','#ada18b'].map(lin),shade=lin('#796c58');
  for(let j=0;j<n;j++){
    const a=z0+(z1-z0)*j/n,b=z0+(z1-z0)*(j+1)/n-(j===n-1?0:.061+.041*rand());
    const w=.362+.019*rand(),x=steppingX(a),Q=buf('plain',x,a);
    const p=(z,d,h=rise(z)+.003)=>{
      const u=steppingX(z)+d*w;
      return [u,ground(u,z)+h,z];
    };
    const q=[p(a,-1),p(b,-1),p(b,1),p(a,1)];
    Q.quad(...q,up,uv,colors[j%5]);
    for(let i=0;i<4;i++){
      const l=q[i],r=q[(i+1)%4],nx=(l[2]-r[2]),nz=r[0]-l[0],len=Math.hypot(nx,nz);
      const side=t=>[t[0],t[1]-rise(t[2])-.026,t[2]];
      Q.quad(l,r,side(r),side(l),[nx/len,0,nz/len],uv,shade);
    }
  }
}

function planting(W,rand){
  const row=clippedRows(W,rand),{ground,cyl,solid,box}=W;
  // Low ivy on the shaded side, lawn and isolated clipped shrubs opposite.
  for(const s of [-1,1]){
    const p=[];
    for(let i=0;i<=11;i++){
      const z=-521.7+i*1.918;
      p.push([steppingX(z)+s*1.016,z]);
    }
    row(p,s>0?'#9dcca1':'#89b584',.191,.56);
  }
  row([[60.37,-490.82],[60.51,-489.1],[60.63,-487.78],[60.51,-486]],'#9cc47e',.46,.42);
  row([[63.75,-484.91],[63.89,-483.62],[64,-481.72]],'#bfc58e',.342,.47);
  row([[64.23,-473.34],[64.08,-472.12],[64.21,-470.79]],'#b7918b',.46,.375);
  // Flared burgundy leaf clusters along the raised ground behind the pipes.
  const leaves=W.buf('white',64,-472),colors=['#96485b','#a05a69','#67434a','#dda5aa'].map(W.lin);
  for(let i=0;i<16;i++){
    const x=63.96+.47*rand(),z=-473.18+2.38*rand(),y=ground(x,z);
    for(let j=0;j<9;j++){
      const a=j*.698+rand(),c=Math.cos(a),s=Math.sin(a),r=.12+.32*rand();
      const w=.18+rand()*.37,pt=(h,v)=>[x+c*r*h+v*s,y+.33+w*h,z+s*r*h-v*c];
      leaves.quad(pt(0,0),pt(.59,-.089),pt(1,0),pt(.68,.079),[-c*.8,.6,-s*.8],uv,
        colors[(i*3+j)%4],undefined,[.46,.72,1,.85]);
    }
  }
  // A dark, short garden light in the lawn behind the stone path.
  const u=63.96,v=-488.06,h=ground(u,v);
  cyl('metal',u,h-.02,v,.065,.399,'#3e3a30',8);
  cyl('white',u,h+.377,v,.09,.122,'#d4ccaf',8);
  cyl('metal',u,h+.477,v,.115,.074,'#36362f',8,.043);
  solid(u,v,.18,.18);
  // Three thin white pipes with contrasting collars beside the southern bend.
  for(const [x,z] of [[60.64,-471.87],[60.07,-471.78],[59.48,-471.76]]){
    const y=ground(x,z);
    cyl('plain',x,y-.05,z,.045,.586,'#ece6d1',7);
    for(const dy of [.359,.494])cyl('metal',x,y+dy,z,.053,.039,'#3d3933',7);
    solid(x,z,.1,.1);
  }
  // Square service lid in the grass immediately behind the parking strip.
  const y=ground(60.91,-491.46);
  box('metal',60.91,y-.018,-491.46,.494,.048,.487,'#c9c8b5');
  box('metal',60.91,y+.031,-491.46,.357,.012,.351,'#857e70');
}

function playFrame(W){
  const {buf,ground,lin,box,cyl,solid}=W,Q=buf('white',X,Z);
  const clay='#ad3635',blue='#608daa',warm='#de9a31',cream='#e8e4d6',pad=lin('#d6c7ab');
  const y=ground(X,Z)+.069,P=(x,h,z)=>[X+x,y+h,Z+z];
  const B=(x,h,z,w,r,d,c,a=0)=>box('metal',X+x,y+h,Z+z,w,r,d,c,0,0,a);
  const p=(x,z,h=.069)=>[X+x,ground(X+x,Z+z)+h,Z+z];
  const edges=[p(west,-depth),p(west,depth),p(east,depth),p(east,-depth)];
  Q.quad(...edges,up,uv,pad);
  for(let i=0;i<4;i++){
    const l=edges[i],r=edges[(i+1)%4],foot=t=>[t[0],t[1]-.109,t[2]];
    Q.quad(l,r,foot(r),foot(l),[[-1,0,0],[0,0,1],[1,0,0],[0,0,-1]][i],uv,pad);
  }
  // Four slim posts, a single shallow hipped roof and a raised landing.
  B(0,.998,0,1.08,.124,1.04,'#50758c');
  solid(X,Z,1.08,1.06);
  for(const side of [-1,1]){
    const z=side*.496;
    for(const x of [-.49,.49]){
      cyl('metal',X+x,y-.055,Z+z,.048,2.612,side>0?clay:cream,8);
      cyl('metal',X+x,y+1.037,Z+z,.063,.095,blue,8);
    }
    B(0,1.858,z,1,.061,.054,clay);
    for(let j=-3;j<=3;j++)B(j*.119,1.108,z,.03,.751,.036,j%2?warm:cream);
    const roof=(s,a,h)=>P(s*a,h,side*a);
    const l=roof(-1,.797,2.518),r=roof(1,.797,2.518),a=roof(-1,.035,3.183),b=roof(1,.035,3.183);
    const c=lin('#7fadc9');
    Q.quad(l,r,b,a,[0,.753,side*.658],uv,c);
    const turn=([x,y,z])=>[X+z-Z,y,Z+x-X];
    Q.quad(...[l,r,b,a].map(turn),[side*.658,.753,0],uv,c);
  }
  B(0,2.455,0,1.595,.066,1.595,blue);
  B(0,3.17,0,.078,.035,.078,cream);
  // Ochre stair descends east. Both rails pitch alongside the treads.
  for(let i=0;i<6;i++)B(.65+i*.228,.91-i*.171,0,.231,.055,.699,warm);
  for(const side of [-1,1]){
    for(const h of [.459,1.18])B(1.224,h,side*.35,1.746,.084,.058,h<1?warm:clay,-.65);
    for(let i=0;i<4;i++)B(.559+i*.439,.973-i*.335,side*.35,.047,.78,.048,clay);
  }
  solid(X+1.224,Z,1.411,.764);
  // Moulded chute. The low exit flattens westward on the concrete.
  const chute=[[-.51,1.125],[-.716,1.111],[-.873,1.067],[-1.868,.391],
    [-2.07,.317],[-2.32,.286],[-2.527,.288]];
  for(let j=1;j<chute.length;j++){
    const [a,h]=chute[j-1],[b,k]=chute[j],angle=Math.atan2(h-k,a-b);
    const rail=(z,dy,t,d,c)=>B((a+b)/2,(h+k-t)/2+dy,z,Math.hypot(a-b,h-k)+.015,t,d,c,angle);
    rail(0,-.029,.058,.694,'#558eba');
    for(const s of [-1,1])rail(s*.342,.064,.218,.052,'#47759e');
  }
  B(-2.291,-.057,0,.101,.315,.628,blue);
  solid(X-1.505,Z,2.067,.755);
}

export function steppingWalks(W){
  if(!W.D?.cuiyiWalk||!W.D.cuiyiEast)return;
  const rand=W.rng(1598);
  stones(W,rand,north);
  stones(W,rand,south);
  planting(W,rand);
  playFrame(W);
}
