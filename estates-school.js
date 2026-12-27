// 晋福路35号. Keep these hand-traced roofs outside of the pinned export.
// See docs/estates-school.md for the evidence for the entrance axis.
import {estatesWingPlan,makeEstatesWings,wingLift,wingMap} from './estates-wings.js';
import {estatesCourtPlan,makeEstatesCourts,courtLift,courtMap} from './estates-courts.js';
import {generalBuilding,makeGeneralBuilding,mainFeatures} from './estates-main.js';

const hash=p=>p?.reduce((h,v)=>Math.imul(31,h)+v|0,0);
const areaHashes=[-915034315,-1053769989,25272872,-619445657,1021659757,-1395021384,2037783824];
const aSchool='祈福新邨学校';
export function estatesSchoolModel(data){
  const main=data.buildings?.[5783],poi=data.pois?.[1];
  if(data.estatesSchool||main?.[0]!==7||main[1]!==4||main[5]!==1||hash(main[4])!==830816202||
    poi?.[0]!=='祈福新村学校'||poi[2]!==-550||poi[3]!==-22||
    hash(data.roads?.[20]?.[5])!==-424115899||hash(data.roads?.[6]?.[5])!==1543440128||
    areaHashes.some((v,i)=>v!==hash(data.areas?.[84+i]?.[1]))||
    !data.sport?.some(s=>s.join(',')==='track,-597,-110,-505,60')||
    !data.sport.some(s=>s.join(',')==='dark,-643,2,-597,62'))return data;
  const wing=estatesWingPlan(data),courts=estatesCourtPlan(data);
  if(!wing||!courts)return data;
  const old=[main,...wing.old,...courts.old],plan=[generalBuilding,...wing.plan,...courts.plan];
  const pois=data.pois.slice();
  pois[1]=[aSchool,poi[1],-688,-121,'school'];
  return {...data,pois,estatesSchool:{old,plan,wing,courts}};
}

const rect=(x,z,X,Z)=>[[x,z],[x,Z],[X,Z],[X,z]];
const polar=(r,t)=>[-688+r*Math.cos(t),-40+r*Math.sin(t)];
const circle=(r,n=56)=>Array.from({length:n},(_,i)=>polar(r,i*Math.PI*2/n));
const lanes=[
  [-693,-123.4,-683,-57.4],[-709,-72,-667,-58],[-705.9,-58,-670.1,-48.2],[-763,-69.2,-599,-64.8],
  [-754,-75,-749,-68],[-610,-74,-606,-66],[-665,-97.5,-660,-67],
  [-685,-97.5,-660,-91.5],[-712,-43.3,-704,-38],[-673,-44.6,-667,-39.4],
  [-710,-23,-666,-13.5],[-706,-31.8,-670,-23],[-700,-21,-676,-13.5],[-763,-15.5,-707,-10],
  [-669,-15.5,-607,-10],[-762,-11,-758,62],[-763,29.8,-728,34.2],
  [-732,-11,-728,62],[-732,18,-649,23],[-691.2,13.9,-685.8,27],
  [-736,62,-656,65],[-610,-66,-606,0],[-655,-11,-650,24],[-655,-7,-611,-2]
];
const gardens=[
  [-706,-110,-701,-77],[-674,-110,-669,-77],[-710,-8,-706,-2],
  [-736,-4,-734,16],[-644,-8,-638,-7],[-632,-8,-622,-7],
  [-729,-114,-718,-106],[-697,-103,-695,-75],[-681,-103,-679,-98],
  [-681,-89,-679,-75],[-721,15,-695,16],[-682,15,-658,16]
];
const arc=(angle)=>Array.from({length:13},(_,i)=>polar(13.4,angle+(i/12-.5)*1.36))
  .concat(Array.from({length:9},(_,i)=>polar(6.66,angle+(.5-i/8)*1.22)));
const quadrants=[0,1,2,3].map(k=>arc(k*Math.PI/2));
const strip=(a,b,c,d)=>rect(a,b,c,d);
const hoops=[strip(-645.75,40.7,-633.55,66.5),strip(-632.9,40.7,-620.7,66.5),
  strip(-617,33.4,-602,61.5),strip(-617.8,3.45,-602.9,31.5)];
