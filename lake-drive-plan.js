// 环湖北路 beside 祈福湖, from the street views of May 2017. Plain data and
// the heights that the wall, the planting and the walker share. Positions
// are game metres, read from the pictures against the kerbs. Seen and
// inferred parts are listed in docs/street-view-lake.md.
export const wallZ=363.9;

// The gardens of 翠湖居 stand on a terrace behind a rubble wall. Each pair of
// numbers is one garden. The coping steps at the joints between them.
const west=[247.6,265.3,283.4,301.5,319.6,337.6,355.6,373.6,391.4,410];
const east=[427.2,445.2,464,482.8,501.7,520.4,541];
export const gardens=[west,east].flatMap(c=>c.slice(1).map((x,i)=>[c[i],x]));
// Wall faces in plan, west to east. The corners are rounded.
export const faces=[
  [[247.6,334],[247.6,359.5],[251.5,wallZ],[406,wallZ],[408.8,362.7],[410,360],[410,334]],
  [[427.2,334],[427.2,355.5],[429.5,360.3],[434.5,363.4],[437.5,wallZ],[541,wallZ],[541,334]]];
const fronts=faces.map(f=>f.slice(1,-1));
export const back=333.4,flat=337.4;

// Front edge of the terrace at x, or undefined beside it.
export function front(x){
  for(const line of fronts)if(x>=line[0][0]&&x<=line.at(-1)[0])
    for(let i=1;i<line.length;i++){
      const [a,b]=line[i-1],[c,d]=line[i];
      if(x<=c)return c===a?d:b+(d-b)*(x-a)/(c-a);
    }
}
const memo=new WeakMap();
export function gardenLevel(ground,i){
  let m=memo.get(ground);
  if(!m)memo.set(ground,m=gardens.map(([a,b])=>ground((a+b)/2,370)+4.45));
  return m[i];
}
const gap=1.2;
export function terrace(ground,x,z){
  if(z<back||z>wallZ||x<west[0]||x>541||z>front(x))return;
  const i=gardens.findIndex(([a,b])=>x>=a&&x<=b);
  if(i<0)return;
  const [a,b]=gardens[i];
  let y=gardenLevel(ground,i);
  // The step at the joint lies in the passage between two blocks.
  const j=x-a<gap&&gardens[i-1]?.[1]===a?i-1:b-x<gap&&gardens[i+1]?.[0]===b?i+1:i;
  if(j!==i)y+=(gardenLevel(ground,j)-y)*(.5-.5*Math.min(x-a,b-x)/gap);
  if(z<flat){
    const g=ground(x,back)+.05;
    y=g+(y-g)*(z-back)/(flat-back);
  }
  return y;
}
// Natural ground everywhere else.
export const raised=ground=>{
  const f=(x,z)=>{
    const y=terrace(ground,x,z);
    return y===undefined?ground(x,z):Math.max(y,ground(x,z));
  };
  return f;
};

// A height over the gardens, counted from the natural ground instead.
export const overDeck=(h,ground,garden,x,z)=>h&&h+(garden(x,z)-ground(x,z));

// The road keeps its centre line. Its two kerbs are drawn here from the
// roundabout as far as the east bend, in place of kerbs with paved walks.
export const reach=531;
export const centre=x=>x<416.7?369.9+.4*(x-238.3)/178.4:370.3+.2*(x-416.7)/105.2;
// Beyond x 524.5 the outer kerb already follows the bend. The map turns
// ten metres earlier than the circles show.
export const northKerb=x=>centre(x)-4.5+(x>524.5?(x-524.5)**2*.0733:0);
export function southKerb(x){
  if(x>=279)return x<516?centre(x)+4.5:374.98+(x-516)**2*.0155;
  for(let i=1;i<corner.length;i++){
    const [a,b]=corner[i-1],[c,d]=corner[i];
    if(x<=c)return b+(d-b)*(x-a)/(c-a);
  }
}
// The park corner at the roundabout, from the west lake road.
export const corner=[[242.75,402.5],[243.1,397.5],[244.6,393.6],[247.3,390.2],[250.6,386.3],[252.8,384],[255.2,381.9],
  [258.6,380.1],[261.7,378.1],[266.5,376.8],[270.3,375.9],[274,375.1],[279,374.5]];
