// Direct school visits and the estate share one WebGL context and the same
// post-processing targets. The second entry never allocates another renderer.
import {WebGLRenderer,PerspectiveCamera} from './lib/three.module.min.js';
import {graphicsProfile} from './graphics.js';
import {makePost} from './post.js';

let current;
export function display(canvas,touch){
  if(current){
    current.graphics.arm();
    return current;
  }
  let R;
  try{
    R=new WebGLRenderer({canvas,antialias:false,powerPreference:'high-performance'});
  }catch(error){
    throw Object.assign(new Error('WebGL 2 unavailable',{cause:error}),{rideStage:'webgl'});
  }
  const graphics=graphicsProfile(R,touch);
  const cam=new PerspectiveCamera(62,1,.12,9000);
  const PO=makePost(R,cam,touch||graphics.compact,graphics);
  return current={R,PO,cam,graphics};
}
