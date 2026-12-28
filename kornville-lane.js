// Only the terminal run between 海晴居 and 康怡雅园 narrows. The
// original survey width and other approaches stay intact. The map
// carries the width at each centre-line point for offline painting.
export function laneWidth(x){
  const t=Math.max(0,Math.min(1,(x+610)/24));
  return 10-5.9*t*t*(3-2*t);
}

export function fitKornvilleLane(D,p){
  if(!D.kornvilleEntry?.gardenBay||!D.haiqingCorner||
    D.roads[474]?.[1]!==10||p.slice(-2).join()!=='-879.2,353,-509,349.4'||
    D.roads[461]?.[5].slice(-8).join()!=='-5129,3429,-5058,3547,-4922,3533,-4762,3547')return;
  const z=353-3.6*269.2/370.2;
  p.splice(-1,0,[-610,z],[-606,350.59],[-602,351.14],[-598,351.93],[-594,352.72],[-590,353.24],
    [-586,353.47],[-580,353.47],[-545,353.19],[-520,352.99],[-516,352.76],[-514,352.18],[-512,351.23]);
  return p.map(([x])=>laneWidth(x));
}
