import {circuit} from './campus-life.js';

// South shore, May 2017. Leave the 2.36 m pavilion crossing and net clear.
export function lakePavilionPeople(D,add){
  if(!D?.water?.some(w=>w[3]==='祈福湖'))return;
  const guest=(x,z,h)=>({x,z,h,lift:.114,speed:0,day:true});
  add('lakeShelter',guest(336.35,838.42,1.76),'#594352',.95,true);
  add('lakeShelter',guest(337.56,838.17,-1.36),'#596570',.99,true);
  // The red shirt is on the near edge, lighter silhouettes on the far side.
  // Their east-west walks are inferred. See docs/pavilion-life-134.md.
  const stroll=(x,z,v,start)=>({...circuit(x,z,8,.52,v,start),
    eastWest:true,day:true,dry:true,lift:.06,dodge:.32});
  add('lakeSand',stroll(348,841.57,1.07,16),'#bf3835',.98);
  add('lakeSand',stroll(362,829.31,.94,3),'#e1d7c9',.94);
}
