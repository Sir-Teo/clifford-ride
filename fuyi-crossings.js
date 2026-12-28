import {northTurn,northZebra} from './fuyi-turn.js';
// West of the island the two zebras meet at the school gate corner.
export const westStripe=189,schoolStripe=949.74;
export function schoolTurn(roads){
  const r=roads[6],s=roads[649];
  return r?.n==='绿怡南路'&&r.w===10&&r.p[2]?.join()==='-492.9,88.9'&&
    s?.n==='福怡路'&&s.one===1&&s.w===9.4&&s.p[13]?.join()==='-492.9,88.9';
}

export const courtStripes=[[649,976.94],[224,735.702]];
export const middleStripes=[[649,1103.54],[224,609.1]];
// Flush shoulders. Neither end of this crossing lands on the
// raised pavement used by generic walkers and warning tiles.
export const middleStripe=(road,d)=>middleStripes.some(([i,s])=>i===road.i&&d===s);
export function courtRoads(roads){
  return schoolTurn(roads)&&roads[649].p[14]?.join()==='-492.9,115.7'&&
    northTurn(roads[224])&&roads[461]?.p[0]?.join()==='-492.9,115.7';
}

// Survey anchors for the paired median openings south of 鸿福路.
export function fuyiSouth(roads){
  const east=roads?.[224],west=roads?.[649];
  return [east,west].every(r=>r?.n==='福怡路'&&r.c===5&&r.one===1&&r.w===9.4&&r.s)&&
    east.p.slice(5,7).join()==='-477.5,-129.7,-478.8,-592.5'&&
    west.p.slice(11,13).join()==='-494.8,-594,-493.5,-129.6';
}

export function fuyiCrossings(roads,crossings){
  if(!fuyiSouth(roads))return;
  if(courtRoads(roads)){
    // A westbound arrow occupies the mouth of the gate drive. The
    // photographed pair of crossings is on the main carriageways.
    const drive=roads[461],sites=crossings.get(drive);
    if(sites?.[0]===9.7)crossings.set(drive,sites.slice(1));
    for(const [i,d] of [...courtStripes,...middleStripes]){
      const r=roads[i];
      crossings.set(r,[...crossings.get(r)??[],d]);
    }
  }
  for(const [road,i] of [[roads[224],5],[roads[649],11]]){
    const ds=[...(crossings.get(road)??[])];
    if(northTurn(road)&&roads[6]?.p[3]?.join()==='-476.9,90.2')ds.push(northZebra);
    const a=road.p[i][1],b=road.p[i+1][1];
    for(const z of [-406,-274])ds.push(road.L[i]+(z-a)/(b-a)*(road.L[i+1]-road.L[i]));
    crossings.set(road,ds.sort((a,b)=>a-b));
  }
}
