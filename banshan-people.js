// Daytime visitors by the blue panels, east of the escalator landing.
export function banshanPeople(D,add){
  if(!D?.banshan)return;
  const visitor=(x,h)=>({x,z:228.77,h,speed:0,day:true});
  add('banshan',visitor(1217.1,Math.PI/2),'#e8e5d9',.99,true);
  add('banshan',visitor(1218.1,-Math.PI/2),'#c56578',.94,true);
}
