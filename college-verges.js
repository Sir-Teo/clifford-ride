// 学院路, from the northern zebra to 环湖北路. The older views south
// of the entry describe a typical day, not permanent vehicle positions.
// See docs/college-verges.md for the panorama stations and dates.
import {CylinderGeometry} from './lib/three.module.min.js';
import {speed20} from './aqu-corner.js';
import {discs} from './college-gates.js';
import {schoolVerge} from './college-road.js';
import {edges} from './xueyuan-edges.js';
import {cuihuFit,kerbBin} from './cuihu-gates.js';
import {clippedHedge} from './street-hedge.js';
import {vergeSprays} from './xueyuan-planting.js';
import {pickupAxles,hatchAxles} from './xueyuan-parking.js';
import {hongfuShelter} from './hongfu-shelter.js';
import {laneScooters} from './school-apron.js';

const pi=Math.PI,ivory='#eee9d7',trim='#c5bcaa',steel='#93999a',black='#262b2d',teal='#33705e';
const dark=[.021,.029,.039],white=[.91,.89,.84],grey=[.518,.551,.589],red=[.374,.024,.032];
const gold=[.897,.61,.04],cream=[.62,.6,.52],blue=[.049,.078,.127],wine=[.186,.023,.024],jade=[.034,.094,.078];
const mauve=[.13,.115,.18],slate=[.075,.07,.078],brown=[.05,.034,.027],plum=[.03,.014,.026];
const west=[
  // South of the sixteenth street the row was read off the 2017 circles
  // at z −452.7 to −14.2. The stretch from −266 to −142 stood empty.
  [-448.6,0,grey],[-443,0,grey],[-437.4,0,cream],[-431.6,0,white],[-424.6,2,dark],[-415.4,1,dark],[-409.3,0,white],
  [-377.2,1,dark],[-371,1,white],[-362.8,1,red],[-354,0,mauve],[-347.8,4,gold],[-342.5,1,white],[-336.9,0,slate],
  [-331.2,0,dark],[-324.9,2,grey],[-318.8,1,brown],[-312.6,1,white],[-306.2,0,white],
  [-284.6,1,dark],[-278.5,1,brown],[-269.4,1,dark],[-138.8,0,gold],[-129.4,2,grey],[-114,0,dark],[-105.2,1,plum],
  [-54.8,0,dark],[-24.2,1,white],
  [280.8,0,dark],[287.1,1,white],[293.5,0,dark],[300.1,0,grey]
];
const east=[[282.1,0,dark],[288.4,0,grey],[313.2,3,grey],[319.42,2,grey,'lime'],[338.9,0,white],[345.3,1,dark]];
export const vergeFit=roads=>schoolVerge(roads)&&cuihuFit(roads)&&
  [677,651,678,10,620].every((i,j)=>roads[i]?.i===i&&roads[i].p?.some(p=>p.join()===roads[192].p[j+10]?.join()));

export function parallelRows(r){
  const cars=[];
  for(const [i,row] of [west,east].entries())for(const [z,parkModel,c,cover] of row){
    const j=r.p.findIndex(p=>p[1]>z);
    const [x,a]=r.p[j-1],[X,b]=r.p[j],s=(X-x)/(b-a);
    const car={x:x+(z-a)*s+(i?4.37:z<84?-6.5:-4.37),z,k:4,parkModel,s:Math.atan(s)+i*pi,c};
    if(z===-377.2)Object.assign(car,{vehicle:'darkPickup',axles:pickupAxles});
    if(z===-347.8)Object.assign(car,{vehicle:'lemonHatch',axles:hatchAxles});
    // A silver sheet with green mirror tape beside the final hump.
    if(cover){car.silverCover=cover;car.s-=pi}
    cars.push(car);
  }
  return cars;
}

