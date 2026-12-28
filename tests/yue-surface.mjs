// Separate the two earlier terrain passes from the private lanes. The
// central fountain grid point belongs to the final fit, clear of the
// apartment pads. Changing it makes the fit skip the whole block.
export function beforeLaneFit(W,data){
  const k=(668+1900)/12*392+(-970+2350)/12;
  const {h}=data.terrain;
  W.setData({...data,terrain:{...data.terrain,h:h.with(k,h[k]+1)}});
  const H=W.terr.H.slice();
  H[k]=Math.fround(h[k]/20);
  return H;
}
