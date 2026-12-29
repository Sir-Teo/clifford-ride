// Light roof divisions and paired dark circles in the 2017, 2022
// and 2025 aerials. The shallow relief and rim profiles are estimates.
export function ridgeRoof({box,cyl}){
  const ivory='#efdec3';
  function bay(y,x,z,w,d,h,colour='#c7ae89'){
    box('plain',x,y-.26,z,w,h+.26,d,ivory);
    box('plain',x,y+h,z,w-.52,.08,d-.52,colour);
  }
  const west=54.3,east=56.9;
  // The long west roof steps around the planted court.
  bay(west,699.4,255.1,13.2,9.55,.94);
  bay(west,688.1,256.15,8.3,9.7,.55);
  bay(west,713.6,256.9,12.2,10.7,.58);
  bay(west,679.9,261.4,9.6,7.8,.43);
  for(const z of [269.4,275.6,281.8])bay(west,680,z,9.85,5.37,.63);
  // The light patch on the southeast corner appears in the later view.
  bay(east,760.1,255.5,11.1,8.8,.87);
  bay(east,760.1,271.2,10.9,11.8,.64);
  bay(east,775.4,262.4,10.85,11.37,.98);
  bay(east,764.2,272.4,5.35,6.1,.89,'#f5ebd5');
  // Keep both rims just inside the south edge of the west roof line.
  for(const [x,y] of [[699.4,west],[760.1,east]]){
    cyl('plain',x,y-.26,262.55,2.24,1.12,ivory,16,2.16);
    cyl('plain',x,y+.86,262.55,1.91,.43,'#3f443a',16,1.73);
  }
}
