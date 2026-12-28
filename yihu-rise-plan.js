// The inside of the rising bend on 倚湖路. See docs/yihu-rise.md.
// s runs east from the vertex at x532.9, d runs towards the towers.
// The fitted pavers, tyres and dropped kerbs all use the same offsets.
export const riseTower=bi=>bi>=1132&&bi<=1134;
const axis=[[532.9,920],[564.6,919.1],[596.2,917.2],[627.7,914.3],[659.2,910.5],
  [674.4,907.4],[688.8,901.7],[702,893.6],[713.5,883.2],[723,871],[730.2,857.4],[734.9,842.6]];
let length=0;
const spans=axis.slice(1).map(([X,Z],i)=>{
  const [x,z]=axis[i],l=Math.hypot(X-x,Z-z),s=length;
  length+=l;
  return {x,z,s,l,u:(X-x)/l,v:(Z-z)/l};
});
// A shared mitre at each road vertex prevents cracks on the tight turn.
const mitre=(a,b)=>(a.u*b.v-a.v*b.u)/(1+a.u*b.u+a.v*b.v);
for(const [i,r] of spans.entries()){
  r.a=-mitre(spans[i-1]||r,r);
  r.b=mitre(r,spans[i+1]||r);
}
const span=s=>spans.find(r=>s<=r.s+r.l)||spans.at(-1);
export function risePoint(s,d){
  const r=span(s),q=s-r.s,t=q+d*(r.a*(1-q/r.l)+r.b*q/r.l);
  return [r.x+t*r.u+d*r.v,r.z+t*r.v-d*r.u];
}
function station(x,z){
  if(x<560||x>734||z<852||z>925)return;
  for(const r of spans){
    const X=x-r.x,Z=z-r.z,d=X*r.v-Z*r.u;
    if(d<-.2||d>15)continue;
    const q=X*r.u+Z*r.v,t=(q-d*r.a)/(r.l+d*(r.b-r.a));
    if(t>=0&&t<=1)return [r.s+r.l*t,d];
  }
}

export const riseLots=[[29.6,39.16],[72.4,96.23],[129.26,138.97],[157.86,177.29],[206.24,218.78]];
export const aprons=[[39.16,72.4,10.23],[96.23,129.26,10.24],[177.29,206.24,10.69]];
export const footpath=[146.32,151.78,14.81];
const courts=[...aprons,footpath];
function depth(s){
  if(riseLots.some(([a,b])=>s>=a&&s<=b))return 8.49;
  for(const [a,b,d] of courts)if(s>=a&&s<=b)return d;
  return 0;
}
export function riseLift(x,z){
  if(riseBrick(x,z))return .164;
  const t=station(x,z);
  return t&&t[1]>=2.702&&t[1]<=depth(t[0])?.12:0;
}
export function riseCut(x,z,i){
  if(i!==19)return false;
  const t=station(x,z);
  return !!t&&t[1]>1.89&&t[1]<4.46&&depth(t[0])>0;
}
export function riseClear({x,z,k}){
  if(k>2)return false;
  const t=station(x,z);
  return !!t&&t[0]>29.1&&t[0]<219&&t[1]>2.46&&t[1]<Math.max(6.5,depth(t[0])+1);
}

const source=[[5642,9161],[5697,9157],[5753,9154],[5806,9151],[5860,9148],[5943,9143],
  [6107,9128],[6161,9123],[6272,9113],[6324,9107],[6489,9087],[6545,9080],
  [6598,9072],[6652,9061],[6706,9050],[6752,9038],[6897,8976],[6943,8947],
  [6991,8917],[7029,8886],[7072,8848],[7112,8812],[7144,8772],[7220,8664]];
export function risePlan(D){
  const road=D.roads[19];
  if(!D.yihuEast||D.yihuRise||road[1]!==5.5||road[4]!=='倚湖路'||
    road[5].slice(26,50).join()!==axis.slice().reverse().flat().map(v=>Math.round(10*v)).join())return D;
  for(const [i,name,pos] of [[1134,'10座','5750,9085,6014,9077'],[1133,'11座','6318,9054,6577,9005'],
    [1132,'12座','7025,8807,7165,8622']]){
    const b=D.buildings[i],k=i===1132?0:26;
    if(b?.[3]!==name||b[1]!==30||b[4].length!==(k?52:54)||b[4].slice(k,k+4).join()!==pos)return D;
  }
  const old=source.map(([x,z])=>D.items.find(row=>row[2]===4&&row[0]===x&&row[1]===z));
  const bays=D.bays.filter(([x,z])=>!source.some(([u,v])=>u===x&&v===z));
  if(old.includes(undefined)||D.bays.length-bays.length!==source.length)return D;
  const cars=[],paint=new Map(D.yihuDrive.paint);
  const white=[.843,.842,.81],silver=[.476,.482,.483],dark=[.021,.021,.026],grey=[.13,.136,.159],
    red=[.512,.017,.018],yellow=[.735,.601,.016],orange=[.781,.217,.039],blue=[.024,.036,.124];
  function add(s,d,c,parkModel=0,along=0){
    const [x,z]=risePoint(s,d),r=span(s);
    const row=[Math.round(10*x),Math.round(10*z),4,Math.round(100*(Math.atan2(-r.v,r.u)+along))];
    cars.push(row);paint.set(row,{c,parkModel});
  }
  // Perpendicular grass-block courts. The last car of the middle group
  // was covered in the panorama, so its underlying shape is provisional.
  const rows=[
    [[grey],[grey,2],[white]],
    [[white,4],[grey,2],[dark],[dark],[red,1],[yellow,1],[white,2],[white,1]],
    [[dark],[silver],[silver]],
    [[silver],[silver],[orange,2],[grey],[red],[red,1]],
    [[silver],[white,2],[red],[grey]]
  ];
  for(const [j,list] of rows.entries()){
    const [a,b]=riseLots[j];
    for(const [i,[c,m]] of list.entries())add(a+(b-a)*(i+.5)/list.length,5.67,c,m);
  }
  // The two parked saloons at 12 sit along the side of the drop-off.
  add(181.07,4.53,dark,0,-Math.PI/2);
  add(203.38,4.58,blue,0,Math.PI/2);
  const move=new Map(old.map((row,i)=>[row,cars[i]]));
  // Remove the superseded generated trees *before* the parking clearance
  // test. Otherwise the game still treats the old trunks as obstructions.
  const items=D.items.filter(([x,z,k])=>k>1||!riseClear({x:x/10,z:z/10,k}))
    .map(row=>move.get(row)??row).concat(cars.slice(old.length));
  return {...D,bays,items,yihuDrive:{...D.yihuDrive,paint},yihuRise:{cars}};
}

// The herringbone crossing falls between two consecutive road vertices.
function riseBrick(x,z){
  if(x<672||x>691||z<898||z>911)return false;
  const r=spans[5],u=(x-r.x)*r.u+(z-r.z)*r.v,d=(x-r.x)*r.v-(z-r.z)*r.u;
  const s=r.s+(u-d*r.a)/(1+d*(r.b-r.a)/r.l);
  return s>=142.32&&s<=157.55&&d>=-2.769&&d<=2.787;
}
