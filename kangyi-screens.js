// Eastern end of 康怡一街. Keep the canopy behind the privacy screens,
// tie into the existing east pier and leave the inter-block gap clear.
import {firstRowHome} from './kangyi-first-plan.js';
import {southernPanels} from './kangyi-southern.js';

function flowerPot({ball,cyl},[x,y,z],i){
  const base=y+1.837,c=['#61504a','#795146','#344953'][i%3];
  cyl('plain',x,base,z,.132,.183,c,9,.197);
  cyl('plain',x,base+.176,z,.213,.048,c,9);
  cyl('plain',x,base+.223,z,.178,.009,'#524231',9);
  ball('hedge',x,base+.333,z,.224,[.68,.867,.525],i%3===1?1.284:.875);
}

function washingRoof({box,ball,ground}){
  // Thin pale roof supported on small uprights at the garden edge.
  // The photographed two red lanterns hang from a transverse bar.
  const x=-224.474,z=831.79,g=ground(x,z),h=g+2.78;
  const colour='#c2beae';
  box('plain',x,h,z,10.19,.058,2.014,'#d3d1c8',.013,.04);
  for(const u of [-4.968,-1.664,1.66,4.968]){
    const X=x+u,Z=z+.857-u*.013,y=ground(X,Z);
    box('metal',X,y-.08,Z,.055,h-y+.064,.064,colour);
    box('metal',X,h-.067,z-u*.013,.063,.077,2.049,colour,.013,.04);
  }
  box('metal',x,h-.092,z+.997,10.22,.068,.059,colour,.013);
  for(const u of [x-.418,x+.418]){
    box('metal',u,h-.493,z+.975,.019,.422,.019,'#7a4e32');
    ball('plain',u,h-.346,z+.976,.132,'#b7322d',.951);
    box('plain',u,h-.632,z+.979,.036,.17,.039,'#b33326');
  }
}

export function easternRail(W){
  const {D,ground,pts,ball,box}=W;
  if(!D.kangyiFirst||![954,955,953].every(i=>D.buildings[i]&&firstRowHome(494,pts(D.buildings[i][4]))===i))return;
  const posts=[-232.44,-227.38,-222.36,-217.19,-211.93,-206.63,-201.49,
    -196.17,-190.98,-185.75,-180.34,-175.18,-170.03].map(x=>{
      const z=833.94-.011*(x+232.44);
      return [x,ground(x,z)+.68,z];
    });
  // Short return hidden in the planting. Meet the established pier at
  // z=824 without moving the shrub immediately to the south of it.
  for(const [x,z,h] of [[-168.46,833.22,.635],[-168.26,828.53,.566],
    [-168.18,824.28,.419],[-167.19,824,.399]])posts.push([x,ground(x,z)+h,z]);
  southernPanels(W,posts,true);
  for(const i of [0,2,4,8,9,11])flowerPot(W,posts[i],i);
  washingRoof(W);
  // Vines over two panels below the last pair of open balconies.
  for(let j=0;j<8;j++){
    const x=-190.06+j*1.157,z=833.21,y=ground(x,z);
    box('plain',x,y-.067,z,.046,1.714,.051,'#6b5848');
    ball('hedge',x,y+1.492+j%3*.128,z,.75,j%2?[.69,.83,.55]:[.572,.751,.477],.91);
  }
}