const tennis=[strip(-644,20.7,-633.8,39.45),strip(-632.2,20.5,-622.1,39.27)];
const canopy=[];
function line(x,z,X,Z,n,s){
  for(let i=0;i<n;i++)canopy.push({x:x+(X-x)*i/(n-1),z:z+(Z-z)*i/(n-1),k:0,s:s+.058*Math.sin(i*4.5)});
}
line(-789,-117,-706,-117,10,.93);line(-673,-118,-605,-118,8,.77);
line(-696.1,-111,-696.1,-79,5,.74);line(-680,-87,-680,-78,2,.68);
line(-721,-104,-721,-77,4,1.02);line(-715,-111,-715,-87,4,.97);
line(-759,-56,-759,-23,5,.79);line(-707.6,-57,-707.6,-48,2,.62);
line(-670.5,-57,-670.5,-50,2,.55);
line(-752.6,-4,-752.6,22,4,.96);line(-740,-5,-740,22,4,.99);
line(-749,39,-749,56,3,.87);
line(-715,-18,-701,-18,3,.71);line(-675,-18,-660,-18,3,.72);
line(-620,-58,-620,-23,5,.69);line(-613,-55,-613,-23,5,.7);
line(-590,-118,-522,-118,9,.74);line(-503.3,-98,-503.3,53,19,.73);
line(-778,65,-738,65,6,.75);line(-593,64,-517,64,10,.71);
export const estatesMap={
  decks:[...lanes.map(r=>rect(...r)),circle(19),...wingMap.decks,...courtMap.decks,mainFeatures.canopy],
  beds:[...gardens.map(r=>rect(...r)),...quadrants,...wingMap.beds,...courtMap.beds],
  courts:[...wingMap.courts,...courtMap.courts],tennis,hoops,
  trees:[...canopy,...wingMap.trees,...courtMap.trees]
};

export function estatesBlocked({x,z,k}){
  if(x< -795||x> -499||z< -128||z>69)return false;
  if(z< -121)return x> -694&&x< -682;
  return k!==3||x> -794;
}
const inRect=(x,z,[l,t,r,b])=>x>=l&&x<=r&&z>=t&&z<=b;
export function estatesLift(x,z,ground){
  if(x< -795||x> -499||z< -124||z>69)return 0;
  if(x>=-597&&x<=-505&&z>=-110&&z<=60)return .089;
  if(x>=-646.5&&x<=-599&&z>=2&&z<=67.1)return .082;
  if(lanes.some(r=>inRect(x,z,r))||Math.hypot(x+688,z+40)<=19)return .099;
  return Math.max(wingLift(x,z,ground),courtLift(x,z,ground));
}

