// Clifford bilingual elementary AI classes. The activity and kit photos
// show the lobed desks, tablet stands, practice mats and tracked robot cart.
import {sockets,switches} from './school-room-fittings.js';
import {roomShell,pi,ink,steel,trim,pearl,paint} from './school-fittings.js';
import {blueCurtain} from './school-secondary.js';
import {projectBike,projectDisplay} from './school-project-bike.js';

export const roboticsViews=[
  [2.78,1.58,4.92,-28,-18,60],[.007,1.528,2.79,0,-31,58],
  [2.967,1.213,3.982,-40,-31,42],[-3.27,1.55,4.78,35,-12,64],
  [-.625,1.28,5.441,-131,-17,58],[3.542,1.68,8.594,-27,-9,66]
];
const azure='#145691',black='#1c252e',alloy='#adbac1',lime='#bed56d';
const tint=['#cde09c','#cbdc9a','#c5df99','#cbe19c'];

function materials(W){
  const {art}=W;
  art('course',512,416,(g,w,h)=>{
    g.fillStyle='#cab085';g.fillRect(0,0,w,h);
    g.fillStyle=black;g.beginPath();g.roundRect(16,3,469,410,22);g.fill();
    g.fillStyle=pearl;g.beginPath();g.roundRect(26,10,450,396,15);g.fill();
    g.beginPath();g.moveTo(241,69);
    g.bezierCurveTo(414,69,455,294,320,290);
    g.bezierCurveTo(232,287,239,361,159,354);
    g.bezierCurveTo(16,344,60,64,241,69);
    g.strokeStyle='#22252a';g.lineWidth=11;g.stroke();
    g.fillStyle=ink;g.font='bold 18px sans-serif';g.fillText('循迹练习',47,37);g.fillText('LINE   01',374,389);
    for(let j=0;j<3;j++)for(let i=0;i<9;i++)if((i+j)%2)g.fillRect(51+7*i,43+j*7,7,7);
  });
  art('tablet',256,192,(g,w,h)=>{
    g.fillStyle='#7dc7e0';g.fillRect(0,0,w,h);
    g.fillStyle='#1c4675';g.fillRect(0,0,w,22);
    for(let i=0;i<12;i++){
      const x=16+59*(i%4),y=34+49*Math.floor(i/4);
      g.fillStyle=paint[i%8];g.beginPath();g.roundRect(x,y,44,34,7);g.fill();
      g.fillStyle=pearl;g.font='bold 22px sans-serif';
      g.fillText(['↑','→','↻','↓','+','×'][i%6],x+14,y+23);
    }
  },true);
  for(const syllabus of [true,false])art(syllabus?'programme':'history',596,264,(g,w,h)=>{
    g.scale(w/768,h/304);
    const grad=g.createLinearGradient(0,0,768,304);
    grad.addColorStop(0,'#172d5b');grad.addColorStop(1,'#3b4971');
    g.fillStyle=grad;g.fillRect(0,0,768,304);
    g.font='bold 26px sans-serif';g.fillStyle='#91daaf';
    [...(syllabus?'课程设置':'学校人工智能')].forEach((c,i)=>g.fillText(c,20,46+i*(syllabus?60:43)));
    const items=syllabus?['人工智能','创客与编程','机器人与编程','算法与编程','实践与探索','设计与展示']:['科学','技术','工程','艺术','数学','合作'];
    for(let i=0;i<6;i++){
      const x=94+335*(i%2),y=43+91*Math.floor(i/2);
      g.fillStyle='#cceec2';g.font='bold 22px sans-serif';g.fillText(items[i],x,y);
      g.fillStyle='#8ab9c0';
      if(syllabus){
        for(let j=0;j<4;j++){
          g.fillRect(x,y+9+j*11,(j===3?109:261)+(i*j*7)%33,2);
          g.fillRect(x,y+12+j*11,(j===3?74:236)+(i*j*13)%46,1);
        }
      }else{
        g.strokeStyle='#56afb9';g.lineWidth=3;
        for(let j=0;j<4;j++){
          g.beginPath();g.arc(x+21+j*65,y+31,15,0,2*pi);g.stroke();
          if(j<3)g.fillRect(x+36+j*65,y+30,34,3);
          g.fillStyle=paint[(j+i)%8];g.fillRect(x+14+j*65,y+24,14,14);
        }
      }
    }
  });
  art('sensor',256,96,(g,w,h)=>{
    g.fillStyle='#7a8991';g.fillRect(0,0,w,h);
    for(const x of [33,95]){
      for(const [r,c] of [[30,'#4c5460'],[27,'#eeeeec'],[22,'#96958e'],[19,black],[10,'#384651']]){
        g.fillStyle=c;g.beginPath();g.arc(x,32,r,0,pi*2);g.fill();
      }
      g.fillStyle='#def6ff';g.beginPath();g.arc(x-7,25,3,0,pi*2);g.fill();
    }
    // The trolley close-up shows a dark inner belt, small hubs, a
    // silver side inset and a paper inventory tag on the blue casing.
    g.fillStyle=black;g.fillRect(129,0,86,35);
    g.fillStyle=azure;g.fillRect(141,11,60,13);
    for(const x of [145,198])for(const [r,c] of [[8,steel],[4,ink]]){
      g.beginPath();g.arc(x,17,r,0,2*pi);g.fillStyle=c;g.fill();
    }
    g.fillStyle='#e2dacc';g.fillRect(148,43,49,37);
    g.strokeStyle='#c36959';g.lineWidth=3;g.strokeRect(151,46,43,31);
    g.fillStyle='#b76d5d';for(let j=0;j<3;j++)g.fillRect(159,53+6*j,26-j*3,2);
    g.fillStyle=pearl;g.fillRect(0,65,128,31);
    for(let j=0;j<11;j++){
      g.fillStyle=ink;g.fillRect(4+11*j,65,2.5,31);
      g.fillStyle='#b5bbc1';g.fillRect(7+11*j,65,1,31);
    }
    // Silver surround and dark centre of the low front fitting.
    g.fillStyle=steel;g.fillRect(130,82,83,14);
    g.fillStyle=ink;g.fillRect(147,84,49,10);
    // Stacked equipment visible through upright frosted cases.
    g.fillStyle='#d6d8dc';g.fillRect(216,0,40,96);
    for(let i=0;i<2;i++){
      g.fillStyle='#959faf';g.beginPath();g.roundRect(219+i*19,5,15,85,6);g.fill();
      for(const y of [18,78]){
        g.fillStyle='#788697';g.beginPath();g.arc(226+i*19,y,6,0,2*pi);g.fill();
      }
    }
    for(const u of [219,223,246,250]){
      g.fillStyle='#fbfdff46';g.fillRect(u,0,3,96);
    }
  });
}

