// 海晴居. Two nose-in cars below the round garden move deeper into
// their bays. Fit the last three parallel cars between the crossing
// and the fountain approach, keeping the path at z=142.44 clear.
// Positions estimated from the lane and docs/haiqing-circle.md.
export function curveBay(t){
  if(t.k!==4)return;
  // Leave the west turn clear. Use the straight section of the
  // same south kerb between the two trees by the garden walk.
  if(t.x===-772.6&&t.z===314.3&&t.s===1.57){t.x=-737.1;t.z=314.35}
  if(t.x===-617.4&&(t.z===163||t.z===159.4))t.x+=.69;
  if(t.x===-659.6&&t.z===144)t.x=-661.95;
  if(t.x===-665.8&&t.z===143.9)t.x=-667.5;
  if(t.x===-672&&t.z===143.8&&t.s===-1.59){t.x=-656.4;t.z=143.97}
}
function taper(t){
  t=Math.max(0,Math.min(1,t));
  return t*t*(3-2*t);
}
export function curveOffset(d,dir,bus,o){
  // On the diagonal entrance, separate approaching coaches before
  // the first change of tangent. Keep the outer rear clear of the bays.
  if(d<50)return bus?o+(dir===1?.11:.7)*taper((30-d)/12):o;
  if(d<120)return o;
  if(dir===-1){
    // Leave room for the rear tyre at each end of the diagonal.
    const entry=bus?.055*taper((174-d)/3)*taper((d-165)/4):0;
    const exit=bus?.04*taper((183-d)/4)*taper((d-175)/2):0;
    const line=2.44+.07*taper(((bus?196:175)-d)/10)-entry-exit;
    return o+(line-o)*taper((d-130)/13);
  }
  // Let the opposing coach pass before drawing in at the diagonal bays.
  const outer=bus?o+.16*taper((d-136)/8)-.025*taper((d-150)/7):o;
  // Pass the parallel row then ease out into the throat of the
  // road 455 fountain loop. The node is at station 228.065.
  const row=bus?.5-.24*taper((d-183.1)/8):.49;
  const blend=bus?taper((d-174)/10):taper((d-177)/7);
  return outer+(row-outer)*blend+(1.76-row)*taper((d-211)/10);
}

// Surveyed parking is already included in the coach line through the
// diagonal bays. Keep checking for vehicles reparked by the player.
export function fittedParking({r,d,dir,bus}){
  return r.i===455||r.i===458&&(r.len-d<9||bus&&dir===1&&d>143&&d<172);
}
