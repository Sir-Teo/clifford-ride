// The northern 青怡路 and its 六街 junction. Dimensions are aerial fits.
import {streetCastings} from './street-castings.js';
import {grassBlock} from './shan-pavers.js';
import {axialLift,axialPaving} from './qingyi-second.js';
const x0=-314.7,z0=-277.3,n=Math.hypot(.8,225.4),tx=-.8/n,tz=-225.4/n;
const xy=(u,v)=>[x0+u*tx-v*tz,z0+u*tz+v*tx];
const north=r=>r?.i===77&&r.n==='青怡路'&&r.w===5.5&&r.c===7&&
  r.p.length===2&&r.p[0].join()==='-314.7,-277.3'&&r.p[1].join()==='-315.5,-502.7';
const sixth=r=>r?.i===78&&r.n==='青怡六街'&&r.w===5.5&&r.c===7&&
  r.p[0].join()==='-279.5,-242.9'&&r.p[1]?.join()==='-153.8,-243.4';

const rows=[
  // Side, start, pitch, number of spaces, back edge, occupied bays.
  [-1,9,3.1,4,9.42,[0,1,2,3]],
  [-1,25,3.1,6,9.42,[0,1,2,4,5]],
  [1,12.4,3.1,4,9.42,[0,1,2,3]],
  [1,33,3.1,3,9.42,[0,1,2]]
];
const plan={xy,x0,z0,margin:()=>3.82,rows,walks:[],passages:[48.51],start:9,end:51};
const old=[-2867,-2921,-2977,-3032,-3114,-3168,-3223,-3279];
const replace=(x,z)=>x>=-3118&&x<=-3116&&old.includes(z);
export function qiNorthPlan(D){
  const r=D.roads?.[77];
  if(!D.qiRim||D.qiNorth||r?.[0]!==7||r[1]!==5.5||r[4]!=='青怡路'||
    r[5]?.join()!=='-3147,-2773,-3155,-5027')return D;
  const bays=D.bays.filter(([x,z])=>!replace(x,z));
  if(D.bays.length-bays.length!==old.length)return D;
  const cars=[],paint=new Map(D.qiBays.paint);
  const palette=[[.743,.724,.69],[.355,.353,.361],[.046,.04,.044],[.44,.45,.48]];
  for(const [s,start,pitch,,far,occupied] of rows)for(const j of occupied){
    const [x,z]=xy(start+pitch*(j+.5),s*(far+3.82)/2);
    const car=[Math.round(x*10),Math.round(z*10),4,pitch>5?0:(j===1||j===4?s:-s)*157];
    if(s===1&&start===12.4&&j===0)paint.set(car,{c:[.36,.031,.026],parkModel:1});
    else if(cars.length>=old.length)paint.set(car,{c:palette[(cars.length+j)%4],parkModel:j%3});
    cars.push(car);
  }
  let used=0;
  const items=D.items.map(t=>{
    const [X,Z,k,a]=t;
    if(k===4&&replace(X,Z))return cars[used++];
    if(k>2||X< -3260||X> -3030||Z> -2850||Z< -3290)return t;
    const dx=X*.1-x0,dz=Z*.1-z0,u=dx*tx+dz*tz,v=dz*tx-dx*tz,s=Math.sign(v);
    const move=(d,w)=>{
      const [x,z]=xy(d,w*s);
      return [Math.round(x*10),Math.round(z*10),k,a];
    };
    const passage=plan.passages.find(d=>Math.abs(u-d)<2.86);
    if(passage)return move(passage+(u>passage?3.44:-3.36),7.25+(u-passage)*.85);
    const row=rows.find(([side,d,p,n])=>s===side&&u>=d-.65&&u<=d+p*n+.65);
    if(!row||Math.abs(v)>row[4]+.5)return t;
    return move(u,row[4]+(k===2 ? .47 : 1.09));
  });
  if(used!==old.length)return D;
  return {...D,items:items.concat(cars.slice(used)),bays,qiBays:{...D.qiBays,paint},qiNorth:{cars}};
}
export const qiNorthCut=(x,z)=>z< -286.2&&z> -328.45;
// 1:54–2:10 in the July walk shows a dark grid at the fronts of the
// stalls, plus one round cover between the table and the path.
export function qiNorthPaving(site){
  site.mats.shanPaver??=grassBlock();
  axialPaving(site,{...plan,gridEnd:43.6});
}
export function qiNorthIron(r,surface,buf){
  if(north(r))streetCastings(r,surface,buf,[],[[26.52,1.49]]);
}

export function qiNorthMarker({roads,ground,box}){
  if(!north(roads[77]))return;
  const [x,z]=xy(45.68,4.14),y=ground(x,z);
  const dark='#3e3530',yellow='#f1bf38';
  box('plain',x,y-.025,z,.33,.119,.33,dark);
  box('plain',x,y+.094,z,.235,.29,.235,yellow);
  box('plain',x,y+.384,z,.235,.11,.235,dark);
  box('plain',x,y+.494,z,.235,.142,.235,yellow);
  box('plain',x,y+.636,z,.246,.041,.246,dark);
}

export function qiNorthLift(x,z){
  if(x< -327||x> -303||z> -286||z< -329)return 0;
  const a=x-x0,b=z-z0;
  return axialLift(a*tx+b*tz,b*tx-a*tz,plan);
}

// The north arm has fitted shoulders. Keep the eastern bands within
// the original narrower surveyed lane beside the parallel garden wall.
export function qiNorthTables(roads,crossings){
  const out=[];
  const table=(r,d,half,count,shoulder)=>{
    const [[a,b],[c,e]]=r.p,L=Math.hypot(c-a,e-b),tx=(c-a)/L,tz=(e-b)/L;
    const point=(u,v)=>[a+tx*(d+u)-tz*v,b+tz*(d+u)+tx*v],[x,z]=point(0,0);
    if(crossings.every(([u,v,R])=>Math.hypot(x-u,z-v)>half+R+2))
      out.push({x,z,d,r,tx,tz,half,count,point,table:true,shoulder});
  };
  if(north(roads[77]))table(roads[77],13.5,3.2,10,3.82);
  if(sixth(roads[78]))table(roads[78],16.5,2.14,8);
  return out;
}