// Ease both directions inward well before an approaching bus's front
// overhang reaches a parked bumper. Blend into the two existing runs.
export function vergeTraffic(z,o){
  if(z<260||z>366)return o;
  const a=260,b=366;
  if(z<=a||z>=b)return o;
  const t=Math.min(1,(z-a)/9,(b-z)/9);
  return Math.min(o,o+(1.69-o)*t*t*(3-2*t));
}

function crossingKiosk(W,items){
  const x=249.266,z=-584.68,y=W.ground(x,z)+.096;
  const panel=(u,h,v,w,H,d,c=ivory,m='white')=>W.box(m,x+u,y+h,z+v,w,H,d,c);
  panel(0,-.21,0,1.455,.318,1.451,trim);
  panel(0,.104,0,1.421,2.32,1.426);
  panel(0,2.37,0,1.578,.104,1.583,trim);
  // The pressed roof follows the square fascia. A four-sided cylinder
  // starts on a corner, so turn it half a facet to seat all four eaves.
  W.put('white',new CylinderGeometry(.83,1.12,.164,4),W.at(x,y+2.556,z,pi/4),ivory);
  const face=W.buf('white',x,z),uv=[[0,0],[1,0],[1,1],[0,1]],seam=W.lin(trim);
  for(const [a,b] of [[1,0],[0,1],[-1,0],[0,-1]]){
    const p=(r,h,u)=>[x+a*r-b*u,y+h,z+b*r+a*u];
    for(let i=-3;i<=3;i++){
      const u=i*.163-.0105;
      face.quad(p(.792,2.479,u),p(.587,2.643,u),p(.587,2.643,u+.021),p(.792,2.479,u+.021),
        [.625*a,.781,.625*b],uv,seam);
    }
  }
  W.cyl('metal',x-.332,y+2.626,z,.073,.068,steel,8);
  W.cyl('white',x-.332,y+2.694,z,.061,.101,'#bd382a',8,.046);
  // Sliding sash and pressed lower panel facing the side crossing.
  for(const side of [-1,1]){
    const v=side*.723;
    panel(0,1.088,v,1.044,1.081,.041,'#45555a','metal');
    for(const u of [-.549,0,.549])panel(u,1.041,v,.051,1.17,.079);
    for(const h of [1.023,2.156])panel(0,h,v,1.18,.071,.077,trim);
    panel(0,.257,v,1.061,.618,.033,trim);
    panel(0,.302,v,1.006,.519,.047);
  }
  // Recessed door looks west. Keep the full footway in front of it.
  panel(-.73,.124,0,.049,2.149,1.074,trim);
  panel(-.76,.166,0,.055,2.066,.982);
  panel(-.799,1.127,0,.027,.894,.66,'#4c6766','metal');
  for(const h of [.273,1.08,2.016])panel(-.8,h,0,.033,.046,.792,trim);
  panel(-.832,1.055,-.405,.097,.05,.143,steel,'metal');
  W.solid(x,z,1.568,1.512);
  // Short chrome stool, with four legs and a low square stretcher.
  const a=x+.272,b=z-1.043,h=W.ground(a,b)+.093;
  const leg=new CylinderGeometry(.014,.014,.56,5,1,true);
  for(const u of [-1,1]){
    for(const v of [-1,1])W.put('metal',leg,W.at(a+u*.117,h+.199,b+v*.117),steel,true);
    W.box('metal',a+u*.117,h+.133,b,.022,.024,.266,steel);
    W.box('metal',a,h+.133,b+u*.117,.266,.024,.022,steel);
  }
  W.cyl('metal',a,h+.47,b,.195,.038,'#d9d8c6',12);
  W.solid(a,b,.31,.31);
  items.push({x:247.48,z:-584.297,k:5,s:1.43,c:[.221,.327,.111]});
  // Small laminated notice at the window. Its text is illegible.
  panel(-.266,1.848,-.757,.354,.192,.012,'#a6454d');
  const line=(u,h)=>[x+u,y+h,z-.767];
  for(const h of [1.89,1.926,1.962])
    face.quad(line(-.404,h),line(-.404,h+.01),line(-.127,h+.01),line(-.127,h),[0,0,-1],uv,W.lin(ivory));
}

