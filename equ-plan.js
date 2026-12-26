// E区 roof survey, north-up. x,z game metres. Width includes the full
// side walls. Depth includes the largest solid projecting roof outline.
// Door counts for the flat bands are estimated by the roof-well rhythm.
// [strip, N road, S road, rear gap centre z, x-centre for slope, dz/dx,
//   west-to-east runs [kind, west, east, approximate repeat count PER face, roof depth]].
export const straight=[
 ['W1',4,676,112.55,185,.0005,[['V',146.9,222.6,16,11.25]]],
 ['W2',676,680,154.75,185,.0022,[['V',147.7,227.7,16,11.25]]],
 ['W3',680,679,196.5,185,.0021,[['L',150.2,223.6,5,11.25]]],
 ['W4',679,675,238.3,185,.0021,[['B',147.65,169.85,2,11.25],['S',172.2,227.9,6,11.25]]],
 ['W5',675,651,278.25,185,.003,[['V',148.6,213.9,12,11.25]]],
 ['M3',680,679,196.75,320,.0023,[['S',248.6,294.8,5,11.25],['B',296.45,318.6,2,11.25],
                                 ['S',326.8,363.7,4,11.25],['B',365.55,387.95,2,11.25]]],
 ['M4',679,675,238.6,320,.0025,[['L',248.55,321.55,5,11.25],['L',329.25,388.25,4,11.25]]],
];
// Distinct broad silhouettes. H=standard twin wings, J=larger central
// light court, Q=shallower square wings, T=notched house. Clockwise angle.
// [strip,kind, north road,south road,z,width,depth,degrees,centres x]
export const separate=[
 ['M1','H',4,676,113.1,22.7,21.9,0,[259.9,286.6,313.2,341.45,368.35,394.8]],
 ['M2','J',676,680,155.05,28.45,23.45,.12,[262.9,294.1,325.4,356.8]],
 ['M5','H',675,677,278.35,22.7,21.4,.12,[259.55,286.15,312.8,341.75,368.35,395.1]],
 ['M6','Q',677,678,313.74,23.15,17.95,.12,[280.3,307.3,346.5,373.35]],
 ['E6','Q',683,678,313.9,23.15,17.95,0,[439.7,468.3,497.15,526.05]],
 ['M7','T',678,620,347.3,15.8,19.95,.12,[256.2,274.35,292.45,310.45,328.55,346.6,364.55,382.55,400.35]],
 ['E7','T',678,620,347.6,15.8,19.95,.12,[435.9,454.6,473.35,492.25,511.1,529.75]],
 ['W6','T',651,10,328.7,15.8,19.95,-15.2,[134.8,153.75,180.45,199.6,218.35]]
];
// A footprint uses a front and back band separated by 2.9m rear service
// access on the straight runs. Separate shapes centre on (x,z). xL=west.
export const rearGap=2.9;
export function layout(){
 const out=[];
 const add=(tag,k,x,z,w,d,a,side,road,n=1)=>{
   const site={tag,k,x,z,w,d,a,side,road,n};
   site.p=equOutline(site);
   site.bounds=equOutline({...site,k:'rectangle'});
   if(k==='T')site.balconies=equBalconies(site);
   out.push(site);
 };
 for(const [tag,north,south,m,X,slope,runs]of straight)
  for(const side of [-1,1])for(const[k,left,right,n,d]of runs){
    const x=(left+right)/2,z=m+slope*(x-X)+side*(rearGap+d)/2;
    add(tag,k,x,z,right-left,d,Math.atan(slope),side,side===-1?north:south,n);
  }
 for(const [tag,k,north,south,z,w,d,a,xs]of separate)
  for(const x of xs)add(tag,k,x,z,w,d,a*Math.PI/180,0,[north,south]);
 return out;
}
// Relative offsets inferred from visible parapets; balcony edges vary among units.
const shapes={
 H:[[-1,-.87],[-.67,-.87],[-.67,-1],[.67,-1],[.67,-.87],[1,-.87],[1,-.13],[.66,-.13],[.66,.18],[.91,.18],[.91,.34],[1,.34],[1,1],[-1,1],[-1,.34],[-.91,.34],[-.91,.18],[-.66,.18],[-.66,-.13],[-1,-.13]],
 J:[[-1,-.89],[-.4,-.89],[-.4,-1],[-.14,-1],[-.14,-.34],[.14,-.34],[.14,-1],[.4,-1],[.4,-.89],[1,-.89],[1,-.26],[.55,-.26],[.55,.15],[.88,.15],[.88,.31],[1,.31],[1,1],[-1,1],[-1,.31],[-.88,.31],[-.88,.15],[-.55,.15],[-.55,-.26],[-1,-.26]],
 Q:[[-1,-.78],[-.67,-.78],[-.67,-.9],[-.33,-.9],[-.33,-1],[.33,-1],[.33,-.9],[.67,-.9],[.67,-.78],[1,-.78],[1,-.16],[.54,-.16],[.54,.13],[.87,.13],[.87,.29],[1,.29],[1,1],[-1,1],[-1,.29],[-.87,.29],[-.87,.13],[-.54,.13],[-.54,-.16],[-1,-.16]],
 // T from Fang c54, rotated so the two main balconies face south.
 // Shared 2.6 m stair, north light court, projecting bedroom bays.
 T:[[-7.9,-8.325],[-4.58,-8.325],[-4.58,-9.48],[-3.97,-9.48],[-3.56,-9.975],[-2.37,-9.975],[-1.96,-9.48],[-1.30,-9.48],
    [-1.30,2.00],[1.30,2.00],[1.30,-9.48],[1.96,-9.48],[2.37,-9.975],[3.56,-9.975],[3.97,-9.48],[4.58,-9.48],[4.58,-8.325],[7.9,-8.325],
    [7.9,3.10],[5.80,3.10],[5.80,9.975],[1.30,9.975],[1.30,8.99],[-1.30,8.99],[-1.30,9.975],[-5.80,9.975],[-5.80,3.10],[-7.9,3.10]].map(([u,v])=>[u/7.9,v/9.975])
};
const rectangle=[[-1,-1],[1,-1],[1,1],[-1,1]];
function ring({x,z,w,d,a=0},pairs){
  const c=Math.cos(a),s=Math.sin(a);
  return pairs.map(([u,v])=>[x+c*u*w/2-s*v*d/2,z+s*u*w/2+c*v*d/2]);
}
// a is in radians for a layout() record. x,z are envelope centres.
export function equOutline(site){
 return ring(site,shapes[site.k]??rectangle);
}
export function equBalconies(site){
 return [-1,1].map(sign=>ring(site,[[1.3,9.975],[5.8,9.975],[5.8,12.585],[1.3,12.585]]
   .map(([u,v])=>[sign*u/7.9,v/9.975])));
}
