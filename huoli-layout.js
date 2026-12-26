// Inferred volumes east of the original 12 towers. Phase II is the strip
// beside the divided road. See docs/huoli-layout.md for the uncertainty.
// Coordinates here are metres. The map export uses decimetres.
const slab=[
  [-22,-11],[-22,-3],[-15,-3],[-15,1],[-22,1],[-22,10],
  [-14,10],[-14,8],[-9,8],[-9,12],[-3,12],[-3,10],
  [3,10],[3,12],[9,12],[9,8],[14,8],[14,10],[22,10],
  [22,1],[15,1],[15,-3],[22,-3],[22,-11],[10,-11],
  [10,-7],[5,-7],[5,-10],[-5,-10],[-5,-7],[-10,-7],[-10,-11]
];
function outline(x,z,shape){
  return shape.flatMap(([u,v])=>[Math.round(10*(x+u)),Math.round(10*(z+v))]);
}
const additions=[
  ...[-727,-637].map(z=>[2,33,1,'',outline(184,z,slab),0]),
  // The northern roof has a long east return and sits beyond the phase boundary.
  [5,5,1,'',outline(186,-825,[[0,0],[0,18],[12,18],[12,44],[28,44],[28,0]]),0]
];
export const HUOLI_COUNT=additions.length;

function bounds(p){
  const x=[],z=[];
  for(let i=0;i<p.length;i+=2){x.push(p[i]);z.push(p[i+1])}
  return [Math.min(...x),Math.min(...z),Math.max(...x),Math.max(...z)];
}
const footprints=additions.map(b=>bounds(b[4]));
export function huoliModel(data){
  // Fail closed if a later map revision fills the site or moves the zone.
  const zone=data.zones?.[37];
  if(zone?.[0]!=='祈福新村活力花园二期'||
     zone[3].join(',')!=='1535,-7620,1523,-6072,1884,-6102,2045,-6152,2177,-6331,2182,-7622')return data;
  for(const b of data.buildings){
    const [u,v,U,V]=bounds(b[4]);
    if(footprints.some(([x,z,X,Z])=>u<X&&U>x&&v<Z&&V>z))return data;
  }
  const items=data.items.filter(([u,v,k])=>{
    if(k>2||u<1590||u>2170||v< -8280||v> -6220)return true;
    const pad=k===2?7:30;
    return !footprints.some(([x,z,X,Z])=>u>x-pad&&u<X+pad&&v>z-pad&&v<Z+pad);
  });
  return {...data,items,buildings:data.buildings.concat(additions)};
}
