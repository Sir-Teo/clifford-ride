import {levelLvyiRoofs} from './lvyi-roofs.js';
import {westWall} from './luyi-west-plan.js';
import {southWall} from './luyi-south-plan.js';
// Four-storey 绿怡居 rows. Match entire floor plates in their original
// order. Entrance edges and bay numbers are local to those rings.
import {luyiSiteIndex} from './luyi-site.js';
import {tenthBay} from './luyi-ten-frame.js';
import {wallSeed} from './architecture.js';

export function compactLuyi(tops,W){
  const houses=new Map(),rows=luyiSiteIndex(W.D,W);
  const match=new Map(),terraces=new Map();
  const decks=levelLvyiRoofs(new Map(Array.from(rows,([ring,plan])=>[ring,{...plan}])),W.D.buildings);
  W.D.buildings.forEach((ring,i)=>{
    const deck=decks.get(ring);
    if(deck)terraces.set(rows.get(ring),{...deck,bi:i});
  });
  for(const [ring,plan] of rows){
    const p=W.pts(ring[4]);
    const area=p.reduce((a,[x,z],i)=>a+x*p[(i+1)%p.length][1]-z*p[(i+1)%p.length][0],0);
    if(area>0)p.reverse();
    match.set(p.flat().join(),plan);
  }
  for(const t of tops){
    if(!t.flat||t.st!==0||t.floors!==4||![6,8].includes(t.p.length))continue;
    const luyi=match.get(t.p.flat().join());
    if(luyi)houses.set(t,luyi);
  }
  return {houses,terraces,blocksItem:rows.blocksItem};
}

// On the compact home sheet the doorway is in the second column of
// the bottom strip. The tall pediment covers that opening up to the
// glazed stair. No other elevation should show a second front door.
export function rowWall(plan,i,seed){
  const e=plan.edges[i],door=plan.door;
  if(e.kind==='party'||e.length<1.68||southWall(plan,i)||westWall(plan,i)||i===plan.eastEnd?.i||i===plan.eastEnd?.front||tenthBay(plan,i))return null;
  const side=e.kind==='side';
  const n=side?1:e.count;
  const start=door.edge===i?1-door.bay:side?3:2;
  // On long rear faces avoid wrapping past the last window into the
  // wood-panelled entrance. Three consecutive casements fit by flipping
  // the narrow end at the adjoining corner.
  const a=start/4,b=door.edge!==i&&!side&&n>=3?1.25:(start+n)/4;
  return {uv:[[a,.002],[b,.002],[b,.748],[a,.748]],id:wallSeed(seed,i)};
}
