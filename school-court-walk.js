// In the graduation film, at 03:55 the four glazed banks of the hall
// are ahead and the poolside teaching wing runs away towards them on the left.
import {walkingJoints} from './academy-paving.js';
import {clippedHedge} from './street-hedge.js';
import {courtEdge} from './school-court-edge.js';
export const sideline=-341.34;

// Preserve the surveyed end with the basket and three-point arc. The
// older area polygons include the margin and path in the practice strip.
export function paintedCourt(q){
  if(!q.half)return q;
  const far=q.z-q.d/2,edge=sideline-.78;
  return {...q,z:(edge+far)/2,d:edge-far};
}

const white='#efeee8',post='#dae2e1',uv=[[0,0],[1,0],[1,1],[0,1]];

// Six openings between the rails on the taller part of the screen.
// The last upright at 392.4 leaves the approach to the door unobstructed.
function screen({box},y){
  const a=342.4,b=389.16,c=392.4,z=-337.32;
  box('plain',(a+c)/2,y-.07,z,c-a,.569,.236,'#bcb4a8');
  box('white',(a+c)/2,y+.499,z,c-a,.064,.31,white);
  for(let j=0;j<7;j++){
    const l=j<3?a:b;
    box('metal',(l+c)/2,y+.886+j*.206,z,c-l,.044,.057,white);
  }
  for(let i=0;i<41;i++)box('metal',a+(b-a)*i/41,y+.527,z,.056,.814,.054,post);
  for(let i=0;i<5;i++){
    const x=b+.81*i;
    box('metal',x,y+.527,z,.057,1.817,.067,white);
    box('metal',x,y+2.325,-337,.064,.073,1.32,post);
  }
  // Shallow glass canopy across the screen and both door leaves.
  box('metal',393.68,y+2.325,-337,.062,.073,1.32,post);
  box('plain',391.42,y+2.394,-337,4.94,.031,1.37,'#b6cfce');
  box('white',391.42,y+2.338,-337.677,4.97,.104,.057,post);
  box('foyer',393,y+.024,-336.58,1.32,2.291,.078,'#567074');
  box('metal',393,y+.041,-336.633,.042,2.25,.051,post);
  for(const s of [-1,1]){
    box('plain',393+s*.69,y,-336.64,.105,2.339,.201,white);
    box('metal',393+s*.08,y+.77,-336.666,.031,.49,.051,post);
  }
  box('plain',393,y,-337.29,1.432,.082,1.689,'#babbb2');
}

function planting(W,y){
  const z=-337.823;
  W.box('plain',367.4,y-.031,z,50,.105,.737,'#9d9385');
  const colour=[.741,.733,.588];
  if(W.mats?.hedge)
    clippedHedge({ground:()=>y,buf:W.buf},()=>z,342.4,392.4,.698,.867,colour,.06,true);
  else W.box('hedge',367.4,y+.06,z,50,.807,.698,colour);
  W.solid(367.4,-337.482,50,1.47);
  if(!W.mats?.vergeSprays)return;
  // Irregular sprays along the upper edge, using the existing street atlas.
  const B=W.buf('vergeSprays',367,z);
  for(let i=0;i<100;i++){
    const x=342.65+.5*i,h=.911+.026*Math.sin(7*x),u=i%2?.005:.505;
    const lean=.081*Math.sin(17*x),depth=.62+.06*Math.cos(x*18);
    const p=(a,b,c)=>[x+a,y+b,z+c];
    const tex=[[u,.506],[u+.49,.506],[u+.49,.994],[u,.994]];
    B.quad(p(.39,depth,-.286),p(-.36,depth-.031,-.282),p(-.37+lean,h,-.365),p(.379+lean,h,-.368),
      [0,.92,-.392],tex,[.076,.152,.042],undefined,[.17,.23,.72,.75]);
    B.quad(p(-.207,.68,-.29),p(-.053,.674,.204),p(.157,h,.148),p(.163,h,-.342),
      [.8,.6,0],tex,[.102,.143,.038],undefined,[.32,.4,1,.9]);
  }
}