// Moved one metre towards the park and a little smaller than in the
// picture, to keep the two lanes of the road network clear.
export const island={x:246.9,z:378.5,r:4.1};
// Nose-in bay cut into the green, and its flared ends.
export const bay=[[434.9,374.85],[436.6,379.6],[459.2,379.7],[460.4,374.9]];
const inBay=(x,z)=>z>374&&z<379.7&&x>434.9+(z-374.8)*.36&&x<460.4-(z-374.9)*.25;
// Mouth of 福荫路: its kerbs, the planted nose and the crazy path.
export const mouth={west:412.42,east:420.95,path:[[426,365.9],[425.5,361.5],[425.2,357.3]],w:.95};
export const steps={x:425.2,a:357.3,b:355.4,end:344,n:6,w:1.05};

// Centre of the worn concrete walk in the park, with its half width.
export const walk=[[245.6,400,.9],[247.8,394.6,.9],[252.6,388.4,.9],[257.2,384,.9],[262,381.4,.85],[268,380.2,.85],[281,379.9,.85],
  [293,378.6,.85],[303,378,.85],[317,378.1,.85],[330,379.4,.85],[345,380,.85],[358.7,379.5,.85],[370,378,.85],
  [380,376.9,.8],[390,377,.85],[399,378.1,1],[410,378.7,1.05],[422,378.9,1],[433,380.6,1],[440,382.6,1],[455,382.5,1],
  [461.5,379.6,1],[470,377.8,1],[477,377.7,1],[492,377.5,1],[507,377.3,1.1],[516,377.9,1.1],[523,379.3,1.05],[528.5,382.2,1],[533,387.2,1]];
// Openings in the planting from the kerb to the walk: x at the kerb, width.
export const openings=[[278.6,1.7,'slab'],[266,3.4,'slab'],[396.9,1.9,'slab'],[406.5,2.4,'slab'],[422.6,2,'slab'],[459.9,1.9,'plain'],[525.3,1.5,'stone']];

export function walkAt(x,z,pad=0){
  for(let i=1;i<walk.length;i++){
    const [a,b,w]=walk[i-1],[c,d,v]=walk[i];
    if(x<Math.min(a,c)-2||x>Math.max(a,c)+2)continue;
    const l=(c-a)**2+(d-b)**2,t=Math.max(0,Math.min(1,((x-a)*(c-a)+(z-b)*(d-b))/l));
    if(Math.hypot(x-a-t*(c-a),z-b-t*(d-b))<w+(v-w)*t+pad)return true;
  }
  return false;
}
export const inOpening=(x,z,pad=0)=>openings.some(([a,w])=>Math.abs(x-a)<w/2+pad&&z>southKerb(a)-.1&&z<southKerb(a)+6&&!walkPast(x,z));
const walkPast=(x,z)=>walkAt(x,z-1.1)&&!walkAt(x,z);

// Which generic kerbs and paved walks the plan replaces.
export function driveEdge(r,x,z,side){
  if(!r.lakeDrive)return false;
  if(r.i===620)return z<(x<reach?379.5:531.5);
  if(r.i===621)return side<0&&z<402.5;
  if(r.i===192)return side<0&&z>351.8;
  return r.i===9&&z>334.2;
}
const key=p=>p?.join();
export function planDrive(roads){
  const [ring,west,school,fuyin]=[620,621,192,9].map(i=>roads[i]);
  if(key(ring?.p.at(-1))!=='238.3,369.9'||key(ring.p.at(-2))!=='416.7,370.3'||ring.w!==9||
    key(west?.p[0])!=='238.3,369.9'||west.w!==9||key(school?.p.at(-1))!=='238.3,369.9'||
    key(fuyin?.p[0])!=='416.7,370.3'||fuyin.w!==8.5)return false;
  for(const r of [ring,west,school,fuyin])r.lakeDrive=true;
  return true;
}
// No stripes lie across either junction in any of the pictures.
export function driveCrossings(roads,crossings,at){
  if(!roads[620]?.lakeDrive)return;
  for(const i of [620,621,192,9]){
    const list=crossings.get(roads[i]);
    if(list)crossings.set(roads[i],list.filter(d=>{
      const [x,z]=at(roads[i],d);
      return !(z>330&&z<402&&x>225&&x<430);
    }));
  }
}

