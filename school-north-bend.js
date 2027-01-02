// Low planting inside the northern parapet. See docs/sports-backgrounds.md.
import {Vector3} from './lib/three.module.min.js';
import {topiary,vergeSprays} from './xueyuan-planting.js';

export const northPalms=[277.8,284.2,290.9,319.2,325.6,332.1];
const ivory='#ebeadd',coal='#302e28',silver='#bfc5ba';
const gardens=[
  [264.7,-571.62,4.7,5.77],[275.7,-573.48,8.3,3.53],
  [336,-573.75,7.8,3.18],[347.65,-571.78,7.32,5.94]
];
const lights=[271.9,274.2,286.9,296.8,314.3,323.6,336.23,345.06];
const borderZ=-578.98;
// The first and last of the sixteen bays have the garage's open rail.
const bay=(355.9-251.25)/16;
// The curve at 学院路 takes the first three bays. See school-corner.js.
const first=3,origin=251.25;
export const northWall={left:origin+first*bay,right:355.9-bay};

export function northBendBlocks(block){
  for(const x of northPalms)block(x,-578.81,1.25,1.18);
  for(const bed of gardens)block(...bed);
  block(311.4,borderZ,81.2,1.08);
}

// Paving joints stay level with the deck. Bounds are in local metres,
// under the track ink, so the sprint run-outs and turn always take priority.
export function returnWalks(g){
  g.fillStyle='#8c7854';g.fillRect(0,0,93,38);
  let seed=7771;
  const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
  for(let i=0;i<5400;i++){
    const x=rand()*93,z=rand()*31;
    g.fillStyle=i%3?'#59653244':'#dfc29241';
    g.fillRect(x,z,rand()*.65+.086,rand()*.58+.092);
  }
  const path=(x,z,w,d)=>{
    const n=Math.ceil(Math.max(w,d)/1.8);
    g.fillStyle='#a29b8c';g.fillRect(x,z,w,d);
    for(let i=0;i<n;i++){
      g.fillStyle=i%3?'#cec5b2':'#c6bfaf';
      if(w>d)g.fillRect(x+i*w/n,z+.05,w/n-.06,d-.1);
      else g.fillRect(x+.05,z+i*d/n,w-.1,d/n-.06);
    }
  };
  path(0,0,28,1.74);path(65,0,28,1.74);
  path(8.94,1.74,2.34,8.76);path(81.39,1.74,2.34,8.76);
  path(0,10.5,14.6,2.18);path(78.8,10.5,14.2,2.18);
}

function stake({beam,cyl},x,y,z,i){
  for(let j=0;j<3;j++){
    const a=j*2*Math.PI/3+i,r=.55,c=Math.cos(a),s=Math.sin(a);
    beam('plain',new Vector3(x+c*r,y,z+s*r),new Vector3(x+.062*c,y+1.82,z+.062*s),.061,.061,'#b7a681');
  }
  for(const h of [1.61,1.718])cyl('metal',x,y+h,z,.159,.061,coal,9);
}

// The diagonal timber stays in the opening shot reach well above the
// low hedge. Stagger the branches so the shopfronts still show through.
function sapling(W,x,y,z,i){
  const rand=W.rng(Math.floor(z*97)),B=W.buf('vergeSprays',x,z);
  const tall=i%2===0,h=tall?4.7:3.5;
  W.cyl('plain',x,y,z,.099,h,'#7d6646',8,.033);
  stake(W,x,y,z,i);
  for(let j=0;j<14;j++){
    const a=i+j*2.4,c=Math.cos(a),s=Math.sin(a);
    const H=h-(j/14)**.7*(tall?2.19:1.35),r=.56+rand()*.45+j*.03;
    const point=(d,v,t)=>[x+c*d-s*t,y+H+v,z+s*d+c*t];
    W.beam('plain',new Vector3(...point(0,-.27,0)),new Vector3(...point(.8*r,.43,0)),.034,.034,'#776544');
    for(let k=0;k<3;k++){
      const d=.447+r*.19*k,w=.518+rand()*.18,e=.84+rand()*.45;
      const u=k%2?.006:.506,v=.6*(k-1),shade=.68+.39*rand();
      const col=(tall?[.141,.305,.047]:[.352,.399,.069]).map(q=>q*shade);
      B.quad(point(d*.43,-.078,v*.31+w),point(d*.43,-.078,v*.31-w),
        point(d*r,e-.2,v-w),point(d*r,e,v+w),[c*.8,.6,s*.8],
        [[u,.506],[u+.488,.506],[u+.488,.994],[u,.994]],col,undefined,[.28,.29,1,.95]);
    }
  }
}

function lowLight({box},x,y){
  const z=borderZ;
  box('plain',x,y-.036,z,.26,.22,.26,'#a9a38e');
  box('metal',x,y+.18,z,.108,1.89,.108,coal);
  box('metal',x,y+2.05,z,.89,.083,.123,coal);
  for(const s of [-1,1]){
    const u=x+s*.36;
    box('metal',u,y+2.13,z,.294,.054,.294,coal);
    box('white',u,y+2.184,z,.22,.235,.22,'#ede7c7');
    box('metal',u,y+2.419,z,.337,.051,.337,coal);
    box('metal',u,y+2.47,z,.21,.048,.21,coal);
    for(const d of [-.092,.092])box('metal',u+d,y+2.182,z+.113,.02,.242,.023,coal);
  }
}

