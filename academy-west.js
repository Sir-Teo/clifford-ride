// Clifford School façades and play surfaces west of the two Elementary
// buildings. For photo dates and inferred dimensions see docs/academy-west.md.
import {upperClassrooms} from './academy-hall.js';
import {lowerWestY,upperWestY,westWalkLift} from './academy-site.js';

const ivory='#edece7',pale='#ddddda',teal='#428a89',shadow='#a6aaa7';
const metal='#a7b0ad',dark='#465655',stone='#b7aa9a',chalk='#f8f8ef';
const uv=[[0,0],[1,0],[1,1],[0,1]];

// Classroom openings along the west side of the two measured footprints.
// The long wall of Lower Elementary drifts east by ~60 cm over its length.
function opening(W,F,z,y,w,h,div,lit,door=false){
  const x=F(z);
  const part=(X,Y,Z,d,H,L,c)=>W.box('metal',x-X,y+Y,z+Z,d,H,L,c);
  const l=z-w*.5,r=z+w*.5;
  const pane=door?'foyer':lit?'academyPane':'academyQuiet';
  const p=(s,v)=>[x-.161,y+v,s];
  W.buf(pane,x,z).quad(p(l,0),p(r,0),p(r,h),p(l,h),[-1,0,0],uv,
    door?[.44,.6,.62]:[.83,.92,.91],undefined,[.87,.87,.63,.63]);
  for(let i=0;i<=div;i++)part(.181,0,w*(i/div-.5),.05,h,
    i===0||i===div?.082:.039,metal);
  for(const q of [0,door?.81:.71,1])part(.19,h*q-.021,0,.052,.053,w+.046,metal);
  if(door){
    for(const s of [-1,1])part(.27,.77,s*.123,.095,.512,.037,ivory);
  }else{
    part(.209,-.104,0,.318,.102,w+.15,pale);
    if(!W.compact)part(.233,.215,0,.068,.032,w,metal);
  }
}

function upper(W,t){
  // The compact renderer only had the residential atlas on this side.
  // Reuse the eight 6 m classroom bays and fill the narrow recessed returns.
  if(W.compact)upperClassrooms(W,t,true);
  const dh=(t.top-t.lo-1)/6;
  for(let i=0;i<8;i++){
    const z=-264+10*i,x=279;
    W.box('plain',x-.035,t.lo-.48,z,.111,t.top-t.lo+.46,3.998,ivory);
    // The two 1.8 m cheeks of each recess have no room for a window.
    // Mask the compact apartment windows that used to cross the returns.
    if(W.compact)for(const side of i===7?[-1]:[-1,1])
      W.box('plain',278.075,t.lo-.48,z+side*1.967,1.895,t.top-t.lo+.46,.08,pale);
    for(let j=0;j<6;j++){
      const h=t.lo+j*dh;
      opening(W,()=>x,z,h+.91,2.09,1.85,3,(i+j)%4===0);
      W.box('plain',x-.169,h+2.82,z,.39,.136,2.24,pale);
    }
    W.box('metal',x-.173,t.lo-.245,z-1.59,.11,dh*6+.279,.091,shadow);
    W.box('plain',x-.1,t.top-.29,z,.326,.235,4,ivory);
  }
}