export const inIsland=(x,z,pad=0)=>Math.hypot(x-island.x,z-island.z)<island.r+pad;
// Concrete between the two roads and the park corner.
export const onApron=(x,z)=>x>242&&x<280&&z>373.5&&z<402&&z<=(x<corner[0][0]?402:southKerb(x));
// Behind the kerb stone the soil lies level, then runs down into the park.
export function bankLift(x,z){
  const k=x>242.8&&x<reach?southKerb(x):undefined,d=z-k;
  if(!(d>=0&&d<3.2)||z>366&&inBay(x,z)||x>434.9&&x<460.4)return 0;
  return d<1.2?.285:.285-(d-1.2)*.1275;
}
// Height of the walking surface above natural ground.
export function driveLift(ground,x,z){
  if(x<243||x>541||z<333||z>402.5)return 0;
  const y=terrace(ground,x,z);
  if(y!==undefined)return y-ground(x,z);
  const top=.285;
  if(z<366){
    if(x>421&&x<427.2){
      const s=steps,base=ground(s.x,s.a)+top;
      if(Math.abs(x-s.x)<s.w&&z<s.a&&z>s.end){
        const n=z<s.b?s.n:Math.ceil((s.a-z)/(s.a-s.b)*s.n);
        return Math.max(.07,base+n*.165-ground(x,z));
      }
      return z>s.a-1?top:.07;
    }
    if(x>=251.5&&x<406&&z>wallZ&&z<northKerb(x)||x>437&&x<reach&&z>wallZ&&z<northKerb(x))return top;
    return x>410&&x<mouth.west||x>406&&x<412&&z<365||x<250&&x>244?.27:0;
  }
  if(inIsland(x,z))return .34;
  if(onApron(x,z)||inBay(x,z))return .15;
  const bank=bankLift(x,z);
  return walkAt(x,z)?Math.max(.078,bank+.01):inOpening(x,z)?Math.max(.08,bank+.02):bank;
}

// ---- planting and fittings
// Kerb trees measured from two or more circles: x, z, height scale, lean.
export const trees=[
  [249.4,389.7,1.25,.05],[254.3,384.6,1.3,.06],[259.9,380.8,1.1,0],[263.2,379.1,1.3,-.05],[271.6,377.3,1.05,.04],[266.1,385.6,1,0],
  [277.1,375.7,1.3,.1],[281.4,375.7,1.2,-.03],[288.3,377.6,.7,.02],[290.9,375.7,1.25,.04],[295,376.1,1.2,-.05],[301.6,375.8,1.35,.02],
  [301.9,381,1.2,-.04],[307.4,376.3,1.15,.06],[312.5,376.1,1.25,0],[317.9,375.8,1.2,.05],[320,376.4,1.15,-.06],[324.2,377.5,1.25,.09],
  [329,377.7,1.3,-.08],[331.7,375.6,1.3,.03],[339,377.4,1.2,.04],[341.9,375.8,1.1,-.02],[345.6,377.2,1.2,.05],[349.1,376.6,1.25,0],
  [352.9,375.6,1.2,-.05],[357.3,375.5,1.35,.03],[359.4,376.2,1.15,.08],[362.3,375.6,1.1,.03],[367.5,375.6,1.25,-.03],[371.5,375.6,1.2,.04],
  [373.4,378.9,1.2,-.06],[377.4,375.8,1.35,.05],[381,378.7,1.15,.1],[383.3,375.7,1.2,-.04],[389.9,375.5,1.2,.05],[394.5,375.8,1.1,0],
  [398.4,376.1,1.35,-.04],[398.6,380,1.1,.05],[403.6,375.9,1.25,.03],[404.9,380.6,1.15,-.05],[410,376.2,1.2,.05],[415.1,375.9,1.1,-.06],
  [418.6,375.8,1.3,.05],[420.7,381,1.2,0],[425,375.9,1.25,.04],[426.7,376.9,1.2,-.05],[430.2,376.6,1.15,.06],
  [437.5,384.3,1.15,0],[442.8,384.6,1.2,.05],[448.5,384.9,1.25,-.05],[453.4,384.8,1.15,.03],[462.8,376,1.3,-.05],[466.3,381.2,1.1,.04],
  [470.5,375.4,1.3,.05],[475.1,375.4,1.3,-.02],[483.1,380.3,1.45,.03],[485.2,375.8,1.25,-.07],[491.4,375.8,1.2,.05],[495.3,375.6,1.25,0],
  [499.9,375.7,1.3,.04],[505.1,375.6,1.25,-.03],[510.2,375.6,1.4,.02],[513.3,376.3,1.2,.05],[515.5,375.9,1.2,-.05],[521,375.9,1.3,.16],
  [526.8,377.8,1.3,-.03],[527.9,385,1.2,.05],[527.6,379.8,.95,0]];
// The banyans of 福荫路 stand on both sides of its mouth.
export const banyans=[[408.9,364.7,1.05],[411.3,362.4,1.1],[411.4,357.4,1],[411.5,350.2,.95],[411.4,342.5,.9],[422.9,363.1,1.25]];
// Black posts with four white globes.
export const lamps=[[248.6,389.2],[264,378.4],[294.9,375.3],[322.6,375.4],[354.6,375.3],[386.1,375.5],[427.3,375.9],[433,375.6],[464.3,375.6],[446.3,380.7],
  [476.2,375.3],[506,375.5],[528.3,378.4]];
