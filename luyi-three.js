// 绿怡二街 and 三街. See docs/luyi-three.md for the extent of the
// photographs and the location of the small cabinet on the west drive.
import {endGarden,southWing} from './luyi-seven.js';
import {courtServices} from './cuiyi-south-details.js';

const white=[.84,.856,.837],silver=[.46,.468,.495],ink=[.016,.018,.021],
  grey=[.138,.151,.174],navy=[.031,.048,.096],red=[.305,.013,.025];
const second=[
  [-109.04,0,ink],[-103.25,2,grey],[-96.97,0,silver],[-89.75,0,white],[-83.97,2,ink],
  [-78.19,1,white],[-71.74,0,white],[-65.96,2,silver],[-54.3,0,ink],
  [-43.7,1,white],[-37.9,0,grey],[-27.35,0,ink],[-16.25,0,navy],[-5.1,2,silver],
  [6,0,white],[17.1,0,grey],[29.23,0,ink],[35.31,2,silver],[48.4,0,white],[54.2,1,ink],
  [65.6,0,white],[77,0,ink],[84.37,2,[.012,.095,.437]]
];
const third=[
  [-105.65,1,white],[-99.5,0,ink],[-85.85,0,grey],[-68.85,0,white],[-51.8,0,ink],[-40.1,2,white],
  [-30.2,0,navy,1],[-23,0,grey,1],[-15.8,0,silver,1],[-8.6,0,white,1],[-1.4,0,ink,1],
  [5.8,0,white,1],[13,0,grey,1],[20.2,0,red,1],[27.45,0,ink,1],[36.85,2,navy],
  [48.5,0,silver],[54.3,0,ink],[65.65,2,white],[84.4,0,ink]
];
export function threeDetails(W,s,arches,two,three){
  const isTwo=s===two;
  for(const g of arches){
    if(g.right<91)continue;
    const wall=isTwo?(g.north?8:22.5):g.north?-25.1:-10.3;
    endGarden(W,g,wall,!isTwo);
    if(!g.north){
      southWing(W,g,wall,!isTwo);
      if(isTwo)dryingRail(W,g,wall);
      else awning(W,g);
    }
    else if(isTwo)bambooBlind(W,g);
    else climbers(W,g);
  }
  const cars=(isTwo?second:third).map(([x,parkModel,c,narrow],i)=>{
    const yaw=(narrow?.608:x>82?1.102:1.134)+.011*(i%3-1);
    const d=x< -108?3.95:narrow?3.817:x>83?3.58:isTwo?3.457:3.722;
    return {x,z:s.axis(x)+d,s:isTwo?yaw:-yaw,k:4,parkModel,c};
  });
  if(isTwo){
    westDrive(W,two,three);
    cabinet(W);
    cars.push({x:-112.25,z:4.64,s:-.027,k:4,parkModel:6,c:red},
      {x:-112.25,z:-4.25,s:3.136,k:4,parkModel:0,c:white});
    courtServices(W,s,[[-119.87,.769]],[-108.83,-108.14]);
  }else{
    for(const [x,c] of [[74.42,ink],[75.66,red],[76.86,navy]])
      cars.push({x,z:s.axis(x)+4.75,k:5,s:-.44,c});
    courtServices(W,s,[[91.095,-.17]], [62.43]);
  }
  return cars;
}