// The returning bus at 06:14.43 looks east along 鸿福路. Its 30 plate
// faces drivers coming from the west, beyond the 学院路 corner kiosk.
function hongfuCorner(W){
  const r=W.roads[11];
  if(r?.n!=='鸿福路'||r.w!==9||r.one!==1||r.p[3]?.join()!=='240.4,-590.3'||
    r.p[4]?.join()!=='302.4,-591')return;
  const slope=.7/62,edge=x=>-585.8-(x-240.4)*slope;
  // Two clips under the existing trees. Keep the full width of the
  // pavement open in front and the school garage grilles visible above.
  for(const [a,b,offset,w,h,tint] of [[251.64,293.4,3.25,1.09,1.67,[.425,.647,.273]],
    [251.41,293.62,2.39,.597,.587,[.534,.791,.374]]]){
    clippedHedge(W,x=>edge(x)+offset,a,b,w,h,tint,-.08,true);
  }
  const centre=272.515;
  W.solid(centre,edge(centre)+2.94,42.21,1.7,Math.atan(slope));
  const x=257.31,z=edge(x)+2.051,y=W.ground(x,z),h=y+2.219,yaw=-pi/2-.133;
  W.cyl('metal',x,y-.09,z,.046,2.558,'#828c89',12);
  W.cyl('metal',x,y+.15,z,.077,.36,'#606965',12);
  const mount=d=>[x+d*Math.sin(yaw),h,z+d*Math.cos(yaw)];
  W.put('metal',new CylinderGeometry(.423,.423,.052,40),W.at(...mount(.098),yaw,pi/2),steel);
  for(const dy of [-.164,.164]){
    W.box('metal',x-.05,h+dy,z,.544,.043,.055,trim,yaw);
    W.cyl('metal',x,h+dy-.031,z,.061,.062,trim,10);
  }
  W.sign('',...mount(.128),yaw,.836,.836,{streetPlate:true,glow:.12,pixelsPerMetre:183,draw(g,w,h){
    g.scale(w/128,h/128);
    for(const [r,c] of [[64,'#edece5'],[62,'#b72a23'],[53,'#f9f7ed']]){
      g.beginPath();g.arc(64,64,r,0,2*pi);g.fillStyle=c;g.fill();
    }
    g.font='bold 71px Arial, sans-serif';g.textAlign='center';g.textBaseline='middle';
    g.fillStyle='#181a19';g.fillText('30',64,68);
  }});
  W.solid(x,z,.155,.155);
}

function mirror(W,x,z,ry){
  const y=W.ground(x,z),s=Math.sin(ry),c=Math.cos(ry);
  W.cyl('metal',x,y-.123,z,.041,2.31,teal,8);
  for(const [r,h,d,col] of [[.415,.073,.016,'#384845'],[.385,.059,.062,'#a9b9bb']])
    W.put('metal',new CylinderGeometry(r,r,h,20),W.at(x+s*d,y+2.122,z+c*d,ry,pi/2),col);
  W.solid(x,z,.091,.091);
}

