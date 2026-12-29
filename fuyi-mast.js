import {lastTower} from './fuyi-verge.js';
import {crossingFurniture} from './fuyi-wayfinding.js';
import {boardFurniture} from './fuyi-board.js';
import {exitFurniture} from './fuyi-span.js';
import {courtTower,exitTower,villaTower,courtBeds} from './fuyi-court.js';
import {latticeFrame,wireSpan} from './fuyi-fittings.js';
import {trafficDisc} from './garden-traffic.js';

// The concrete surround is visible below the alternating bands of the
// tower. Reuse the tapered frame from farther north on this same road.
function mast(W,[x,z]){
  const {box,solid,ground}=W,y=ground(x,z);
  // At the school end the two V-shaped braces and paired coloured
  // plates match the garden tower. Only the exit frame has crossed bars.
  const last=z===lastTower[1],paired=z!==exitTower[1];
  const tips=latticeFrame(W,x,z,4.2,paired?'chevrons':2);
  for(const s of [-1,1]){
    const a=x+s*2.81,b=z+s*3.14;
    box('plain',a,y-.48,z,.141,1.45,6.4,'#756f62');
    box('plain',x,y-.48,b,5.56,1.45,.143,'#817b6f');
    box('plain',a,y+.97,z,.163,.04,6.43,'#aa9e88');
    box('plain',x,y+.97,b,5.6,.04,.16,'#aa9e88');
    for(const u of [-2,-1,0,1,2])box('metal',a+s*.07,y+.383,z+u,.024,.053,.062,'#444641');
    for(const end of [-1,1]){
      const v=x+s*2.14,w=z+end*2.14;
      box('white',v,y+.05,w,.767,1.12,.767,'#e3dbcc');
      box('metal',v,y+1.17,w,.68,.174,.68,'#94383c');
      if(paired){
        box('metal',v,y+.69,w,.776,.185,.776,'#902b31');
        box('metal',v,y+1.33,w,.417,.173,.417,'#852a30');
      }
    }
  }
  if(last){
    // The dark concrete end wall faces the parked row. The underside
    // reaches the lower corner of the sloping median.
    solid(x,z,5.79,6.46);
    box('plain',x,y-.65,z,5.62,1.58,6.25,'#635d54');
    for(const [u,paint] of [[-.83,'#355a8e'],[0,'#acaaa5'],[.83,'#2b6b54']])
      box('metal',x+u,y+3.94,z+2.074,.581,.635,.049,paint);
    return tips;
  }
  if(paired){
    // The near face photographed from the west has a pale coping,
    // cast joints and distinct remnants of white paint on dark cement.
    box('plain',x-2.883,y+.12,z,.04,.83,6.31,'#584f47');
    for(const t of [-2,0,2])box('plain',x-2.91,y+.12,z+t,.02,.83,.019,'#3f382f');
    for(const [t,w,h] of [[-2.67,.18,.36],[-2.45,.22,.17],[-1.21,.127,.11],
      [-.64,.21,.19],[.32,.17,.26],[.54,.16,.17],[1.84,.08,.14]])
      box('plain',x-2.913,y+.95-h,z+t,.018,h,w,'#baab90',0,.32);
  }
  solid(x,z,z===villaTower[1]?5.85:5.79,6.46);
  // The green trace in the recent aerials broadens around the mast.
  for(const d of [-4.8,4.52]){
    // The last pair of bays at the exit runs to z 374.78. Set the
    // hedge back from that stripe while keeping its tower-side edge.
    const cut=z===exitTower[1]&&d<0?.9:0;
    const Z=z+d+cut/2,depth=2.28-cut,h=ground(x,Z);
    box('hedge',x,h-.066,Z,4.73,.682,depth,[.62,.78,.35]);
    for(const t of [-1,1])box('hedge',x+t*1.31,h+.49,Z,.974,.703,.972,[.31,.51,.23]);
    solid(x,Z,4.73,depth);
  }
  if(paired){
    // A taller grey plate hangs between blue and green on the
    // south face. No lettering is distinguishable at this distance.
    box('metal',x,y+3.36,z+2.06,.526,.861,.038,'#bab8aa');
    for(let i=0;i<6;i++)box('metal',x,y+3.48+i*.113,z+2.084,.38,i?.017:.034,.019,'#81796b');
    for(const v of [-.19,.19])box('metal',x+v,y+4.2,z+2.05,.017,.662,.019,'#706c62');
    for(const s of [-1,1])box('white',x-2.19,y+2.07,z+s*2.079,.031,.57,.218,'#e4e4d6');
  }
  // The two pairs of small plates on the lower diagonal braces
  // differ in colour. Individual identifiers are unreadable.
  for(const s of [-1,1])for(const t of [-1,1]){
    const colour=s<0?(t<0?'#b6922f':'#982e32'):(t<0?'#34538c':'#2e6759');
    const a=x+t*.87,b=z+s*2.039,h=y-(paired?1.08:0);
    box('white',a,h+4.934,b,.631,.636,.039,'#d6d6bf');
    box('metal',a,h+4.953,b+.022*s,.598,.596,.012,colour);
    for(const dy of [4.98,5.63])box('metal',a,h+dy,b,.061,.132,.106,'#62665e');
    for(const q of [-1,1])box('metal',a+q*.25,h+5.486,b+s*.029,.018,.713,.016,'#6b675d');
  }
  return tips;
}

