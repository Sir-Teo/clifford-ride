// Inside the southern entrance to the north–south drive. Registration
// and height uncertainty are recorded in docs/kangyi-first.md.
export const west=-445.4,east=-436.15,north=818.35,south=830.8;
export const gateRing=[[west,north],[west,south],[east,south],[east,north]];
export const entry=-443.2;
export function gateRoof(ground){
  const y=ground(entry,north)+.079;
  return {p:gateRing,lo:y-.62,top:y+8.92,st:0,name:'',floors:4};
}
export const gateOpening=(x,z)=>z>813.77&&z<814.82&&Math.abs(x-entry)<1.35;

// Retain the original tree and shrub count. Avoid the new roof, its
// north door and the cabinet. Two fan palms become broadleaf trees.
const moves=[
  [-4417,8152,0,-4462,8170],[-4431,8237,1,-4467,8248],[-4466,8270,1,-4470,8291],
  [-4400,8319,0,-4390,8329],[-4552,8351,0,-4589,8301],[-4558,8332,2,-4591,8328],
  [-4558,8351,2,-4593,8351],[-4557,8369,2,-4593,8372]
];
const hash=p=>p?.reduce((a,b)=>a*31+b|0,0);
export function gatePlan(D){
  if(D.kangyiFirst||!D.items||!D.buildings||hash(D.estate?.[0])!==1780597349||
    hash(D.zones?.[7]?.[3])!==842788159||hash(D.buildings[951]?.[4])!==2109521380||
    hash(D.roads?.[494]?.[5])!==-126920380||hash(D.roads?.[498]?.[5])!==-135201102)return D;
  // Prefer any new surveyed outline on this plot.
  for(const b of D.buildings){
    let l=Infinity,r=-Infinity,n=Infinity,s=-Infinity;
    const p=b[4];
    for(let j=0;j<p.length;j+=2){
      l=Math.min(l,p[j]);r=Math.max(r,p[j]);
      n=Math.min(n,p[j+1]);s=Math.max(s,p[j+1]);
    }
    if(l<east*10&&r>west*10&&n<south*10&&s>north*10)return D;
  }
  let count=0;
  const items=D.items.map(t=>{
    const [x,z,k]=t;
    if(x< -4560||x> -4390||z<8150||z>8370||k>2)return t;
    const q=moves.find(([X,Z,K])=>x===X&&z===Z&&k===K);
    if(!q)return t;
    count++;
    return [q[3],q[4],k===1?0:k,...t.slice(3)];
  });
  return count===moves.length?{...D,kangyiFirst:true,items}:D;
}
