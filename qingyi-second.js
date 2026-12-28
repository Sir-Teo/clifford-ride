// 青怡路 between the southern turning circle and 二街, fitted to the
// aerial parking rows. Station u goes north, v goes east.
import {roadCell} from './road-surface.js';
const x0=-313.6,z0=5.6,n=Math.hypot(.8,213.2),tx=-.8/n,tz=-213.2/n;
const xy=(u,v)=>[x0+u*tx-v*tz,z0+u*tz+v*tx];
const edge=3.82,outer=9.51;
const west=-1,east=1;
const rows=[
  // Side, start, pitch, number of stalls, outside edge, occupied.
  [west,8,3.1,4,outer,[0,1,3]],
  [west,32.1,3.1,11,outer,[0,1,2,3,5,7,9,10]],
  [east,8,6.65,2,6.47,[0]],
  [east,32.5,6.65,3,6.47,[0,1,2]],
  [east,60.7,3.1,2,outer,[0,1]]
];
const measured=r=>r?.i===573&&r.n==='青怡路'&&r.c===7&&r.w===5.5&&
  r.p.length===2&&r.p[0].join()==='-313.6,5.6'&&r.p[1].join()==='-314.4,-207.6';
const old=new Map([[-40,-3106],[-95,-3106],[-258,-3107],[-394,-3107],[-589,-3108]]);
export function secondPlan(D){
  const r=D.roads[573];
  if(!D.qiCircle||D.qiSecond||r?.[0]!==7||r[1]!==5.5||r[4]!=='青怡路'||
    r[5]?.join()!=='-3136,56,-3144,-2076')return D;
  const bays=D.bays.filter(([x,z])=>old.get(z)!==x);
  if(D.bays.length-bays.length!==old.size)return D;
  const cars=[],paint=new Map(D.qiBays.paint);
  const colours=[[.64,.64,.62],[.353,.361,.376],[.069,.07,.084],[.746,.714,.663]];
  for(const [s,start,pitch,,far,occupied] of rows)for(const j of occupied){
    const [x,z]=xy(start+pitch*(j+.5),s*(far+edge)/2);
    const car=[Math.round(x*10),Math.round(z*10),4,pitch>5?0:s===east?157:-157];
    if(cars.length>=old.size)paint.set(car,{c:colours[(cars.length+j)%4],parkModel:j%2});
    cars.push(car);
  }
  let used=0;
  const items=D.items.map(t=>{
    const [X,Z,k,a]=t;
    if(k===4&&old.get(Z)===X)return cars[used++];
    if(k>2||X< -3240||X> -3030||Z>8||Z< -635)return t;
    const dx=X/10-x0,dz=Z/10-z0,u=dx*tx+dz*tz,v=dz*tx-dx*tz;
    if(u<5||u>68.4||Math.abs(v)>outer+.35)return t;
    const side=Math.sign(v),far=side===west||u>=60?outer:6.47;
    if(Math.abs(v)>far+.6)return t;
    const d=side===east&&u>56&&u<60?55.36:u>=26&&u<31.4?u-5.8:u;
    const [x,z]=xy(d,side*(far+(k===2 ? .506 : 1.06)));
    return [Math.round(x*10),Math.round(z*10),k,a];
  });
  if(used!==old.size)return D;
  return {...D,items:items.concat(cars.slice(used)),bays,qiSecond:{cars},qiBays:{...D.qiBays,paint}};
}

// Paved garden spurs stop at the edge of legible tree cover.
const walks=[
  [[-edge,23.2],[-9.8,23.2],[-14.4,23.1],[-16.3,22.4],[-18.1,21.1]],
  [[edge,59],[10.5,59],[14.7,58.8],[19.3,58],[24,57.9]]
];
export function secondLift(x,z){
  if(x< -333||x> -289||z< -62||z>2.65)return 0;
  const a=x-x0,b=z-z0,u=tx*a+tz*b,v=tx*b-tz*a;
  if(Math.abs(v)<=edge)return u>=3&&u<=67.5 ? .13 : 0;
  if(Math.abs(v)<10.3&&u>=26.35&&u<=31.05)return .117;
  for(const [side,start,pitch,count,far] of rows)
    if(v*side>0&&Math.abs(v)<=far&&u>=start&&u<=start+pitch*count)return .143;
  for(const walk of walks)for(let i=1;i<walk.length;i++){
    const [l,c]=walk[i-1],[r,d]=walk[i],t=(v-l)/(r-l);
    if(t>=0&&t<=1&&Math.abs(c+(d-c)*t-u)<.815)return .126;
  }
  return 0;
}

