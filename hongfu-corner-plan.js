// The turning lane from 学院路 into 鸿福路 in December 2022, set out from
// stops 0829521706P, 0820326696P, 0820278716P and 0821548556P, which see the
// same kiosk, banyan and wall. Plain data. Docs: docs/street-view-hongfu.md.
// Each station pairs the near and far side of the lane, south to north.
export const lane=[
  [[245.7,-548.2],[246.5,-548.2]],[[245.7,-554],[247.8,-554]],[[245.7,-561],[250.2,-561]],
  [[245.7,-566.4],[252.2,-566.4]],[[247.3,-567],[252.5,-567.5]],[[249.3,-567.8],[252.9,-569.3]],
  [[249.5,-575.45],[254.5,-575.3]],[[251.2,-577.3],[255.6,-578]],[[252.6,-579.6],[257.4,-580.8]],
  [[253.5,-582.2],[260.6,-583.6]],[[252.6,-584.4],[265,-585.6]],[[249,-586.7],[270,-586.7]]];
const kerb=[...lane.slice(0,-1).map(([,b])=>b),[270,-586.25]];
// Foot of the school wall or the back of the hedge beside each kerb point.
const wall=[[252,-548.2],[252.5,-554],[255,-561],[257.4,-566.4],[257.9,-567.5],[258.9,-569.3],
  [262.6,-575.3],[264.7,-578],[266.9,-579.9],[267.4,-580.2],[268.6,-583.3],[270,-583.4]];
export const southKerb=kerb;
export const pavement=kerb.map((p,i)=>[p,wall[i]]);
// Kerb of the paved island, clockwise from the planter.
export const island=[[246.5,-575.5],[246.2,-579.5],[246.3,-583],[247,-585.2],[248.6,-586.35],
  [250.6,-586.5],[252.4,-585.7],[253.5,-584],[253.4,-581.9],[252.5,-579.5],[251.1,-577.2],[249.6,-575.5]];
const planter=[247.15,249.55,-575.5,-567.2];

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
export const cornerLaneCut=(x,z)=>x>244&&x<262&&z< -548.2;
export const turnClear=(x,z)=>x>244.6&&x<268&&z< -548&&z> -587;
export function turnLift(x,z){
  if(x<245.7||x>270||z>-548.2||z<-586.7)return 0;
  if(within(island,x,z)||within(pathRing,x,z))return .275;
  if(x>planter[0]&&x<planter[1]&&z>planter[2]&&z<planter[3])return .165;
  return within(roadRing,x,z)||x<planter[0]?.165:0;
}
