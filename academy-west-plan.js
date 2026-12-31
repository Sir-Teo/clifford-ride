// Shared with the street map. Both survey polygons must still match
// before replacing the older tennis and court symbols.
export function westYards(sport){
  const lanes=sport?.[5],pitch=sport?.[6];
  return lanes?.join()==='tennis,257.5,-286,272.5,-202'&&
    pitch?.join()==='courts,256,-120,270,-53'?new Set([lanes,pitch]):null;
}
export const busBays=[[269.43,-267.45],[269.6,-251.53],[269.36,-235.59],
  [269.5,-212.31],[265.51,-244.43]];
export const halfWidth=1.24,halfLength=5.6;
export const graduationBay=[[269.43,-279.45]];
export const pitchCentres=[14.96,52.75],pitchHalf=13.12;
export const walkX=274.17,firstBay=-124.215,bays=20,pitch=74.02/bays;