function piers(W,x,z,west){
  const width=west?.464:.589,c=west?'#e5e4de':'#b0957c';
  const gap=west?3.174:3.253,dir=west?-1:1;
  for(const side of [-1,1]){
    const v=z+gap*side,y=W.ground(x,v);
    const post=(h,w,H,col)=>W.box('plain',x,y+h,v,w,H,w,col);
    post(-.172,width+.105,.426,c);
    post(.249,width,2.268,c);
    post(2.495,width+.079,.104,west?'#b8b8b5':'#866c5b');
    post(2.599,width+.157,.113,c);
    post(2.712,width+.071,.081,c);
    W.solid(x,v,width+.105,width+.105);
    if(!west){
      for(let j=0;j<6;j++)post(.437+j*.336,width+.009,.013,'#856e59');
    }
    W.box('metal',x-dir*(width/2+.05),y+1.816,v,.172,.197,.139,black);
    W.box('white',x-dir*(width/2+.095),y+1.844,v,.143,.131,.117,ivory);
    // Leaves in the open position. Ball heads and the crown rail are
    // visible on the white posts opposite 翠湖二十五路.
    const length=2.737,e=x+dir*(.018+length/2),V=v+side*.058;
    for(const h of [.279,1.789,1.988])
      W.box('metal',e,y+h,V,length,.052,.067,black);
    for(let j=0;j<17;j++){
      const X=x+dir*(.054+j*.167),H=1.775+.183*j/16;
      W.box('metal',X,y+.308,V,j%8?.026:.048,H,.045,black);
      if(west&&j%2===0)W.cyl('metal',X,y+.308+H,V,.043,.083,'#b6a266',6,.014);
    }
    W.solid(e,V,length,.09);
  }
}

function southSign(W,items){
  // The double lettering faces drivers turning from 学院路 into 豪景西路.
  const x=226.73,z=355.63,a=2.284,s=Math.sin(a),c=Math.cos(a);
  const y=W.ground(x,z);
  const panel=(h,w,H,d,v,col)=>W.box('plain',x+s*v,y+h,z+c*v,w,H,d,col,a);
  panel(-.524,4.216,1.462,.575,0,'#b6ab9c');
  panel(.91,4.407,1.785,.472,0,'#e1dbcf');
  panel(.963,4.281,1.671,.058,.246,'#f1ebdf');
  panel(2.695,4.474,.065,.526,0,'#cbc5b8');
  W.solid(x,z,4.451,.589,a);
  W.sign('◆ 湖畔豪庭',x+s*.29,y+2.043,z+c*.29,a,3.026,.467,
    {fg:'#35281f',serif:true,fill:.97,glow:.048,pixelsPerMetre:116});
  W.sign('LAKESIDE  POINT',x+s*.29,y+1.501,z+c*.29,a,2.884,.331,
    {fg:'#3a2f26',serif:true,fill:.95,glow:.048,pixelsPerMetre:116});
  // The wall rises out of a curved three-colour planting bed.
  for(let k=0;k<3;k++)for(let j=-5;j<=5;j++){
    const u=j*.57,v=.59+1.22*Math.cos(j*.284)+k*.701,X=x+c*u+s*v,Z=z-s*u+c*v;
    W.cyl('hedge',X,W.ground(X,Z)-.224,Z,.581,1.04-k*.191+.069*Math.cos(j*7.5),
      k===1?'#955a42':k?'#71a845':'#518743',7,.418);
  }
  for(let i=-1;i<=1;i+=2)items.push({x:x+2.87*i*c,z:z-2.87*i*s,k:1,s:.875,azimuth:2.31*i});
  const X=230.25,Z=354.27,Y=W.ground(X,Z);
  W.cyl('metal',X,Y-.11,Z,.044,2.511,teal,8);
  W.put('metal',new CylinderGeometry(.341,.341,.034,20),W.at(X,Y+2.181,Z-.035,0,pi/2),steel);
  W.sign('',X,Y+2.181,Z-.054,pi,.672,.672,{draw:speed20,pixelsPerMetre:166,streetPlate:true,glow:.076});
  W.solid(X,Z,.105,.105);
  W.cyl('metal',X,Y-.06,Z+.68,.102,.865,'#b93326',8);
  W.cyl('metal',X,Y+.805,Z+.68,.146,.148,'#c33928',8,.049);
  W.box('metal',X,Y+.542,Z+.68,.444,.145,.153,'#b53127');
  W.solid(X,Z+.68,.45,.23);
}

