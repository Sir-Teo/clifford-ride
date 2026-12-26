// Estimated rows facing 福华二十街 and 福华二十一街. See docs/dqu-south.md.
// Metres at the walls. Entry sections already represent a pair of bays.
// [west X, east X, number of sections, northwest Z, wall depth]
const rows=[
  [1008.8,1083.3,4,139.70,10.54],
  [1088.0,1162.5,5,139.50,10.54],
  [1132.7,1162.5,2,153.54,10.12],
  [1245.8,1287.6,3,139.00,10.54],
  [1231.1,1259.7,2,153.36,10.54]
];
export const SOUTH_D_COUNT=rows.reduce((n,r)=>n+r[2],0);
const hash=ns=>ns.reduce((h,v)=>Math.imul(h,31)+v|0,0);
function homes(){
  return rows.flatMap(([west,east,n,z,depth])=>{
    function corner(i,side){
      const u=i*(east-west)/n;
      return [Math.round(10*(west+u+.04*side)),Math.round(10*(z-.00324*u+depth*side))];
    }
    return Array.from({length:n},(_,i)=>[0,4,1,'',
      [...corner(i,0),...corner(i,1),...corner(i+1,1),...corner(i+1,0)],2]);
  });
}

export function southDModel(data){
  if(data.dquSouth||!data.items||!data.bays||!data.roads||!data.buildings||
    data.zones?.[13]?.[0]!=='祈福新邨D区'||
    hash(data.zones[13][3])!==1893667190||
    hash(data.roads.slice(704,708).flatMap(([c,w,s,r,,p])=>[c,w*10,s,r,...p]))!==441646885||
    hash(data.buildings.slice(1165,1465).flatMap(b=>b[4]))!==1704737817)return data;
  // Abort if an updated export fills one of these strips or adds a
  // conflicting parked vehicle. The original arrays keep their indices.
  const additions=homes();
  // Corners run NW, SW, SE, NE. The street slopes slightly north to the east.
  const boxes=additions.map(([,,,,p])=>[p[0],p[7],p[4],p[3]]);
  const near=(x,z,X,Z)=>x<12990&&X>9970&&z<1760&&Z>1250&&
    boxes.some(([l,t,r,b])=>x<r&&X>l&&z<b&&Z>t);
  for(const [,,,,p] of data.buildings){
    let l=Infinity,t=Infinity,r=-Infinity,b=-Infinity;
    for(let i=0;i<p.length;i+=2){
      l=Math.min(l,p[i]);r=Math.max(r,p[i]);t=Math.min(t,p[i+1]);b=Math.max(b,p[i+1]);
    }
    if(near(l,t,r,b))return data;
  }
  function parked(x,z,a){
    const c=Math.abs(Math.cos(a/100)),s=Math.abs(Math.sin(a/100));
    const w=17.5*c+29*s,h=29*c+17.5*s;
    return near(x-w,z-h,x+w,z+h);
  }
  if(data.bays.some(([x,z,a])=>parked(x,z,a)))return data;
  const items=[];
  for(const t of data.items){
    const [x,z,k,a]=t;
    if(x>9970&&x<12990&&z>1250&&z<1760){
      if(k===4&&parked(x,z,a))return data;
      const d=k===2?10:k<2?33:5;
      if(near(x-d,z-d,x+d,z+d)){
        if(k>=3)return data;
        continue;
      }
    }
    items.push(t);
  }
  const dquSouth={start:data.buildings.length,count:additions.length};
  return {...data,dquSouth,items,buildings:data.buildings.concat(additions)};
}
