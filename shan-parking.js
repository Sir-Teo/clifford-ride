// 山泉居. Perpendicular parking follows the outer school boundary,
// both sides of the two spines and both sides of the southern return.
// The runs and gaps follow visible groups of cars in the overhead view.
// Occupancy, facing and model assignments are illustrative.
import {bendLift,onBendPavers} from './shan-bend.js';
import {markShanBay,padHeight} from './shan-pavers.js';
import {seg} from './navigation.js';

// The old diagonal rows hug the centre lines, including several
// bend and return segments without clear space for a new parking pad.
const legacy=[
  [[-1298.4,22],[-1310.7,45.6]],
  [[-1310.7,45.6],[-1314.2,63.1]],[[-1314.2,63.1],[-1312.9,104.8]],
  [[-1191.5,365.9],[-1190.9,370.4]],
  [[-1190.9,370.4],[-1189,374.6]],
  [[-1189,374.6],[-1186,378.1]],
  [[-1186,378.1],[-1182.1,380.6]],
  [[-1182.1,380.6],[-1177.7,381.9]],
  [[-1191.1,223.8],[-1182,207.3]],[[-1182,207.3],[-1163.1,195.2]]
];
const stalls=[];
function row(x,z,X,Z,side,start,pattern,turf=false){
  const L=Math.hypot(X-x,Z-z),tx=(X-x)/L,tz=(Z-z)/L;
  if(!legacy.some(([a,b])=>a[0]===x&&a[1]===z&&b[0]===X&&b[1]===Z))
    legacy.push([[x,z],[X,Z]]);
  const nx=-side*tz,nz=side*tx,angle=Math.atan2(nx,nz);
  // Roads 13 and 22 have a 5.5 m carriageway. The standard bay pad
  // is 3.5 by 5.8 m. Tuck 1 cm under the raised road to close the seam.
  const setback=2.75+2.9-.01;
  for(let i=0;i<pattern.length;i++){
    const d=start+3.5*i;
    stalls.push({x:x+d*tx+nx*setback,z:z+d*tz+nz*setback,
      nx,nz,angle,turf,left:side===1?i===0:i===pattern.length-1,
      right:side===1?i===pattern.length-1:i===0,model:pattern[i]==='-'?null:Number(pattern[i])});
  }
}

// Road 13. Groups beside the short west-facing ends of the apartments.
const north=(d,p)=>row(-1190.2,-37.7,-1188.9,106.7,1,d,p,true);
north(27.7,'420-1');
// The red crossover faces the road immediately north of the 二街 posts.
Object.assign(stalls.at(-1),{model:4,colour:[.39,.012,.009],samplePaint:true});
north(73.2,'513-0-0');
stalls.at(-1).colour=[.56,.57,.6];
north(105.67,'2');
stalls.at(-1).colour=[.98,.703,.015];
// Looking west from the drive, the red hatch, dark saloon and
// silver MPV sit in front of the twin service bays. Keep the original
// paint draws on the occupied stalls when adding two new cars.
north(115.7,'2030-1');
for(const [i,colour] of [[6,[.46,.022,.019]],[5,[.032,.043,.06]],[4,[.526,.547,.591]],
  [3,[.721,.773,.784]],[1,[.874,.873,.852]]])
  Object.assign(stalls.at(-i),{colour,samplePaint:i!==4&&i!==5});
// Park on the outside of the bend alongside the school grounds.
const top=(d,p)=>row(-1239.3,-38.6,-1190.2,-37.7,-1,d,p,true);
top(4.2,'010-0--');
top(30.4,'201');
// White, black and warm silver near the bend. Farther east the red
// and silver saloons and a grey SUV face the canopy across the drive.
for(const [i,colour] of [[10,[.84,.84,.82]],[9,[.021,.022,.028]],[8,[.387,.334,.27]],
  [6,[.458,.449,.425]],[3,[.46,.016,.015]],[2,[.509,.543,.566]],[1,[.28,.29,.31]]])
  Object.assign(stalls.at(-i),{colour,samplePaint:true});
