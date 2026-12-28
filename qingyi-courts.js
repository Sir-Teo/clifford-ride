// Additional courts, see docs/qingyi-courts.md, qingyi-fifth.md, qingyi-upper.md
// and qingyi-outer.md.
// Entries are [source roof, block number]. Leave 342, 338, 351 and 352
// to their individually fitted pier, shade and west garden models.
import {qingyiSite} from './qingyi-site.js';
import {wallSeed} from './architecture.js';

const courts=[
  ['一',[[299,2],[303,8],[304,6],[328,10],[331,12],[334,18],[335,16]]],
  ['二',[[296,2],[297,1],[305,8],[306,6],[307,7],[308,5],[309,3],[310,12],
    [311,10],[339,26],[340,20],[341,22],[348,17],[349,15],[350,13]]],
  ['三',[[294,1],[295,2],[312,3],[313,9],[314,5],[315,7],[316,6],[317,12],
    [318,8],[319,10],[336,16],[337,26],[343,17],[344,19],[345,11],
    [346,13],[347,15],[363,22],[364,20],[365,18]]],
  ['五',[[292,1],[293,2],[320,10],[321,6],[322,8],[323,3],[324,9],[325,5],[326,7],
    [353,22],[354,26],[355,16],[356,18],[357,20],[358,19],[359,17],[360,15],[361,13],[362,11]]],
  ['六',[[366,13],[367,9],[368,11],[405,18],[406,12],[407,16]]],
  ['七',[[394,26],[401,13],[402,15],[403,17],[404,19],[412,2],[421,7],[422,3],[423,5],
    [424,1],[425,10],[426,8],[427,6],[434,22],[435,20],[436,18]]],
  ['八',[[387,18],[388,22],[389,20],[395,26],[397,19],[410,1],[414,2],[428,7],[429,5],
    [430,3],[431,10],[432,8],[433,6],[437,17],[438,15],[439,13]]],
  ['九',[[390,17],[391,15],[392,26],[396,19],[417,1],[418,10],[441,13],[442,11],[443,20],
    [444,22],[445,18],[446,16],[447,3],[448,5],[449,7],[450,2],[451,8],[452,6]]],
  ['十',[[381,20],[382,16],[383,18],[384,9],[385,11],[386,13],[393,15],
    [453,3],[454,1],[455,5],[456,7]]]
];

// Use the same data guard for the matching hardware on the full-detail doors.
// All elevations, including the angled pairs at the east, have their original
// winding. Only accept a compact outline in precisely the same order.
export function addCourtRings({D,roads,inside,pts},allowed){
  if(!D.qiSecond||!D.qiNorth||!D.zones?.[6]?.[3])return;
  const regions=[D.estate[0],D.zones[6][3]].map(pts);
  for(const [street,blocks] of courts)for(const [bi,n] of blocks){
    if(street==='十'&&!D.qiTenth)continue;
    if(street==='六'&&!D.qiRim)continue;
    if((street==='八'||street==='九')&&!D.qiTurn)continue;
    const b=D.buildings[bi];
    if(b?.[3]!==street+'街'+n+'栋')continue;
    const qingyi=qingyiSite(b,roads);
    if(!qingyi||qingyi.roadIndex!==null)continue;
    const p=pts(b[4]);
    if(!regions.every(r=>p.every(([x,z])=>inside(r,x,z))))continue;
    allowed.set(p.join(),{bi,qingyi,court:true});
  }
}

// Keep the five-storey rear elevation and returns on the shared night/day
// material. One quad per stack of bays, with the plinth and parapet separate.
// Do not texture the long blind end piers or invent windows on short jogs.
export function courtReturn({Q,buf,cx,cz,P,L,n,tint,trim,top,hi,i,bi,plan}){
  const outer=plan.blank||L<1.7;
  if(outer){
    Q.quad(P(0,hi),P(L,hi),P(L,top),P(0,top),n,
      [[0,0],[L/3,0],[L/3,5],[0,5]],tint,undefined,[.69,.69,1,1]);
  }else{
    const w=Math.max(1,Math.round(L/3.36));
    buf('compactTower',cx,cz).quad(P(0,hi),P(L,hi),P(L,top),P(0,top),n,
      [[0,0],[w,0],[w,5],[0,5]],tint,wallSeed(bi,i)&65520,[.72,.72,1,1]);
  }
  Q.quad(P(0,top),P(L,top),P(L,top+1),P(0,top+1),n,
    [[0,0],[L/3,0],[L/3,.33],[0,.33]],trim);
}

