// The paved gate apron at the east bend. Keep the centre of the walk clear.
export function cuiyiPeople(D,add){
  if(!D?.fifteen)return;
  const wait=(z,h)=>({x:76.83,z,h,speed:0,day:true,lift:.144});
  add('fifteenGate',wait(-429.37,.25),'#dc4877',.95,true);
  add('fifteenGate',wait(-428.73,Math.PI-.25),'#497790',.99,true);
}
