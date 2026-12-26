// B1 play pool. The sightline across the water from the west shows two
// pink parrots, a strawberry crawl-through and a straight rainbow chute.
// Estimate dimensions from the railings and steps in the poolside photo.
import {Vector3} from './lib/three.module.min.js';

const {sin,cos,PI}=Math,tau=2*PI;
const V=(x,y,z)=>new Vector3(x,y,z);
const origin=V(706,33.17,-804.8);
const red='#d52e44',orange='#ff852b',gold='#ffc921',green='#1fa366',
  mint='#20cabb',blue='#168ebd',violet='#aa347c',pink='#f55996',ivory='#fff1d2';

// Common frame for the folded sheets, skin of the fruit and shaped tops.
// All the fine details share the club's opaque painted geometry batch.
function fabric({buf,lin}){
  const b=buf('white',origin.x,origin.z);
  function sheet(n,m,point,colour,flip=false){
    const k=b.nv,positions=[];
    for(let j=0;j<=m;j++)for(let i=0;i<=n;i++)
      positions.push(point(i/n,j/m));
    const at=(i,j)=>positions[j*(n+1)+i];
    for(let j=0;j<=m;j++)for(let i=0;i<=n;i++){
      const p=at(i,j);
      const u=at(Math.min(i+1,n),j).clone().sub(at(Math.max(i-1,0),j));
      const v=at(i,Math.min(j+1,m)).clone().sub(at(i,Math.max(j-1,0)));
      const norm=u.cross(v).normalize();
      if(flip)norm.negate();
      const c=lin(typeof colour==='function'?colour(i/n,j/m):colour);
      b.v(p.x+origin.x,p.y+origin.y,p.z+origin.z,norm.x,norm.y,norm.z,0,0,...c);
      if(i&&j){
        const q=k+j*(n+1)+i;
        b.tri(q-n-2,q-n-1,q,q-n-2,q,q-1);
      }
    }
  }
  function oval(x,y,z,w,h,d,c,n=8,m=5){
    sheet(n,m,(u,v)=>{
      const a=tau*u,t=PI*(v-.5)*.984;
      return V(x-w*cos(a)*cos(t),y+h*sin(t),z+d*sin(a)*cos(t));
    },c);
  }
  return {sheet,oval};
}

function fruit({sheet,oval}){
  const x=-3,z=-5.2;
  const point=(t,y,r)=>V(x-r*cos(t),y,z+r*sin(t));
  const radius=y=>1.37-.37*(y-.93)**2;
  const upper=t=>1.62+.115*sin(9*t+.32);
  const fruitPoint=(t,y,add=0)=>point(t,y,radius(y)+add);
  // Three walk-through arches cut out of the red skin. Turn the outer
  // rim of each opening inward so it reads in silhouette and in shadow.
  for(let i=0;i<3;i++){
    const axis=tau*i/3-PI/6;
    const opening=u=>[axis-.44*cos(u*PI),.83+.52*sin(u*PI)];
    const wall=u=>axis+.44+(tau/3-.88)*u;
    sheet(10,3,(u,v)=>{
      const [t,y]=opening(u);
      return fruitPoint(t,y+(upper(t)-y)*v);
    },red);
    sheet(10,1,(u,v)=>fruitPoint(...opening(u),-.107*v),'#9f2336',true);
    for(const side of [-1,1])sheet(5,1,(u,v)=>
      fruitPoint(axis+.44*side,-.07+.9*u,-.107*v),'#932334',side<0);
    for(const [lo,hi,c,n] of [[-.07,.678,red,4],[.678,.74,ivory,1],[.74,.83,red,1]])
      sheet(14,n,(u,v)=>fruitPoint(wall(u),lo+v*(hi-lo)),c);
    sheet(14,5,(u,v)=>{
      const t=wall(u);
      return fruitPoint(t,.83+v*(upper(t)-.83));
    },red);
    // Sugar sprinkles and five-petal flowers wrap around the shell.
    for(let j=0;j<12;j++){
      const t=wall(.088+.205*(j%5)),y=j<5?.185+.2*(j%2):j<10?.905+.35*(j%2):1.29;
      if(j===7)continue;
      const a=j*2.54,w=.063,h=.035;
      sheet(6,1,(u,v)=>{
        const s=u*tau,r=v?.072:1;
        return fruitPoint(t+(cos(s)*cos(a)*w-sin(s)*sin(a)*h)*r,
          y+(cos(s)*sin(a)*w+sin(s)*cos(a)*h)*r,.013);
      },[ivory,blue,'#ff92a1'][j%3]);
    }
    for(let j=0;j<5;j++){
      const a=tau*j/5;
      sheet(7,1,(u,v)=>{
        const l=.089+.079*cos(u*tau)*(v?.02:1),h=.068*sin(u*tau)*(v?.02:1);
        return fruitPoint(wall(.5)+.75*(cos(a)*l-sin(a)*h),
          1.072+sin(a)*l+cos(a)*h,.023);
      },'#ff91ad');
    }
  }
  // Scalloped turquoise cap with a thin yellow hem and a crown of leaves.
  const hood=(u,v)=>{
    const t=u*tau,a=v*1.55;
    return point(t,upper(t)+(2.23-upper(t))*sin(a),(radius(upper(t))+.034)*cos(a));
  };
  sheet(72,1,(u,v)=>point(u*tau,upper(u*tau)-.065+.066*v,radius(upper(u*tau))-.02+.054*v),gold);
  sheet(72,6,hood,'#38c2db');
  for(let j=0;j<18;j++){
    const p=hood(j/18,j%2?.38:.26);
    oval(p.x,p.y,p.z,.074,.055,.069,j%3?ivory:gold,6,3);
  }
  for(let j=0;j<6;j++){
    const a=tau*j/6-.18;
    sheet(7,2,(u,v)=>{
      const r=.04+u*(j%2?.94:1.25),s=(v-.5)*(.043+.53*sin(u*PI));
      return V(x+r*cos(a)-s*sin(a),2.18+u*(1.13-u*1.06)-Math.abs(s)*.42,z+r*sin(a)+s*cos(a));
    },j%2?'#f0902a':gold,true);
  }
  oval(x,2.37,z,.081,.27,.081,gold);
}

