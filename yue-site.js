// 月明轩, nine curved rows. The reference grid, construction families
// and sources are described in docs/yueming-evidence.md. Each record
// contains a roof centre, the angle of the major axis from east towards
// south and its approximate size. The numbers are internal, not addresses.
import {sceneBuildings} from './hupan-site.js';
import {yueDrives,yueWidths,yueClasses,yueAnchor} from './yue-roads.js';

const rows={
  pool:[[269,179,-14,'L'],[396,161,-7,'L'],[514,161,9,'M'],[617,184,23,'M'],[692,252,46,'S'],[738,326,65,'S']],
  garden:[[161,451,-27,'M'],[252,404,-20,'M'],[350,372,-14,'M'],[444,343,-5,'S']],
  middleWest:[[159,656,-34,'L'],[269,573,-27,'L'],[377,521,-16,'M'],[475,505,-8,'M'],[577,502,5,'M']],
  middleEast:[[751,548,22,'M'],[839,601,30,'M'],[919,659,38,'M'],[1004,737,46,'L'],[1077,819,45,'M']],
  centre:[[451,684,-9,'L'],[579,684,5,'L'],[697,712,22,'M'],[787,766,34,'M']],
  southWest:[[615,867,27,'M'],[704,918,27,'M'],[797,959,23,'M'],[898,1002,22,'L'],[1005,1042,19,'M'],[1097,1079,17,'M']],
  southEast:[[1278,1102,-2,'S'],[1372,1106,7,'M'],[1474,1122,14,'M'],[1570,1154,22,'M'],[1664,1196,20,'M'],[1749,1240,19,'S'],[1828,1266,18,'S'],[1908,1295,15,'S']],
  boundaryWest:[[372,897,40,'M'],[464,962,33,'L'],[558,1018,27,'M'],[640,1050,22,'S'],[717,1086,22,'S'],[804,1126,22,'S'],[883,1159,21,'S'],[961,1191,19,'S'],[1041,1223,19,'S'],[1122,1254,20,'S']],
  boundaryEast:[[1332,1303,9,'S'],[1417,1317,5,'S'],[1501,1328,3,'S'],[1585,1333,1,'S']]
};
// Width and depth of the central block under the straight parapet,
// excluding the bowed projections. A flexed wing on each side of U=0
// carries two inward notches facing the neighbouring buildings.
const sizes={L:[28.4,13.7],M:[22.8,12.1],S:[18.1,8.7]};
export const yuePoint=(s,u,v)=>[s.x+s.fz*u+s.fx*v,s.z-s.fx*u+s.fz*v];
export const yueSites=[];
const towardsGarden=new Set(['garden','centre','boundaryWest','boundaryEast']);
for(const [row,units] of Object.entries(rows))for(const [u,v,bearing,type] of units){
  const index=yueSites.length,angle=bearing*Math.PI/180;
  const x=-1050+.274918*u,z=456+.27351*v;
  const fx=-Math.sin(angle),fz=Math.cos(angle);
  const [width,depth]=sizes[type],small=type==='S';
  const bow=small?5.35:5.82;
  const entry=towardsGarden.has(row)?-1:1;
  const reachFront=small?(entry>0?3.45:2.66):5.42;
  const reachBack=small?(entry>0?2.66:3.45):5.42;
  const cut=type==='L'?4.65:small?3:3.1,well=small?1.15:1.77;
  const s={index,row,type,bearing,x,z,fx,fz,width,depth,seed:7883+index*233,
    entry,bow,reachFront,reachBack,cut,well};
  yueSites.push(bowedOutline(s));
}

export function bowedOutline(s){
  const {width,depth,bow,well,cut,entry,reachFront,reachBack}=s,a=width/2,b=depth/2;
  // V points towards local south. Each bowed façade has an eight-panel
  // sweep over the balconies, with narrower curved stacks at its ends.
  const face=sign=>{
    const h=sign>0?reachFront:reachBack;
    const front=[[-a,b],[-a+.75,b+1.14],[-a+2.42,b+1.14],[-a+3.09,b],
      [-bow,b],[-bow,b+h-1.39]];
    for(let i=1;i<=8;i++){
      const t=i/4-1;
      front.push([bow*t,b+h-1.39*t*t]);
    }
    front.push([bow,b],[a-3.09,b],[a-2.42,b+1.14],[a-.75,b+1.14],[a,b]);
    const end=[[a,well],[a-cut,well],[a-cut,-well],[a,-well]];
    return front.concat(end).map(([u,v])=>[u*sign,v*sign]);
  };
  s.outline=[...face(1),...face(-1)];
  s.p=s.outline.map(p=>yuePoint(s,...p));
  s.sill=b+(entry>0?reachFront:reachBack);
  return s;
}