const white='#f5f2e7',stone='#b9a994',metal='#385451';
function sports({ground,patch,speck,schoolGoal,hoop,box,cyl,solid}){
  // The original campus had one rectangular sports patch subdivided
  // independently of the six mapped playing surfaces.
  patch(-646.5,2,-599,67.1,14,(g,w,h)=>{
    g.translate(646.5,-2);
    g.fillStyle='#9d4f43';g.fillRect(-646.5,2,w,h);
    g.fillStyle='#5b836b';g.fillRect(-646,2,26.75,17.26);
    g.strokeStyle='#efe8cc';g.lineWidth=.085;
    for(const ring of [...hoops,...tennis]){
      const [[a,b],,[A,B]]=ring,x=(a+A)/2,z=(b+B)/2;
      g.fillStyle=tennis.includes(ring)?'#3b795e':'#477e64';
      g.fillRect(a,b,A-a,B-b);g.strokeRect(a,b,A-a,B-b);
      g.beginPath();g.moveTo(a,z);g.lineTo(A,z);g.stroke();
      if(tennis.includes(ring)){
        g.strokeRect(a+1.2,b,A-a-2.4,B-b);
        g.strokeRect(a+1.2,b+4,A-a-2.4,B-b-8);
        g.beginPath();g.moveTo(x,b+4);g.lineTo(x,B-4);g.stroke();
      }else{
        g.fillStyle='#c87a68';
        g.beginPath();g.arc(x,z,1.72,0,2*Math.PI);g.fill();g.stroke();
        for(const side of [1,-1]){
          const y=side===1?b:B;
          g.fillRect(x-2.4,y,4.8,side*5.7);g.strokeRect(x-2.4,y,4.8,side*5.7);
          g.beginPath();g.arc(x,y+side*5.7,1.72,0,2*Math.PI);g.stroke();
          g.beginPath();g.arc(x,y+side*1.28,Math.min((A-a)/2-.55,6.61),0,Math.PI,side<0);g.stroke();
        }
      }
    }
    g.translate(-646.5,2);speck(g,w,h,14900,.046);
  },.082,.94,false);
  for(const [[a,b],,[A,B]]of hoops){
    const x=(a+A)/2;
    hoop(x,b-.18,0);hoop(x,B+.18,Math.PI);
  }
  for(const [[a,b],,[A,B]]of tennis){
    const x=(a+A)/2,z=(b+B)/2,y=ground(x,z);
    for(const u of [a,A])cyl('metal',u,y,z,.054,1.15,metal,8);
    box('plain',x,y+.97,z,A-a,.06,.048,white);
    for(let j=0;j<10;j++)box('metal',x,y+.15+.082*j,z,A-a,.019,.021,metal);
    for(let j=1;j<66;j++)box('metal',a+j*(A-a)/66,y+.12,z,.016,.86,.014,metal);
    solid(x,z,A-a,.11);
  }
  patch(-597,-110,-505,60,11,(g,w,d)=>{
    function lane(r,c){
      g.beginPath();g.roundRect(w/2-r,46-r,2*r,d-92+2*r,r);
      g.fillStyle=c;g.fill();
    }
    g.fillStyle='#a65540';g.fillRect(0,0,w,d);
    g.lineWidth=.1;g.strokeStyle='#f0cdb4';
    for(let i=0;i<=6;i++){
      lane(45.8-i*1.18,i===6?'#70824d':'#b4644e');g.stroke();
      if(i<6){
        g.fillStyle='#fff2de';g.font='bold 0.78px sans-serif';
        const v=122-i*3.33;
        g.fillText(String(6-i),.43+i*1.18,v-.51);
        g.fillRect(.2+i*1.18,v,1.18,.12);
      }
    }
    g.lineWidth=.124;g.strokeStyle='#f4f0dc';
    const l=13.25,r=78.75,t=35.2,b=144;
    for(let i=0;i<16;i++){
      g.fillStyle=i%2?'#72864a':'#6c8143';
      g.fillRect(l,t+6.8*i,r-l,6.8);
    }
    g.strokeRect(l,t,r-l,b-t);
    g.beginPath();g.arc(46,89.6,9.15,0,Math.PI*2);g.stroke();
    g.beginPath();g.moveTo(l,89.6);g.lineTo(r,89.6);g.stroke();
    g.fillStyle='#f7f1ce';
    for(const s of [1,-1]){
      const y=s===1?t:b;
      g.strokeRect(25.84,y,40.32,s*16.5);g.strokeRect(36.84,y,18.32,s*5.5);
      g.beginPath();g.arc(46,y+s*11,.23,0,Math.PI*2);g.fill();
      const a=Math.asin(5.5/9.15);
      g.beginPath();g.arc(46,y+s*11,9.15,s*a,s*(Math.PI-a),s<0);g.stroke();
    }
    speck(g,w,d,37100,.057);
  },.089,.94,false);
  for(const [z,s]of [[-74.8,-1],[34,1]])schoolGoal(-551,ground(-551,z)+.095,z,0,s,7.32,2.44);
  for(const x of [-599,-503.8])for(const z of [-91,-25,44]){
    const y=ground(x,z),side=x===-599?1:-1;
    cyl('metal',x,y-.14,z,.21,14.6,'#4f5556',12,.112);
    solid(x,z,.31,.31);
    for(let j=0;j<2;j++){
      box('metal',x,y+13+j*.68,z,.21,.18,3.15,metal);
      for(let k=0;k<4;k++){
        const a=z+(k-1.5)*.79;
        box('metal',x,y+13.08+j*.68,a,.31,.56,.72,metal,0,0,-side*.32);
        box('white',x+side*.164,y+13.11+j*.68,a,.058,.43,.62,white,0,0,-side*.32);
      }
    }
  }
}

