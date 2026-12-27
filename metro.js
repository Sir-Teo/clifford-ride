// Local map coordinates. Keep OSM source IDs separate from game array indices.
// Map data © OpenStreetMap contributors, ODbL. See docs/shiguanglu.md.
const station = {
  index:6, way:832854204, ring:[9962,-9561,8210,-10309,8084,-10018,9837,-9270]
};
// side places the street marker when facing the stairs (-1 left, +1 right).
const portals = [
  {index:34,way:989257486,ref:'A',node:9143482243,front:[998.79,-981.25],side:-1,
   ring:[9852,-9926,9812,-9831,9969,-9766,10008,-9861]},
  {index:35,way:989257487,ref:'B',node:9143482244,front:[796.79,-973.01],side:-1,
   ring:[8129,-9629,8158,-9705,7983,-9771,7955,-9695]},
  {index:37,way:1052362731,ref:'C',node:9671332205,front:[970.89,-899.26],side:1,
   ring:[9545,-9101,9513,-9024,9691,-8950,9723,-9027]}
];

function entrance(spec) {
  const {ring,front:[x,z]}=spec;
  // First two corners are the back edge. Point local +z out of the entrance.
  const dx=(ring[4]+ring[6]-ring[0]-ring[2])/20;
  const dz=(ring[5]+ring[7]-ring[1]-ring[3])/20;
  const length=Math.hypot(dx,dz), s=dx/length, c=dz/length;
  const point=(u,v)=>[x+c*u+s*v,z-s*u+c*v];
  return {...spec,length,point,angle:Math.atan2(dx,dz)};
}

export function stationSite(buildings) {
  // A changed export must never hide unrelated buildings. Either the complete
  // site matches, or leave the generic map in place for review.
  const parts=[station,...portals];
  const valid=parts.every(({index,ring})=>{
    const shape=buildings?.[index]?.[4];
    return shape?.length===ring.length && ring.every((v,i)=>shape[i]===v);
  }) && buildings[station.index][3]==='市广路';
  return {
    underground:valid?buildings[station.index]:null,
    replaced:new Set(valid?parts.map(p=>buildings[p.index]):[]),
    portals:valid?portals.map(entrance):[]
  };
}