// Work in the door's frame and intersect with the swept width of the
// lane. Include the circular joins where a path ends at a bend.
function approach(s){
  const local=([X,Z])=>[(X-s.x)*s.fz-(Z-s.z)*s.fx,
    ((X-s.x)*s.fx+(Z-s.z)*s.fz)*s.entry];
  const nearby=[];
  for(const [i,line] of yueDrives.entries()){
    for(let j=1;j<line.length;j++){
      const [a,b]=local(line[j-1]),[c,d]=local(line[j]);
      if(Math.min(a,c)>6||Math.max(a,c)<-6||Math.max(b,d)<s.sill||Math.min(b,d)>39)continue;
      nearby.push({a,b,c,d,i,r:yueWidths[i]/2});
    }
  }
  function stop(u){
    let edge=Infinity,drive;
    function hit(v,i){
      if(v>s.sill&&v<edge){edge=v;drive=i}
    }
    for(const {a,b,c,d,i,r} of nearby){
      if(Math.abs(a-c)>.00001){
        const length=Math.hypot(c-a,d-b);
        for(const side of [-1,1]){
          const dx=side*(d-b)*r/length,dy=side*(a-c)*r/length;
          const t=(u-a-dx)/(c-a);
          if(t>=0&&t<=1)hit(b+dy+t*(d-b),i);
        }
      }
      for(const [x,y] of [[a,b],[c,d]])if(Math.abs(x-u)<r)
        hit(y-Math.sqrt(r*r-(x-u)*(x-u)),i);
    }
    return {edge,drive};
  }
  const {edge,drive}=stop(0);
  return {...s,reach:edge,drive,edge:u=>stop(u).edge};
}

export function yueModel(data){
  const start=5470;
  if(data.yue||!data.roads?.[20])return data;
  const old=data.buildings.slice(start,5519);
  if(old.length!==49||!old.every(([st,n,es,name,p,h])=>
    st===1&&n===7&&es===1&&!name&&h===2&&p.length===32))return data;
  if(old.flatMap(b=>b[4]).reduce((s,n)=>Math.imul(s,31)+n|0,0)!==-206693260)return data;
  const perimeter=data.roads[20][5];
  const [x,z]=yueDrives[2][0];
  if(perimeter[2*yueAnchor]!==Math.round(x*10)||perimeter[2*yueAnchor+1]!==Math.round(z*10))return data;
  const sites=yueSites.map(approach);
  if(sites.some(s=>![-1.48,0,1.48].every(u=>Number.isFinite(s.edge(u)))))return data;
  const buildings=sceneBuildings(data).slice();
  sites.forEach((s,i)=>{
    buildings[i<old.length?start+i:buildings.length]=[1,7,1,'',s.p.flat().map(n=>n*10),2];
  });
  const roads=data.roads.concat(yueDrives.map((p,i)=>[yueClasses[i],yueWidths[i],0,
    [1,2,7].includes(i)?1:0,'',p.flat().map(n=>Math.round(n*10))]));
  return {...data,roads,yue:{sites,buildings,start:data.roads.length,removed:new Set(old)}};
}

