// 名望天下. Keep the link between the two unroofed courts clear.
// The pair stand back from the west glass guard, facing one another
// with a slight turn towards the escalators. See docs/mingwang.md.
export function mingwangPeople(D,add,circuit){
  if(!D?.mingwang)return;
  const area='mingwangCourts';
  for(const [z,h,top,s] of [[-673.4,-.36,'#da8b69',.95],[-672.25,Math.PI+.17,'#427986',.99]])
    add(area,{x:717.92,z,h,speed:0,day:true,dry:true},top,s,true);
  add(area,{...circuit(721.1,-671,24,.67,1.05,11.2),day:true,dry:true,dodge:.39},'#b85c66',.97);
}
