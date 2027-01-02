// Both kerb lines of 学院路 between 鸿福路 and 绿怡南路, read from
// thirty street view circles. Metres, offsets positive towards the villas.
// See docs/street-view-school.md for the stops and for what is inferred.
import {schoolVerge} from './college-road.js';

export const edges=roads=>schoolVerge(roads);
export const centre=z=>z<-395.8?240.4-.4*(z+590.3)/194.5:z<-305.5?240-.2*(z+395.8)/90.3:
  z<-180.4?239.8-.3*(z+305.5)/125.1:z<-128.1?239.5-.1*(z+180.4)/52.3:239.4-.5*(z+128.1)/217.2;
// There is no side walk on the villa side. The slabs run on to a low
// kerb and the planting starts right behind it.
export const west={from:-574.9,to:88,slab:7.5,kerb:7.64,wire:9.95};
const mouth=[-402.1,-388.9];
// North half of the mouth of 十六街: one sheet of concrete from the road
// to the lane, under the long arm.
export const gateMouth={x:229.2,X:232.6,from:-393.3,to:-388.9};
export const inGateMouth=(x,z,e=0)=>x>gateMouth.x-e&&x<gateMouth.X+e&&z>gateMouth.from-e&&z<gateMouth.to+e;
const d=z=>z+590.3;
export const wideFrom=d(west.from),wideTo=d(west.to);
export const wide=s=>s>=wideFrom&&s<=wideTo;
// Ease out from the old kerb over the last few metres. At 鸿福路 the kerb
// runs on into the rounded corner of hongfu-street.js.
export const slabEdge=s=>5.5+(west.slab-5.5)*Math.max(0,Math.min(1,(wideTo-s)/4));
export const westCut=(x,z)=>z>west.from-.4&&z<west.to+.4&&x<centre(z);
export const onSlab=(x,z)=>{
  if(inGateMouth(x,z))return true;
  if(x<230||x>236||!wide(d(z)))return false;
  const o=centre(z)-x;
  return o>5.3&&o<slabEdge(d(z))+.04;
};
export const openMouth=z=>z>mouth[0]&&z<mouth[1];

// Trunks in the bed, north to south.
export const westTrees=[-571,-567.4,-563.9,-559.6,-555,-550.5,-546.6,-542,-538,-534.3,
  -504.8,-501.2,-497,-492.7,-488.3,-482,-476.4,-471.7,-467.2,-458.5,-452,-447.2,-442.6,-437.2,-431.7,-427,-417.3,-410.5,-406,
  -385.6,-381.3,-376.5,-367.1,-360.5,-355.3,-350.4,-341.4,-335.6,-330.7,-325.6,-321,-318.6,-312.9,-307.2,-302.6,-299,
  -292.4,-287.1,-282,-276.5,-270.5,-266.3,-261.8,-252.7,-246.3,-239.7,-228.7,-217.6,-209.4,-202.9,-188.4,-179.3,-173.1,
  -165.9,-158.2,-152.1,-147.7,-142.4,-137.6,-133.4,-128.9,-122.8,-115.6,-110.9,-106,-101.4,-97,-93.8,-88,-83,-74.6,-69,
  -63.4,-58.8,-54.8,-50.1,-44.3,-39,-34.3,-29.8,-19.2,-13.9,-4.6,-.7,5.3,10.6,15.1,22.2,28.3,33.8,38.8,43.1,47.6,51.4];