// Only adjust the terrain vertices under and immediately around the
// apartments. The source DEM is 12 m across per cell and smooths over
// the small terraces. Blend the steepest slopes towards each floor,
// leaving the original perimeter road and surrounding hills intact.
export function yueTerraces({H,nx,step},box,ground,sites,road){
  const [,width,sidewalk,,,path]=road;
  // Any nonzero vertex contributes to the two adjacent triangles.
  // Exclude whole cells on the public carriageway and its sidewalks.
  function nearRoad(x,z){
    const margin=width*.5+(sidewalk?2.1:0)+Math.SQRT2*step;
    for(let k=2;k<path.length;k+=2){
      const a=path[k-2]/10,b=path[k-1]/10,u=path[k]/10-a,v=path[k+1]/10-b;
      const t=Math.min(1,Math.max(0,((x-a)*u+(z-b)*v)/(u*u+v*v||1)));
      if(Math.hypot(x-a-u*t,z-b-v*t)<margin)return true;
    }
    return false;
  }

  const weights=new Map();
  for(const s of sites){
    const level=ground(s.x,s.z);
    const i0=Math.round((s.x-box[0])/step),j0=Math.round((s.z-box[2])/step);
    for(let j=j0-2;j<=j0+2;j++)for(let i=i0-2;i<=i0+2;i++){
      const x=box[0]+i*step-s.x,z=box[2]+j*step-s.z;
      const u=Math.abs(x*s.fz-z*s.fx),v=Math.abs(x*s.fx+z*s.fz);
      const w=Math.min(1,(s.width/2+8-u)/8,(s.depth/2+10-v)/8);
      if(w<=0||nearRoad(x+s.x,z+s.z))continue;
      const k=j*nx+i,d=level-H[k];
      if(Math.abs(d)<.47)continue;
      const delta=Math.sign(d)*Math.min(2.38,(Math.abs(d)-.47)*.87);
      if((weights.get(k)?.w??0)<w)weights.set(k,{w,delta});
    }
  }
  for(const [k,{w,delta}] of weights)H[k]+=delta*w;
}

export function fitYue(s,ground){
  const samples=[];
  for(const [i,[x,z]] of s.p.entries()){
    const [X,Z]=s.p[(i+1)%s.p.length];
    samples.push(ground(x,z),ground((x+X)/2,(z+Z)/2));
  }
  const base=Math.max(...samples)+.23;
  return {...s,base,foundation:Math.min(...samples)-base-.4};
}

// Look across the avenue as the rows curve, then face the last bend.
export const yueSpeed=2.5;
export function yueView(metres,remaining){
  const ease=Math.min(1,Math.max(0,remaining/17));
  const pan=.68*Math.sin(metres*.054)*ease;
  return {pan,tilt:.17+.23*pan*pan};
}

// Set the entrance just above its uphill corner. A straight line to
// the kerb spreads the drop across the whole path. Raise individual
// landings only where the ground would otherwise break through.
export function yueApproach(s,ground,walls){
  const {depth,entry:t,base,sill}=s,b=depth/2;
  const width=1.37,offset=s.walkHeight??(s.drive===3?.096:.15);
  const grade=(u,v)=>ground(...yuePoint(s,u*t,v*t))+offset-base;
  const level=v=>Math.max(grade(-width,v),grade(0,v),grade(width,v));
  const y0=Math.min(.04,Math.max(level(b),level(sill),level((sill+b)/2))+.045);
  const edge=u=>s.edge(u*t)+(s.walkHeight===undefined?.025:0);
  const end=Math.min(...[-width,0,width].map(edge))-(s.apron??.65);
  const n=Math.max(1,Math.ceil((end-sill)/2.3)),rise=level(end)+.014-y0;
  let v=sill,h=y0;
  const flights=[];
  for(let i=1;i<=n;i++){
    const V=sill+(end-sill)*i/n,Y=Math.max(level(V)+.014,y0+rise*i/n);
    const run=V-v,dy=Y-h;
    const steps=Math.abs(dy)>.106*run?Math.ceil(Math.abs(dy)/.17):0;
    flights.push({v,V,h,Y,run,dy,steps});
    v=V;h=Y;
  }
  // Both renderers use the same steps. A single straight collision edge
  // per continuous handrail keeps walkers from climbing through its side.
  if(walls){
    let start;
    for(let i=0;i<n;i++){
      const f=flights[i];
      if(!f.steps)continue;
      start??=f.v;
      if(flights[i+1]?.steps)continue;
      for(const u of [-width,width])
        walls.push([...yuePoint(s,u,start*t),...yuePoint(s,u,f.V*t)]);
      start=undefined;
    }
  }
  return {width,grade,edge,flights,y0,end,h};
}
