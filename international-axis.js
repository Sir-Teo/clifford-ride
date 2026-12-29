// All floors are drawn with local +X into the building and +Z along
// the gallery. At 小广场 the door faces south. The walker enters north
// and turns east to reach the staircase. Preserve the room coordinates.
export const entranceX=304.5,entranceZ=-327;
export const frontX=338.5,frontZ=-307.75;
export const toCampus=(x,z)=>({x:entranceX+(z-frontZ),z:entranceZ-(x-frontX)});
export const toGallery=(x,z)=>({x:frontX+(entranceZ-z),z:frontZ+(x-entranceX)});
export const campusPose=p=>({...p,...toCampus(p.x,p.z),h:p.h-Math.PI/2});
