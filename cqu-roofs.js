// The first four flat-roof strips across the school courts. Each line
// starts at a cquSites index and runs west to east. Local U still points
// east on the south face. Read the two halves of each section in that
// order. See docs/cqu-evidence.md for registration and alternate dates.
//
// . exposed terrace, ? unresolved, p pale, b blue-grey, t warm buff.
// The visible patch is evidence for a cover, not for the walls beneath.
const terraceRuns=[
  // Strip 2. The centre hatch is the one unambiguous alignment here.
  [32,'?? b? .. ?? ?b'], [37,'b? ?? .. ?p ?p'],
  [42,'?? ?? .. ?p ??'], [47,'?? ?? .p p. ??'],
  // Strip 3
  [68,'.. .. .. .. ..'], [73,'.. .. ?? .. ??'],
  [78,'.. b. .. p. ..'], [83,'p. ?t .. .. .p'],
  // Strip 4
  [102,'?? .. .. p. ?t'], [107,'.. .. .. .. .p'],
  [112,'.. b. .p ?b'], [116,'.p .. .. bb'],
  // Strip 5
  [136,'.. ?? .. p. ..'], [141,'.. .. .. tt tt'],
  [146,'.. t. .b pp'], [150,'t. .. .p ..']
];
const covers=new Map();
for(const [start,row] of terraceRuns)row.split(' ').forEach((pair,j)=>{
  if(pair!=='??')covers.set(start+j,pair);
});
const finishes={p:'#e3e1d5',b:'#b1c3c9',t:'#d3bfa7'};

export function terraceSurvey(s){
  if(s.pitched||s.n<2||s.n>5||s.group>1)return;
  const pair=covers.get(s.index);
  if(!pair)return;
  const centre=s.n===2&&[34,39,44,49].includes(s.index);
  return {hatch:centre?8.26:5.36,west:finishes[pair[0]]??pair[0],east:finishes[pair[1]]??pair[1]};
}

// Pitched strips east of the flats. Replace only the affected half,
// leaving the other set of clay tiles and the dividing upstand intact.
const repairs=new Map([
  [65,[-1,finishes.p]], [88,[1,finishes.b]], [99,[1,finishes.p]],
  [133,[-1,finishes.p]], [162,[1,finishes.p]]
]);
export function tileRepair(s){
  if(s.pitched&&s.group===2&&s.n>=2&&s.n<=5)return repairs.get(s.index);
}
