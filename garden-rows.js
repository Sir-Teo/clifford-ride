// Repeat the orientation apparent in the two directions of the aerial
// flight. The wall finishes, enclosures and gate offsets are illustrative.
const finishes=['#f0efe7','#e9e6dd','#efebe4','#f7f6ee','#dddcd4','#e6e2d9'];
const frames=['#414640','#353e41','#556869','#695444','#81827b'];
const tiles=[[.476,.526,1.06],[.406,.464,.98],[.518,.616,1.21],[.381,.482,1.07],[.44,.513,.96]];
// Six east recesses per row, west to east. Read from the Wayback
// mosaics in docs/garden-terraces.md, using Andy's paired views at
// the southern transition. Upper-case W is a deep, pale addition.
// The footprint is clearer than the material or the wall below it.
const recesses=[
  'w.w.gc',null,null, // 十八街 uses its own two sets of elevations.
  'WccgcW','.gw.gw','..cwcw','w..gw.',
  'w...cw','w..w.w','.w..cg','w.cw.w',
  'gWWgg.','.W.w.g','...gcw','.gw.c.',
  'gw.g.c','w.g.c.','.cg.gw'
];
const roofCover={'.':'open',w:'white',W:'white',g:'glass',c:'clay'};
const faded=[.64,.62,1.38],russet=[.525,.454,1.03];
export function gardenRowPlan(row,column,front){
  const variant=(row*7+column*3+Math.floor(row/2))%11;
  const common={finish:finishes[(row+column*5)%6],frame:frames[(row*2+column)%5],
    red:tiles[(row+3*column)%5],variant};
  if(row<18){
    const mark=recesses[row]?.[column],cover=roofCover[mark]??'open';
    const enclosed=mark==='W';
    const service=column===5&&row%3!==1;
    const loggia=!enclosed&&(service||column===5&&row===4);
    const glazed=!service&&!loggia&&[1,4,6,7,10].includes(variant);
    const upperIron=!enclosed&&(service||[0,1,3,5,8,9].includes(variant));
    // Stagger details independently. Using variant + column here
    // would accidentally give most neighbours identical rear walls.
    const rear=(variant+column*2+Math.floor(row/3))%4;
    const weather=(row*3+column*7+variant)%9;
    return {...common,mirror:-front,jamb:[.61,.49,.71,.54][(row+column)%4],
      red:weather<2?faded:weather===3?russet:common.red,
      collector:(row===7&&column===0)||(row===8&&column===1),
      rail:enclosed?'closed':upperIron?'diamond':'low',upperIron,
      unit:!upperIron&&[0,1,2,6,7,9].includes(variant),rear,
      piers:variant%3!==2,plants:!enclosed&&(service||rear!==2),
      lights:[3,4,4,5,3][variant%5],rise:1.62+.065*(variant%5),
      glazed,service,loggia,arch:service||loggia||variant%2===0,cover,shade:cover!=='open',
      lowerIron:!glazed&&(loggia||service||variant%3!==0)};
  }
  // North to south, west to east. Each four-letter group reads NW,
  // NE, SW, SE. Pale patches and dark sectors recur at these corners
  // in multiple editions of the overhead imagery (docs/garden-roofs.md).
  const spans=[
    ['....','...b','....','....'],
    ['.b..','ab..','....','b.w.'],
    ['....','....','..a.','....'],
    ['....','....','....','a..b'],
    ['....','....','....','....'],
    ['....','..b.','....','p..w'],
    ['...w','..p.','....','...a']
  ];
  const treatment=spans[row-18][column];
  const tones={'.':common.red,b:[.188,.284,.664],a:[.347,.403,.883],p:[.81,1.34,1.75],w:[1.15,1.72,1.95]};
  const panels=Array.from(treatment,c=>tones[c]);
  // Offsets of blue glazed collectors relative to the ridge, positive
  // towards the south. Two stand together on the eastern penultimate roof.
  const collectors=({
    20:[[[-.92,2.24]],[[-.85,2.17]],[[-.95,2.19]],[]],
    21:[[[.92,3.38]],[],[],[]],
    22:[[[-1.01,2.31]],[],[],[]],
    23:[[],[],[[-.81,2.04]],[[.92,1.93],[3.24,1.93]]],
    24:[[],[],[[0,-2.18]],[[-1.06,-2.24]]]
  })[row]?.[column]??[];
  return {...common,column,panels,treatment,collectors,rise:1.63+.071*(variant%5),
    light:row!==18||column!==3};
}

// The inset porch and the boundary share one coordinate system. Each
// part of a broad block opens onto the street nearest its own front door.
export function gardenQuarters(v,north){
  const parts=[];
  for(const front of [-1,1])for(const partition of [-1,1]){
    const width=v.width/2;
    parts.push({x:v.x+partition*width/2,z:v.z,width,depth:v.depth,front,partition,
      row:v.row,edge:front<0?north:v.edge,seed:v.seed*4+parts.length,
      rowPlan:{jamb:.66,mirror:partition*front}});
  }
  return parts;
}

// Eastbound from the same spot as the Ninth Street film. The interactive
// bike follows distance rather than elapsed time so it can yield to traffic.
export const ninthPass={x:152.1,z:-124.44,speed:2.54,seconds:12,heading:Math.PI/2-.003648};
export function ninthView(progress){
  const t=Math.min(1,Math.max(0,(progress-.188)/.64));
  const turn=t*t*(3-2*t);
  return {pan:.54-1.19*turn,tilt:.085-.11*Math.sin(Math.PI*turn)};
}
