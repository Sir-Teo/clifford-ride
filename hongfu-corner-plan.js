// The turning lane from 学院路 into 鸿福路 in December 2022, set out from
// stops 0829521706P, 0820326696P, 0820278716P and 0821548556P, which see the
// same kiosk, banyan and wall. Plain data. Docs: docs/street-view-hongfu.md.
// Each station pairs the near and far side of the lane, south to north. The
// asphalt south of it reaches the columns of the open garage.
export const lane=[
  [[245.7,-526.2],[251.2,-526.2]],[[245.7,-529],[259.5,-529]],[[245.7,-545.8],[259.6,-545.8]],
  [[245.7,-549],[256.9,-549]],[[245.7,-554],[255,-554]],[[245.7,-561],[254,-561]],
  [[245.7,-566.4],[254.6,-566.4]],[[249,-567.6],[254.9,-567.5]],[[251.3,-568.2],[255.2,-569.3]],
  [[251.8,-575.45],[256.9,-575.3]],[[253.3,-577.3],[257.9,-578]],[[254.7,-579.6],[259.4,-580.8]],
  [[255.5,-582.2],[262,-583.6]],[[254.4,-584.6],[266,-585.6]],[[249,-586.7],[271,-586.7]]];
const kerb=[...lane.slice(2,-1).map(([,b])=>b),[271,-586.25]];
// Foot of the school wall or the back of the hedge beside each kerb point.
const wall=[[259.6,-545.8],[259.9,-549],[260.6,-554],[262,-561],[262.9,-566.4],[263.5,-567.5],[264.6,-569.3],
  [268,-575.3],[268.8,-578],[268.9,-579.9],[269.3,-580.2],[270.5,-583.3],[271.5,-583.4]];
export const southKerb=kerb;
export const pavement=kerb.map((p,i)=>[p,wall[i]]);
// Kerb of the paved island, clockwise from the planter.
export const island=[[246.5,-575.5],[246.2,-579.5],[246.3,-583],[247,-585.2],[248.6,-586.35],
  [252.4,-586.5],[254.3,-585.7],[255.4,-584],[255.3,-581.9],[254.5,-579.5],[253.1,-577.2],[251.6,-575.5]];
// Railed strip between the slip lane and the way out of the garage.
export const railIsland=[[248.5,-532.8],[248.5,-545.6],[249.1,-546.6],[250.1,-546.5],[250.8,-545.4],[254.3,-541.2],
  [254.3,-531.5],[253.4,-531.2],[253.2,-532.8]];
const planter=[247.9,251.5,-575.5,-568.2];

const within=(p,x,z)=>{
  let c=false;
  for(let i=0,j=p.length-1;i<p.length;j=i++){
    const [a,b]=p[i],[d,e]=p[j];
    if(b>z!==e>z&&x<(d-a)*(z-b)/(e-b)+a)c=!c;
  }
  return c;
};
const ring=s=>[...s.map(q=>q[0]),...s.map(q=>q[1]).reverse()];
const roadRing=ring(lane),pathRing=ring(pavement);
// The generic east pavement of 学院路 stops where the lane splits off.
// The west kerb before 鸿福路 belongs to the rounded corner.
export const cornerLaneCut=(x,z)=>x>244&&x<262&&z< -526.2||x<238&&z< -574.5;
export const turnClear=(x,z)=>x>244.6&&x<268&&z< -526.2&&z> -587;
export function turnLift(x,z){
  if(x<245.7||x>270||z>-526.2||z<-586.7)return 0;
  if(within(island,x,z)||within(railIsland,x,z)||within(pathRing,x,z))return .275;
  if(x>planter[0]&&x<planter[1]&&z>planter[2]&&z<planter[3])return .165;
  return within(roadRing,x,z)||x<planter[0]?.165:0;
}