// Variegated, dark, gold: a, b, distance behind the kerb, width, height.
export const hedges=[
  [268.2,283.6,1.6,.6,.62,'dark'],[284,300,1.75,.6,.62,'dark'],[300,323,1.95,.6,.62,'plum'],[346,365.6,1.75,.6,.5,'dark'],[366,395.7,.62,.8,.55,'pale'],
  [461.2,470.2,1.15,.85,.6,'gold'],[478.5,511,1.6,.55,.55,'dark'],[408.6,420.8,1.8,.5,.4,'dark']];
// Long low hedge on the lake side of the walk, as runs of x.
export const inner=[[255,277.2],[281.5,300],[310,326],[352,372],[373,404],[409,432],[462,484],[490,518]];
// Creeper on the wall: from, to, mean fall from the coping, density.
export const creeper=[[472,530.6,2.9,1.3,.24],[247.8,256,3.4,1.1],[256,263.4,1.5,.9],[263.4,266.4,3,.7],[269,283,1.15,.8],[279,281.2,2.6,.8],[283.4,300.5,1.25,1],[291,292.6,2.9,.7],
  [303.2,304.6,2.6,.7],[305.6,307.4,2.3,.8],[309,321.5,3.2,1.1],[321.5,336.4,1.5,1],[337.5,339,2.5,.7],[341.5,342.8,2.7,.7],[346,347,2.9,.6],
  [357.5,364,.9,.7],[372.6,374,2.8,.8],[375.4,376.5,2.2,.7],[379,380.8,3,.8],[384.5,397.6,2.5,1],[399,403.5,.8,.5],
  [437.6,452,1.5,.8],[444.4,446,3,.6],[452,471,2.4,1],[429.3,437.6,2.1,.9]];
// Behind the railing: t tree, b loose shrub, f fan palm, a yellow palm,
// r traveller's palm. x, z, size, height, tone.
export const yard=[['t',249.6,361.4,.78],['t',261.8,361.3,.53],['b',264.6,362,1,1.9],['b',266.4,362.5,.5,.8],['b',268,362.5,.55,.9],['b',272,362,1.1,2.1],
  ['b',278.5,362.3,1,1.3],['b',281,362.3,1,1.3],['b',284,362.2,1.2,2.6,'lime'],['b',288,362.3,.9,1.3],['t',291.5,361.5,.78],['t',296,361,.72],['t',300.7,361,.93],
  ['b',303,362.3,1.2,2.2],['b',305.3,362.3,1.2,2.4],['b',307.6,362.2,1.2,2.2],['b',310.4,363,1.2,2.9,'lime'],['t',311,360.5,.72],
  ['b',324.7,361.7,1.7,2.9],['b',327,362.3,.9,1.9],['b',330,362.5,1,1.3],['t',332,361.2,.47],['t',334.2,361.5,.55],['b',336.6,362.2,1.3,3,'bloom'],['b',338.3,362,1.1,2],
  ['b',345.6,362.5,.6,1.2],['a',352,362,1.6],['b',356,362.6,.9,1.2],['t',361.3,361.5,.50],['b',367.5,362.2,1.2,2.2],['b',369.2,362,1.3,2.6],['t',372.6,361.3,.75],
  ['b',379,363,.9,1.7,'lime'],['t',379.9,361.2,.78],['b',383,362.5,1.1,1.6],['b',386.2,362.4,1.1,1.7],['t',390.8,361,.90],
  ['a',436.4,360.7,2],['b',439,362.6,1.1,1.7],['f',447.6,361.5,.62],['f',450,361.2,.68],['r',454.7,361.5,3.6],['t',457.2,360.8,.53],['t',463,361.3,.53],['t',467,361.6,.45],
  ['b',472,362.2,1.1,1.7],['b',483.8,363,1.1,1.9,'lime'],['b',486.5,361.8,1.8,2.4],['a',493.5,362,1.7],['b',499,362.3,1.2,1.7],['t',521,361,.50],['t',529.5,360.5,.75],['t',536,360,.88]];
// Date palms and fern tufts that grow out of the face: x, height share, size.
export const tufts=[[446.1,.33,1],[459,.5,1.1],[461.3,.62,1],[463.6,.45,1.15],[466.5,.55,1.1],[468.8,.4,.9],[309.5,.25,.8],[317.5,.3,.9],[333.5,.28,.9],[355,.3,.7],[384.5,.22,.9],
  [477.4,.55,1.1],[480.9,.42,1],[486,.58,1.05],[489,.42,1],[498,.62,.9],[501.4,.43,1],[504.4,.45,1.05],[507.2,.42,1.1],[509.9,.47,1],[513,.43,1.05],[516.4,.48,1],[520,.42,1.05],[524.4,.44,1],[528.6,.4,.95]];