// Reuse the avenue foliage atlas for small clipped bushes and a line of
// wine-coloured foliage between the palms. Sparse taller shoots break its edge.
function border(W,x,y,z,w,h,ink,shoots=false){
  const n=Math.ceil(w/.265),r=W.rng(Math.round(x*991-z*17)),B=W.buf('vergeSprays',x,z);
  for(let j=0;j<n;j++){
    const u=x+w*((j+.5)/n-.5),height=h*(.86+.24*r())+(shoots&&j%5===2?.34:0);
    for(const side of [-1,1]){
      const a=r()-.5,d=.284+r()*.103;
      const p=(s,H,D)=>[u+side*s,y+H,z+side*(D+a*s)];
      const U=r()>.5?.005:.504;
      B.quad(p(-d,-.12,.11),p(d,-.12,.11),p(d,height,.29),p(-d,height+.06,.31),[0,.6,.8*side],
        [[U,.506],[U+.49,.506],[U+.49,.994],[U,.994]],ink,undefined,[.28,.19,.91,1]);
      B.quad(p(-d,height*.58,.22),p(d,height*.62,.19),p(d,height+.09,-.06),p(-d,height+.13,-.08),
        [0,.94,.34*side],[[U,.506],[U+.49,.506],[U+.49,.994],[U,.994]],ink);
    }
  }
}

// The 01:17 pass beneath the Food Street sign shows daylight through both
// openings. Keep the entire case inside the planted strip's collision mask.
function twinBin({box},x,y){
  const z=borderZ+.28,frame='#28272d';
  box('metal',x,y-.044,z,.86,.207,.36,frame);
  box('metal',x,y+.155,z,1.112,.632,.394,frame);
  box('metal',x,y+.78,z,.177,.252,.39,frame);
  box('metal',x,y+1.025,z,1.16,.059,.452,frame);
  box('white',x,y+.86,z+.197,.12,.114,.012,silver);
  box('metal',x,y+.504,z+.207,.042,.04,.034,silver);
  for(const s of [-1,1]){
    const u=x+s*.302;
    for(const d of [-1,1])box('metal',x+s*.538,y+.78,z+d*.176,.036,.25,.038,frame);
    for(let i=-3;i<=3;i++)box('plain',u+i*.061,y+.19,z+.201,.059,.56,.022,i%2?'#c38452':'#ce9360');
    box('white',u,y+.43,z+.22,.218,.228,.018,s<0?'#b6d9df':'#e1ddd1');
    box('plain',u,y+.603,z+.231,.153,.024,.012,s<0?'#6f9aa8':'#544d45');
  }
}

export function northBend(W,y){
  const {box}=W,site={...W,ground:()=>y};
  const leafy=W.mats?.hedge&&W.mats?.white&&W.rng;
  // The edge of the garage slab here is just below the painted track.
  box('plain',352.98,y-.052,-566.38,1.96,.051,23.24,'#c9bfad');
  box('plain',258.02,y-.052,-558.6,1.96,.051,7.68,'#c9bfad');
  for(const [x,z,w,d] of gardens){
    box('plain',x,y-.019,z,w,.132,d,'#afac91');
    box('plain',x,y+.111,z,w-.184,.047,d-.184,'#584c38');
    if(!leafy)continue;
    for(let i=-2;i<=2;i++){
      const u=x+i*w*.173,t=z+.52*Math.sin(i*4.76+z);
      const radius=.77+.35*Math.cos(2.54*u)**2;
      topiary(site,u,y+radius*.89,t,radius);
      if(i%3===0)topiary(site,u,y+1.35,t,.54);
      if(d>4)topiary(site,u+.39,y+.86,z-d*.31,.81);
    }
    for(const j of [-1,1])sapling(W,x+j*w*.264,y+.157,z-.346,j<0?1:2);
    for(const side of [-1,1])vergeSprays(site,x,z-d*.45,z+d*.45,w-.6,.48,side,[.132,.245,.048]);
    border(W,x,y+.127,z+d/2-.81,w-.43,.61,[.313,.058,.071]);
    border(W,x,y+.1,z+d/2-.298,w-.35,.394,[.39,.51,.077]);
  }
  for(const [i,x] of northPalms.entries())stake(W,x,y+.32,-578.81,i);
  for(const x of lights)lowLight(W,x,y);
  const z=-579.48;
  for(let i=first;i<=14;i++){
    const x=origin+(i+.5)*bay;
    box('plain',x,y-.05,z,bay,1.015,.162,ivory);
    // At 01:17.45 the pale sill rises between the two broad piers.
    for(const d of [-1,1]){
      const end=i===first&&d<0||i===14&&d>0;
      box('plain',x+d*(bay/2-(end?.154:.264)),y+.96,z,.31,.514,.26,ivory);
    }
    if(i>first)box('plain',x-bay/2,y+.96,z,.22,.178,.226,ivory);
    box('metal',x,y+1.221,z,bay-.58,.046,.054,silver);
    // Cross two strips of the double-sided metal for each slim upright.
    const rail=W.buf('metal',x,z),tint=W.lin(silver);
    for(let j=-2;j<=2;j++)for(const d of [-.036,.036]){
      const u=x+j*1.13+d;
      for(const [a,b] of [[1,0],[0,1]]){
        const p=(s,h)=>[u+.013*s*a,y+h,z+.013*s*b];
        rail.quad(p(-1,.96),p(1,.96),p(1,1.223),p(-1,1.223),[-b,0,a],[[0,0],[1,0],[1,1],[0,1]],tint);
      }
    }
    if(i===7)twinBin(W,x,y);
    if(!leafy)continue;
    const hedge=(u,w)=>border(W,u,y-.032,borderZ,w,.18,[.254,.054,.053],true);
    if(i!==7)hedge(x,bay);
    else for(const d of [-1,1])hedge(x+d*(bay/4+.375),bay/2-.75);
  }
}