// A row of curled pink waves surmounts the little stair. The two
// parallel relief bands follow the same profile as the handrail above it.
function crest({sheet},pole){
  const path=(t,s)=>{
    const a=-tau*3.55*t;
    return V(-1.03,2.84+.223*cos(a)+s,.568+1.66*t+.061*sin(a));
  };
  for(const t of [0,1]){
    const p=path(t,.237);
    pole(p.x,p.z,.91,p.y,.056,gold);
  }
  sheet(52,3,(u,v)=>path(u,.34*v),pink);
  for(const h of [.045,.198,.34]){
    sheet(52,4,(u,v)=>{
      const p=path(u,h+.04*cos(v*PI));p.x-=.052*sin(v*PI);return p;
    },h===.34?'#feafc3':violet);
  }
}

function parrot({sheet,oval},x,y,z){
  // The pointed tail rises into the rounded back and compact head.
  sheet(12,12,(u,v)=>{
    const a=u*tau,l=1.28*v-.59;
    const r=.012+.184*sin(v*PI)**.68*(1.59-1.5*v);
    return V(x+l,y-.019-.32*l-.222*l*l+r*sin(a),z+r*cos(a)*.81);
  },'#e84675');
  oval(x-.523,y+.105,z,.155,.16,.154,'#ff7a96',9,6);
  oval(x-.66,y+.095,z,.125,.078,.105,'#ffb244');
  for(const s of [-1,1]){
    oval(x-.565,y+.134,z+s*.138,.041,.046,.021,ivory,6,4);
    oval(x-.577,y+.135,z+s*.155,.021,.024,.009,'#252933',6,3);
    sheet(8,2,(u,v)=>{
      const h=(v-.5)*(.02+.172*sin(PI*u));
      return V(x-.29+.66*u,y+.071-.211*u+h,z+s*(.105+.038*sin(PI*u)));
    },u=>u<.38?'#ff9ea6':'#be2b63',s<0);
  }
}

function chute({sheet},bar,pole){
  // A shallow runout, then the last few centimetres disappear under water.
  const x=2.595,z=2.489,dx=-4.195,dz=2.951;
  const point=(u,h,s)=>{
    // Start square to the edge, then curl west clear of both corner posts.
    const y=2.185-2.215*u*u*(3-2*u);
    const turn=dx*u*(4-3*u),L=Math.hypot(turn,dz);
    return V(x+dx*u*u*(2-u)+s*dz/L,y+h,z+dz*u-s*turn/L);
  };
  const section=[[-.413,.23],[-.393,.261],[-.337,.243],[-.307,.094],[-.255,.032],
    [-.18,.008],[0,0],[.18,.008],[.255,.032],[.307,.094],[.337,.243],[.393,.261],
    [.413,.23],[.382,.043],[.294,-.035],[0,-.069],[-.294,-.035],[-.382,.043],[-.413,.23]];
  const colours=[pink,'#ea3945',orange,gold,mint];
  for(let i=0;i<5;i++){
    sheet(5,section.length-1,(u,v)=>{
      const [s,h]=section[Math.round(v*(section.length-1))];
      return point((i+u)*.2,h,s);
    },colours[i]);
  }
  for(const t of [.2,.4,.6,.8]){
    // A moulded flange on the outside of each coloured section.
    sheet(1,6,(u,v)=>{
      const [s,h]=section[12+Math.round(v*6)];
      return point(t+.007*(u-.5),h-.011,s*1.047);
    },colours[Math.round(t*5)-1]);
  }
  for(const u of [.23,.49,.76]){
    const p=point(u,-.092,0);
    pole(p.x,p.z,-.07,p.y,.06,ivory);
    bar(point(u,-.074,-.32),point(u,-.074,.32),.074,ivory);
  }
  for(const s of [-1,1]){
    bar(point(0,.216,.383*s),point(-.007,.977,.383*s),.063,orange);
    bar(point(-.007,.977,.383*s),point(.18,.46,.383*s),.063,orange);
    bar(point(.18,.46,.383*s),point(.195,.22,.383*s),.063,orange);
  }
  bar(point(-.007,.977,-.383),point(-.007,.977,.383),.063,orange);
}