function paths(e){
  const {patch,speck,ground,box,cyl,solid,ball}=e;
  patch(-763,-123.4,-599,67,8,(g,w,d)=>{
    g.translate(763,123.4);
    g.fillStyle='#cbbfae';
    for(const [x,z,X,Z]of lanes)g.fillRect(x,z,X-x,Z-z);
    g.beginPath();g.arc(-688,-40,19,0,2*Math.PI);g.fill();
    g.save();g.globalCompositeOperation='source-atop';
    g.strokeStyle='#9c8d7c';g.lineWidth=.045;g.beginPath();
    for(let i=-763;i< -598;i+=1.42){g.moveTo(i,-124);g.lineTo(i,67)}
    for(let j=-124;j<67;j+=1.42){g.moveTo(-763,j);g.lineTo(-598,j)}
    g.stroke();
    g.fillStyle='#b1836f';
    for(const x of [-692.59,-683.81])g.fillRect(x,-123.4,.4,63.3);
    for(let x=-691;x<-684;x+=2){
      g.fillStyle='#e9ddbb';g.fillRect(x,-119.15,.85,1.53);
    }
    g.translate(-688,-40);
    for(const [r,c]of [[18.65,'#a58267'],[17.9,'#e0c9a3'],[15.1,'#9a775f'],[14.7,'#d6b99d'],
      [6.2,'#85634c'],[5.66,'#c9916b'],[3.42,'#b77b5f']]){
      g.beginPath();g.arc(0,0,r,0,2*Math.PI);g.fillStyle=c;g.fill();
    }
    g.strokeStyle='#f4e3c5';g.lineWidth=.15;
    for(let k=0;k<32;k++){
      g.rotate(Math.PI/16);g.beginPath();g.moveTo(0,15.12);g.lineTo(0,18.65);g.stroke();
    }
    g.translate(688,-83.4);speck(g,w,d,40500,.048);g.restore();
  },.099,.9,false);
  const plants=[...canopy];
  for(const [a,b,c,d]of gardens){
    const x=(a+c)/2,z=(b+d)/2,y=ground(x,z);
    box('plain',x,y-.31,z,c-a,.64,d-b,stone);
    box('hedge',x,y+.33,z,c-a-.29,.35,d-b-.31,'#6b813d');
    solid(x,z,c-a,d-b);
  }
  // Quarter beds leave four diagonal walks to the centre of the garden.
  for(let i=0;i<4;i++){
    const angle=i*Math.PI/2;
    const ring=quadrants[i];
    for(let j=0;j<ring.length;j++){
      const [x,z]=ring[j],[X,Z]=ring[(j+1)%ring.length],yaw=Math.atan2(z-Z,X-x);
      const u=(x+X)/2,v=(z+Z)/2;
      const w=Math.hypot(x-X,z-Z);
      box('plain',u,ground(u,v)+.04,v,w+.064,.29,.22,'#e5cfb0',yaw);
      e.walls.push([x,z,X,Z]);
    }
    for(let j=0;j<=12;j++){
      const a=angle+(j/12-.5)*1.29,[x,z]=polar(12.65,a);
      plants.push({x,z,k:2,s:1.08});
    }
    for(let j=0;j<7;j++){
      const [x,z]=polar(7.35,angle+(j/6-.5)*1.14);
      plants.push({x,z,k:2,s:.79});
    }
    for(let j=0;j<10;j++){
      const a=angle+(j/9-.5)*1.1,[x,z]=polar(9.99,a);
      box('hedge',x,ground(x,z)+.09,z,4.96,.47,1.32,j%3?'#537439':'#648340',-a);
    }
  }
  const y=ground(-688,-40);
  for(const [r,h,dy,c] of [[3.07,.26,0,stone],[2.76,.18,.26,white],[1.98,.41,.44,'#965c3d']])
    cyl('plain',-688,y+dy,-40,r,h,c,28);
  for(let i=0;i<16;i++){
    const [x,z]=polar(1.42,i*Math.PI/8);
    ball('hedge',x,y+.84,z,.47,i%3?'#68963a':'#b23f43',.8);
  }
  cyl('hedge',-688,y+.85,-40,.98,.52,'#60832e',16);
  solid(-688,-40,4.88,4.88);
  return plants;
}