// The five-metre drive leaves a continuous bike line on its west side.
// The short underlaps sit below the street and angled parking surfaces.
const start=(x,three)=>three.axis(x)+three.edge(x);
const finish=(x,two)=>two.axis(x)-2.3;
export function thirdLift(x,z,two,three){
  return x>=-116&&x<=-111&&z>=start(x,three)&&z<=finish(x,two)?.114:0;
}
function westDrive({ground,buf,lin,box,cyl,solid},two,three){
  const slab=buf('lane',-113.5,0),stone=lin('#c9cbd1');
  const pt=(x,j)=>{
    const a=start(x,three)-.088,b=finish(x,two)+.112,z=a+(b-a)*j/50;
    return [x,ground(x,z)+.114,z];
  };
  for(let i=0;i<10;i++)for(let j=0;j<50;j++){
    const x=-116+.5*i,p=[pt(x,j),pt(x,j+1),pt(x+.5,j+1),pt(x+.5,j)];
    slab.quad(...p,[0,1,0],p.map(([x,,z])=>[x*.21,z*.21]),stone);
  }
  for(const x of [-116.074,-110.926]){
    const a=start(x,three)+.27,b=finish(x,two)-.27,n=Math.ceil(b-a);
    for(let i=0;i<n;i++){
      const z=a+(i+.5)*(b-a)/n;
      box('plain',x,ground(x,z)-.137,z,.153,.327,(b-a)/n,'#bab3a2');
    }
  }
  // Two markers at the bed tip, tucked west of the drive and north
  // of the pedestrian approach to the tangerine trays.
  const post=-118.94,tip=11.59,base=ground(post,tip)-.012;
  const dark='#25262a';
  cyl('metal',post,base,tip,.102,.077,dark,8);
  for(let j=0;j<6;j++)cyl('metal',post,base+.074+j*.102,tip,.058,.102,j%2?dark:'#e5ae33',8);
  const cone=post+.407;
  box('plain',cone,base-.012,tip,.357,.079,.357,dark,.14);
  cyl('plain',cone,base+.061,tip,.153,.684,dark,8,.036);
  solid(post+.219,tip,.748,.357);
  // Curved clipped bed along the avenue side of the drive.
  for(let j=0;j<=39;j++){
    const u=j/39,a=Math.PI*u,x=-118.95+2.137*Math.sin(a),z=-11.38+22.33*u;
    box('hedge',x,ground(x,z)-.082,z,.963,.742+.032*Math.sin(j*.69),.903,
      [.508+.03*Math.cos(a),.674,.269],.291*Math.cos(a));
  }
}

const cream='#e1e0d3',iron='#245052';
function cabinet({box,ground,solid}){
  const x=-107.8,z=8.16,y=ground(x,z);
  box('plain',x,y-.223,z,2.84,.462,2.438,'#9f9f93');
  box('white',x,y+.225,z,2.592,2.69,2.213,cream);
  box('white',x,y+2.857,z,2.752,.201,2.365,'#c8c9be');
  // The thin capped rod is on the right edge looking northeast.
  box('metal',x+1.267,y+2.95,z+.91,.035,1.486,.035,'#b7bdb5');
  box('metal',x+1.267,y+4.39,z+.91,.071,.038,.071,'#94998e');
  // Preserve the relative sizes of the cabinet tags. Their text is unreadable.
  for(const [dx,h,w,H] of [[-.341,2.58,.23,.078],[-.324,2.16,.282,.12],
      [.268,2.13,.167,.169],[.252,1.592,.391,.119]]){
    box('metal',x+dx,y+h,z+1.154,w,H,.028,'#9c9b8d');
    box('metal',x+dx,y+h+H*.29,z+1.171,w*.74,H*.42,.019,'#474948');
  }
  for(const side of [-1,1]){
    const a=x+.624*side;
    box('metal',a,y+.327,z+1.108,1.228,2.447,.038,'#8b8a7b');
    box('white',a,y+.351,z+1.129,1.182,2.404,.032,cream);
    box('metal',x+.12*side,y+1.318,z+1.15,.044,.193,.052,'#585651');
    for(let j=0;j<8;j++)
      box('metal',a,y+.521+j*.054,z+1.148,.77,.015,.026,'#969889');
    for(const h of [.55,2.34])box('metal',x+side*1.197,y+h,z+1.162,.052,.116,.043,'#737266');
  }
  // West return facing the driveway, including the separate inset
  // door and the narrow sill right above the louvre bank.
  box('metal',x-1.305,y+.309,z,.038,2.45,1.971,'#85877d');
  box('white',x-1.326,y+.33,z,.033,2.406,1.933,cream);
  box('metal',x-1.361,y+1.424,z-.806,.049,.177,.056,'#495454');
  box('metal',x-1.358,y+2.107,z+.27,.039,.158,.267,'#aaa99b');
  box('metal',x-1.362,y+1.261,z,.078,.043,1.603,'#d7d5c7');
  for(let j=0;j<9;j++)
    box('metal',x-1.357,y+.62+j*.066,z,.048,.028,1.509,'#8f9185');
  // Turquoise pickets and a pair of rails on a low plinth.
  for(const side of [-1,1])for(const front of [true,false]){
    const length=front?4.73:4.098,n=Math.ceil(length/.19);
    const strip=(d,h,w,H,D,mat,c)=>{
      const a=front?d:side*2.365,b=front?2.049*side:d;
      box(mat,x+a,y+h,z+b,front?w:D,H,front?D:w,c);
    };
    strip(0,-.203,length,.327,.129,'plain','#a9a79e');
    for(const h of [.273,1.069])strip(0,h,length,.057,.041,'metal',iron);
    for(let j=0;j<n;j++)strip(length*(j/n-.5),.105,.068,j%5?.995:1.104,.059,'metal',iron);
    solid(x+(front?0:2.365*side),z+(front?2.049*side:0),front?length:.135,front?.135:length);
  }
  for(let i=0;i<27;i++){
    const a=Math.min(11,Math.max(0,i-8))*Math.PI/22;
    const X=x-2.618+.877*(1-Math.cos(a))+Math.max(0,i-19)*.446,
      Z=z-1.972+.444*Math.min(8,i)+.924*Math.sin(a);
    box('hedge',X,y-.079,Z,.643,.509,.654,[.405,.272,.189],a);
    for(let j=0;j<4;j++){
      const r=i+j*2.4;
      box('hedge',X+.24*Math.cos(r),y+.235+.055*Math.sin(i),Z+.236*Math.sin(r),.239,.509,.222,
        j%2?[1.42,.175,.493]:[1.266,.117,.372],r,.557);
    }
  }
}

