// 倚湖湾, looking south from 倚湖路. Approximate wall positions.
// s.p is the main roof outline. The projecting front balconies and
// entrance porches have a separate 2 m allowance on the north (-v).
const rows=[
  [166.8,930.85,37.0,0],[218.4,930.85,49.7,0],[286.0,930.85,37.0,0],
  [363.8,930.85,37.0,0],[409.2,930.85,37.0,0],[479.2,930.85,37.0,0],
  [614.3,926.60,37.0,-.088]
];
// Gold numbers above the doors, in order along the road. The final
// pair after the bend reads 41, 42. See docs/yihu-stairs.md.
const numbers=[[21,22],[23,24],[25,26],[27,28],[29,30],[31,32],[41,42]];
export const lowBlocks=rows.map(([x,z,w,a],index)=>{
  const d=8.35,c=Math.cos(a),t=Math.sin(a);
  const p=[[-1,-1],[1,-1],[1,1],[-1,1]].map(([u,v])=>
    [x+c*u*w/2-t*v*d/2,z+t*u*w/2+c*v*d/2]);
  return {index,x,z,w,d,a,p,numbers:numbers[index]};
});

// Secondary doors seen beside individual ground floor flats. Positive
// local x is east (left when facing the entrance from the street).
export const gardenSteps=(number,side)=>side>0?number===31||number===42:
  [21,23,24,26,31,32,41].includes(number);
