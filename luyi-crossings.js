// Short bars at the Seventh Street shelter, garden walk 575 and the
// park entrances on 绿怡东路. See docs/luyi-stops.md and luyi-east-parking.md.
export function luyiStripe(r,d){
  if(r.i===8&&r.n==='祈福大道'&&r.w===10.6&&r.one===1&&d===144.5&&
    r.p[5]?.join()==='-128.8,-114')return 1.52;
  if(r.i===580&&r.n==='绿怡东路'&&r.w===9&&!r.one){
    // The garden lattice, end of the arcade and 十五街 stair.
    if(d===254.56&&r.p[7]?.join()==='100.5,-144.7')return 1.8;
    if(d===329.58&&r.p[10]?.join()==='100,-243.5')return 1.8;
    if(d===502.14&&r.p[16]?.join()==='99.2,-429.7')return 1.8;
    if(d===613.79&&r.p[18]?.join()==='99.6,-523.6')return 1.94;
    if(d===103.15&&r.p[3]?.join()==='100.5,-12.7')return 1.8;
    if(d===36.85&&r.p[1]?.join()==='106.1,48.5')return 1.8;
  }
  return 0;
}

export const stripeSites=[[8,144.5],[580,36.85],[580,103.15],
    [580,254.56],[580,329.58],[580,502.14],[580,613.79]];
export function luyiCrossings(roads,crossings){
  for(const [i,d] of stripeSites){
    const r=roads[i],marks=crossings.get(r);
    if(marks&&luyiStripe(r,d))crossings.set(r,[...marks,d].sort((a,b)=>a-b));
  }
}

// Rolled shelters, from north to south. The footway passes behind the seats.
export const avenueStops=[
  [-123.69,-458.62,['十五街北候车亭','15th St north stop']],
  [-122.34,-100.25,['七街候车亭','7th St bus stop']]
];
export function avenueLabel(x,z){
  if(x< -125||x> -120)return;
  for(const [u,v,title] of avenueStops)if(Math.abs(z-v)<2&&Math.abs(x-u)<1.8)return title;
}