export function clubSplash(env){
  const {beam,cyl,box}=env,{oval,sheet}=fabric(env);
  const bar=(a,b,w,c)=>beam('white',a.clone().add(origin),b.clone().add(origin),w,w,c);
  const pole=(x,z,base,top,r,c)=>cyl('white',origin.x+x,origin.y+base,origin.z+z,r,top-base,c,r<.04?6:10);
  const block=(x,y,z,w,h,d,c)=>box('white',origin.x+x,origin.y+y,origin.z+z,w,h,d,c);
  const rail=(a,b,c,h=.89)=>{
    const A=a.clone().add(V(0,h,0)),B=b.clone().add(V(0,h,0));
    bar(A,B,.058,c);
    const count=Math.ceil(a.distanceTo(b)/.157);
    for(let j=0;j<=count;j++){
      const v=a.clone().lerp(b,j/count);
      pole(v.x,v.z,v.y-.036,v.y+h,j===0||j===count?.029:.017,c);
    }
  };
  const stairs=(x,z,X,Z,w,lo,hi,n,c,hand)=>{
    const dx=(X-x)/n,dz=(Z-z)/n,rise=(hi-lo)/n;
    for(let i=0;i<n;i++){
      block(x+(i+.5)*dx,lo+i*rise-.039,z+(i+.5)*dz,dx?dx+.017:w,
        rise+.039,dz?dz+.017:w,c);
    }
    for(const s of [-1,1]){
      const a=s*w*.5*(dz?1:0),b=s*w*.5*(dx?1:0);
      rail(V(x+a,lo,z+b),V(X+a,hi,Z+b),hand);
      bar(V(x+a,lo-.055,z+b),V(X+a,hi-.055,Z+b),.094,hand);
    }
  };
  fruit({sheet,oval});

  // The low crosswalk runs along z. The orange and magenta pool stairs
  // lead to it from two directions, with a red ladder between them.
  for(const [x,z,w,d,y,c] of [
    [-.35,-1.83,1.65,1.76,.83,orange],
    [-.35,-.25,1.65,1.4,.96,red],
    [-.35,1.39,1.65,1.88,.96,gold],
    [-1.65,1.39,.95,1.28,.72,violet],
    [2.595,-.25,1.24,1.4,2.16,'#e5a414'],
    [2.595,1.47,1.24,2.04,2.16,gold]
  ]){
    block(x,y-.148,z,w-.003,.148,d-.003,c);
    for(let j=1;j<6;j++)block(x,y,z+d*(j/6-.5),w*.973,.009,.022,c===gold?'#ffd550':c);
  }
  stairs(-.35,-3.91,-.35,-2.71,1.16,0,.83,5,orange,pink);
  stairs(-3.085,1.39,-2.125,1.39,1.28,0,.72,4,'#cc3487',pink);
  for(const s of [-1,1]){
    const z=1.39+s*.64;
    rail(V(-2.125,.72,z),V(-1.175,.72,z),pink);
    pole(-1.175,z,-.07,1.98,.055,pink);
    const r=-.25+s*.51;
    pole(-1.64,r,-.07,1.77,.034,red);
    bar(V(-1.64,1.75,r),V(-1.175,1.75,r),.065,red);
  }
  for(let j=0;j<4;j++)bar(V(-1.64,.183+.224*j,-.76),V(-1.64,.183+.224*j,.26),.061,blue);
  for(const x of [-1.175,.475]){
    rail(V(x,.83,-2.71),V(x,.83,-.95),x<0?gold:green);
    if(x>0)rail(V(x,.96,.45),V(x,.96,2.33),blue);
    for(const [z,y,c] of [[-2.71,1.77,orange],[-.95,2.46,red],[.45,2.46,red],[2.33,3.02,gold]]){
      pole(x,z,-.07,y,.062,c);
      pole(x,z,-.07,.16,.094,'#e6e6cb');
      pole(x,z,y-.18,y-.105,.08,ivory);
    }
  }
  // Keep the route from the west steps to the central ladder open.
  rail(V(-1.175,.96,2.33),V(.475,.96,2.33),gold);
  block(-1.409,.862,-.25,.472,.095,1.025,red);
  block(-1.28,.71,1.39,.211,.131,1.246,gold);
  crest({sheet},pole);

  // A yellow canopy slopes toward the front ladder, with narrow seams.
  sheet(9,3,(u,v)=>V(-1.87+1.5*u,2.09+.58*u,-1.036+1.572*v),gold,true);
  for(const s of [-1,1]){
    const z=-.25+s*.786;
    bar(V(-1.87,2.09,z),V(-.37,2.67,z),.092,red);
    bar(V(-1.175,2.18,z),V(-1.735,2.135,z),.056,red);
  }
  for(let i=0;i<10;i++){
    const x=-1.87+.15*i,h=2.095+.058*i;
    bar(V(x,h,-1.045),V(x,h,.545),.03,'#f6ac1a');
  }
  stairs(.475,-.25,1.975,-.25,1.32,.96,2.16,7,gold,green);
  for(const x of [1.975,3.215]){
    for(const z of [-.95,.45,2.49]){
      pole(x,z,-.07,z<0?3.31:3.407,.064,z<0?green:gold);
      pole(x,z,-.07,.16,.095,ivory);
    }
  }
  rail(V(1.975,2.16,-.95),V(3.215,2.16,-.95),green);
  rail(V(3.215,2.16,-.95),V(3.215,2.16,2.49),blue);
  rail(V(1.975,2.16,.45),V(1.975,2.16,1.96),green);
  for(const x of [1.975,3.215]){
    // Folded ridge roof on the platform above the rainbow slide.
    for(const s of [-1,1]){
      bar(V(x,3.84,1.47),V(x,3.31,1.47+s*1.21),.114,'#ff9e13');
    }
  }
  for(const s of [-1,1]){
    sheet(1,1,(u,v)=>V(1.75+1.68*u,3.865-.55*v,1.47+1.28*s*v),gold,s>0);
    bar(V(1.75,3.316,1.47+1.28*s),V(3.43,3.316,1.47+1.28*s),.062,orange);
  }
  bar(V(1.716,3.87,1.47),V(3.47,3.87,1.47),.092,gold);
  chute({sheet},bar,pole);

  // The two shaped nozzles and the suspended blue pail sit above the
  // upper stair. The posts continue down to the submerged base plates.
  for(const [x,y,z] of [[-.9,3.53,-2.35],[1,4.15,-1.55]]){
    pole(x+.45,z,-.07,y-.095,.046,red);
    pole(x+.45,z,y-.245,y-.206,.074,orange);
    parrot({sheet,oval},x+.746,y-.096,z);
  }
  const arm=V(1.45,4.196,-1.18);
  bar(V(1.45,3.43,-1.55),V(1.45,3.78,-1.18),.078,red);
  pole(1.45,-1.18,3.78,4.196,.046,red);
  bar(arm,V(1.45,4.196,.4),.065,red);
  bar(V(1.45,4.196,.4),V(1.975,3.08,.4),.073,red);
  for(const z of [-.53,.03])bar(V(1.45,4.196,z),V(1.45,3.967,z),.036,blue);
  sheet(14,2,(u,v)=>{
    const r=.203+.125*v,a=tau*u;
    return V(1.45-r*cos(a),3.55+v*.607,-.25+r*sin(a));
  },blue);
  pole(1.45,-.25,3.535,3.575,.209,'#2a7284');
  sheet(14,1,(u,v)=>V(1.45-.335*cos(tau*u),4.119+.06*v,-.25+.335*sin(tau*u)),mint);
  // The hand wheel visible between the orange stair and roof.
  const axle=V(-1.22,1.808,-1.75);
  pole(axle.x,axle.z,.78,axle.y,.043,orange);
  bar(axle,V(-1.4,axle.y,axle.z),.083,orange);
  sheet(20,6,(u,v)=>{
    const r=.279+.034*cos(tau*v);
    return V(-1.38+.034*sin(tau*v),axle.y+r*cos(tau*u),axle.z+r*sin(tau*u));
  },blue);
  for(let k=0;k<3;k++){
    const a=PI*k/3;
    bar(V(-1.38,axle.y-.272*cos(a),axle.z-.272*sin(a)),
        V(-1.38,axle.y+.272*cos(a),axle.z+.272*sin(a)),.036,blue);
  }
  oval(-1.411,axle.y,axle.z,.063,.079,.079,gold);
}