// The school entrance is on the west side of road 13. The cars in
// the aerial stand across from it, interrupted at the apartment paths.
row(-1239.3,-38.6,-1282.2,1.6,-1,7,'13-52',true);
row(-1239.3,-38.6,-1282.2,1.6,-1,28,'614-2736',true);
// The boxy white off-roader faces the yellow corner posts. The covered
// hatchback faces out on the far side, one stall before a white SUV.
Object.assign(stalls.at(-1),{colour:[.862,.867,.837],samplePaint:true});
row(-1282.2,1.6,-1298.4,22,-1,5.63,'210271',true);
Object.assign(stalls.at(-6),{colour:[.117,.13,.143],silverCover:'orange',samplePaint:true});
stalls.at(-5).colour=[.824,.857,.858];
Object.assign(stalls.at(-1),{colour:[.804,.827,.836],backOut:true});
// The vented west face is on a planted bank. Park beyond its southern end.
row(-1310.7,45.6,-1314.2,63.1,-1,5.35,'20',true);
stalls.at(-2).colour=[.77,.79,.81];
stalls.at(-1).colour=[.83,.83,.81];
// Two vacant spaces line up with the garden path. Keep the dark
// saloon on the far side of the opening, on the next tangent.
row(-1314.2,63.1,-1312.9,104.8,-1,2.86,'0',true);
stalls.at(-1).colour=[.019,.023,.029];

// Road 22. Leave full pedestrian openings at each break in the row.
const south=(d,p)=>row(-1191.1,223.8,-1191.5,365.9,1,d,p,true);
south(9.8,'240');
south(27.2,'526');
south(55.2,'7-351');
south(77.8,'3-04');
south(100.6,'1625');
// Both verges of the final east–west leg, well short of the junction.
const end=(side,d,p)=>row(-1177.7,381.9,-1116.7,381.9,side,d,p);
end(-1,5.5,'610');
end(-1,23.7,'253');
end(1,5.5,'4-125');
end(1,26.1,'021');

// East-facing groups. Break at each oval, the tree beds and the
// projecting end of the second block. Keep older model rotations stable.
const east=(d,p)=>row(-1190.2,-37.7,-1188.9,106.7,-1,d,p,true);
east(5.8,'1-24');
east(33.25,'20');
east(63.67,'4');
east(79.2,'03512076');
// A second yellow car faces the first across the spine. Here the blue
// cover ends at the base of the windscreen, above the yellow bonnet.
stalls.at(-5).colour=[.84,.83,.81];
Object.assign(stalls.at(-4),{colour:[.976,.73,.027],sunshade:true});
Object.assign(stalls.at(-3),{colour:[.023,.027,.031],backOut:true});
east(122,'11');
const lower=(d,p)=>row(-1191.1,223.8,-1191.5,365.9,-1,d,p,true);
lower(29.6,'15-44203-');
lower(69.8,'6--510-23');
lower(114.4,'05---20-');

// The blue and dark hatchbacks stand on adjoining tangents. Fill the
// tapered gap between their pads with open blocks in shan-bend.js. On the inside
// shoulder a single car faces out from the shade.
function bend(x,z,X,Z,side,model,colour){
  row(x,z,X,Z,side,Math.hypot(X-x,Z-z)/2,String(model),true);
  stalls.at(-1).colour=colour;
}
bend(-1189,374.6,-1186,378.1,1,2,[.029,.119,.307]);
bend(-1190.9,370.4,-1189,374.6,1,2,[.027,.026,.031]);
bend(-1189,374.6,-1186,378.1,-1,0,[.026,.027,.029]);

// Under the four trees on the inside of the northern elbow, before
// the bins. The white saloon backs onto the drive. Three empty pads
// separate the yellow four-wheel drive from the last three cars.
row(-1190.2,-37.7,-1239.3,-38.6,-1,6.1,'006-00--000',true);
const shadeTones={w:[.891,.881,.85],b:[.021,.022,.026],y:[.983,.575,.011],
  s:[.521,.523,.527],g:[.228,.213,.211]};
for(const [i,t] of [...'wby-sw--wbg'].entries())if(t!=='-'){
  const bay=stalls.at(i-11);
  bay.colour=shadeTones[t];
  if(i===5)bay.backOut=true;
}

