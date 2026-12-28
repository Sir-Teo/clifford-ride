// The 2017 drive runs along the paired, recessed doors of 13, 12 and
// 11 before the booth at the service road. See docs/horizon-bend.md.
const faces=[
  [1147,'13座',12,9,1369.7,260.7,1354.8,244.4],
  [1145,'12座',16,9,1396.7,283.8,1376.4,275.1],
  [1146,'11座',16,6,1431.7,298.6,1411.4,290]
];
export function northLobby(name,p,bi){
  for(const [id,n,m,k,x,z,X,Z] of faces)
    if((bi===undefined||id===bi)&&name===n&&p.length===m&&
       p[k][0]===x&&p[k][1]===z&&p[k+1][0]===X&&p[k+1][1]===Z)return k;
  return -1;
}

// Keep the footprint and roof levels. Support the retaining terrace
// under the lobby, otherwise the original DEM crosses the door threshold.
const terrace=[
  [1358,260,538,28.271],[1382,284,500,26.658],[1394,284,516,26.645],
  [1418,296,488,24.596],[1430,296,487,24.654]
];
export function lobbyTerrace({nx,nz,step,h,H},box){
  if(nx!==392||nz!==314||step!==12||box[0]!==-2350||box[2]!==-1900)return false;
  const keys=terrace.map(([x,z])=>(x-box[0])/step+(z-box[2])/step*nx);
  if(keys.some((i,j)=>h[i]!==terrace[j][2]||Math.abs(H[i]-h[i]/20)>.001))return false;
  for(const [j,i] of keys.entries())H[i]=terrace[j][3];
  return true;
}
