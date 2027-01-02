// 学院路 × 绿怡南路. Both surveyed alignments remain in place. Only the
// marking intervals and crossing station change. See docs/college-road.md.
export const collegeStripe=343.6;
export const southRoad=r=>r?.i===4&&r.n==='绿怡南路'&&r.w===10&&r.s&&
  r.p[2]?.join()==='225.8,89.1'&&r.p[3]?.join()==='238.9,89.1'&&r.p[4]?.join()==='415.8,89';
export const collegeRoad=r=>r?.i===192&&r.n==='学院路'&&r.w===11&&r.s&&
  r.p[5]?.join()==='238.9,89.1'&&r.p[6]?.join()==='238.8,134';
export const schoolStreet=r=>collegeRoad(r)&&!r.one&&
  r.p[0]?.join()==='240.4,-590.3'&&r.p[3]?.join()==='239.5,-175.3'&&
  r.p[4]?.join()==='239.4,-130.7'&&r.p.at(-1)?.join()==='238.3,369.9';

export const collegeJunction=roads=>southRoad(roads[4])&&collegeRoad(roads[192])&&
  roads[635]?.p[0].join()==='225.8,89.1';

export function collegeGap(r,d,length){
  // The open intersection spans the side drive, too. Stop both lines
  // before the painted triangles and resume after the far teeth.
  return r.i===4&&d+length>312.4&&d<353.6&&southRoad(r)||
    r.i===192&&(d+length>654.4&&d<695.6||
      [184.5,433.5,481.5].some(v=>d+length>v-1.04&&d<v+1.04))&&collegeRoad(r);
}

// Confirm both sides of the service road before drawing the gates.
// See docs/college-gates.md for the through-fence link on 十三街.
export const serviceLane=r=>r?.i===635&&r.p[1]?.join()==='225.8,71.6'&&
  r.p[12]?.join()==='227.2,-305.4';
export const gardenGates=roads=>collegeRoad(roads[192])&&roads[192].p[1]?.join()==='240,-395.8'&&
  roads[192].p[2]?.join()==='239.8,-305.5'&&roads[630]?.p[1]?.join()==='227.4,-395.8'&&
  roads[632]?.p.at(-1).join()==='227.2,-305.4'&&roads[635]?.p[12]?.join()==='227.2,-305.4';
// The grey flags widen into the footway at the zebra beside Gate 5.
// Keep the curved return outside the samples used to cut the road kerb.
export const gateCorner={x:250.3,z:-299.3,r:2.8,walk:247.37};
export function collegeApron(x,z){
  if(z<=-302.5)return x>=245.16&&x<=267&&z>=-315;
  const q=gateCorner;
  return z<=q.z&&x>=q.walk&&x<=q.x&&(x-q.x)**2+(z-q.z)**2>=q.r*q.r;
}

// Dropped parking shoulders in front of the playing fields. The two
// driveway openings and the western footway stay at their existing grade.
export const schoolVerge=roads=>gardenGates(roads)&&roads[409]?.p[0]?.join()==='239.4,-130.7'&&
  roads[409].p.at(-1).join()==='239.5,-175.3'&&roads[635].p[8]?.join()==='226.79,-124.7'&&
  [629,637,639,638,641,640,643,642].every((i,j)=>roads[i]?.p?.some(p=>p.join()===roads[635].p[9-j]?.join()));
export const schoolParking=(x,z)=>x>=244.58&&x<=253.25&&(
  z>=-393&&z<=-325||z>=-295.4&&z<=-183.04||z>=-113.6&&z<=56);

// Beside the main gate the slabs run on to the kerb of the planted beds.
export const slabRuns=[[-171.2,-135]];
export const schoolSlab=(x,z)=>x>=244.58&&x<246.64&&slabRuns.some(([a,b])=>z>=a&&z<b);

// South dormitory gate. Retain the footway clear of the angled stalls.
export const dormFront=roads=>southRoad(roads[4])&&roads[9]?.n==='福荫路'&&roads[9].w===8.5&&
  roads[9].p[7]?.join()==='415.8,89'&&roads[9].p[8]?.join()==='415.6,38';
export const dormApron=(x,z)=>x>=251.6&&x<=411.4&&z>=76.64&&z<84.04;
// The carriageway runs on to the kerb of the school's hedge at z 80. Only
// the two gates and the mart have slabs behind it: [from, to, first row].
export const dormShoulder=[[251.6,319.2,2],[319.2,331.2,0],[331.2,390.6,2],[390.6,394.9,0],[394.9,411.4,1]];
// The existing southern semicircle of dorm-court.js is centred on (325,51.4).
export const dormWalkStart=x=>51.4+Math.sqrt(13.4**2-(x-325)**2);
export function dormGateLift(x,z){
  if(dormApron(x,z)&&z>=[76.64,78.19,80][dormShoulder.find(([,b])=>x<=b)[2]])return .143;
  if(z>=64.39&&z<76.64&&Math.abs(x-325)<=(z<72.4?3.25:5.361)&&
    (z>=64.8||z>=dormWalkStart(x)))
    return .143-Math.max(0,72.4-z)*.009;
  return 0;
}
