// East pavement of 湖景路 at the two footways through 湖畔豪庭.
// Keep a level strip through the posts, with 1.5 m returns on either side.
export const mouths=[442.8,697.9],half=1.36,run=1.5;
export const lakeviewStreet=r=>r.i===622&&r.n==='湖景路';
export const offset=z=>Math.abs(z-mouths[z<570?0:1]);
export function thresholdDrop(z){
  const d=offset(z);
  return .104*Math.max(0,Math.min(1,(half+run-d)/run));
}
