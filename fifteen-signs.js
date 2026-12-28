// Western end of 绿怡十五街 at 祈福大道. See docs/street-signs.md.
import {noEntry,trafficPole} from './garden-traffic.js';

export function fifteenSigns(W){
  const x=-120,z=-427.9,y=W.ground(x,z);
  trafficPole(W.buf,W.lin,x,y,z,2.61,true);
  W.solid(x,z,.086,.086);
  noEntry(W,x-.071,y+2.38,z,-Math.PI/2);
  for(const h of [2.24,2.5])W.box('metal',x-.036,y+h,z,.043,.033,.47,'#697172');
}
