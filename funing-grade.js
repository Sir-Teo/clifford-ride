// 福宁路 on A区's eastern side. The elevation mesh represents the hillside
// right through the asphalt here, with 2.3 m between opposite gutters.
// Estimated levels along the existing alignment in metres from 耀福街.
import {pts} from './road-surface.js';
import {yaofuGrade} from './yaofu-grade.js';
const profile=[[0,44.1],[29,41.9],[65,40.3],[110,39.5],[135,39.6],
  [192,41.8],[228,42.1],[264,41.7],[320,41.5],[360,41.2],
  [396,39.7],[445,37.1],[492,36.1],[520,35.7],[550,34.2],
  [580,31.5],[606,29.1]];
const hash=line=>line?.reduce((s,v)=>s*31+v|0,0);
const junction=[[48,-451726656],[689,-331299551],[567,1334002912],
  [690,226527777],[691,210911929],[268,270711660],[687,-1454292141],[708,348808039]];
const cap=v=>Math.min(1,Math.max(0,v));
export function funingGrade(data,{nx,nz,step,h,H},box){
  if(nx!==392||nz!==314||step!==12||box[0]!==-2350||box[2]!==-1900)return;
  const road=data.roads?.[48],key=(x,z)=>(z-box[2])/step*nx+(x-box[0])/step;
  if(road?.[0]!==5||road[1]!==8.5||h[key(1130,-280)]!==935||h[key(1190,-16)]!==631||
    junction.some(([id,n])=>hash(data.roads[id]?.[5])!==n))return;
  // Approaching the bend, 福宁路 and 耀福街 run only 14 m apart.
  // Fit a shared gentle crown to both carriageways and the central verge.
  for(let x=770;x<=962;x+=step)for(let z=-580;z<=-424;z+=step){
    const k=key(x,z),dx=x-789,dz=z+540.5;
    const u=.92*dx+.391*dz,v=.92*dz-.391*dx+7;
    const weight=.65*cap((u+14)/57)*cap((965-x)/26)*cap((60-Math.abs(v))/44);
    const y=36.2+.061*Math.min(53,u)+.014*Math.max(0,u-53)+.036*Math.max(0,u-119)-.018*Math.abs(v);
    H[k]+=weight*(y-H[k]);
  }
  const line=pts(road[5]),segments=[];
  let along=0;
  for(let i=1;i<line.length;i++){
    const [x,z]=line[i-1],dx=line[i][0]-x,dz=line[i][1]-z,len=Math.hypot(dx,dz);
    segments.push({x,z,tx:dx/len,tz:dz/len,along,len});
    along+=len;
  }
  for(let x=902;x<=1214;x+=step)for(let z=-496;z<=-28;z+=step){
    const k=key(x,z);
    let gap=60,d;
    for(const {x:a,z:b,tx,tz,len,along} of segments){
      const t=Math.min(len,Math.max(0,(x-a)*tx+(z-b)*tz));
      const across=Math.hypot(x-a-t*tx,z-b-t*tz);
      if(across<gap){gap=across;d=t+along}
    }
    if(!(d>0&&d<606))continue;
    const i=profile.findIndex(([s])=>s>=d),[u,y]=profile[i-1],[v,Y]=profile[i];
    const level=y+(Y-y)*(d-u)/(v-u)-.014*gap;
    // Allow a longer ramp on the A side for the climbing side streets.
    const ramp=level>H[k]&&d>180&&d<470?cap((60-gap)/43)**1.35:cap((46-gap)/29);
    const weight=ramp*cap((d-3)/30);
    H[k]+=weight*(level-H[k]);
  }
  // Fifth and Sixth streets cross the inside of the bend. Fit the two
  // sides of each approach together before measuring terrace foundations.
  for(const [i,y] of [34.2,34.78,35.48,36.28,37.22,38.28,39.38,40.47].entries()){
    const x=854+step*i;
    H[key(x,-460)]=y+.31;
    H[key(x,-448)]=y-.31;
  }
  for(const [i,y] of [33.69,34.15,34.88,35.91,37.11,38.34,39.45].entries()){
    const x=890+step*i;
    H[key(x,-412)]=y;
    H[key(x,-424)]=y+.38;
    H[key(x,-436)]=(H[key(x,-448)]+y+.38)*.5;
  }
  innerStreetGrade(H,key);
  // The three strips of warning tiles on this junction straddle
  // terrain triangles. Keep the paving band planar at each crossing.
  H[key(938,-472)]=H[key(938,-484)]+H[key(950,-484)]-H[key(950,-496)];
  H[key(938,-460)]=H[key(938,-472)]+H[key(950,-460)]-H[key(950,-472)];
  H[key(902,-532)]=H[key(890,-532)]+H[key(890,-520)]-H[key(878,-520)];
  // The western end of 祈福天湖路 shares the north verge of 17th
  // Street. Tie these rows into the existing parking terrace (z=-16).
  const tie=[[1190,30.45,31.4],[1202,30.55,31.1],[1214,30.89,31.33],
    [1226,31.28,31.7],[1238,31.62,31.97],[1250,32,32.22],
    [1262,32.35,32.63],[1274,32.59,32.9],[1286,32.82,33.04]];
  for(const [x,y,Y] of tie){
    H[key(x,-28)]=y;
    H[key(x,-40)]=Y;
  }
  yaofuGrade(pts(data.roads[567][5]),H,key);
}

export function innerStreetGrade(H,key){
  // The inner Fifth and Sixth junctions sit downhill of the checkpoint.
  // Keep the crossing controls at Z=-460 and north intact.
  for(const [i,[north,south]] of [[38.06],[39.24,35.6],[40.4,36.9],[41.08,38.16]].entries()){
    const x=914+i*12;
    H[key(x,-448)]=north;
    H[key(x,-436)]=(north+H[key(x,-424)])*.5;
    if(south)H[key(x,-400)]=south;
  }
}
