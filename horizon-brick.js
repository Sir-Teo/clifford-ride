// A red path links the side arcades of 5座 and 6座. Positive d points
// into their planted court. The shared edge is drawn on the taller 5.
const corners=[[1290.6,400.4],[1311.4,407.8],[1315.2,397.2],[1322.7,399.9],
  [1325,393.7],[1330.3,402.5],[1326.4,413.1],[1347.2,420.6]];
const left=[6,7,8,9,10],right=[9,8,7,6,10],mirror=[6,5,3,4,7];
export function brickFace(name,p,i){
  const east=name==='6座';
  if(!(east||name==='5座')||p.length!==16)return;
  const side=east?8-i:i-7;
  if(side<0||side>2)return;
  const ring=east?right:left;
  for(let j=0;j<ring.length;j++){
    const [x,z]=corners[east?mirror[j]:j];
    if(p[ring[j]][0]!==x||p[ring[j]][1]!==z)return;
  }
  return ['court','screened','common'][side];
}
const length=Math.hypot(20.8,7.4),C=20.8/length,S=7.4/length;
export const brickPoint=(u,d)=>[1301+C*u+S*d,404.1+S*u-C*d];
export const brickLocal=(x,z)=>[C*(x-1301)+S*(z-404.1),S*(x-1301)-C*(z-404.1)];
export const brickYaw=Math.atan2(-S,C),brickY=19.185;

// Two red paths turn under the tree canopies. A little more room
// on the left accommodates the parked bike seen from the road.
const x=18.796,z=3.304,r=3.222;
export const width=.783;
export const clay=[[.348,.106,.084],[.368,.148,.122],[.344,.125,.099]],slate=[.102,.101,.099];
// Join both ends to the existing cross walk parallel to the road.
export const outlets=[x-r-width,x-r+width,x+r-width,x+r+width];
export const pads=[[13.819,outlets[0],.017,2.698],[6.624,7.95,-1.937,-.017]];
export const curve=[
  ...Array.from({length:9},(_,i)=>w=>[x-r-w,-.971+i*(z+.971)/9]),
  ...Array.from({length:29},(_,i)=>w=>[x-(r+w)*Math.cos(i*Math.PI/28),z+(r+w)*Math.sin(i*Math.PI/28)]),
  ...Array.from({length:9},(_,i)=>w=>[x+r+w,z-(i+1)*(z+.971)/9])
];
// Use the same polygon for tyre height as for the paving triangles.
const ring=[...curve.map(f=>f(width)),...curve.map(f=>f(-width)).reverse()];
export function brickLift(X,Z){
  if(X<1306||X>1327||Z<400||Z>414)return 0;
  const [u,d]=brickLocal(X,Z);
  for(const [a,b,l,r]of pads)if(u>=a&&u<=b&&d>=l&&d<=r)return .067;
  let yes=false;
  for(let i=0,j=ring.length-1;i<ring.length;j=i++){
    const [a,b]=ring[i],[c,h]=ring[j];
    if((d>b)!==(d>h)&&u<(d-b)*(c-a)/(h-b)+a)yes=!yes;
  }
  return yes?.067:0;
}