const westX=z=>279.2+(z+125.1)*.6/108.7;
function lower(W,t){
  const {box}=W,{lo,top}=t,H=(top-lo-1)/3;
  const wall=(z,y,d,w,h,D,col,m='plain')=>box(m,westX(z)-d,lo+y,z,D,h,w,col);
  const n=14,pitch=108.7/n;
  // Recessed window strips on level three. A broad white frame rises
  // around each middle window, with a square inset between adjacent bays.
  for(let i=0;i<n;i++){
    const z=-125.1+(i+.5)*pitch;
    wall(z,-.64,.041,pitch+.011,top-lo+.62,.134,pale);
    const stair=i===0||i===5||i===10;
    // The grass verge between the walk and the classroom wall stops at
    // the three stair landings. Keep the wall clear of climbing turf.
    if(stair)box('pave',278.641,lo-.747,z,1.298,.273,3.083,'#cabfab');
    const width=stair?3.63:5.31;
    for(let j=0;j<3;j++){
      const y=H*j,entry=j===0&&stair;
      if(entry){
        opening(W,westX,z,lo+y+.04,2.14,2.71,2,true,true);
        for(const s of [-1,1])opening(W,westX,z+1.71*s,lo+y+.47,.81,2.28,2,false);
        const x=westX(z);
        // Slender nosings return across the short stair in front of the door.
        for(let k=0;k<3;k++){
          const run=1.064-.313*k;
          box('plain',x-run/2-.136,lo-.656,z,run,.381+k*.154,2.897,stone);
          box('white',x-run-.112,lo-.279+k*.154,z,.106,.046,2.934,ivory);
        }
        W.solid(x-1.1,z,.12,2.87);
      }else opening(W,westX,z,lo+y+(j===2?1.06:.796),width,j===2?1.84:2.31,
        stair?4:6,(i+j*3)%5===0);
    }
    wall(z,3.105,.146,width,.967,.172,teal,'metal');
    for(const side of [-1,1])wall(z+side*(width/2+.389),3.03,.182,.76,4.49,.267,ivory);
    wall(z,6.697,.183,width+.083,.814,.259,ivory);
    wall(z-pitch/2+.12,-.44,.179,.22,11.52,.31,ivory);
    wall(z-pitch/2+.12,4.227,.377,.85,.875,.136,chalk);
    wall(z-pitch/2+.12,4.115,.392,.92,.108,.178,shadow);
    wall(z,10.546,.562,pitch+.019,.46,1.53,ivory);
    wall(z,10.993,.731,pitch+.019,.144,1.269,shadow);
    wall(z,11.108,.782,pitch+.019,.11,1.308,chalk);
    if(i===n-1||i%3===2){
      wall(z+pitch/2-.434,-.327,.307,.123,10.87,.092,shadow,'metal');
      for(let j=0;j<3;j++)wall(z+pitch/2-.434,.67+j*H,.267,.162,.092,.211,metal);
    }
    // Paired small objects in parallel rows on the roof. Vent housings
    // represent the clusters, whose exact purpose is indeterminate.
    if(i>=2&&i<=9)for(const side of [-1,1]){
      const x=westX(z)+3.78+side*.79;
      box('plain',x,top-.028,z,.907,.588,1.211,shadow);
      box('white',x,top+.56,z,.957,.064,1.294,pale);
      box('metal',x-.46,top+.103,z,.045,.376,.92,dark);
    }
  }
  // The north-west corner visible down the south arm of the drop-off.
  // Three shallow bands flare outward to meet the deep projecting eave.
  for(const s of [0,1]){
    const m=s?-.8:-.32;
    box('plain',279.36+m,lo+4.893,-124.885,.493,5.72,.578,ivory,0,0,.047);
    box('white',279.26+m,lo+4.83,-124.87,.551,.24,.664,chalk);
  }
}

function arcade({box,cyl,solid,ground}){
  const z0=-124.6,z1=-49.81,x=274.17,y=lowerWestY+3.79;
  const run=z1-z0,mid=(z1+z0)/2;
  box('plain',x,y-.14,mid,3.86,.309,run,'#b7aa9c');
  box('white',x,y+.158,mid,3.99,.16,run+.078,ivory);
  box('plain',x,y+.317,mid,3.7,.05,run-.025,shadow);
  // A short return meets the existing portico at the north wall.
  box('plain',277.74,y-.14,z0+1.746,3.28,.31,3.49,stone);
  box('white',277.74,y+.164,z0+1.746,3.281,.16,3.518,ivory);
  for(let i=0;i<=15;i++){
    const z=z0+.385+(run-.77)*i/15;
    for(const s of [-1,1]){
      const X=x+1.533*s,g=ground(X,z);
      cyl('plain',X,g-.084,z,.21,y-g+.056,'#d6cabc',12);
      cyl('white',X,y-.36,z,.283,.238,ivory,12);
      cyl('plain',X,g-.085,z,.277,Math.max(.38,lowerWestY-g+.369),stone,12);
      solid(X,z,.491,.491);
    }
    box('plain',x,y-.197,z,3.73,.116,.352,pale);
    if(i%3===1)box('white',x,y-.224,z,.347,.047,.28,chalk);
  }
}

export function academyWest(W){
  const upperBlock=W.tops.find(t=>t.academy===5776);
  const lowerBlock=W.tops.find(t=>t.academy===767);
  if(!W.D?.academy?.west||!upperBlock||!lowerBlock)return;
  upper(W,upperBlock);
  lower(W,lowerBlock);
  arcade(W);
  grounds(W);
}