// The reverse angle at 08:42 resolves two reddish slatted fronts under a
// shared dark cover and pale square labels. No text is legible.
function bins({box,solid,buf,lin},x,y){
  const z=-338.456,frame='#30292a',B=buf('white',x,z);
  box('metal',x,y,z,.901,.122,.374,frame);
  box('metal',x,y+.111,z,1.066,.651,.421,frame);
  box('metal',x,y+.757,z,.125,.207,.407,frame);
  box('metal',x,y+.962,z,1.11,.084,.472,frame);
  // At 08:42.85 and 08:43.25 the centre strip catches two pale
  // highlights under the hood. Interpret the lower glint as a latch.
  const face=(u,h,d,w,t,c,shade)=>{
    const p=(a,b)=>[u+a,y+b,z-d];
    B.quad(p(w,h),p(-w,h),p(-w,h+t),p(w,h+t),[0,0,-1],uv,lin(c),undefined,shade);
  };
  face(x,.784,.209,.047,.059,'#dfded4');
  face(x,.876,.209,.042,.042,'#989797');
  face(x,.299,.217,.013,.113,'#a89279');
  face(x,.391,.22,.023,.035,'#d4c8b7');
  for(const s of [-1,1]){
    const u=x+s*.28;
    box('metal',x+s*.51,y+.753,z,.044,.219,.383,frame);
    for(let j=-2;j<=2;j++){
      const c=j%2?'#a2482d':'#b95135',v=[.78,.94,.46,.36];
      face(u+j*.083,.153,.216,.04,.56,c,v);
      const p=(a,h)=>[x+s*.538,y+h,z+j*.067-s*a];
      B.quad(p(-.032,.153),p(.032,.153),p(.032,.713),p(-.032,.713),[s,0,0],uv,lin(c),undefined,v);
    }
    const rim=(a,b)=>[u+a,y+.765,z+b];
    B.quad(rim(-.18,.14),rim(.18,.14),rim(.18,-.14),rim(-.18,-.14),[0,1,0],uv,lin('#100f11'));
    face(u,.392,.221,.092,.218,s>0?'#eef0ef':'#b8dce4');
    face(u,.55,.225,.052,.023,'#7c7471');
  }
  solid(x,z,1.11,.472);
}

// A dark folded item hangs over the hedge by the screen. A second
// upright object further along is represented as a small sports bottle.
function sidelineKit({box,buf,lin},y){
  const B=buf('plain',391.5,-338);
  // Sections across the folds, narrowing and turning over the clipped edge.
  const fold=(x,h,z,w,r,tilt=0)=>Array.from({length:8},(_,i)=>{
    const a=i*Math.PI/4,u=Math.sin(a)*r;
    return [x+w*Math.cos(a),y+h+u*Math.cos(tilt),z-u*Math.sin(tilt)];
  });
  const folds=[fold(391.4,.862,-337.59,.09,.012),fold(391.41,.91,-337.69,.29,.109),
    fold(391.36,.894,-337.84,.269,.061),fold(391.31,.906,-337.98,.181,.044),
    fold(391.28,.915,-338.145,.123,.043,.3),fold(391.25,.858,-338.23,.084,.035,1.17),
    fold(391.24,.763,-338.261,.071,.027,1.53),fold(391.26,.745,-338.27,.052,.005,1.53)];
  for(let j=1;j<folds.length;j++)for(let i=0;i<8;i++){
    const a=folds[j-1],b=folds[j],k=(i+1)%8,t=(i+.5)*Math.PI/4;
    const bend=Math.min(1.48,Math.max(0,(j-4)*.68));
    B.quad(a[i],b[i],b[k],a[k],[Math.cos(t),Math.sin(t)*Math.cos(bend),-Math.sin(t)*Math.sin(bend)],
      uv,lin(i%2?'#22293c':'#121a27'));
  }
  box('plain',381.7,y+.852,-337.88,.128,.237,.123,'#293754');
  box('metal',381.7,y+1.088,-337.88,.084,.044,.085,'#121a27');
}

export function courtWalk(W){
  courtEdge(W);
  const tile=W.patch(338.75,sideline,400.76,-336.53,8,(g,w,d)=>{
    g.fillStyle='#d4cac2';g.fillRect(0,0,w,d);
    g.fillStyle='#b8817e';
    for(const t of [.049,1.302,2.731])g.fillRect(0,t,w,.193);
    for(const x of [22.4,39.4,51.1,53.36])g.fillRect(x,0,.191,d);
    for(let i=0;i<7;i++){
      g.fillStyle='#271d1913';g.fillRect(3.65,2.7+.086*i,w-5,d);
    }
  },.085);
  if(tile?.material)tile.material.polygonOffset=false;
  walkingJoints(tile,62.01,-336.53-sideline,.103,.103);
  const y=W.ground(360,-338)+.085;
  screen(W,y);
  planting(W,y);
  sidelineKit(W,y);
  for(const x of [344.98,379])bins(W,x,y);
  // Flush inspection covers in the foreground of the first frame.
  for(const [x,z] of [[390.14,-339.487],[391.78,-340.812]]){
    for(const s of [-1,1]){
      W.box('metal',x+s*.301,y+.001,z,.022,.006,.614,'#746e6a');
      W.box('metal',x,y+.001,z+s*.301,.588,.006,.022,'#746e6a');
      W.box('metal',x,y+.001,z+s*.248,.122,.006,.034,'#544e49');
    }
  }
}
