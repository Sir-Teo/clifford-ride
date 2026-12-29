// Only the exposed turquoise section in the 2022 aerial, between the
// iron fence and the retaining wall. The trees hide any continuation.
export function yardShade({ground,box,solid}){
  const x=254.78,z=-252.10,y=ground(x,z)+2.76;
  const frame='#b3cdca';
  box('plain',x,y,z,2.31,.062,4.28,'#36b89e');
  for(const side of [-1,1]){
    const u=x+side*1.155;
    box('metal',u,y-.08,z,.09,.155,4.32,frame);
    for(const end of [-1,1]){
      const v=z+end*2.07,base=ground(u,v)-.065;
      box('metal',u,base,v,.078,y-.08-base,.078,'#8baba6');
      solid(u,v,.078,.078);
    }
  }
  for(let i=-2;i<=2;i++)box('metal',x,y-.016,z+i*1.055,2.42,.109,.055,frame);
}
