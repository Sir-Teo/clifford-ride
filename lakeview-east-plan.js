// The two low roofs beside 湖景二十六街 and 湖景二十五街, clear of
// the higher row on 翠湖二十路. The aerial images do not identify a use.
export const eastPlans=[
  {p:[[123.15,115.45],[132.58,115.45],[132.58,130.75],[123.15,130.75]],floors:2},
  {p:[[123.74,134.42],[131.75,134.42],[131.75,139.16],[133.36,139.16],
      [133.36,153.86],[131.56,153.86],[131.56,157.15],[123.74,157.15]],floors:2}
];

export function eastRoofs(ground){
  return eastPlans.map(({p,floors},i)=>{
    const base=i?ground(123.74,146.2)+.86:ground(123.15,128)+.34;
    return {p,lo:base-2,top:base+(i?6.73:7.14),floors,st:0};
  });
}
