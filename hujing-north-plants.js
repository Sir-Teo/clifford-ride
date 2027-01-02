// The 绿怡南路 exterior photograph shows a clipped green edge with a
// taller band of wine-coloured foliage almost touching the window sills.
// The interrupted canopy is estimated from the three overhead views.
import {hujingNorth} from './hujing-site.js';

// Back of the 2.1 m walk, between the two measured ends of road 4.
const walk=x=>96.1+.2*(x+91.6)/207;

// Easting, spread, crown family, rotation. Keep the larger forks in the
// gaps between homes. The breaks between triples have room for two trees.
const trees=[
  [-34.3,.75,0,6],[-19.7,.55,1,5.31],[-5.3,.51,1,5.67],[9.25,.76,0,6.15],
  [15.38,.58,1,5.94],[30.4,.61,1,5.4],[45.8,.58,1,5.85],[60.01,.63,0,4.05],
  [65.89,.75,1,6.25],[79.91,.56,1,4.5],[95.28,.74,1,5.58],[109,.64,1,4.85]
];

export function hujingNorthPlants(){
  const plants=trees.map(([x,s,crown,azimuth],i)=>({
    x,z:walk(x)+.603+.048*Math.sin(i*5.14),k:0,s,crown,azimuth,
    stretch:(i===11?1.93:1.45+.144*Math.sin(3.87*i)),lift:.13,c:[.83,.86+.07*Math.cos(1.6*i),.65]
  }));
  for(const house of hujingNorth)for(const side of [-1,1]){
    const wall=house.z-4.35;
    for(let j=0;j<10;j++){
      const phase=house.index*7+side*4+j*2.42;
      const x=house.x+side*(1.93+.393*j),light=1+.08*Math.sin(phase);
      const z=walk(x)+.62+.018*Math.sin(phase);
      plants.push({x,z,k:2,s:.536+.018*Math.cos(phase),azimuth:.28*Math.sin(phase),
        lift:.196,stretch:1.43,c:[.86*light,.84*light,.37]});
      // Stagger the taller shoots, leaving the front path uninterrupted.
      if(j===9)continue;
      plants.push({x:x+.17*side,z:wall-.757+.026*Math.sin(phase),
        k:2,s:.721+.029*Math.cos(3*phase),azimuth:.34*Math.cos(phase),
        lift:.187,stretch:1.57,c:[.55*light,.125*light,.34]});
    }
  }
  return plants;
}
