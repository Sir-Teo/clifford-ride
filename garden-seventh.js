// Looking north in the May 2022 flight, the cars stand on the far
// (northern) kerb of 七街. Place them between the paired garden entries.
// The colours describe the film, not present-day occupancy or models.
const white=[.89,.87,.82],black=[.023,.028,.039],silver=[.39,.424,.44];
export function seventhParking(roads){
  const lane=roads[638],back=roads[644];
  if(lane?.p.join()!=='226.66,-68.6,139.7,-68.3'||back?.p[2]?.join()!=='139.7,-68.3')return [];
  const cars=[];
  for(const [x,parkModel,c] of [[152,0,white],[161.5,1,black],[180.55,4,white],
      [190.25,0,[.43,.025,.033]],[199.65,1,[.82,.211,.035]],[209.3,0,silver]]){
    const z=-68.3-(x-139.7)*.3/82.6-1.98;
    cars.push({x,z,k:4,s:-Math.PI/2+.00363,parkModel,c});
  }
  // The same camera sees a line on the tree side of the western lane.
  // Keep the sight lines across the mouths of 七街 and 八街 free.
  for(const [z,parkModel,c] of [[-89.4,1,white],[-82.8,0,white],[-76.7,4,black]]){
    cars.push({x:139.6+(z+96.4)/281-1.94,z,k:4,s:Math.PI-.00356,parkModel,c});
  }
  return cars;
}