// Opposite the western 二街 path the bays run against the school
// fence. End each strip before the change of tangent. The cover with
// lime mirror tabs and the orange saloon face the carriageway.
function fenceRow(x,z,X,Z,start,pattern,tones){
  row(x,z,X,Z,1,start,pattern,true);
  for(const bay of stalls.slice(-pattern.length))bay.split=true;
  const palette={w:[.82,.84,.83],b:[.028,.031,.037],s:[.54,.542,.549],
    g:[.39,.366,.282],o:[.68,.153,.043]};
  for(const [i,k] of [...tones].entries())if(k!=='-'){
    const bay=stalls.at(i-tones.length);
    bay.colour=palette[k];
    if(k==='s'&&bay.model===2)bay.silverCover='lime';
  }
}
fenceRow(-1239.3,-38.6,-1282.2,1.6,40.88,'0-110','w-wbs');
fenceRow(-1282.2,1.6,-1298.4,22,3.14,'3020-11','sgss-ww');
fenceRow(-1298.4,22,-1310.7,45.6,3.11,'01-010','ob-bbs');
stalls.at(-3).silverCover='glass';

export function shanBays(){
  return stalls.map(t=>{
    const bay=[t.x*10,t.z*10,t.angle*100];
    if(t.turf)markShanBay(bay,t);
    return bay;
  });
}

export function shanParkingLift(x,z,ground){
  if(x< -1317||x> -1174||z< -48||z>385||(z>98&&z<231))return 0;
  for(const t of stalls){
    if(!t.turf||Math.abs(z-t.z)>3.4||Math.abs(x-t.x)>3.4)continue;
    const dx=x-t.x,dz=z-t.z,u=t.nx*dx+t.nz*dz,v=t.nz*dx-t.nx*dz;
    if(Math.abs(u)<=2.9&&Math.abs(v)<=1.75)return padHeight(t,u,v,ground)-ground(x,z);
  }
  return bendLift(x,z,ground);
}

export function shanCars(){
  return stalls.flatMap(({x,z,angle,model,colour,sunshade,backOut,samplePaint,silverCover},i)=>{
    if(model===null)return [];
    const car={x,z,k:4,s:angle+(!backOut&&(colour||i%5<2)?Math.PI:0),parkModel:model};
    if(colour)car.c=colour;
    if(sunshade||backOut||samplePaint)car.samplePaint=true;
    if(sunshade)car.sunshade=true;
    if(silverCover)car.silverCover=silverCover;
    return [car];
  });
}

// Apply only to the original export. Remove the old diagonal templates
// on these two roads, preserving the cross street, gate loop and town road.
// Allow crowns to overhang parking while keeping trunks and hedges out.
export function shanReplaced({x,z,k,s=1}){
  if(x< -1330||x> -1120||z< -55||z>398)return false;
  if(k===4)return legacy.some(([a,b])=>seg(x,z,a,b)[0]<3.5);
  if(onBendPavers(x,z))return true;
  const r=k===2?s+.19:k<2?s*.42+.39:.47;
  return stalls.some(t=>{
    const dx=x-t.x,dz=z-t.z;
    return Math.abs(dx*t.nx+dz*t.nz)<2.9+r&&Math.abs(dx*t.nz-dz*t.nx)<1.75+r;
  });
}

// The camera sees nearly continuous shade over the open-cell paving
// between 八街 and 九街. Keep the trunks in the narrow soil strip behind
// the cars. Existing trees supply the gap between the two eastern rows.
export function shanShade(){
  const row=[
    [-1178.85,-28.7],[-1179.6,-23.1],[-1181.89,15.24],[-1180.19,43.61],
    [-1180.18,48.1],[-1179.96,67.85],
    [-1200.56,275.95],[-1200.82,280.46],[-1200.71,285.93],
    [-1180.21,255.32],[-1180.39,261.8],[-1180.68,267.77],[-1180.49,273.99],
    [-1181.36,280.89],[-1180.77,294.21],[-1180.68,300.6],[-1180.23,306.47],
    [-1180.19,313.37],[-1181.19,319.61],[-1180.62,339.22],[-1179.31,345.8],
    [-1179.65,351.07],[-1179.79,357.3],[-1179.22,363.39]
  ];
  return row.map(([x,z],i)=>({x,z,k:0,s:x< -1190?.61:z<100?.75:.94+.036*(i%4),
    stretch:x< -1190?1.54:1.24+.053*(i%3),azimuth:2.448*i,c:[.83,1.014,.82+.03*(i%3)]}));
}
