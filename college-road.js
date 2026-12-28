// 学院路 × 绿怡南路. Both surveyed alignments remain in place. Only the
// marking intervals and crossing station change. See docs/college-road.md.
export const collegeStripe=340.1;
export const southRoad=r=>r?.i===4&&r.n==='绿怡南路'&&r.w===10&&r.s&&
  r.p[2]?.join()==='222.8,89.1'&&r.p[3]?.join()==='238.9,89.1'&&r.p[4]?.join()==='415.8,89';
export const collegeRoad=r=>r?.i===192&&r.n==='学院路'&&r.w===11&&r.s&&
  r.p[5]?.join()==='238.9,89.1'&&r.p[6]?.join()==='238.8,134';
export function collegeGap(r,d,length){
  // The open intersection spans the side drive, too. Stop both lines
  // before the painted triangles and resume after the far teeth.
  return r.i===4&&d+length>306.4&&d<350.6&&southRoad(r)||
    r.i===192&&(d+length>657.4&&d<695.6||d+length>183.46&&d<185.54)&&collegeRoad(r);
}

// Confirm both sides of the service road before drawing the gates.
// See docs/college-gates.md for the through-fence link on 十三街.
export const gardenGates=roads=>collegeRoad(roads[192])&&roads[192].p[1]?.join()==='240,-395.8'&&
  roads[192].p[2]?.join()==='239.8,-305.5'&&roads[630]?.p[1]?.join()==='221.1,-395.8'&&
  roads[632]?.p.at(-1).join()==='221.4,-305.4'&&roads[635]?.p[12]?.join()==='221.4,-305.4';
export const collegeApron=(x,z)=>x>=245.16&&x<=267&&z>=-315&&z<=-302.5;
