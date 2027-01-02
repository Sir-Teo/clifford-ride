// The long roof south of 倚湖街 and the smaller green court uphill.
// Coordinates are metres east/south. See docs/lakeside-kindergarten.md.
const hash=p=>p?.reduce((h,n)=>Math.imul(h,31)+n|0,0);
export const campusFloor=31.48;
export const teachingWing=[
  [695,680],[695,691],[697,691],[697,698],[706,698],[706,691],
  [728,691],[728,703],[719,703],[719,710],[728,710],
  [728,724],[719,724],[719,731],[728,731],[728,743],[753,743],
  [753,680]
];
const rect=(x,z,X,Z)=>[[x,z],[x,Z],[X,Z],[X,z]];
export const entry=[692.55,709.92];
// The gate lies parallel to the tangent of the drive by tower 16.
export const angle=-Math.atan2(75.6,44.2);
const C=Math.cos(angle),S=Math.sin(angle);
export const gatePoint=(u,d)=>[entry[0]+u*C+d*S,entry[1]-u*S+d*C];
const yard=[[695,699],[695,710],[704,726],[716,740],[728,740],[728,692],[707,692],[707,699]];
const apron=[gatePoint(-4,4.65),gatePoint(4,4.65),gatePoint(4,-9),gatePoint(-4,-9)];
const lane=[...yard.slice(0,2),[703,717],[705,701]];
const beds=[rect(714.6,703,718.92,705.72),rect(715,725.16,718.94,730.7),
  rect(721,733,727,738),rect(696,700,703,702.6),
  rect(719.13,710.12,724.82,712.76),rect(719.13,721.5,725.84,723.76)];
export const plunge=rect(708,693.3,721,697.7);
const trees=[[689.8,696,.91],[697,701,.84],[715.9,704.85,.9],[717.17,727.21,1.08],[724,735,.95],
  [691,676,1.08],[694,687,1.06],[699.8,724,.59],
  // The last four stand clear of the play garden in lakeside-garden.js.
  [719.1,752.1,.98],[729.3,752.5,1.02],[741.4,745.1,.93],[754.3,751.9,1.04]];
for(const [u,v,s] of [[-6.86,3.13,.98],[-8.37,1.12,1.2],[8.41,2.58,1.06],
  [5.65,1.57,.58],[-8.85,-3.24,.98],[9.1,-4.1,1.21]])trees.push([...gatePoint(u,v),s]);
for(let k=0;k<13;k++)trees.push([756.2+(k%2)*2,668+6*k,.87+.14*Math.cos(k*2)]);
for(let k=0;k<11;k++)trees.push([763.2+1.7*Math.sin(k*5),668+6.9*k,1.12+.11*Math.cos(k)]);
for(let i=0;i<9;i++)trees.push([694+i*7.3,664+(i%3)*.56,1+.14*Math.sin(i)]);
export const lakesideMap={decks:[yard,apron,lane],beds,pools:[plunge],courts:[],
  trees:trees.map(([x,z,s],i)=>i>=12&&i<18?
    {x,z,k:0,s,c:[.52,.68,.63],stretch:1.06,azimuth:x+z}:
    {x,z,k:0,s}).concat(
    [[721.54,711.55,.63],[720.63,722.53,.73],[716.19,729.1,.81],[718.42,704.64,.54]]
      .map(([x,z,s])=>({x,z,k:1,s,c:[.27,.45,.31],stretch:1.12,azimuth:x-z})))};
export function lakesideModel(d){
  const p=d.pois?.[26];
  if(d.lakeside||p?.[0]!=='祈福倚湖湾幼儿园'||p[2]!==728||p[3]!==711||
    hash(d.roads?.[19]?.[5])!==889006150||hash(d.roads?.[624]?.[5])!==-187153502||
    hash(d.buildings?.[1130]?.[4])!==-208433360)return d;
  // Let any subsequent building survey in this parcel supersede the trace.
  for(const [,,,,p] of d.buildings){
    for(let i=0;i<p.length;i+=2){
      if(p[i]>=6940&&p[i]<=7540&&p[i+1]>=6690&&p[i+1]<=7440)return d;
    }
  }
  return {...d,lakeside:{plan:[[7,3,1,p[0],teachingWing.flat().map(v=>v*10),2]]}};
}

// SRTM rises by over a storey between successive rows of the 12 m grid.
// Bench only the occupied sites. The road stays below the forecourt.
export function lakeTerraces(d,g,box){
  if(g?.step!==12||box?.[0]!==-2350||box?.[2]!==-1900)return;
  const set=(x,z,y,f=1)=>{
    const i=(z-box[2])/12*g.nx+(x-box[0])/12;
    g.H[i]+=(y-g.H[i])*f;
  };
  if(d.lakeside){
    for(let z=668;z<=752;z+=12){
      for(let x=z<=716?698:z===728?710:722;x<=758;x+=12)set(x,z,31.32);
    }
    for(let x=698;x<=758;x+=12)set(x,656,31.32,.5);
    set(686,668,31.32);set(686,680,31.32);set(686,692,31.32,.66);
  }
  if(d.eastCourt){
    for(let x=770;x<=866;x+=12){
      for(let z=644;z<=728;z+=12)set(x,z,59.4);
      set(x,740,59.4,.62);
      set(x,752,59.4,.28);
    }
    for(let z=644;z<=740;z+=12)set(878,z,59.4,.43);
  }
}
export function lakesideBlocked({x,z,k,schoolVerge}){
  // The parallel spaces beside 15座 and the guard booth lie outside the school fence but
  // inside this coarse envelope. Only their fitted rows carry this flag.
  if(k===4&&schoolVerge&&x>705&&x<714&&z>738&&z<753)return false;
  // The generated spaces on the south lip of upper 倚湖街 extend
  // over the steep drop to the teaching wing. Keep the kerb intact.
  if(k===4&&z>641&&z<644&&x>698&&x<770)return true;
  if(z<659||z>754||x<682||x>766)return false;
  return (x>=690&&z<=706)||(z>=700&&x>=686.1+(z-707)*44.2/75.6)||
    (z<=700&&x>=684.6&&z>=690);
}
function inside(p,x,z){
  let yes=false;
  for(let i=0,j=p.length-1;i<p.length;j=i++){
    const [a,b]=p[j],[c,d]=p[i];
    if((b>z)!==(d>z)&&x<a+(z-b)*(c-a)/(d-b))yes=!yes;
  }
  return yes;
}
export function lakesideLift(x,z){
  if(x>=697&&x<=743&&z>=671.295&&z<=679.605)return .064;
  if(x<685||x>731||z<690||z>743)return 0;
  return inside(yard,x,z)||inside(apron,x,z) ? .102 : 0;
}
