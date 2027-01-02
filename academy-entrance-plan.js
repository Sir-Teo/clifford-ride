// Coordinates shared by both maps and the walkable Gate 1 model.
// Centre of the gate, read from three circles of May 2017 on 学院路. The
// model was drawn from a photograph at an assumed width of 40.66 m. The
// circles give 36.3 m, so it is built at k.
export const gate={x:258.4,z:-153.2,k:.893};
export const walkAxis=x=>gate.z+.83*(x-gate.x)/19.6;
// The open grass blocks give way to a wider tiled landing under the gate.
export const gateLanding={x:256.2,end:260.78,z:gate.z,half:3.45};
export const schoolGatehouses={x:258.2,north:-182.3,south:-124.1,width:4.1,depth:4};
// Centre line of the drop-off loop, road 409.
export const gateLoop=[[239.4,-130.7],[265.6,-131],[274,-133.1],[277.9,-138],[278.1,-162.9],
  [275.4,-168.9],[270.3,-173.3],[264.7,-175.4],[257.3,-175.6],[239.5,-175.3]];
// Piers of both vehicle gates, metres to each side of the lane.
export const drivePier={x:257.1,side:3.45};
export const noticeBed={x:251.9,z:-125.5};
// The two planted beds between the kerb and the fence: [x, metres from
// the centre], then the purple cushions, palms and balls of each bed.
export const beds={
  outline:[[250.6,18.8],[248.4,16.9],[247.1,13.6],[247.3,9.8],[248.2,6.8],[249.8,4.5],[252.1,3.1],[253.9,2.75],[253.9,18.2]],
  '-1':{clumps:[[3.9,7.1],[7.9,10],[11.8,13.7],[14.3,16.2]],palms:[7,14],ball:10.9,pot:4.5,agave:17.5,red:16.8},
  1:{clumps:[[5.9,9.2],[9.6,12.5],[13.9,16.2]],palms:[9.4,15.4],ball:13.2,pot:3.9,agave:17.5,red:16.8}
};
// Columns on each side of the centre. The last four carry the end block,
// which projects a little towards the street.
export const piers=[3.65,7.28,11,12.95,13.7,14.4,16.5,17.35];
export const mast={x:267.97,z:-153.49,top:9.73};
// The film of 2018 and the photograph of 2026 show these young palms. In
// May 2017 six tall ones stood on the same spots, 12 to 19 m high.
export const entryPalms=[[268.21,-157.72,3.72],[267.91,-161.66,4.39],[268.18,-165.78,4.31],
    [268.17,-149.51,3.88],[267.82,-146.02,4.35],[268.11,-143.46,4.12]];
// A tall royal palm beside each drive, and the travellers' palm below
// the southern one. Bearings from the same two stops meet here.
export const royalPalms=[[271,-179,12.2],[270.6,-126.5,13]];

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
