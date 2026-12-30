// North pavement opposite 祈福消防救援站. Lane 498 meets road 647
// on a slight skew. Work from the lane axis at the centre of the walk.
const axis=-451.93;
export const stationRoad=r=>r.i===647&&r.p?.[3]?.[0]===-451.9&&r.p[3][1]===849.8;
export const onStationSlope=x=>Math.abs(x-axis)<5.6&&Math.abs(x-axis)>2.25;
export function stationDrop(x){
  // The terrain falls another 10 cm per metre to the east. Spread
  // the downhill return over 3.2 m and the other over three stones.
  const length=x<axis?3.2:1.8;
  return .13*Math.max(0,Math.min(1,1-(Math.abs(x-axis)-2.3)/length));
}

// End the slabs at the lane. Both renderers need the same four breaks.
export function stationSamples(r,base){
  const centre=r.L[3]+.03;
  return [...base.filter(d=>d<centre-4.18||d>centre+5.58||Math.abs(d-centre)<2.18),
    centre-4.1,centre-3.5,centre-2.9,centre-2.30,centre+2.30,centre+5.5].sort((a,b)=>a-b);
}

// Alternate painted stones on the eastern return, leaving the other
// side unpainted as in the May 2017 approach from 湖景一街.
export function stationPaint(x){
  const d=x-axis+.3;
  if(d>2.3&&d<4.1)return d>2.9&&d<3.5?'#efeadf':'#ae4639';
}
