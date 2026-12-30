import {noEntry} from './garden-traffic.js';
import {clippedHedge} from './street-hedge.js';

// The negative disc faces the circulating lane, left of the tree row.
// Keep the tactile approaches and cross-connection clear at both ends.
export function fuyiNose(W){
  const {ground,cyl,solid}=W,x=-483.78,z=830.94,y=ground(x,z);
  cyl('metal',x,y-.09,z,.036,2.28,'#364641',8);
  noEntry(W,x-.009,y+2.07,z+.063,-.14);
  solid(x,z,.12,.12);
  clippedHedge(W,()=>-483.02,824,831.24,1.86,.38,[.83,1.02,.364]);
}
