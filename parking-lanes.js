import {tianhuCurveOffset} from './tianhu-curve.js';
import {curveOffset} from './curve458.js';
import {breezeOffset} from './breeze-bays.js';
import {westernCornerOffset} from './western-lane-bays.js';
// Distances in metres along the centreline. Positive means the occupied
// kerb lies on the right when travelling in increasing station order.
// Adjacent parked groups share a line so drivers don't weave into gaps.
const rows={
  14:[1,30,485],20:[1,28,592,1131,1943],
  48:[-1,96,565],67:[-1,12,300],
  243:[-1,17,201],245:[1,182,356],437:[-1,12,155,187,210],
  620:[1,18,366],
  622:[1,36,767],687:[-1,12,78,357,443],
  698:[-1,5,891],723:[-1,27,53],1049:[1,4,354.4]
};
export function parkingLane(r,d,dir,bus,usual){
  // Both one-way arms carry parking on the outside of the return.
  if((r.i===645||r.i===646)&&r.one&&r.w===9.4)return -.5;
  // The south road through 海晴居 is one-way eastbound. Move
  // toward the garden side only after clearing the parallel row.
  if(r.i===459&&r.one&&r.w===7.6)return widen(usual,d,13,r.len-12,-.35);
  // 福怡路 is one-way with parallel parking on the right.
  if(r.i===224&&r.one&&r.w===9.4)return bus?.52:.74;
  const row=rows[r.i];
  if(r.one||!(d>=0))return usual;
  if(r.i===457&&bus){
    // 海晴居, inside line through the west bends. Leave the outside
    // coach room to swing past the last nose-in car by 六街.
    if(dir<0)return d<130?widen(usual,d,32,101,2.52):widen(usual,d,190,r.len+14,2.52);
    return usual;
  }
  if(r.i===458)return curveOffset(d,dir,bus,usual);
  if(!row)return usual;
  const inner=dir===row[0];
  // Move the far lane out before the near lane comes across. This
  // accommodates the overhang of vehicles approaching from both ends.
  const lead=inner?0:12;
  let weight=0;
  for(let j=1;j<row.length;j+=2){
    const gap=Math.max(row[j]-d,d-row[j+1])-lead;
    if(gap<=0){weight=1;break}
    if(gap<14)weight=Math.max(weight,1-gap/14);
  }
  // A coach needs both a wider clearance to mirrors and more space at
  // the outer kerb. Leave at least 11 cm beyond its side on the straight.
  const target=inner?(bus?.26:.49)+(r.w-7.6)*.25:r.w/2-1.36;
  const o=usual+(target-usual)*weight*weight*(3-2*weight);
  // On the two sharp bends the outside lane needs more space than
  // the inside one. Start the Tianhu return just past the final car.
  if(r.i===437&&d>=211||r.i===687&&d>=70&&d<150){
    const west=r.i===437;
    const corner=r.L[west?5:4],inside=west?dir<0:dir>0;
    const base=bus?2.42:2.12;
    let lane=west?widen(o,d,bus?211:225,r.len+14,base):widen(o,d,78.5,115,base);
    // The preceding turn goes the other way. Clear its outer kerb.
    if(west&&dir<0)lane-=.30*Math.max(0,1-Math.abs(d-r.L[4])/6);
    const t=Math.max(0,1-Math.abs(d-corner)/10);
    return lane+((inside?2.07:2.38)-base)*t*t*(3-2*t);
  }
  if(r.i===687){
    if(bus&&(d<70||d>330))return tianhuCurveOffset(d,dir,bus,o);
    return widen(o,d,215,268,bus?2.43:2.08);
  }
  if(bus){
    if(r.i===67)return widen(o,d,8,50,inner?.24:2.53);
    if(!inner&&r.i===245)return widen(o,d,343,375,2.52);
    if(r.i===437&&d<190){
      // Share the short gap after the parked row. The outer rear
      // wheel needs a little more room inside the kerb at the vertex.
      if(inner)return widen(o,d,138,165,o+.049)+.068*Math.max(0,1-((d-156.2)/4)**2);
      return widen(o,d,138,185,2.54)-.145*Math.max(0,1-((d-156)/5)**2);
    }
    if(r.i===1049){
      // Share the first bend across both lanes. At the school end,
      // move the westbound coach out before the last parked car.
      if(d<300)return widen(o,d,155,206,inner?.33:2.51);
      return widen(inner?o:widen(o,d,327,383,2.53),d,358,r.len+14,2.42);
    }
    if(r.i===48&&inner)return widen(o,d,191,238,o-.18);
  }
  // Cars stand at both kerbs of the lake road from the toilets to the
  // roundabout. Both directions keep close to the centre line.
  if(r.lakeDrive&&r.i===620&&d>160)return widen(o,d,190,r.len+13,bus?1.34:1.38);
  if(r.i===620&&inner)return widen(o,d,296,375,bus?.43:.55);
  if(weight&&r.i===14)return breezeOffset(d,dir,bus,o);
  return weight&&r.i===20?westernCornerOffset(r,d,dir,bus,o):o;
}

function widen(o,d,start,end,target){
  const t=Math.max(0,Math.min(1,(d-start)/13,(end-d)/13));
  return o+(target-o)*t*t*(3-2*t);
}

// The inside of the bend at the two 鸿福路 carriageways cannot carry
// a full-length body beside the legacy bay. Keep the car on the same
// kerb just north of the first turn on the straight approach.
export function spurBay(t){
  if(t.x===797&&t.z===-614.5&&t.s===2.26){
    t.x=838.03;t.z=-731.94;t.s=Math.atan2(53,-136.2);
  }
}