// April 2025. The west strip at Upper Elementary has three lengthwise
// strokes, with returns only on the east side. Its use is unclear.
function lanes(g,w,d){
  g.fillStyle='#687a78';g.fillRect(0,0,w,d);
  g.fillStyle='#516262';g.fillRect(0,0,1.63,d);g.fillRect(w-1.03,0,1.03,d);
  g.strokeStyle='#dbddc7';g.lineWidth=.105;g.beginPath();
  for(const x of [2.26,6.18,10.1]){
    g.moveTo(x,1.37);g.lineTo(x,d-1.37);
  }
  for(let j=0;j<5;j++){
    const z=10.55+j*15.94;
    g.moveTo(10.1,z);g.lineTo(14.04,z);
  }
  g.stroke();
}

// Reflect the two distinct mini-pitches and the broad unmarked gap
// between their end lines. The aerial does not resolve goal frames.
function football(g,w,d){
  g.fillStyle='#286048';g.fillRect(0,0,w,d);
  for(let i=0;i<22;i++){
    g.fillStyle=i%2?'#286448':'#2b684d';
    g.fillRect(.22,i*d/22,w-.44,d/22);
  }
  g.strokeStyle='#d4ded4';g.lineWidth=.098;
  const mid=w/2,h=13.12;
  for(const z of [14.96,52.75]){
    g.strokeRect(.8,z-h,w-1.6,h*2);
    g.beginPath();g.moveTo(.8,z);g.lineTo(w-.8,z);g.stroke();
    g.beginPath();g.arc(mid,z,2.12,0,Math.PI*2);g.stroke();
    for(const s of [-1,1]){
      const goal=z+h*s;
      g.strokeRect(mid-4.52,goal,9.04,-s*3.71);
      g.strokeRect(mid-2.31,goal,4.62,-s*1.89);
      g.beginPath();g.arc(mid,goal-s*2.6,2.13,s===1?3.69:.55,s===1?5.73:2.59);g.stroke();
    }
  }
}

function grounds(W){
  const {ground,box,solid}=W;
  for(const north of [true,false]){
    const [x,z,X,Z,y]=north?[257.5,-286,272.5,-202,upperWestY]:[256,-120,271,-53,lowerWestY];
    const mid=(z+Z)*.5,D=Z-z,w=X-x;
    const surface=W.patch(x,z,X,Z,W.compact?7:north?9:13,(g,width,depth)=>{
      (north?lanes:football)(g,width,depth);
      W.speck(g,width,depth,north?4800:8300,.07);
    },.06,.9,false).geometry;
    const p=surface.attributes.position;
    for(let i=0;i<p.count;i++)p.setY(i,y);
    p.needsUpdate=true;surface.computeBoundingSphere();
    // A retaining face on the low side spans the grade between the
    // street and the school plinth. Cap both ends up to level ground.
    box('plain',x+w/2,y-3.61,mid,w,3.579,D,'#b2afa8');
    const cap=(x,z,w,d)=>{
      box('plain',x,y-.195,z,w,.301,d,stone);
      box('white',x,y+.106,z,w+.046,.082,d+.046,pale);
      solid(x,z,w,d);
    };
    cap(x,mid,.231,D);
    for(const q of [z,Z])cap(x+w/2,q,w,.23);
    for(let i=0;i<=16;i++){
      const v=z+D*i/16,h=ground(x,v);
      box('plain',x-.086,h-.276,v,.238,y-h+.224,.38,pale);
      box('metal',x,y+.151,v,.056,.841,.054,dark);
    }
    for(const h of [.51,.946])box('metal',x,y+h,mid,.051,.058,D,dark);
  }
  const y=lowerWestY;
  box('pave',274.5,y-.959,-86.5,7,.959,67,'#c7c0b4');
  for(let i=1;i<17;i++)box('plain',274.5,y,-120+67*i/17,7,.007,.127,'#b19177');
  // At the driveway end ease onto the level surface within five metres.
  const B=W.buf('pave',274.5,-122.5);
  // Close the downhill edge of the ramp where it joins the terrace.
  const edge=z=>ground(271,z)+westWalkLift(271,z,ground);
  const side=W.buf('plain',271,-122.5);
  for(let z=-125;z< -120;z++){
    const y=edge(z),v=edge(z+1);
    side.quad([271,y-1,z],[271,v-1,z+1],[271,v,z+1],[271,y,z],
      [-1,0,0],uv,W.lin(stone));
  }
  solid(271,-121.916,.096,3.85);
  for(let i=0;i<7;i++)for(let j=0;j<5;j++){
    const point=(a,b)=>{
      const x=271+a,z=-125+b;
      return [x,ground(x,z)+westWalkLift(x,z,ground),z];
    };
    B.quad(point(i,j),point(i,j+1),point(i+1,j+1),point(i+1,j),[0,1,0],uv,W.lin('#c7c0b4'));
  }
}
