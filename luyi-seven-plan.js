// Approximate roof between 绿怡六街 and 绿怡七街. The street photographs
// establish a louvred facade but no business name or confirmed use.
export const luyiServiceRing=[[-107.2,-107],[-107.2,-91.95],[-85.3,-91.95],[-85.3,-107]];
export function luyiServiceRoof(ground){
  const y=ground(-107.2,-94.15);
  return {p:luyiServiceRing,lo:y-.39,top:y+10.82,st:4,floors:3,name:''};
}
