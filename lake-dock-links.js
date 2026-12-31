import {lookoutWalk,lookoutName} from './lake-lookout.js';
import {pierPoint as P,pierAxis,dockRows} from './lake-pier.js';
import {plazaPoint as L} from './lake-plaza.js';

export function dockLinks(link){
  link(1.24,.6,lookoutWalk(),...lookoutName,.37);
  // Two aisles flank the pool. Only the wide floating docks take walkers.
  const [a,b]=dockRows;
  link(1.5,4,[L(43,0),L(30,0),L(30,-3.5),L(8.5,-3.5),L(8.5,0)],'池畔步道','Poolside walk');
  link(1.5,.5,[L(30,0),L(30,3.5),L(8.5,3.5),L(8.5,0)]);
  link(1.5,.5,[L(8.5,0),P(a,pierAxis),P(b,pierAxis),P(39.65,pierAxis)],'栈桥步道','Boat jetty');
  link(.8,.5,[P(a,17.1),P(a,-23.2)],'游船泊位','Boat slips',.75);
  link(.8,.5,[P(b,17.1),P(b,-17.3)]);
  link(.8,.5,[P(13.3,-23.2),P(21.8,-23.2)]);
}