export function secondTable(r,crossings){
  if(!measured(r))return;
  const d=13.5,half=3.2,[x,z]=xy(d,0),point=(u,v)=>xy(u+d,v);
  if(crossings.some(([a,b,R])=>Math.hypot(x-a,z-b)<=half+R+2))return;
  return {x,z,d,r,tx,tz,half,count:10,point,table:true,shoulder:edge};
}
// Sample the same diagonals as the two extended edges. The central
// strip still samples the native 5.5 m road and its compact variant.
export function shoulderCell({point,shoulder,r},ground,h){
  const width=shoulder-r.w/2,centre=(shoulder+r.w/2)/2;
  const run=s=>roadCell((u,v)=>point(u,v+s*centre),width,(x,z)=>ground(x,z)+h,true);
  const left=run(-1),right=run(1);
  return (u,v,y)=>v<0?left(u,v+centre,y):right(u,v-centre,y);
}

export function secondPaving({buf,ground,lin}){
  const up=[0,1,0],concrete=lin('#bfc1be'),kerb=lin('#afa996'),white=lin('#f9f7e8'),tan=lin('#c9c5b9');
  const p=(u,v,h)=>{
    const [x,z]=xy(u,v);
    return [x,ground(x,z)+h,z];
  };
  const quad=(mat,q,n,c)=>buf(mat,x0,z0).quad(...q,n,q.map(([x,,z])=>[x*.28,z*.28]),c);
  const band=(a,b,l,r,h,c,mat)=>quad(mat,[p(a,l,h),p(a,r,h),p(b,r,h),p(b,l,h)],up,c);
  for(const s of [west,east]){
    // Keep the same diagonal on both shoulders as in shoulderCell.
    const [a,b]=s<0?[-edge,-2.75]:[2.75,edge];
    for(let d=3;d<67.5;d+=3)band(d,Math.min(67.5,d+3),a,b,.13,concrete,'lane');
    // Preserve the existing access to the inferred 二街 passage.
    for(let j=0;j<3;j++)band(26.35,31.05,s*(edge+2.16*j),s*(edge+2.16*(j+1)),.117,concrete,'lane');
  }
  for(const [side,start,pitch,count,far] of rows){
    const k=side*far,f=k+side*.148;
    for(let i=0;i<count;i++){
      const a=start+i*pitch,b=a+pitch;
      const n=Math.ceil((far-edge)/2.1),m=Math.ceil(pitch/3.2);
      for(let l=0;l<n;l++)for(let j=0;j<m;j++){
        const delta=(far-edge)/n;
        band(a+pitch*j/m,a+pitch*(j+1)/m,side*(edge+l*delta),side*(edge+(l+1)*delta),.143,concrete,'lane');
      }
      quad('kerb',[p(a,k,.13),p(b,k,.13),p(b,k,.249),p(a,k,.249)],[-side,0,0],kerb);
      band(a,b,k,f,.249,kerb,'kerb');
      quad('kerb',[p(a,f,.249),p(b,f,.249),p(b,f,-.015),p(a,f,-.015)],[side,0,0],kerb);
    }
    for(let i=0;i<=count;i++){
      const d=start+i*pitch;
      band(d-.046,d+.046,side*(edge+.38),k,.157,white,'paint');
    }
  }
  for(const walk of walks)for(let i=1;i<walk.length;i++){
    const [l,c]=walk[i-1],[r,d]=walk[i],n=Math.ceil(Math.abs(r-l)/1.8);
    const P=(j,s)=>p(c+(d-c)*j/n+s*.815,l+(r-l)*j/n,.126);
    for(let j=0;j<n;j++)quad('pave',[P(j,-1),P(j+1,-1),P(j+1,1),P(j,1)],up,tan);
  }
}