// Cross strokes of the kerbside bays, and the cars of the picture days.
export const ticks={n:[[254,401],[437.5,530]],s:[[277,400],[464,514]],pitch:5.9};
// x, metres from the centre line (− is the north kerb), heading, colour.
export const cars=[
  [253.4,-3.42,1,'#b9b8b4'],[259.6,-3.42,1,'#8db0c8'],[273.1,-3.46,1,'#17191b'],[290.3,-3.46,1,'#9da1a3'],[296.6,-3.42,-1,'#e6e6e2'],
  [309.8,-3.42,-1,'#e9e9e6'],[333.4,-3.46,-1,'#191a24'],[346.4,-3.42,1,'#1a1b1d'],[371.3,-3.46,-1,'#6d1119'],[377.2,-3.42,1,'#4a2a20'],[383.6,-3.46,-1,'#15171a'],
  [400.2,-3.42,1,'#d9c04a',3],[406.4,-3.46,1,'#b4ab9f'],[438.9,-3.42,1,'#c2c0b8'],[452.9,-3.42,1,'#bfc2c3'],[459,-3.46,-1,'#e7e7e3'],[464.9,-3.46,-1,'#5b5754'],
  [477,-3.46,1,'#4d4137'],[511.6,-3.42,-1,'#b6bbc0'],
  [280.6,3.42,-1,'#16181c'],[289.3,3.46,-1,'#2b2625'],[304.4,3.42,-1,'#b8bcbf'],[314.3,3.46,-1,'#3a2c28'],[320.4,3.42,-1,'#e4e3dc'],[326.6,3.42,-1,'#e8e8e6'],
  [334.4,3.46,1,'#84878a'],[343,3.46,-1,'#a7a9a8'],[364.8,3.42,1,'#e8e8e6'],[478.3,3.46,1,'#aab2ba'],[489.4,3.42,1,'#b9bcbc']];
// Nose-in row facing the road.
export const row=[['#e9e9e6',439],['#4c4f4e',441.9],['#191b2b',444.6],['#1f2023',447.5],['#2b201f',450.4],['#16212a',453.2],['#3d444c',455.9],['#e8e8e5',458.2]];
// Round covers, slotted gullies and filled slabs in the carriageway.
export const lids=[[258.2,373.2],[279.4,369.2],[300.2,368.4],[386.7,367.4],[417.9,366],[431.6,371],[412.2,371.9],[414.2,360.2],[417.5,354.4],[468,369.1],[485.6,367.2],[486.7,372],[497.2,368.8],[504.3,367],[525.4,366.9],[257,377.4]];
export const grates=[[270.6,375],[293.2,374],[332.5,366.2],[352.9,366.2],[355.6,366.2],[386.6,374.1],[431.9,374.3],[420.1,362.4],[470.8,366.5],[252.5,376.9],[256.4,372.3]];
export const patches=[[284.5,371.2,292.6,373.9,.94],[401.5,371.2,408,373.6,1.08],[426.8,371,434,371.7,.8],[437,366.3,440,367.6,.95],[491,366.6,497.5,368.3,1.1]];
// Hire of the kerb: yellow line on the gutter.
export const yellow=[[401,434.6],[516.4,531]];

// Estate name plates stand elsewhere at these two junctions.
export const driveSign=s=>s.z>350&&s.z<402&&s.x>243&&s.x<432;
// Generic objects that the pictures do not show along this road.
export function driveClear(t){
  const {x,z,k}=t;
  if(k>4||z<333||z>402.5||x<243||x>541.5)return false;
  if(k===4)return z>352&&z<376;
  if(z<366.5)return x>410.3&&x<430||terraced(x,z)&&z>356||z>wallZ-.2||x<252;
  if(x<=280&&z<(southKerb(x)??402)+1||inIsland(x,z,2))return true;
  // The park has only slender broadleaved trees on this side.
  if(k===0&&z>374){t.crown=1;t.stretch=1.25}
  if(x>=531)return z<381&&k!==0;
  if(k===1||k===3)return z<392;
  if(k===2)return z<383;
  return z<377.4||walkAt(x,z,.55)||inOpening(x,z,.5)||inBay(x,z-1)||trees.some(([a,b])=>Math.hypot(a-x,b-z)<2.6);
}
const terraced=(x,z)=>{const f=front(x);return f!==undefined&&z<f};
