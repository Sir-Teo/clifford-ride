// Curved building behind the 海晴居 fountain. See docs/haiqing-hall.md.
// Match the pale rim and the small round return at the back as one roof.
export const hallPoint=(a,r,u=0)=>[-730+r*Math.sin(a)+u*Math.cos(a),
  181.9-r*Math.cos(a)+u*Math.sin(a)];
export const hallStep=Math.PI/14;
export const doorPoint=(u,r)=>hallPoint(Math.PI/4,r,u);
const rim=Array.from({length:15},(_,i)=>hallPoint(i*hallStep/2,18.5));
const inset=8.35,drum=3.01;
export const hallRing=[...rim,hallPoint(Math.PI/2,inset),...[6,5].map(i=>hallPoint(i*hallStep,inset)),
  ...Array.from({length:13},(_,i)=>doorPoint(drum*Math.cos(i*Math.PI/12),inset-drum*Math.sin(i*Math.PI/12))),
  ...[2,1,0].map(i=>hallPoint(i*hallStep,inset))];
export function hallRoof(ground){
  const base=ground(...doorPoint(0,20))+.77;
  return {p:hallRing,name:hallName,lo:base-1.54,top:base+11.49,st:0,floors:3};
}

export const hallName='海晴居会所';
export const hallPaths=[[-708.7,188,201.34],[-692.25,186.8,201.42]];
export const hallCut=(x,z,i)=>i===469&&z>198&&z<202&&hallPaths.some(([X])=>Math.abs(x-X)<1.15);
