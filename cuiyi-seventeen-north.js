// North of 绿怡十七街. Only the fronts facing the interior lane.
// OpenStreetMap contributors, ODbL. See docs/cuiyi-seventeen-north.md.
const north=[
  [42,-78.7,-564.9,-66,-565.1],
  [910,-57.8,-565.1,-34.6,-565.1],
  [41,-29.4,-565.3,-6.3,-565.3],
  [913,7.1,-563.6,19.5,-563.6,0,26.6,-565],
  [915,39.2,-563.6,51.6,-563.6,32.1,58.7,-565],
  [40,71.7,-564,84,-564,64.5,91.1,-565.4]
];

export function northFront(p,site,e){
  if(!e||e.nz<.999||site?.roadIndex!==599||site?.street!=='绿怡十七街')return;
  for(const [owner,x,z,X,Z,w,r,v] of north){
    const project=w!==undefined,i=project?15:19,wide=X-x>20;
    if(p?.length!==i+1||e.edge!==i||e.bay!==(wide?3:1))continue;
    const at=(j,u,h)=>p[j][0]===u&&p[j][1]===h;
    if(!at(i,x,z)||!at(0,X,Z))continue;
    if(project&&(!at(13,w,v)||!at(14,x,v)||!at(1,X,v)||!at(2,r,v)))continue;
    return {owner,i,wide,project};
  }
}

export function northWing(front,i){
  if(front?.project&&(i===13||i===1))return (i===13?'nw':'ne')+front.owner;
}
