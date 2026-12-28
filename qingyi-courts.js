// Additional courts, see docs/qingyi-courts.md and docs/qingyi-fifth.md.
// Entries are [source roof, block number]. Leave 342, 338, 351 and 352
// to their individually fitted pier, shade and west garden models.
import {qingyiSite} from './qingyi-site.js';
import {wallSeed} from './architecture.js';

const courts=[
  ['二',[[296,2],[297,1],[305,8],[306,6],[307,7],[308,5],[309,3],[310,12],
    [311,10],[339,26],[340,20],[341,22],[348,17],[349,15],[350,13]]],
  ['三',[[294,1],[295,2],[312,3],[313,9],[314,5],[315,7],[316,6],[317,12],
    [318,8],[319,10],[336,16],[337,26],[343,17],[344,19],[345,11],
    [346,13],[347,15],[363,22],[364,20],[365,18]]],
  ['五',[[292,1],[293,2],[320,10],[321,6],[322,8],[323,3],[324,9],[325,5],[326,7],
    [353,22],[354,26],[355,16],[356,18],[357,20],[358,19],[359,17],[360,15],[361,13],[362,11]]],
  ['六',[[366,13],[367,9],[368,11],[405,18],[406,12],[407,16]]]
];

// Use the same data guard for the matching hardware on the full-detail doors.
// All elevations, including the angled pairs at the east, have their original
// winding. Only accept a compact outline in precisely the same order.
export function addCourtRings({D,roads,inside,pts},allowed){
  if(!D.qiSecond||!D.qiNorth||!D.zones?.[6]?.[3])return;
  const regions=[D.estate[0],D.zones[6][3]].map(pts);
  for(const [street,blocks] of courts)for(const [bi,n] of blocks){
    if(street==='六'&&!D.qiRim)continue;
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