// The camera sees a dark folded canopy below the balcony and a small
// white globe on each side of the last arch.
function awning({box,cyl},g){
  for(const side of [-1,1]){
    const x=g.x+side*1.028;
    box('metal',x,g.y+1.618,g.z-.244,.055,.277,.064,'#383733');
    for(let i=0;i<5;i++){
      const r=Math.sqrt(1-((i-2)/2.54)**2);
      cyl('white',x,g.y+1.834+.057*i,g.z-.245,.142*r,.059,'#f7f4e9',9);
    }
    box('plain',g.x+side*.584,g.y+2.567,g.z-.354,1.297,.063,.855,'#24564c',0,0,.263*side);
    box('plain',g.x+side*.593,g.y+2.46,g.z-.772,1.296,.122,.043,'#143e39',0,0,.263*side);
  }
}

function dryingRail({box},g,z){
  const x=g.x-3.268,y=g.base+2.553;
  box('metal',x,y,z-.974,3.571,.023,.026,'#c9c3b6');
  for(const side of [-1,1])box('metal',x+side*1.749,y,z-.477,.027,.035,1,'#999c98');
  const colors=['#334967','#cab15c','#d09084','#eee8dd','#516379','#9b3545'];
  for(const [i,c] of colors.entries()){
    const u=x+(i-2.5)*.531;
    box('white',u,y-.367,z-.977,.342,.33,.076,c,.109*i);
    for(const side of [-1,1])box('white',u+side*.093,y-.745,z-.978,.172,.409,.054,c,i*.272,side*.1);
  }
}

// A rolled woven blind sits beside a six-high, three-wide glazed panel
// above the white corner pier opposite the blue hatch.
function bambooBlind({box},g){
  const x=91.12,z=g.z+.214,y=g.y;
  box('lobbyGlass',x,y+1.656,z,1.15,1.598,.061,'#91a5a1');
  for(let j=0;j<=3;j++)box('white',x-.575+.383*j,y+1.636,z+.038,.028,1.656,.033,cream);
  for(let j=0;j<=6;j++)box('white',x,y+1.636+j*.269,z+.039,1.177,.026,.035,cream);
  for(let j=0;j<25;j++)
    box('white',x+.57,y+1.69+j*.063,g.z-.897,.055,.062,2.18,j%2?'#956642':'#a67a4a');
  box('metal',x+.57,y+1.662,g.z-1.09,.116,.036,2.033,'#664932');
  box('plain',x,y+3.27,g.z-.894,1.417,.09,2.352,'#e1ded0');
  for(let j=0;j<12;j++)box('white',x-.515+.094*j,y+3.214,z+.047,.092,.087,.097,j%2?'#805737':'#ad8d64');
}

function climbers({box},g){
  const x=g.right-1.257;
  for(const d of [-1,1])box('metal',x+d*1.08,g.y+1.683,g.z-.124,.05,1.376,.051,'#35433c');
  for(const d of [0,-.73])box('metal',x,g.y+2.995,g.z+d,2.454,.059,.065,'#35433c');
  for(let j=0;j<30;j++){
    const X=g.right-2.41+2.368*(j%10)/9,Z=g.z-.372*Math.floor(j/10);
    const d=.289+.453*(.5+.5*Math.cos(j*1.331));
    box('hedge',X,g.y+3.03-d,Z,.325,d,.391,[.311,.512,.182],j*.851);
  }
}