const tex=(x,y)=>[x/256,1-y/96];
const crop=(x,y,w,h)=>[tex(x,y+h),tex(x+w,y+h),tex(x+w,y),tex(x,y)];

// One closed belt per side. Lay the dark cleats along the entire wrap.
// Each side plate shares ring vertices instead of overlapping boxes.
function tread(W,point,u,tall,c,s){
  const B=W.buf('sensor'),body=W.lin(tall?pearl:'#41464d'),rim=W.lin(pearl);
  const edge=[];
  for(const k of [-1,1])for(let i=0;i<=4;i++){
    const a=i*pi/4;
    edge.push([.035-.031*k*Math.cos(a),k*(.057+.031*Math.sin(a))]);
  }
  for(const j of [-1,1]){
    const start=B.nv;
    for(const [y,z] of edge){
      const p=point(u+j*.015,y,z);
      B.v(p.x,p.y,p.z,c*j,0,-s*j,...tex(172+455*z,17-475*(y-.035)),...rim);
      // The ring runs clockwise from +X. Reverse the outer fan so
      // both embossed side plates face out, including on turned kits.
      if(B.nv-start>2){
        if(j<0)B.tri(start,B.nv-2,B.nv-1);
        else B.tri(start,B.nv-1,B.nv-2);
      }
    }
  }
  for(let i=0;i<edge.length;i++){
    const a=edge[i],d=edge[(i+1)%edge.length];
    const y=d[1]-a[1],z=a[0]-d[0],r=Math.hypot(y,z);
    const p=(j,[h,b])=>point(u+j*.015,h,b).toArray();
    // Two cleats per curved facet approach the spacing on the flats.
    const t=i%5;
    B.quad(p(1,a),p(1,d),p(-1,d),p(-1,a),[-s*z/r,-y/r,-c*z/r],
      t===4?crop(2,67,121,27):crop(2+t*22,67,22,27),body);
  }
}

