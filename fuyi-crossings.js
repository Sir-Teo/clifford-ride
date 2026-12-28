import {northTurn,northZebra} from './fuyi-turn.js';
// Survey anchors for the paired median openings south of 鸿福路.
export function fuyiSouth(roads){
  const east=roads?.[224],west=roads?.[649];
  return [east,west].every(r=>r?.n==='福怡路'&&r.c===5&&r.one===1&&r.w===9.4&&r.s)&&
    east.p.slice(5,7).join()==='-477.5,-129.7,-478.8,-592.5'&&
    west.p.slice(11,13).join()==='-494.8,-594,-493.5,-129.6';
}

export function fuyiCrossings(roads,crossings){
  if(!fuyiSouth(roads))return;
  for(const [road,i] of [[roads[224],5],[roads[649],11]]){
    const ds=[...(crossings.get(road)??[])];
    if(northTurn(road)&&roads[6]?.p[3]?.join()==='-476.9,90.2')ds.push(northZebra);
    const a=road.p[i][1],b=road.p[i+1][1];
    for(const z of [-406,-274])ds.push(road.L[i]+(z-a)/(b-a)*(road.L[i+1]-road.L[i]));
    crossings.set(road,ds.sort((a,b)=>a-b));
  }
}
