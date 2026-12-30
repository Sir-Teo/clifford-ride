// North promenade on the upper terrace. The western lane runs beside
// the tree bed, the eastern return beside the metro escalator.
import {circuit} from './campus-life.js';
import {walkTop} from './club-water.js';

export function canalPaths(){
  // An offset pair and a passer-by. A common pace keeps the gap on
  // the curves and leaves both ends clear of the rail and café seating.
  return [[757.45,2.6],[757.02,4.9],[757.2,21.4]].map(([x,start])=>({
    ...circuit(x,-829.6,12.6,1.15,1.12,start),height:walkTop,dodge:.32
  }));
}