// Separately clipped bushes, [height, from, to, from, to ...]. The gaps
// between them show the wire and the lane behind.
export const clumps=[
  // One flat face beside the first villas, from the turn of the kerb.
  [2.2,-558.6,-545.8,-545.7,-532.6],
  [1.85,-518,-513.9,-513.8,-512.4,-511.8,-510.8,-510.4,-508.9,-504,-503,-502.5,-497.8,-497.4,-494.7,-494.4,-492.5,-491.7,-490.4,-489.8,-484.2],
  [1.65,-484,-482.4,-481.2,-479.2,-478.3,-476.6,-476,-474.1,-473.6,-472.2,-471.4,-470.3,-469.9,-467.7,-466.9,-464.9],
  [1.9,-451.4,-448.6],[1.75,-448.5,-446.9,-446.6,-444.5,-443.3,-441.4,-441.2,-438.9],[1.5,-437.5,-434.7],
  [1.5,-433.9,-431.9,-431.3,-429.4,-428.8,-427,-426.5,-425,-422.6,-420.5,-420,-417.6,-416.4,-414.2,-413.5,-408.3],
  [1.1,-408.2,-404.6],[1.15,-388.8,-387.1,-386.7,-384.7],[.9,-384.4,-381.5],
  // One closed hedge, clipped level with the top of the wire and above.
  [1.95,-381,-373,-372.8,-361,-360.7,-350.5,-350.2,-345.4],
  [1.6,-344,-341.6,-341.1,-339.3,-339.1,-335.8,-335.3,-333.7,-333.2,-331,-330.3,-328.2,-327.8,-325.8,-325.2,-323,-320.3,-319,
    -318.2,-316.1,-316,-313.2,-312.6,-309.8,-309.5,-307.4,-306.8,-305.8,-304.8,-303,-302.4,-301.6,-298.6,-296,-295.2,-292.8,
    -291.8,-290.3,-289.5,-288.9,-288.8,-287.4,-286.9,-284.6,-283.9,-282.3,-281.5,-279.3,-279.2,-276.7,-276.1,-273.9,-272.8,-271.4,
    -270.2,-268.4,-268.1,-266.5,-266.3,-262.6,-261,-257.3,-255.6,-253.4,-251.5,-249.8],
  [2.6,-246.2,-241.8],
  [1.7,-248,-246.7,-241.7,-240.2,-239.2,-236.6,-236.3,-233.1,-232.9,-230.1,-227.2,-225.4,-225.1,-222.2,-221.4,-217.7,
    -216,-213,-212.9,-209.7,-208.5,-206.4,-206.3,-203.3,-202.2,-200.1],
  [1.6,-200,-197.1,-197,-188.6,-186.8,-183.6,-183.3,-180,-178.7,-176,-175.1,-173.3,-172.6,-170,-169.9,-166.3,-164.7,-162.9,
    -161.2,-159.2,-157,-154.2,-153.9,-152.4,-152,-150.4,-150,-147.9,-147.4,-145.4,-145,-142.7,-142.3,-139.9,-139.6,-137.8,
    -137.1,-133.6,-133,-129.2,-127,-125.2,-124.9,-123,-122.5,-118.8,-116.6,-114.5,-114.1,-111.7,-110,-108.4,-107.8,-106.3,
    -104.7,-101.8,-100.3,-98.8,-98.7,-96.5,-93.6,-90.9,-90.5,-88.2,-87.7,-85.6,-85.1,-83.2,-82.6,-80.3,-80.2,-78.9,-78.2,-76.1,
    -76,-73.6,-73.4,-72,-71.8,-69.5,-68.9,-67,-66.3,-64.4,-62.8,-61.3,-60.9,-59.3,-58.7,-57.4,-54.3,-52.3,-52.1,-50.5,-49.8,-48.4],
  [1,-47.5,-44.8],
  [1.45,-43.9,-42.5,-42,-40,-39.4,-36.8,-36.5,-34.7,-33.4,-32.2,-31.7,-30.2,-28.8,-27,-26.4,-25.1,-25,-22.9,-22.7,-19.7,-19.2,-17.2,
    -16.2,-14.8,-13.7,-11.8,-9.3,-7.4,-7,-4.7,-4.3,-3,-1.3,2,2.6,4.5,5.7,7.6,7.8,10.4,11.2,13.2,13.3,14.9,15.9,17.8,18,21.7,22.4,24.9,
    25.4,27.9,28.7,30.8,31.2,33.6,34.2,35.9,36.8,38,39.6,41.2,41.3,42.9,43.7,45.6,47.9,49.8,51.7,53.4]
];

// The bed of pointed light green leaves directly behind the kerb.
export const lowBeds=[[-573.6,-525],[-504.6,-465.4],[-452,-405],[-388.8,-301.25],[-299.3,-129.6],[-127.05,57.6]];
// Two ways through the bed and the wire, each a few steps from a zebra:
// the pipe frame by Gate 5 and the gap south of the main gate.
export const wireGaps=[[-301.2,-299.4],[-128.6,-127.1]];

// Perpendicular bays between the carriageway and the school fence beside
// the garage. The drive at z −442 to −420 stays clear.
export const bayRuns=[[-504,-443],[-419,-403.4]];
export const garageBay=(x,z)=>x>244.4&&x<250.4&&bayRuns.some(([a,b])=>z>a&&z<b);
// Lamps stand in the planted islands on the school side only, apart from
// one on the villa side that also carries a camera.
export const lamps=[-480.5,-440.5,-401.3,-321.6,-281,-243.5,-211.9,-78.7,-50.8,-6.6,33];
// The lanes on the school side of the north gate, open to the garage wall.
export const gatePlaza=(x,z)=>x>244.4&&x<250.4&&z>-529.2&&z<-503.9;

// Kerb grates, read from level ground projections of the circles. Those at
// −472, −431 and −370 stand where parked cars hide the kerb and are
// inferred from the spacing of the others. Nothing else shows along the
// open stretches. The one at −246 has worn yellow edges and is drawn in
// xueyuan-verge.js. On the school side two pairs drain the bay slabs.
export const westGrates=[-515.4,-472,-431,-370,-309,-184.2,-144.2,-80.3,-20.2];
export const eastGrates=[-62.9,-40.6];
// Round covers in the concrete, [x, z]. The same circles.
export const covers=[[244.6,-472.9],[235,-458.4],[244.6,-432.3],[245.7,-417],[235.2,-408.4],[235,-406.4],[246,-389.8],
  [245.1,-371.1],[246.5,-345],[242,-344.6],[244,-346.7],[233.6,-334.3],[243.6,-307.6],[246.6,-310.1],[233.3,-293],
  [242.6,-264.6],[234.1,-253.5],[243.3,-223],[245.8,-224.4],[234.4,-212.7],[243.9,-183.2],[234.2,-170],[246.8,-162.3],
  [243.2,-141.6],[246,-102.1],[243.8,-99.6],[232.6,-89.8],[245.9,-80.9],[244.7,-62.6],[242,-60.6],[244.7,-51],[245.1,-39.4],
  [232.6,-46.4],[232.3,-7.6],[244.5,1.9],[242.7,21],[246.6,40.6],[232.2,33.5],[241.8,62.3],[232.4,77.6],[232.7,50.5],
  [235.6,58.2]];
