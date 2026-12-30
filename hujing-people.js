import {circuit} from './campus-life.js';

// Inferred daytime activity at the 26th Street shop (docs/hujing-shop.md).
// Face the notice case and recessed terminal, leaving the shelter open.
export function hujingPeople(D,add){
  if(!D?.hujing)return;
  const read=(x,z)=>({x,z,h:Math.PI/2,speed:0,day:true});
  add('hujingNotice',read(-80.48,125),'#58777d',.97);
  add('hujingTerminal',read(-68.78,121.28),'#bc6045',.94);
  // Follow the forecourt between the hedge and steps. Turn short of the
  // freestanding poster. Sample the paving as it changes height.
  add('hujingShop',{...circuit(-71.53,129.67,12.5,.45,1.07,3),day:true,dodge:.35},'#dda03f',.98);
}