function booth({box,ground,cyl,solid}){
  // Viewed from the east the shutter is drawn back to the left of
  // the entrance. A fire extinguisher sits just inside the sill.
  const x=-503.29,z=109.82,y=ground(x,z)+.195,ivory='#e8e3db';
  const panel=(u,h,v,w,H,d,c=ivory,key='white')=>box(key,x+u,y+h,z+v,w,H,d,c);
  panel(0,-.19,0,1.94,.267,1.77,'#a39985','plain');
  panel(0,2.28,0,1.98,.137,1.8,'#b8b2a6','plain');
  panel(0,2.42,0,1.85,.092,1.68);
  for(const end of [-1,1]){
    panel(.856*end,0,0,.065,.959,1.51);
    panel(.856*end,.956,0,.044,1.29,1.5,'#545e59','metal');
    for(const v of [-.752,0,.752])panel(.856*end,0,v,.082,2.29,.077);
    for(const h of [.948,2.176])panel(.856*end,h,0,.083,.08,1.52);
    panel(.453*end,0,-.736,.79,2.28,.054);
  }
  panel(-.04,0,-.71,.078,2.28,.083);
  panel(-.627,0,.735,.43,2.24,.08);
  panel(-.8,0,.883,.661,2.152,.052);
  panel(-.8,.93,.913,.46,.958,.014,'#575955','metal');
  panel(.544,0,.775,.62,.936,.072);
  panel(.544,.94,.761,.61,1.22,.039,'#64716f','metal');
  for(const u of [.202,.552,.849])panel(u,.86,.8,.055,1.43,.047);
  cyl('metal',x+.059,y+.074,z+.487,.092,.43,'#b93631',8);
  panel(.047,.503,.482,.134,.06,.05,'#393939','metal');
  solid(x,z,2.14,1.81);
}

export function courtFurniture(W){
  const north=mast(W,courtTower),middle=mast(W,exitTower);
  wireSpan(W,north,middle,-484,265);
  const villa=mast(W,villaTower);
  wireSpan(W,middle,villa,-483.8,483);
  wireSpan(W,villa,mast(W,lastTower),-483.2,692);
  exitFurniture(W);
  boardFurniture(W);
  courtBeds(W);
  booth(W);
  crossingFurniture(W);
  const {box,cyl,ground,solid,sign}=W;
  const x=-499.76,z=122.94,y=ground(x,z)+.17;
  cyl('metal',x,y-.18,z,.048,2.69,'#328865',9);
  solid(x,z,.139,.139);
  const at=trafficDisc(W,x,y+2.27,z-.074,Math.PI,.378,'#255db0');
  box('white',...at(0,-.219,.022),.095,.421,.008,'#f1eee8');
  for(const s of [-1,1])box('white',...at(s*.075,.05,.024),.078,.213,.009,'#f1eee8',Math.PI,0,s*.755);
  const a=-501.52,b=122.77,h=ground(a,b);
  cyl('metal',a,h-.06,b,.04,2.25,'#757d76',8);
  box('metal',a,h+1.91,b,.65,.655,.051,'#918f88',1.76);
  sign('P',a+.034,h+2.24,b-.006,1.76,.644,.644,{bg:'#184477',fg:'#fffcf1',streetPlate:true});
  solid(a,b,.13,.13);
  // Thin westbound arrow on the turn into the one-way court.
  const X=-500.52,Z=116.43,Y=ground(X,Z);
  box('white',X,Y+.164,Z,1.61,.009,.224,'#e2dfce',.096);
  for(const s of [-1,1])box('white',X-.519,Y+.165,Z+.05+s*.191,.653,.009,.195,'#e2dfce',.096-s*.659);
}
