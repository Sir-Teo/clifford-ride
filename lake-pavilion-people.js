// South shore, May 2017. Leave the 2.36 m crossing through the
// hipped pavilion open and keep the visitor on the sand off the court.
export function lakePavilionPeople(D,add){
  if(!D?.water?.some(w=>w[3]==='祈福湖'))return;
  const guest=(x,z,h,lift)=>({x,z,h,lift,speed:0,day:true});
  add('lakeShelter',guest(336.35,838.42,1.76,.114),'#594352',.95,true);
  add('lakeShelter',guest(337.56,838.17,-1.36,.114),'#596570',.99,true);
  add('lakeSand',guest(342.91,838.97,-1.7,.06),'#bf3835',.98);
}