function robot(W,x,y,z,tall,heading=0){
  const c=Math.cos(heading),s=Math.sin(heading);
  const point=(a,b,d)=>W.V(x+c*a+s*d,y+b,z-s*a+c*d);
  const part=(a,b,d,w,h,l,col,rx=0)=>W.box('plain',...point(a,b,d).toArray(),w,h,l,col,heading,rx);
  part(0,.024,0,.13,.037,.167,azure);
  part(0,.056,-.019,.106,.018,.138,'#183453');
  const h=tall||.071;
  if(tall){
    W.plane('sensor',x+.037,y+.075,z+.021,.028,.026,pearl,crop(148,43,49,37));
    W.panel('sensor',x,y+.026,z+.084,.061,.014,0,pearl,crop(131,83,81,12));
  }
  for(const sign of [-1,1]){
    tread(W,point,sign*.078,tall,c,s);
    const cable=tall?
      [point(.009*sign,.075,.016),point(.034*sign,.099,.089),
        point(.032*sign,h-.026,.087),point(.026*sign,h+.002,.069)]:
      [point(.035*sign,.076,-.049),point(.042*sign,.104,-.012),
        point(.029*sign,.104,.042),point(.026*sign,.074,.069)];
    for(let i=1;i<cable.length;i++)W.beam('plain',cable[i-1],cable[i],.0035,.0035,sign>0?trim:ink,true);
    part(.026*sign,.074,-.022,.017,.009,.036,alloy);
    part(.034*sign,.073,-.064,.014,.024,.012,azure);
    if(tall)W.beam('plain',point(.019*sign,.058,.054),point(.019*sign,h+.021,.068),.009,.021,alloy,true);
  }
  if(!tall)part(0,.058,.054,.045,h-.037,.023,azure);
  part(0,h,.068,.072,.038,.022,azure);
  // The blue carrier and the sensor panel close both ends of the housing.
  W.box('plain',...point(0,h+.001,.084).toArray(),.069,.034,.022,steel,heading,0,0,true);
  W.panel('sensor',...point(0,h+.001,.095).toArray(),.069,.034,heading,pearl,crop(1,1,126,62));
  part(0,.079,-.012,.027,.006,.027,black);
}

function cart(W,shadow){
  const {box}=W;
  const m=(...a)=>box('metal',...a),Z=1.38;
  shadow(0,Z,1.02,.465,.58);
  for(const x of [-.495,.495])for(const z of [Z-.226,Z+.226]){
    m(x,.049,z,.031,1.143,.031,steel);
    m(x,.008,z,.034,.076,.062,black);
    m(x,.036,z,.042,.021,.022,alloy);
    m(x,1.189,z,.029,.01,.03,ink);
  }
  for(let i=0;i<4;i++){
    const y=.089+i*.323;
    m(0,y,Z,1.012,.028,.466,alloy);
    m(0,y,Z+.234,.976,.041,.015,'#9ba4a7');
    for(const s of [-1,1])m(.497*s,y+.018,Z,.024,.051,.438,steel);
    if(i<2){
      for(let j=0;j<9;j++){
        const x=.099*(j-4);
        box('plain',x,y+.029,Z,.094,.271,.377,j%2?'#bcc7cf':'#d2d6d5');
        W.panel('sensor',x,y+.032,Z+.19,.091,.264,0,(i+j)%4?pearl:'#a9b5c0',crop(217,1,38,94));
      }
    }else for(let j=0;j<4;j++)for(const s of [-1,1])
      robot(W,(j-1.5)*.224,y+.03,Z+s*.112,s===1?.121:.163);
  }
}

function tablet(W,x,z,reverse){
  const {box,plane}=W;
  box('plain',x,.763,z,.236,.021,.171,reverse?pearl:ink);
  if(!reverse)plane('tablet',x,.786,z,.216,.148);
  else{
    box('plain',x,.863,z-.017,.239,.013,.164,steel,0,1.155);
    box('plain',x,.852,z-.012,.227,.016,.142,black,0,1.155);
    box('plain',x,.795,z+.019,.141,.032,.126,pearl,0,-1.14);
  }
}

