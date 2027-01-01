// Coordinates shared by both maps and the walkable Gate 1 model.
export const walkAxis=x=>-154.45+1.95*(x-251.5)/24.88;
// The open grass blocks give way to a wider tiled landing under the gate.
export const gateLanding={x:250.48,end:254.16,z:-154.45,half:3.86};
export const schoolGatehouses={x:252.5,north:-187,south:-122,width:4.4,depth:5};
export const noticeBed={x:248.16,z:-123.189};
export const piers=[4.08,8.14,12.19,15.31,16.31,18.73];
export const mast={x:267.97,z:-153.49,top:9.73};
export const entryPalms=[[268.21,-157.72,3.72],[267.91,-161.66,4.39],[268.18,-165.78,4.31],
    [268.17,-149.51,3.88],[267.82,-146.02,4.35],[268.11,-143.46,4.12]];

// The Lower Elementary front is closer to the lawn. Its two walks
// return into the side bays, leaving the middle approach at grade.
export const X=307.65,Z=-152.45,hi=1.205;
const lo=(s,south)=>south?.44:s<0?.4:.422;
export const endX=south=>south?7.26:7.92;
export const start=south=>south?19.55:21.14;
export const angle=(s,i,south)=>lo(s,south)+(hi-lo(s,south))*i/6;
export const position=(s,i,d,south)=>{
  const a=angle(s,i,south);
  return [X+s*(23.81+d)*Math.cos(a),Z+(south?20.96+d:-23.42-d)*Math.sin(a)];
};
export const galleryPair=(s,i,south)=>[0,2.7].map(d=>position(s,i,d,south));

export const tileEdge=(s,i,d,south)=>i===7?[X+s*endX(south),Z+(south?1:-1)*(start(south)+(d+.41)*1.125)]
  :position(s,i,d,south);

// Shared by both campus maps and the end-to-end walking check. Interior
// points also mark places to inspect the transitions at walking height.
export const fieldWalk=[
  [352.5,-404],[352.5,-392.2],[336.96,-392.2],[336.96,-327],
  [336.96,-307.75],[336.96,-280],[339.2,-270],[339.2,-233],
  [339.2,-190],[337.25,-190],[337.25,-153.28],[337.25,-127.3],
  [340.4,-127.3],[340.4,-102],[340.4,-81],[346.5,-81],
  [346.5,-65],[346.5,-55]
];
