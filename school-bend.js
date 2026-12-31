// Looking south in the 祈福新邨 field photograph, two light frames
// flank the tightest part of the curve. The east one meets the small
// roof beside the crossover. See docs/school-sports.md.
import {clippedHedge} from './street-hedge.js';
import {creeper,vineSprig} from './academy-lawn.js';

// Keep the two rows of feet separate in the upstairs collision mask.
// Stepping through the openings in the beds leads to one long aisle.
export const bendGardens=[
  {left:272.4,right:288.1,bays:5},
  {left:322.46,right:332.96,bays:4}
].map(({left,right,bays})=>{
  const gap=(right-left)/bays;
  const axes=Array.from({length:bays+1},(_,i)=>left+i*gap);
  const posts=axes.flatMap(x=>[-407.36,-405.1].map(z=>({x,z,w:.39,d:.39})));
  const bed=(l,r)=>({x:(l+r)/2,z:-408.26,w:r-l,d:.88});
  // Leave the ends closest to lane eight unplanted.
  const beds=left<305.5?[bed(left-1.35,axes[2]+.22),bed(axes[3]-.22,right-2.1)]:
    [bed(left+2.73,axes[2]+.24),bed(axes[3]-.24,right+.23)];
  return {left,right,axes,posts,beds};
});

export function plantBend(W,y){
  const {box}=W,ivory='#efeee1',cap='#d5d0be',stone='#b2a994';
  if(W.rng)vineSprig(W);
  for(const {left,right,axes,posts,beds} of bendGardens){
    const x=(left+right)/2,w=right-left;
    const rand=W.rng?.(Math.round(left*19));
    const leafy=rand&&W.mats?.hedge;
    for(const {x,z,w,d} of posts){
      box('plain',x,y-.054,z,w,.277,d,stone);
      box('plain',x,y+.223,z,.296,2.866,.296,ivory);
      box('white',x,y+3.089,z,w,.165,d,cap);
    }
    for(const z of [-407.36,-405.1]){
      box('plain',x,y+3.254,z,w+.89,.31,.282,ivory);
      box('white',x,y+3.564,z,w+.94,.046,.331,cap);
    }
    for(const u of axes)box('plain',u,y+3.27,-406.23,.255,.29,1.98,ivory);
    const slats=Math.round(w/.472);
    for(let i=0;i<=slats;i++){
      const u=left+i*w/slats;
      box('plain',u,y+3.61,-406.23,.097,.163,3.276,ivory);
      if(leafy&&Math.sin(i*.78)+rand()>.18){
        creeper(W,u,y+3.55,-407.33,.523,.12+rand()*.21,.66,rand);
        if(rand()<.5){
          const drop=.19+rand()*.43;
          creeper(W,u,y+3.62-drop,-407.64,.45,drop+.115,.27,rand);
        }
      }
    }
    for(const {x,z,w,d} of beds){
      box('plain',x,y-.044,z,w-.054,.393,d-.05,stone);
      box('white',x,y+.349,z,w,.082,d,ivory);
      box('plain',x,y+.431,z,w-.148,.012,d-.143,'#574b31');
      if(!leafy)continue;
      // The 祈福新邨 view shows a dark, level edge below taller clumps.
      // Anchor to the deck and stop short of the two entry gaps.
      clippedHedge({ground:()=>y,buf:W.buf},()=>z,x-w/2+.09,x+w/2-.09,
        .686,.87,[.69,.81,.51],.431,true);
      const n=Math.floor(w/1.94);
      for(let i=0;i<n;i++){
        const u=x+(w-2.46)*(n===1?0:i/(n-1)-.5)+.2*rand()-.1;
        creeper(W,u,y+.68,z+.09,.53,.36+rand()*.48,.32,rand);
      }
    }
  }
}
