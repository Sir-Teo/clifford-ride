// Each line gives a pair of roof runs, north then south. Each run starts
// at a cquSites index and reads west to east, including the two halves of
// each stair. See docs/cqu-evidence.md and docs/cqu-terraces.md.
//
// . exposed terrace, ? unresolved, p pale, b blue-grey, t buff, r russet.
// The visible patch is evidence for a cover, not for the walls beneath.
import {wallSeed} from './architecture.js';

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
  [146,'.. t. .b pp'], [150,'t. .. .p ..'],
  // Strip 6. All three groups are flat from here south.
  [168,'.. .? t. ?? ..'], [173,'.. .. .. .. .?'],
  [178,'.. ?p .. .. ?. .? ??'], [185,'p. .. .. .. .. ?. pp'],
  [192,'.. .. ?? ?. .t'], [197,'p. .. t. t. .?'],
  // Strip 7
  [202,'.? .. .. p. t?'], [207,'tt .. .. .. ?.'],
  [212,'.. .. ?? .? .?'], [217,'?. .. ?? ?. .?'],
  [222,'?. ?. .? .. t?'], [227,'p? .? t. .? ..'],
  // Strip 8
  [232,'.. .? p. pb ..'], [237,'.? ?. .. .. ?.'],
  [242,'?. .. .. .. .? pp ..'], [249,'?? .. ?. .. .t ?. ?.'],
  [256,'.. .. p? .. ..'], [261,'pp .. tt b. .p'],
  // Strip 9. Square hatches sit closer to the street on 9–11.
  [266,'.. .. t.'], [269,'.? .. ..'],
  [272,'?? .. .. ..'], [276,'?? ?t .. .t'],
  [280,'.. .. p. bp'], [284,'.? ?? .p ..'],
  // Strip 10
  [288,'.p p. ..'], [291,'.. .. .?'],
  [294,'.t .p .? ?t'], [298,'?. .. ?. pt'],
  [302,'?? ?t .. ?p'], [306,'.. .. ?? ..'],
  // Strip 11. The eastern group ends one stair short.
  [310,'?. .. p.'], [313,'?. ?. p?'],
  [316,'p? .. .p ..'], [320,'?. .. .. ?.'],
  [324,'.. .. .?'], [327,'?. .? tt'],
  // Strip 12. The spacing settles at 4, 4, 5 from here south.
  [330,'p. .. ?. .?'], [334,'?? .? ?. ..'],
  [338,'.. .. ?? ?.'], [342,'p. ?t ?? .?'],
  [346,'?? .t .p .p .p'], [351,'t? .? .. .. .t'],
  // Strip 13
  [356,'p? ?? ?? ?.'], [360,'b. ?. .. ..'],
  [364,'.. .? ?? ?.'], [368,'.. .. pp .p'],
  [372,'?. ?. ?t .? .?'], [377,'?. p. ?. .. ..'],
  // Strip 14
  [382,'.t t? ?. ..'], [386,'?. ?t ?. tb'],
  [390,'.. ?? .. ..'], [394,'.. .. .b ?.'],
  [398,'.. .. t. .. ..'], [403,'.. .. .. t. ..'],
  // Strip 15
  [408,'.. .. .. ..'], [412,'.. .. p. .p'],
  [416,'.p ?. .? ?.'], [420,'.. .. .. ?.'],
  [424,'.. .. .. .. ..'], [429,'?? .. .p .. ..'],
  // Strip 16, north side of 绿怡南路
  [434,'rr p. .p ..'], [438,'.. .. .. .p'],
  [442,'.. ?t .. ..'], [446,'t. .. .. ..'],
  [450,'.. .. .. t? .?'], [455,'.. p? .p .. ?t'],
  // Strip 17, south side. Tree canopies obscure much of the southern row.
  [460,'.. .. .. .?'], [464,'?? .. ?? p?'],
  [468,'?. .. .. p?'], [472,'?? ?. ?? ??'],
  [476,'?. .. ?? .. .?'], [481,'?. t. p. .? t.'],
  // Strip 18
  [486,'p. ?. .. .?'], [490,'.. .. .. .?'],
  [494,'?? .. .. ??'], [498,'?. tp p. .?'],
  [502,'?. .. .. ?. ..'], [507,'.. .. .. .. ..'],
  // Strip 19
  [512,'p. .. .. p?'], [516,'?. .? tt ??'],
  [520,'?. .. .? ..'], [524,'t? ?? ?? p?'],
  [528,'.. .p .. .. .p'], [533,'?? .b .. .. ??'],
  // Strip 20
  [538,'.p ?p ?. .?'], [542,'pp .. .. t?'],
  // West of stair 547 changed to a buff rectangle by April 2025.
  [546,'?. t. .? ??'], [550,'t. .? .. ??'],
  [554,'?. ?. .? .? ..'], [559,'?. ?p ?. pt ??'],
  // Strip 21
  [564,'b. ?? ?. .?'], [568,'.t ?t ?r ??'],
  [572,'?. .? .. .?'], [576,'?. .? ?b ??'],
  [580,'p. .. .t .. .?'], [585,'.. t. .? .. p.']
];
const covers=new Map();
for(const [start,row] of terraceRuns)row.split(' ').forEach((pair,j)=>{
  if(pair!=='??')covers.set(start+j,pair);
});
const finishes={p:'#e3e1d5',b:'#b1c3c9',t:'#d3bfa7',r:'#af7762'};

export function terraceColour(s){
  return ['#a6a7a1','#949691','#96958d','#a3a39c','#908f89'][wallSeed(s.seed,34)%5];
}

export function terraceHatch(s){
  if(s.n===2&&[34,39,44,49].includes(s.index))return 8.26;
  return s.n>=9&&s.n<=11?8.42:5.36;
}

export function terraceSurvey(s){
  if(s.pitched||s.n<2||s.n>21)return;
  const pair=covers.get(s.index);
  if(!pair)return;
  return {hatch:terraceHatch(s),west:finishes[pair[0]]??pair[0],east:finishes[pair[1]]??pair[1]};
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