// The green top is divided into four quadrants. End notches mark the
// chair bays. Pale cable/storage pedestals alternate with chrome sled legs.
function station(W,shadow,x,z,index){
  const {box,plane}=W;
  const p=(...a)=>box('plain',...a);
  shadow(x,z,1.84,1.83,.2);
  for(let j=0;j<4;j++){
    const a=j*pi/2,u=Math.sin(a),v=Math.cos(a);
    const q=(b,h,d,w,y,l,col,m='plain')=>box(m,x+v*b+u*d,h,z+v*d-u*b,w,y,l,col,a);
    // A single fan per quarter follows the shallow cut-outs in the
    // photographed desktop. No overhanging cap pieces at the corners.
    const outline=[[0,.902],[.28,.902],[.32,.921],[.35,1.007],[.402,1.044],[.85,1.044],
      [.96,1.012],[1.012,.96],[1.044,.85],[1.044,.402],[1.007,.35],[.921,.32],[.902,.28],[.902,0]];
    const mesh=W.buf('plain'),col=W.lin(tint[(j+index)%4]);
    const centre=mesh.v(x,.759,z,0,1,0,0,0,...col);
    const underside=mesh.v(x,.729,z,0,-1,0,0,0,...col);
    const ring=outline.map(([b,d])=>[x+v*b+u*d,z+v*d-u*b]);
    const face=ring.map(([a,b])=>mesh.v(a,.759,b,0,1,0,0,0,...col));
    const bottom=ring.map(([a,b])=>mesh.v(a,.729,b,0,-1,0,0,0,...col));
    for(let i=1;i<ring.length;i++){
      const [A,B]=ring[i-1],[C,D]=ring[i],n=Math.hypot(A-C,B-D);
      mesh.tri(centre,face[i-1],face[i],underside,bottom[i],bottom[i-1]);
      mesh.quad([A,.729,B],[C,.729,D],[C,.759,D],[A,.759,B],[(B-D)/n,0,(C-A)/n],[[0,0],[1,0],[1,1],[0,1]],col);
    }
    q(.705,0,.705,.39,.73,.398,'#aed055');
    // The far workstation shows a shelf below the top and a low
    // footrest. Both span the gap between adjacent drawer pedestals.
    for(const [y,d,h,w] of [[.022,.611,.658,.034],[.574,.715,.026,.202],[.128,.68,.023,.135]])
      box('plain',x+u*d,y,z+v*d,w,h,1.05,'#bedb70',a+pi/2,0,0,true);
    // Two shallow drawers above a deeper one, with small lime pulls.
    for(const [y,h] of [[.062,.296],[.365,.174],[.546,.174]]){
      q(.705,y,.915,.378,h,.025,lime);
      const X=x+v*.705,Z=z-u*.705;
      W.panel('plain',X+u*.93,y+h*.54,Z+v*.93,.079,.022,a,'#91a546');
      W.panel('plain',X+u*.932,y+h*.54+.009,Z+v*.932,.079,.014,a,'#d3e788');
    }
    const d=1.042+.046*Math.sin(index+j);
    shadow(x+u*d,z+v*d,.439,.387,.49);
    for(const s of [-1,1]){
      q(.206*s,.004,d,.023,.021,.466,alloy,'metal');
      q(.206*s,.012,d-.218,.023,.41,.025,alloy,'metal');
      q(.206*s,.397,d,.023,.026,.431,alloy,'metal');
      q(.206*s,.396,d+.212,.022,.45,.022,alloy,'metal');
    }
    q(0,.421,d,.387,.04,.387,black);
    q(0,.654,d+.219,.395,.192,.044,'#a5cc40');
    q(0,.61,d+.216,.414,.017,.022,alloy,'metal');
  }
  // Keep the demonstration course on the fourth station. Slide it to
  // the back corner to leave room for the angled presentation stand.
  const X=index===3?x-.475:x,Z=z+(index===3?.491:index%2?-.157:.047);
  p(X,.759,Z,.784,.01,.644,'#ae916c');
  plane('course',X,.77,Z,.785,.643);
  if(index===0||index===2){
    robot(W,x+.123,.771,Z-.231,false,pi/2);
    robot(W,x+.491,.759,Z+.039,false,pi/2);
    tablet(W,x-.603,Z-.221,true);
    tablet(W,x+.64,Z-.41,false);
    p(x+.622,.76,Z+.504,.236,.018,.164,pearl);
    p(x+.622,.769,Z+.57,.236,.113,.014,trim);
    p(x+.622,.769,Z+.452,.236,.044,.014,trim);
  }else{
    if(index===3)projectBike(W,x+.025,z-.238);
    tablet(W,index===3?x-.67:x-.59,index===3?z-.365:Z+.181,false);
    robot(W,X-.311,.77,Z-.011,false,0);
    p(x+.61,.763,Z,.247,.047,.166,pearl);
    for(let j=0;j<3;j++)p(x+.537+j*.076,.809,Z,.037,.029,.126,paint[2+j]);
  }
}

