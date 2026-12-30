// Five guide cameras in docs/kangyi-foot.md. Small shifts along the
// pavement leave room for the follow camera between parked vehicles.
const villas=[
  [-506,367,367,263],[-510,391,392,275],
  [-512,413,416,283],[-507,461,458.2,262]
];
export function kangyiWalk(x,z){
  if(Math.abs(x+171)<.01&&Math.abs(z-502)<.01)return [-174.1,491.85,-2.17];
  if(x< -512.01||x> -505.99)return;
  for(const [a,b,Z,bearing] of villas)
    if(Math.abs(x-a)<.01&&Math.abs(z-b)<.01)return [-499.6,Z,bearing*Math.PI/180];
}