// The small white two-tier block at the end of the fifth villa row.
// Index the walls themselves, excluding the projecting roof lip and steps.
const face=226.41,north=271.02,south=293.913,width=10.674,door=291.83,height=7.636;
const westWall=face-width;
export const collegeBlockRing=[[westWall,north],[face,north],[face,south],[westWall,south]];
export const collegeBlockFits=({D,roads})=>!!(D?.academy&&D.equ&&roads?.length&&vergeFit(roads));
export function collegeBlockRoof(ground){
  return {p:collegeBlockRing,st:0,floors:2,name:'',
    lo:ground(westWall,south)-.241,top:ground(face,door)+.418+height+.117+.056};
}

// Flat brown louvres sit behind a light-coloured surround. Thin slats
// share a batch with the gate rails and require no extra textures.
function louvredBlock(W){
  const roof=collegeBlockRoof(W.ground);
  W.tops.push(roof);
  const x=face,n=north,s=south,w=width,z=door;
  const y=W.ground(x,z)+.418,h=height,b=roof.lo;
  const chalk='#e9e8e3',shade='#918e82',slat='#8b8379';
  const block=(u,H,v,a,B,d,c,m='metal')=>W.box(m,x+u,y+H,v,a,B,d,c);
  block(-w/2,b-y,(n+s)/2,w,h+y-b,s-n,chalk,'plain');
  W.solid(x-w/2,(n+s)/2,w,s-n);
  for(const [q,r] of [[h-.039,.119],[h+.08,.041]])
    block(-w/2,q,(n+s)/2,w+.136,r,s-n+.135,q<h?shade:ivory);
  block(-w/2,h+.117,(n+s)/2,w-.305,.056,s-n-.482,'#b3aea5','plain');
  for(const q of [1.109,2.66,5.06,6.611]){
    block(.016,q,(n+s)/2,.026,.017,s-n,shade);
    block(-w/2,q,s+.017,w,.017,.027,shade);
  }
  for(const v of [274.47,277.97,281.07,284.57,287.67,290.77])
    block(.02,.26,v,.013,h-.331,.013,'#b4afa6');
  function louvre(u,v,level,front){
    function face(side,dy,depth,length,height,thick,c){
      const p=front?[depth,side,thick,length]:[side,depth,length,thick];
      block(u+p[0],level+dy,v+p[1],p[2],height,p[3],c);
    }
    face(0,0,.029,3.08,1.546,.049,'#312f2d');
    face(0,1.53,.076,3.187,.052,.155,shade);
    for(let j=0;j<13;j++)face(0,.041+.113*j,.084,3.044,.056,.073,slat);
    for(const a of [-1.53,-.51,.51,1.53])face(a,0,.112,.046,1.548,.044,'#b1aa9f');
  }
  for(const q of [1.112,5.063]){
    for(const v of [276.05,282.62,289.12])louvre(0,v,q,true);
    for(const u of [-2.864,-7.781])louvre(u,s,q,false);
  }
  // Raised jambs, two steps cut into the sloping verge and split
  // grilles on the door. Reproduce the little stickers as colour only.
  block(.053,.011,z,.085,2.639,1.344,'#453e39');
  for(const v of [-.784,.784])block(.213,-.59,z+v,.454,3.241,.231,chalk,'plain');
  block(.213,2.649,z,.454,.124,1.804,chalk,'plain');
  for(const a of [0,1]){
    for(let j=0;j<10;j++)block(.112,.087+a*1.644+j*.083,z,.054,.038,1.305,'#aba39a');
    block(.592-a*.223,-.698,z,.418,.542+a*.154,1.321,'#a39988','plain');
  }
  block(.121,1.128,z,.03,.401,.351,ivory);
  for(const dy of [1.15,1.358])for(const v of [-.085,.085])
    block(.149,dy,z+v,.031,.102,.107,dy>1.3&&v<0?'#e7ba39':'#ba382c');
  block(.454,1.148,z-.79,.031,.253,.152,'#a22a21');
  block(.46,2.47,z-.79,.027,.142,.228,'#dda746');
  block(.155,1.119,z-.498,.118,.061,.227,steel);
  W.solid(x+.239,z,.498,1.782);
  const v=273.19;
  block(.159,1.702,v,.319,.953,1.313,'#89918f');
  for(const d of [-.178,.178])W.cyl('metal',x+.191,y+2.608,v+d,.066,2.619,steel,6);
  for(const [a,c] of [[n+.212,z-1.191],[z+1.078,s+.125]]){
    clippedHedge(W,()=>x+.677,a,c,.824,.83,[.591,.817,.467]);
  }
}

