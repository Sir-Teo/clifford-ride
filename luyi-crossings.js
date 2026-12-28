// Short bars at the Seventh Street shelter, garden walk 575, and the
// south end of 绿怡东路. See docs/luyi-stops.md and luyi-east-parking.md.
export function luyiStripe(r,d){
  if(r.i===8&&r.n==='祈福大道'&&r.w===10.6&&r.one===1&&d===144.5&&
    r.p[5]?.join()==='-128.8,-114')return 1.52;
  if(r.i===580&&r.n==='绿怡东路'&&r.w===9&&!r.one){
    if(d===614.4&&r.p[17]?.join()==='99.6,-523.6')return 1.94;
    if(d===103.85&&r.p[3]?.join()==='97.7,-12.7')return 1.8;
    if(d===36.85&&r.p[1]?.join()==='106.1,48.5')return 1.8;
  }
  return 0;
}

export function luyiCrossings(roads,crossings){
  for(const [i,d] of [[8,144.5],[580,36.85],[580,103.85],[580,614.4]]){
    const r=roads[i],marks=crossings.get(r);
    if(marks&&luyiStripe(r,d))crossings.set(r,[...marks,d].sort((a,b)=>a-b));
  }
}
