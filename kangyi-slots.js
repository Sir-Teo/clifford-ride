// North gardens at the ends of 康怡一街 and 康怡二街. Use the two
// surveyed recess corners and one outer corner to distinguish these
// mirror plans from the apartments across each street.
const first={
  street:'康怡一街',roadIndex:494,z:812,x:-452.1,slope:2.3/301.5,
  mouths:[-439.3,-417.25,-179.16],
  homes:[
    [1022,-440.4,789.5,-438.2,789.5,-446.5,793.5],
    [959,-418.4,789.6,-416.1,789.6,-424.4,793.6],
    [1021,-181.1,789.4,-178.8,789.3,-187.1,793.4]
  ]
};
const second={
  street:'康怡二街',roadIndex:492,z:730.6,x:-452.6,slope:2/281.5,
  mouths:[-440.35,-179.65],
  homes:[
    [999,-441.5,707.8,-439.2,707.8,-447.5,711.9],
    [1000,-180.8,707,-178.5,707,-186.8,711]
  ]
};
const line=i=>i===494?first:i===492?second:null;

export function streetSlot(i,p){
  const r=line(i+1);
  if(!r||p.length!==24)return;
  const [x,z]=p[23],[X,Z]=p[0],[u,v]=p[21];
  const row=r.homes.find(([,a,b,c,d,e,f])=>x===a&&z===b&&X===c&&Z===d&&u===e&&v===f);
  if(!row)return;
  const width=Math.hypot(X-x,Z-z);
  return {slotRow:row[0],width,dx:(X-x)/width,dz:(Z-z)/width,
    roadIndex:r.roadIndex,street:r.street,frontEdge:23,frontEdges:[23]};
}

// The west lane is closer to 999 and 1022 than the streets they
// face. Project the terrace onto its own kerb, accounting for the
// angle of each plan line and the slight skew of one stair at 1021.
const kerb=(r,x)=>r.z-(x-r.x)*r.slope-2.3*Math.hypot(1,r.slope);
export function slotReach(i,{x,z,dx,dz},u=0){
  const r=line(i);
  return (kerb(r,x+dx*u)-z-dz*u)/(dx-dz*r.slope);
}
export function slotOpening(i,x,z){
  const r=line(i);
  return !!r&&Math.abs(z-kerb(r,x))<.61&&r.mouths.some(a=>Math.abs(x-a)<1.32);
}

const moves=[
  [-4404,8081,2,-4416,8068],[-4385,8081,2,-4372,8064],
  [-4164,8085,0,-4140,8062],[-4187,8079,2,-4193,8073],[-4167,8079,2,-4154,8058],
  [-1789,8061,2,-1772,8046],
  [-4410,7267,2,-4425,7250],[-1782,7248,2,-1772,7233]
];

export function slotVerge(D){
  if(D.slotVerge||!D.kangyiFirst||
    D.roads?.[492]?.join()!=='7,4.6,0,0,康怡二街,-4526,7306,-1711,7286')return D;
  for(const r of [first,second])for(const [id] of r.homes){
    const b=D.buildings[id];
    if(!b||b[0]!==1||b[1]!==6||b[2]!==1||b[3]!==''||b[5]!==2)return D;
    const p=[],i=r.roadIndex-1;
    for(let j=0;j<b[4].length;j+=2)p.push([b[4][j]/10,b[4][j+1]/10]);
    if(streetSlot(i,p)?.slotRow!==id&&streetSlot(i,p.reverse())?.slotRow!==id)return D;
  }
  let n=0;
  const items=D.items.map(t=>{
    if(t[1]<7248||t[1]>8086||t[2]>2)return t;
    const q=moves.find(([x,z,k])=>x===t[0]&&z===t[1]&&k===t[2]);
    if(!q)return t;
    n++;
    return [q[3],q[4],...t.slice(2)];
  });
  return n===moves.length?{...D,items,slotVerge:true}:D;
}
