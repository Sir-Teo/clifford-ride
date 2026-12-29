// Gaps between the existing tree trunks on 二街 and 三街. The crowns
// are visible from above, the individual trunk positions are estimates.
// Keep the breaks near 二街's east end and the east lawn on 三街.
const second=[
  [-447.5,-25.88],[-444.5,-18.72],[-438.5,-26.58],[-429.5,-26.02],
  [-421,-26.31],[-411,-19.38],[-406.5,-26.7],[-402.5,-19.36],
  [-389,-19.12],[-370,-19.15],[-297.5,-26.56],[-287.5,-27.22],
  [-278.5,-20.06],[-254,-20.01],[-249.5,-27.37],[-221.5,-20.33],[-201,-20.06]
];
const third=[
  [-451,-100.24],[-448,-93.08],[-438.5,-100.3],[-428,-99.79],
  [-420,-100.35],[-412.5,-92.67],[-396,-100.14],[-391,-93.4],
  [-375,-100.61],[-375,-92.83],[-358,-93.19],[-353.5,-100.08],
  [-345,-93.12],[-338,-100.83],[-330.5,-93.18],[-305,-93.43],
  [-288.5,-100.93],[-275,-93.34],[-271.5,-100.52],[-262,-101.23],
  [-249.5,-93.48],[-210.5,-94.01],[-193,-101.6]
];

// Supply the entire instance transform and colour so these additions
// consume none of the shared random sequence for trees, shrubs or cars.
export function qingyiShade(){
  return second.concat(third).map(([x,z])=>{
    const t=.5+.5*Math.sin(x*9.32+z*2.54);
    const s=z< -60?1.22+.21*t:1.03+.16*t;
    return {x,z,k:0,s,crown:z< -60||t<.55?0:1,azimuth:x+z,
      stretch:1.27-.17*t,c:[.62+.15*t,.756+.135*t,.53+.126*t]};
  });
}
