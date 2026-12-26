// Esri April 2025. The pale roof is also visible in 2021, before the
// dark-blue strip appeared along its west side. The trees hide the SE
// corner. Eaves, wall finishes and the open-sided construction are inferred.
const yaw=-.363,c=Math.cos(yaw),s=Math.sin(yaw);
const at=(u,v)=>[996.7+c*u+s*v,-850.8-s*u+c*v];
const w=34.1,d=39.2,join=15.3;
const corners=(a,b,A,B)=>[at(a,b),at(A,b),at(A,B),at(a,B)];
export const shedRing=corners(0,0,w,d);

export function eastShed(W){
  const roof=Math.max(...shedRing.map(p=>W.ground(...p)))+5.8;
  const steel='#586875',zinc='#a6b6bc',blue='#354e8a',edge='#566da9';
  function part(m,u,v,y,width,height,depth,tint,pitch=0,roll=0){
    const [x,z]=at(u,v);
    W.box(m,x,y,z,width,height,depth,tint,yaw,pitch,roll);
  }
  function barrier(p){
    p.forEach((a,i)=>W.walls.push([...a,...p[(i+1)%4]]));
  }

  // Enclosed, older half, with a continuous footing below sloping ground.
  const west=join+.28,east=w-.45,run=east-west,mid=(west+east)/2;
  const base=Math.min(...shedRing.map(p=>W.ground(...p)))-.5;
  part('plain',mid,d/2,base,run,roof-base,d-1,'#c7c8be');
  barrier(corners(west,.5,east,d-.5));
  for(const side of [-1,1]){
    const u=mid+side*run/2;
    part('metal',u,d/2,roof-.26,.24,.28,d-.82,steel);
    for(let i=0;i<=6;i++){
      const v=.62+(d-1.24)*i/6;
      part('metal',u,v,base,.17,roof-base,.2,zinc);
      if(i===6)continue;
      const V=v+(d-1.24)/12;
      part('metal',u,V,roof-1.35,.17,.91,4.33,'#40515b');
      for(let j=0;j<4;j++)part('metal',u+side*.108,V,roof-1.25+j*.2,.11,.073,4.34,zinc);
    }
    for(const v of [.46,d-.46])
      part('metal',u-side*.24,v,base,.16,roof-base,.16,steel);
  }
  for(const v of [d/3,2*d/3]){
    const foot=W.ground(...at(west,v))-.22;
    part('metal',west,v,foot,.18,roof-1.78-foot,4.61,steel);
    part('metal',west-.11,v,foot,.06,roof-1.93-foot,4.23,'#93a3a5');
    part('metal',west-.16,v,roof-1.85,.35,.28,4.88,zinc);
  }

  // Shallow pitches with a darker transverse ridge and raised standing seams.
  const pitch=Math.atan(1.25/(d/2)),span=Math.hypot(d/2,1.25),wide=w-join;
  for(const side of [-1,1]){
    const v=d/2+side*d/4;
    part('metal',join+wide/2,v,roof+.55,wide,.15,span,'#a6bec6',side*pitch);
    for(let j=0;j<=12;j++)
      part('metal',join+.05+(wide-.1)*j/12,v,roof+.69,.086,.061,span,
        j===0||j===12?steel:'#bfd0d3',side*pitch);
    // The sloping verges conceal the gap above the long walls.
    for(const u of [west,east])
      part('plain',u,v,roof-.85,.25,1.46,span-.95,'#adb6b7',side*pitch);
    part('metal',join+wide/2,v+side*d/4,roof-.18,wide,.21,.17,steel);
  }
  part('metal',join+wide/2,d/2,roof+1.26,wide+.16,.12,.64,steel);

  // Blue lean-to. Only the feet obstruct riding under the canopy.
  const length=join+.4,roll=Math.atan(1.4/length),slope=Math.hypot(length,1.4);
  part('metal',length/2,d/2,roof-1.25,slope,.14,d,blue,0,roll);
  for(let i=0;i<=24;i++)
    part('metal',length/2,.05+(d-.1)*i/24,roof-1.12,slope,.06,.088,edge,0,roll);
  part('metal',.08,d/2,roof-2.03,.22,.22,d,'#2f4472');
  part('metal',.56,d/2,roof-2.42,.24,.43,d-.38,steel);
  for(let i=0;i<=6;i++){
    const v=.56+(d-1.12)*i/6,u=.56,foot=W.ground(...at(u,v));
    part('metal',u,v,foot,.22,roof-2.18-foot,.24,steel);
    part('plain',u,v,foot-.25,.51,.78,.51,'#a7a399');
    barrier(corners(u-.255,v-.255,u+.255,v+.255));
    part('metal',length/2,v,roof-1.52,slope-.48,.28,.19,steel,0,roll);
  }
}
