import {at} from './road-surface.js';
import {laneMarks} from './road-markings.js';

// May 2017, from the northern barrier down to the palms, then across
// 第十九街 and the two parking aisles along 祈福大道. Each row specifies
// the nearest complete road cell clear of junctions and lane dashes.
const sites=[
  [580,'绿怡东路',9,[
    [658.5,99.76,-567],[448.5,98.96,-357],[253.5,98.25,-162],[49.5,103.87,41.08]]],
  [593,'绿怡十街',4.6,[[214.5,85.3,-212.65]]],
  [4,'绿怡南路',10,[[28.5,-63.1,89.03],[304.5,212.90,89.11],[349.5,257.90,89.09]]],
  [7,'',7.6,[
    [187.5,-154.32,-388.20],[220.5,-154.20,-355.20],
    [295.5,-153.93,-280.20],[349.5,-153.41,-226.21]]],
  [8,'祈福大道',10.6,[
    [433.5,-129.87,-392.07],[241.5,-129.16,-200.07],[112.5,-128.64,-71.07]]],
  [192,'学院路',11,[[649.5,238.97,59.20],[688.5,238.88,98.2],[754.5,238.73,164.2],
    [838.5,238.53,248.2],[913.5,238.4,323.2]]],
  [622,'',7.6,[[763.5,115.4,107],[664.5,115.68,206],[433.5,116.27,437]]],
  [620,'环湖北路',9,[[619.5,263.26,369.96]]]
];

export function luyiTables(roads,crossings){
  const out=[];
  for(const [id,name,width,stations] of sites){
    const r=roads[id];
    if(r?.n!==name||r.w!==width||Boolean(r.one)!==(id===7||id===8))continue;
    const marks=laneMarks(r),half=width/2-.7,band=id===593;
    for(const [d,X,Z] of stations){
      if(d+1.5>r.len||r.L.some(a=>Math.abs(a-d)<1.5))continue;
      const [x,z,tx,tz]=at(r,d);
      if(Math.hypot(x-X,z-Z)>.085)continue;
      if(marks.some(([a,b])=>a<d+.96&&b>d-.96))continue;
      // The northernmost 湖景路 table is parallel to the adjacent
      // zebra. Compare their extents along the lane in that case.
      if(crossings.some(([a,b,R])=>{
        if(id===622&&d===763.5&&R===width/2&&Math.abs((a-x)*tz-(b-z)*tx)<.01)
          return Math.abs((a-x)*tx+(b-z)*tz)<4.1;
        return Math.hypot(a-x,b-z)<=R+half+2;
      }))continue;
      const point=(u,v)=>[x+tx*u-tz*v,z+tz*u+tx*v];
      out.push({x,z,tx,tz,d,r,half,point,table:!band,diagonal:band,centred:!band,
        count:band?22:Math.round(half*3.36)});
    }
  }
  return out;
}

// Move the cars straddling the painted ridges into adjacent spaces
// along the same kerb. Preserve their direction and the scene's random order.
export function clearTableParking(t){
  if(t.k!==4)return;
  if(t.x===112.6&&t.z===104.7){t.x=112.7;t.z=123.3}
  if(t.x===265.8&&t.z===366.4)t.x=272;
  if(t.x===234&&t.z===249.7)t.z=243.5;
  if(t.x===95.5&&t.z===-358)t.z=-345.6;
  if(t.x===258.6&&t.z===93)t.x=264.8;
  if(t.x===-156.9&&t.z===-355.6)t.z=-349.4;
}
