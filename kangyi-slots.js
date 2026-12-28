// North gardens at the ends of 康怡一街. Use the two surveyed recess
// corners and one outer corner to distinguish these mirror plans from
// the apartments with stairs on the opposite side of the street.
const homes=[
  [1022,-440.4,789.5,-438.2,789.5,-446.5,793.5],
  [959,-418.4,789.6,-416.1,789.6,-424.4,793.6],
  [1021,-181.1,789.4,-178.8,789.3,-187.1,793.4]
];
export function streetSlot(i,p){
  if(i!==493||p.length!==24)return;
  const [x,z]=p[23],[X,Z]=p[0],[u,v]=p[21];
  const row=homes.find(([,a,b,c,d,e,f])=>x===a&&z===b&&X===c&&Z===d&&u===e&&v===f);
  if(!row)return;
  const width=Math.hypot(X-x,Z-z);
  return {slotRow:row[0],width,dx:(X-x)/width,dz:(Z-z)/width,
    roadIndex:494,street:'康怡一街',frontEdge:23,frontEdges:[23]};
}

// The lane along the west end is closer to 1022 than the street it
// faces. Project the terrace onto its own kerb. Allow for the grade
// of the plan line and the small skew of the easternmost stair.
const slope=2.3/301.5;
const kerb=x=>812-(x+452.1)*slope-2.3*Math.hypot(1,slope);
export function slotReach({x,z,dx,dz},u=0){
  return (kerb(x+dx*u)-z-dz*u)/(dx-dz*slope);
}
export function slotOpening(i,x,z){
  return i===494&&Math.abs(z-kerb(x))<.61&&
    (Math.abs(x+439.3)<1.32||Math.abs(x+417.25)<1.32||Math.abs(x+179.16)<1.32);
}

const moves=[
  [-4404,8081,2,-4416,8068],[-4385,8081,2,-4372,8064],
  [-4164,8085,0,-4140,8062],[-4187,8079,2,-4193,8073],[-4167,8079,2,-4154,8058],
  [-1789,8061,2,-1772,8046]
];

export function slotVerge(D){
  if(D.slotVerge||!D.kangyiFirst)return D;
  for(const [id] of homes){
    const b=D.buildings[id];
    if(!b||b[0]!==1||b[1]!==6||b[2]!==1||b[3]!==''||b[5]!==2)return D;
    const p=[];
    for(let i=0;i<b[4].length;i+=2)p.push([b[4][i]/10,b[4][i+1]/10]);
    if(streetSlot(493,p)?.slotRow!==id&&streetSlot(493,p.reverse())?.slotRow!==id)return D;
  }
  let n=0;
  const items=D.items.map(t=>{
    if(t[1]<8060||t[1]>8086||t[2]>2)return t;
    const q=moves.find(([x,z,k])=>x===t[0]&&z===t[1]&&k===t[2]);
    if(!q)return t;
    n++;
    return [q[3],q[4],...t.slice(2)];
  });
  return n===moves.length?{...D,items,slotVerge:true}:D;
}
