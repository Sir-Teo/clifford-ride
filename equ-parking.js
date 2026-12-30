// Approximate E区 parking pockets. Orientation/occupancy follows visible
// groups in the aerial, not a survey of individual vehicles or stalls.
import {equPaths} from './equ-paths.js';

// [road, verge (+ south / − west), first, last, degrees off kerb, fill]
// Lane coordinates are in metres along +X (or +Z for 681 and 673).
const pockets=[
  [4,1,182,217,5,.75],[4,1,262,289,90,.78],[4,1,370,402,90,.92],
  [676,1,151,222,29,.54],[676,1,252,358,75,.31],
  [680,1,153,221,29,.72],[680,1,253,385,26,.27],
  [679,1,151,226,-28,.6],[679,1,253,388,-28,.69],
  [675,1,154,222,7,.91],[675,1,252,398,31,.92],
  [681,-1,183,209,90,.83],
  [651,-1,164,227,-59,.9],[673,-1,311,319,0,1],[673,-1,337,349,0,.86],
  [620,-1,252,401,0,.69],[620,-1,430,518,0,.81]
];
const models=[0,1,4,2,3,1,0,5,4,6,1,2,7];
const rect=(x,z,a,w,d)=>({x,z,c:Math.cos(a),s:Math.sin(a),u:w/2,v:d/2});
const radius=(p,c,s)=>p.u*Math.abs(c*p.c+s*p.s)+p.v*Math.abs(s*p.c-c*p.s);
function overlaps(p,q){
  const x=p.x-q.x,z=p.z-q.z;
  if(Math.abs(x)>q.u+q.v+4||Math.abs(z)>q.u+q.v+4)return false;
  for(const t of [p,q]){
    if(Math.abs(x*t.c+z*t.s)>=radius(p,t.c,t.s)+radius(q,t.c,t.s))return false;
    if(Math.abs(z*t.c-x*t.s)>=radius(p,-t.s,t.c)+radius(q,-t.s,t.c))return false;
  }
  return true;
}
function exclusions(sites,paths){
  const out=[];
  for(const s of sites){
    out.push(rect(s.x,s.z,s.a,s.w+.9,s.d+.9));
    if(s.k==='T')for(const p of s.balconies){
      out.push(rect((p[0][0]+p[2][0])/2,(p[0][1]+p[2][1])/2,s.a,5.4,3.53));
    }
  }
  for(const {a,b,half,tx,tz,length} of paths.walks)
    out.push(rect((a[0]+b[0])/2,(a[1]+b[1])/2,Math.atan2(tz,tx),length+2.6,2*half+.85));
  return out;
}

export function equCars(sites,ground,roads,paths=equPaths(sites,ground,roads)){
  const cars=[],keep=exclusions(sites,paths);
  let seed=52879,corner;
  const random=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296);
  for(const [id,side,lo,hi,tilt,chance] of pockets){
    const road=roads[id],vertical=id===681||id===673;
    // Only use the straight section of the lakeside avenue.
    const start=id===620?road.p[16]:id===4?road.p[1]:road.p[0],end=id===620?road.p[18]:id===4?road.p[4]:road.p.at(-1);
    const slope=vertical?(end[0]-start[0])/(end[1]-start[1]):(end[1]-start[1])/(end[0]-start[0]);
    const lean=tilt*Math.PI/180,across=2.6*Math.abs(Math.sin(lean))+1.2*Math.cos(lean);
    const depth=road.w/2+(road.s?2.1:0)+.105+across;
    const pitch=Math.min(5.91,2.74/Math.abs(Math.sin(lean)));
    const angle=vertical?Math.PI/2-Math.atan(slope)+lean:Math.atan(slope)+lean;
    for(let along=lo;along<=hi;along+=.37){
      const offset=vertical?start[0]+(along-start[1])*slope:start[1]+(along-start[0])*slope;
      const x=vertical?offset+side*depth:along,z=vertical?along:offset+side*depth;
      const car=rect(x,z,angle,5.2,2.4);
      if(keep.some(p=>overlaps(car,p)))continue;
      if(random()<=chance){
        const t={x,z,k:4,s:Math.PI/2-angle+(random()<.29?Math.PI:0),parkModel:models[random()*models.length|0]};
        if(id===675&&along===252)corner={t,angle,slope};
        else keep.push(car);
        cars.push(t);
      }
      along+=pitch-.37;
    }
  }
  // The first diagonal bay backs into the garden return. Allocate an
  // empty slot on the same row after sampling the rest of the street.
  if(corner){
    const {t,angle,slope}=corner;
    t.z+=(314.45-t.x)*slope;
    t.x=314.45;
    const bay=rect(t.x,t.z,angle,5.2,2.4);
    if(keep.some(p=>overlaps(bay,p)))cars.splice(cars.indexOf(t),1);
    else keep.push(bay);
  }
  // Two cars in the bay between the wing and the brick return. Keep
  // the right side clear for the walk from the shared corridor.
  for(const [z,parkModel] of [[156.4,1],[163.27,3]]){
    const bay=rect(375.25,z,Math.PI/2,5.2,2.4);
    if(!keep.some(p=>overlaps(bay,p)))cars.push({x:375.25,z,s:0,k:4,parkModel});
  }
  // 湖景径. Keep the lane open by setting the five parallel cars back
  // into the east verge, clear of the breaks between the paired rows.
  for(const [z,parkModel] of [[146,1],[190,3],[203,0],[228.5,4],[247,1]]){
    const x=145.92-(z-133.8)/418;
    const c=parkModel===4?[.048,.055,.071]:parkModel===3?[.38,.42,.47]:[.77,.79,.74];
    cars.push({x,z,s:Math.PI-.00239,k:4,parkModel,c});
  }
  return cars;
}

// Clear the old verge parking and painted stalls, keeping both through
// avenues, lamps and the C区 side of 福华二十五街. Stop short of the
// lakeside promenade and 湖畔豪庭 gardens.
export function equBlocked({x,z,k}){
  if(k===3||k>4||x<121||x>550||z<91||z>368)return false;
  if(k===4){
    if(x>153&&x<403&&z<95)return true;
    if(x>251&&x<522&&z>365)return true;
    if(x>159&&x<229&&z>344&&z<348)return true;
    if(x>140&&x<230&&z>131&&z<314)return true;
    if(x>247&&x<404&&z>131&&z<333)return true;
    return x>424&&x<549&&z>298&&z<355;
  }
  if(x>140&&x<230.9&&z>95.9&&z<312)return true;
  if(z>=305&&x>121.9&&x<230.9&&z<346.3)return true;
  if(x>246&&x<410.1&&z>95.9&&z<364)return true;
  return x>422.9&&x<548&&z>299&&z<364;
}
