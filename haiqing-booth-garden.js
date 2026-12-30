import {broadLeaves} from './kornville-north.js';
import {kornvillePier} from './kangyi-stone.js';

// North side of the 461 exit. Each short bay steps down independently
// with the bank, behind the clipped tree and clear of the kiosk plinth.
export function boothRail(W){
  const {ground,box,solid}=W,x=-501.94;
  for(const z of [339.8,343.06,346.32]){
    kornvillePier(W,x,z);
    if(z===339.8)continue;
    const m=z-1.63,y=ground(x,m),iron='#323b36';
    box('white',x,y-.19,m,.27,.58,3.26,'#b7b6aa');
    for(const h of [.51,1.83,1.93])box('metal',x,y+h,m,.044,.038,2.83,iron);
    for(let i=-7;i<=7;i++)box('metal',x,y+.38,m+i*.18,.026,1.6,.026,iron);
  }
  solid(x,343.06,.49,6.97);
  for(const [i,z] of [341.28,342.14,344.19,344.77,345.53].entries())
    broadLeaves(W,-500.73,z,31+i,[.96,1.1,1.31,1.46,.76][i]);
}

// Keep the original instance order and move the verge shrubs off the
// sloping footway and out of the two new masonry footings.
export function clearBoothPath(items){
  for(const t of items){
    if(t.k!==2)continue;
    if(t.x===-498.6&&t.z===346.4)t.x=-499.94;
    if(t.x===-501.9&&[341.3,343.2,345.5].includes(t.z))t.x=-502.91;
  }
}