function southernVerge(W,items){
  louvredBlock(W);
  // Continue the existing clipped beds from 23. Keep the paths to the
  // apartment wings and the street plates outside the planted strips.
  for(const [x,a,b,w,h] of [[230.53,281.54,290.697,.85,.591],[230.53,293.165,304.02,.85,.591],[245.59,281.54,292.39,.44,.575],
    [230.119,314.2,345.04,1.197,.796],[246.29,302.12,325.8,1.103,.549],
    [246.59,334.27,357.26,1.109,.62]]){
    clippedHedge(W,()=>x,a,b,w,h,[.588,.858,.418]);
    vergeSprays(W,x,a,b,w,h,x<238?1:-1);
    W.solid(x,(a+b)/2,w,b-a);
    const X=x<238?x-1.071:x+.127;
    for(let k=0;k<Math.floor((b-a)/5.34);k++){
      const z=a+1.869+5.733*k;
      items.push({x:X,z,k:1,s:.949+.108*Math.sin(z),azimuth:z*.297});
    }
  }
  // The low pale wall and vine-covered bars wrap the angled flats.
  for(let j=0;j<10;j++){
    const z=315.658+j*3,x=228.56,y=W.ground(x,z);
    W.box('plain',x,y-.346,z,.243,1.606,3.012,'#d8d4c9');
    W.box('metal',x,y+1.26,z,.078,.881,3.015,'#465344');
    W.box('metal',x,y+.938,z,.108,1.352,.112,black);
  }
  clippedHedge(W,()=>228.688,314.149,344.105,.57,2.32,[.432,.788,.321],1.928);
  W.solid(228.56,329.12,.262,29.978);
  piers(W,228.37,309.474,true);
  piers(W,247.591,329.921,false);
  discs(W,230.20,305.12,1);
  for(let i=0;i<2;i++)kerbBin(W,230.82,304.13+i*.583,i===1);
  for(const z of [306.38,312.62,321.63,333.04,345.35]){
    const x=231.46,y=W.ground(x,z)+.074;
    W.cyl('metal',x,y-.074,z,.128,.134,black,6);
    for(let j=0;j<4;j++)W.cyl('metal',x,y+.054+j*.159,z,.053,.159,j%2?black:'#eca030',7);
    W.solid(x,z,.219,.219);
  }
  mirror(W,245.607,349.32,-1.632);
  southSign(W,items);
}

export function collegeVerges(W){
  if(!collegeBlockFits(W))return [];
  const items=parallelRows(W.roads[192]);
  for(const [x,z,s,c] of laneScooters)items.push({x,z,s,c:W.lin(c),k:5});
  // A red scooter by the hedge and a dark one slightly farther in.
  items.push({x:247.72,z:-351.18,k:5,s:1.48,c:W.lin('#9d2937')},
    {x:248.34,z:-350.22,k:5,s:1.65,c:W.lin('#242930')});
  // Lower foliage at the foot of the clipped runs beside the garage.
  // Stop short of the opening aligned with 十八街.
  if(!edges(W.roads))for(const [a,b] of [[-578.9,-541.1],[-513.9,-404.4]]){
    for(let z=a;z<b;z+=9){
      const x=231.95-.4*(z+590.3)/194.5;
      vergeSprays(W,x,z,Math.min(b,z+9),.51,.513,1);
    }
  }
  crossingKiosk(W,items);
  hongfuCorner(W);
  hongfuShelter(W,items);
  southernVerge(W,items);
  return items;
}
