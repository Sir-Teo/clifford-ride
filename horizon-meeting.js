// The two southern arcades meet behind a small planted court.
// Shared outline, viewed from the right end of 6座 towards 7座.
const corners=[[1326.4,413.1],[1347.2,420.6],[1351.1,410],[1358.6,412.7],
  [1360.8,406.5],[1366.1,415.3],[1362.3,425.9],[1383.1,433.4]];
const lower=[9,10,11,12,13],upper=[6,5,3,4,7];
export function meetingFace(name,p,i){
  const east=name==='7座';
  if(!(east||name==='6座')||p.length!==16)return;
  const side=east?5-i:i-10;
  if(side<0||side>2)return;
  const ring=east?[6,5,4,3,7]:lower;
  for(let j=0;j<ring.length;j++){
    const [x,z]=corners[east?upper[j]:j];
    if(p[ring[j]][0]!==x||p[ring[j]][1]!==z)return;
  }
  return ['court','screened','common'][side];
}

// Measure each path from the centre of the entrance to 6. Positive
// d runs into the garden, opposite to the lobby treads.
const len=Math.hypot(20.8,7.5);
export const C=20.8/len,S=7.5/len,yaw=Math.atan2(-S,C);
export const courtPoint=(u,d)=>[1336.8+C*u+S*d,416.85+S*u-C*d];
export const courtLocal=(x,z)=>[C*(x-1336.8)+S*(z-416.85),S*(x-1336.8)-C*(z-416.85)];
export const plazaY=19.115;
export const paths=[[16.312,18.28,-.975,11.281],[18.28,21.482,-.975,.782],
  [21.482,23.223,-.975,8.26],[23.223,25.874,-.975,1.317]];
export function courtLift(x,z){
  if(x<1349||x>1365||z<409||z>430)return 0;
  const [u,d]=courtLocal(x,z);
  return paths.some(([a,b,c,e])=>u>=a&&u<=b&&d>=c&&d<=e)?.067:0;
}