function links({box,ground,solid}){
  for(const [x,z,X,Z,lo]of [[-763,-67,-705,-67,15.94],[-763,32,-728,32,15.58],
    [-761,-65,-761,29.8,15.81],[-688.5,14,-688.5,27,15.75],[-655,-80,-655,-64,15.76]]){
    const L=Math.hypot(x-X,z-Z),n=Math.ceil(L/5.3),yaw=Math.atan2(z-Z,X-x);
    const at=(p,d)=>[(x+X)/2+Math.cos(yaw)*p+Math.sin(yaw)*d,(z+Z)/2-Math.sin(yaw)*p+Math.cos(yaw)*d];
    for(const side of [-1,1]){
      const [a,b]=at(0,side*1.14);
      box('metal',a,lo+.19,b,L,.136,2.36,'#5686a5',yaw,side*.185);
      for(let j=0;j<=n;j++){
        const u=L*(j/n-.5),[m,r]=at(u,side*1.89),h=ground(m,r);
        box('metal',m,h-.1,r,.124,lo-h+.26,.124,'#d3dbda');
        solid(m,r,.16,.16);
      }
      const [m,r]=at(0,side*2.19);
      box('metal',m,lo-.082,r,L,.163,.179,'#9aa9ae',yaw);
    }
  }
}

function entrance(e){
  const {ground,box,solid,sign,fence}=e;
  fence([[-693.6,-121],[-794,-121],[-794,68],[-500,68],[-500,-121],[-682.4,-121]],2.05,4.79);
  for(const x of [-693.61,-682.39]){
    const y=ground(x,-121);
    box('plain',x,y-.38,-121,1.21,3.28,1.34,stone);solid(x,-121,1.21,1.34);
    box('plain',x,y+2.9,-121,1.42,.19,1.56,white);
    box('metal',x,y+1.08,-121.71,.66,1.42,.1,metal);
    for(const a of [-.31,0,.31])box('metal',x+a,y+.09,-121.72,.07,.72,.1,white);
  }
  const x=-697.65,z=-118.3,y=12.56;
  box('plain',x,y-.5,z,5.8,1.41,4.71,stone);
  box('lobbyGlass',x,y+.91,z,5.76,1.85,4.68,'#476567');
  for(const u of [-2.8,-1.4,0,1.4,2.8])box('metal',x+u,y+.82,z,.077,2.03,4.76,white);
  box('plain',x,y+2.76,z,6.47,.31,5.45,white);
  box('metal',x,y+3.07,z,6.61,.12,5.56,metal);solid(x,z,5.78,4.71);
  box('plain',-698.1,12.23,-121.48,7.67,2.07,.49,'#485458');
  box('plain',-698.1,14.3,-121.48,7.89,.14,.65,stone);
  sign(aSchool,-698.1,13.62,-121.79,Math.PI,6.82,.91,{fg:'#faedc4',serif:true,fill:.88});
  sign('CLIFFORD ESTATES SCHOOL',-698.1,12.96,-121.79,Math.PI,6.82,.41,{fg:'#fff1d5',serif:true,fill:.83});
  for(const x of [-692.5,-691.5,-684.5,-683.5]){
    const y=ground(x,-119);
    e.cyl('metal',x,y,-119,.121,.86,metal,10);
    e.cyl('metal',x,y+.64,-119,.127,.09,'#ffcf64',10);solid(x,-119,.26,.26);
  }
}

export function makeEstatesSchool(e,model){
  makeGeneralBuilding(e);
  const plants=paths(e);
  links(e);sports(e);entrance(e);
  return [...plants,...makeEstatesWings(e,model.wing),...makeEstatesCourts(e,model.courts)];
}