// The hood in Fang frame 5 spreads out above the number, with a pair
// of fine capitals matching the steps on the two square porch columns.
// Apply this variant only to the long straight fronts.
export function longHood({Q,box,P,n,e,angle,lo,diamond}){
  const {y,width:w}=e;
  const trim=[.89,.87,.81],uv=[[0,0],[1,0],[1,1],[0,1]];
  const A=s=>P(s*1.56,y+2.93,1.505),B=s=>P(s*1.8,y+3.126,1.748);
  Q.quad(A(-1),A(1),B(1),B(-1),[n[0]*.628,-.779,n[2]*.628],uv,trim);
  for(const s of [-1,1]){
    Q.quad(P(1.56*s,y+2.93,0),A(s),B(s),P(1.8*s,y+3.126,0),
      [e.dx*s*.633,-.774,e.dz*s*.633],uv,trim);
    box('plain',...P(s*1.165,y+2.425,.714),.613,.082,1.46,'#e6e2d8',angle);
  }
  box('plain',...P(0,y+3.118,.888),3.744,.088,1.799,'#f3f1ea',angle);
  // One small brass centre per bowed railing panel. Follow the actual
  // chord, so the medallion stays on the iron even at the two ends.
  const width=w-.3,depth=i=>1.26-.49*(2*i/5-1)**2;
  for(const side of [-1,1])for(let j=0;j<5;j++){
    const u=side*w+width*((j+.5)/5-.5);
    const d=(depth(j)+depth(j+1))*.5+.009,slope=(depth(j+1)-depth(j))*5/width;
    for(let f=1;f<=4;f++)diamond(u,lo+3.1*f+.55,d,.034,.047,slope);
  }
}

// Five persistent surface contrasts in the two Wayback views. Follow the
// stair-shaped returns in plan. Neither height nor function is resolved.
const finishes=new Map([
  [435,[[-388.6,-373,-351.6,-348.3],[-388.6,-376.3,-348.3,-346.2],
    [-388.6,-381.4,-346.2,-344.5]]],
  [401,[[-358.7,-352.5,-306.6,-303.1],[-362.4,-352.5,-303.1,-302.2],
    [-366.1,-352.5,-302.2,-299.5]]],
  [426,[[-243,-236,-344.4,-342.7],[-248.1,-236,-342.7,-340.5],
    [-251.5,-236,-340.5,-337.2],[-235.8,-220.2,-351.8,-348.5,1],
    [-235.8,-223.6,-348.5,-346.4,1],[-235.8,-228.7,-346.4,-344.6,1]]],
  [421,[[-274.6,-261.9,-314.4,-311,2],[-273.5,-261.9,-311,-308.9,2],
    [-268.5,-261.9,-308.9,-307,2]]]
]);
const palette=[[.89,.86,.78],[.14,.28,.44],[.43,.57,.62]];
const observed=new Map([
  [299,['一街2栋',-203.4,23.6]],
  [435,['七街20栋',-372.3,-352.4]],[401,['七街13栋',-366.6,-298.9]],
  [426,['七街8栋',-219.6,-352.5]],[421,['七街7栋',-247.6,-315.2]]
]);
// The east half of 一街2栋 follows the diagonal return instead of
// the north-south grid. Keep the break at the end of the recess.
const corner=[
  [[-207,21.6],[-210.3,29.8],[-204.45,31.45],[-203.8,24.1]],
  [[-203.8,24.1],[-204.45,31.45],[-200.84,34.85],[-197.76,30.08]],
  [[-197.76,30.08],[-200.84,34.85],[-199.69,33.71],[-196.1,31.45]]
];
export function hasCourtFinish(bi,p,qingyi,inside){
  const source=observed.get(bi);
  if(!source||qingyi?.address!==source[0]||p[0][0]!==source[1]||p[0][1]!==source[2])return false;
  if(bi===299)return corner.every(q=>q.every(([x,z])=>inside(p,x,z)));
  return finishes.get(bi).every(([l,r,n,s])=>
    inside(p,l,n)&&inside(p,r,n)&&inside(p,r,s)&&inside(p,l,s));
}
export function courtFinish({inside},Q,bi,p,qingyi,y){
  if(!Number.isFinite(y)||!hasCourtFinish(bi,p,qingyi,inside))return;
  if(bi===299){
    for(const q of corner)Q.quad(...q.map(([x,z])=>[x,y,z]),[0,1,0],
      q.map(([x,z])=>[x/4,z/4]),palette[0]);
    return;
  }
  for(const [l,r,n,s,c=0] of finishes.get(bi))
    Q.quad([l,y,n],[l,y,s],[r,y,s],[r,y,n],[0,1,0],
      [[l/4,n/4],[l/4,s/4],[r/4,s/4],[r/4,n/4]],palette[c]);
}
