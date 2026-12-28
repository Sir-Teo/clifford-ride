// Esri roof groups fitted between the playable lanes. See docs/west-park.md.
// Centre x, z, short width, long depth, Three.js yaw (+Z = sin θ, cos θ).
export const westParkPlan=[
  // West, between 353 and 1016.
  [-976.82,-456.99,22.2,62.1,0.256],
  [-945.2,-465.76,22.25,62.1,0.246],
  [-914.2,-474.55,22,62.1,0.247],
  [-884,-482.95,22,62.1,0.249],
  [-853.24,-491.45,22.2,62.1,0.257],
  [-821.35,-500.1,22.4,62.1,0.26],
  // East, between 353 and 1015.
  [-770.26,-511.68,22,66.7,0.241],
  [-739.05,-515.69,20,77.4,0.251],
  [-706.45,-519.52,22,87,0.254],
  [-672.8,-524.75,22.2,94,0.249],
  // South, between 1015 and 782. First is a half-width block.
  [-754.35,-438.6,12,49.7,-0.032],
  [-728.3,-438,22.5,51,-0.035],
  [-694.5,-437.35,22.5,51,-0.041],
  [-661.3,-436.4,21,51,-0.027]
];

export function westParkRings(){
  return westParkPlan.map(([x,z,w,d,yaw])=>{
    const c=Math.cos(yaw),s=Math.sin(yaw);
    const point=(u,v)=>[x+c*u+s*v,z-s*u+c*v];
    return [point(-w/2,-d/2),point(w/2,-d/2),point(w/2,d/2),point(-w/2,d/2)];
  });
}