export function makeRobotics(W){
  // Plates by the door, at inferred heights.
  switches(W,-4.8,2.54,Math.PI/2,3);
  sockets(W,-4.8,2.54,Math.PI/2,2);
  const {block:p,shadow}=roomShell(W,9.6,9.6,3.68,{doorway:{z:1.38,width:1.76,height:2.46}});
  materials(W);
  for(const z of [2.08,6.944])blueCurtain(W,4.444,z,3.116,'#9c9b8b');
  for(const s of [-1,1]){
    p(1.891*s,.974,.028,3.613,1.69,.052,pearl);
    W.panel(s>0?'programme':'history',1.891*s,1.01,.059,3.53,1.611);
  }
  // Rolling equipment trays along the unobserved side of the room.
  for(const z of [4.038,6.469,8.554]){
    p(-4.49,.01,z,.467,1.966,1.96,trim);
    if(z===8.554)projectDisplay(W,z);
    for(let i=0;i<(z===8.554?3:5);i++)for(let j=0;j<5;j++){
      const y=.123+i*.358,v=z+(j-2)*.379;
      p(-4.223,y,v,.26,.308,.353,['#387e8d','#3868a4','#d7bd83'][(i+j)%3]);
      W.panel('plain',-4.091,y+.143,v,.104,.069,pi/2,pearl);
      p(-4.073,y+.243,v,.077,.026,.237,steel);
    }
  }
  cart(W,shadow);
  for(let i=0;i<4;i++)station(W,shadow,i%2?-2.097:2.097,i<2?3.318:7.022,i);
  // A sequence of marker paths for the reverse teaching wall.
  W.art('chalk',384,128,(g,w,h)=>{
    g.fillStyle='#355553';g.fillRect(0,0,w,h);
    g.fillStyle='#efeccc';g.font='bold 16px sans-serif';g.fillText('循迹',18,27);
    for(let i=0;i<3;i++){
      const x=72+i*121;
      g.strokeStyle='#dfebd9';g.lineWidth=4;
      g.beginPath();g.moveTo(x,121);g.lineTo(x,74);g.quadraticCurveTo(x,45,x+(i-1)*43,22);g.stroke();
      g.fillStyle='#98d4d1';g.fillRect(x-21,79,42,22);
      g.fillStyle='#e6b959';g.fillRect(x-16,83,32,6);
    }
  });
  W.panel('chalk',-.131,1.065,9.481,4.601,1.303,pi);
  p(-.131,1.04,9.551,4.711,1.357,.073,steel);
  p(-.131,1.06,9.504,4.639,1.324,.029,'#355553');
  p(-.131,1.013,9.453,4.72,.048,.115,trim);
  for(let i=0;i<3;i++)p(.23+i*.19,1.062,9.437,.121,.018,.016,paint[i]);
}

export function roboticsWayBack({x,z}){
  // Pass the trolley on the door side. From the far wall, cross
  // in front of it. From the middle aisle, go behind it instead.
  if(z<.89&&x>-.94)return [-1.26,z];
  if(z<1.84){
    if(x< -4.35&&z<.9)return [-4.2,z];
    if(Math.abs(x)<.8)return [Math.sign(x),z];
    if(x>0)return [Math.max(.89,Math.min(x,4.05)),.63];
    if(z<.96||z>1.54)return [x,1.28];
    return;
  }
  if(z<2.01){
    if(x< -1.03||x>2)return [x,1.43];
    if(z<1.91)return [x,1.97];
    return [-1.24,z];
  }
  // Chair backs narrow all three long aisles. Centre on a lane
  // before approaching a table, and use the two clear cross aisles.
  const a=Math.abs(x);
  if(x< -4.35)return [-3.72,z];
  if(z>9.08)return [x,8.88];
  if(a>.18&&(z>8.68||z>4.91&&z<5.45))return [0,z];
  const lane=a<2?0:x<0?-3.707:3.91;
  if(Math.abs(x-lane)>.065)return [lane,z];
  return [x,lane?1.39:1.97];
}
