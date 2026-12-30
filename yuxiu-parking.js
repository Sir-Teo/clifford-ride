import {center} from './yuxiu-drive.js';

// The concrete strip runs from the 晋景路 crossing to the upper hump.
// Keep the chain-lined walkway and the school gates out of the drive.
export function yuxiuDrive(x,z){
  if(x< -1114.5||x> -1024)return false;
  const offset=z-center(x);
  return offset>=-2.85&&offset<=3.9;
}

// Nose-out parking on the grass blocks, east of the double barrier.
// Gaps between groups leave the hedges and trees on the verge clear.
export function yuxiuCars(){
  const white=[.9,.89,.88],black=[.017,.021,.027],silver=[.5,.52,.54];
  return [
    [1,0,white,0],[2,6,[.175,.018,.027],-2],[3,1,silver,1],
    [6,4,black,1],[7,3,silver,-1],[8,0,[.43,.021,.025],2],
    [11,2,white,0],[12,0,[.022,.074,.21],-2],[13,1,[.13,.14,.15],1],
    [14,0,white,-1],[17,2,black,1],[18,1,white,-1]
  ].map(([i,parkModel,c,turn])=>{
    const x=-1100+2.9*(i+.5);
    return {x,z:center(x)+6.6,k:4,s:Math.PI-Math.atan(.173)+turn*Math.PI/180,parkModel,c};
  });
}
