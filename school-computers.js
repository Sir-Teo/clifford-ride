// Bilingual elementary computer room. Inward-facing LCDs on individual
// pale desks, vents in the side units and headsets on the tables.
import {sockets,switches} from './school-room-fittings.js';
import {roomShell,pearl,steel,ink,pi,trim} from './school-fittings.js';

export const computerViews=[
  [-4.29,1.61,1.29,122,-13,63],[.23,1.38,7.93,22,-12,61],
  [1.47,1.01,4.26,348,-8,51],[4.31,1.48,6.99,307,-10,58],
  [2.384,1.102,2.469,19,-17,42],[-.09,1.638,7.681,-29,-8,59]
];
export function makeComputers(W){
  // Plates by the door, at inferred heights.
  switches(W,-4.8,2.54,Math.PI/2,3);
  sockets(W,-4.8,2.54,Math.PI/2,2);
  const {art,beam,V,cyl,panel,plane}=W;
  const {block:b,shadow}=roomShell(W,9.6,8.7,3.48,{shades:true,doorway:{z:1.38,width:1.76,height:2.46}});
  computerLesson(W,b);
  const pc='#272e33',desk='#dde2dc',edge='#a4b3ab';
  art('screen',384,224,(g,w,h)=>{
    const sky=g.createLinearGradient(0,0,w,h);sky.addColorStop(0,'#1d485e');sky.addColorStop(1,'#298583');
    g.fillStyle=sky;g.fillRect(0,0,w,h);
    g.fillStyle='#f1f3ec';g.fillRect(44,22,311,177);
    g.fillStyle='#bcdfdb';g.fillRect(44,22,311,18);
    g.fillStyle='#d5e5e3';g.fillRect(44,40,51,159);
    g.font='bold 14px sans-serif';g.fillStyle='#274152';g.fillText('Clifford School',109,64);
    for(let i=0;i<5;i++){
      g.fillStyle=['#5684af','#d09259','#609775','#b3554c','#7c627e'][i];
      g.fillRect(113+i*43,163-i*16,24,i*16+11);g.fillRect(9,9+28*i,17,19);
    }
    g.fillStyle='#323b43';g.fillRect(0,h-13,w,13);
    for(let i=0;i<6;i++){g.fillStyle='#88b7bb';g.fillRect(8+i*21,214,14,7)}
  },true);
  art('keys',320,112,(g,w,h)=>{
    g.fillStyle=pc;g.fillRect(0,0,w,h);
    g.fillStyle='#61646b';
    for(let i=0;i<15;i++)for(let j=0;j<5;j++){
      if(j===4&&i>3&&i<10)continue;
      g.fillRect(i*18+7,6+j*21,j===4&&i===3?123:15,16);
    }
    // The monitor backs show a grey inventory plate with a pale band.
    // Pack this and the grille above the earcup ring in the margin.
    g.fillStyle=ink;g.fillRect(280,0,40,35);
    g.fillStyle=pc;
    for(let i=0;i<6;i++)g.fillRect(284+6*i,3,4,1);
    g.fillStyle='#687178';g.fillRect(293,8,14,19);
    g.fillStyle=steel;
    for(const y of [10,21,24])g.fillRect(295,y,10,1);
    g.fillStyle=trim;g.fillRect(296,14,9,3);
    g.beginPath();g.arc(300,56,11,0,2*pi);
    g.lineWidth=6;g.strokeStyle='#abc578';g.stroke();
    // The lower margin holds the paired louvres and narrow pull.
    g.fillStyle=desk;g.fillRect(280,72,40,40);
    g.fillStyle='#96a39f';
    for(const u of [288,303])for(let y=77;y<108;y+=3)g.fillRect(u,y,12,1);
    g.fillStyle=ink;g.fillRect(284,80,2,8);
  });
  const back=[[.88125,80/112],[.99375,80/112],[.99375,110/112],[.88125,110/112]];
  const vents=[[.88125,2/112],[.99375,2/112],[.99375,38/112],[.88125,38/112]];
  const keyboard=[[0,0],[.875,0],[.875,1],[0,1]];
  const ring=[[.8875,5/14],[.9875,5/14],[.9875,9/14],[.8875,9/14]];
  for(const row of [0,1,2,3]){
    const z=2+row*1.5;
    for(const s of [-1,1])for(let j=0;j<4;j++){
      const x=s*(.956+.847*j);
      shadow(x,z,.811,.606);
      const open=row===0&&s>0;
      b(x,.687,z,.834,.046,.664,open?'#d59f61':desk);
      b(x,.657,z+.313,.82,.04,.035,edge);
      // The class photo shows daylight above the lower crosspiece.
      // The open ends of both rails sit inside the side supports.
      for(const [y,h] of [[.157,.185],[.591,.104]])
        b(x-.067,y,z-.252,.061,h,.563,desk,pi/2,0,0,true);
      b(x-.372,0,z,.066,.698,.577,desk);
      b(x+.306,0,z,.204,.694,.577,desk);
      b(x+.308,.125,z+.294,.161,.415,.028,'#394149');
      panel('plain',x+.308,.472,z+.31,.105,.019,0,steel);
      panel('keys',x+.306,.137,z-.291,.196,.424,pi,pearl,vents);
      // A tapered pedestal, foot, separate monitor lip and asset label.
      const Z=z-.122;
      if(open)foldingConsole(W,b,x,Z);
      else{
        b(x,.736,Z,.247,.019,.17,pc);
        b(x,.748,Z-.047,.069,.206,.061,pc);
        b(x,.869,Z,.472,.305,.044,pc);
        b(x,.917,Z-.036,.293,.195,.045,ink);
        panel('keys',x,.932,Z-.061,.253,.16,pi,pearl,back);
        panel('plain',x,1.128,Z-.024,.068,.021,pi,steel);
        panel(row===2&&j%2?'maze':(row+j)%3===1?'logic':'screen',x,.893,Z+.024,.433,.258);
        panel('glow',x+.202,.879,Z+.026,.012,.007,0,'#71ddba');
        // A cable from the back of each panel to the round desktop grommet.
        cyl('plain',x-.105,.733,Z-.123,.024,.005,pc,8,.024,2);
        const cable=[V(x-.069,.928,Z-.058),V(x-.087,.806,Z-.123),
          V(x-.119,.743,Z-.149),V(x-.105,.737,Z-.123)];
        for(let k=1;k<cable.length;k++)beam('plain',cable[k-1],cable[k],.006,.006,pc,true);
        panel('plain',x-.069,.918,Z-.062,.031,.024,pi,'#31547a');
      }
      b(x-.03,.734,z+.105,.351,.018,.121,pc);
      plane('keys',x-.03,.754,z+.105,.343,.118,'#ffffff',keyboard);
      b(x+.251,.734,z+.142,.154,.006,.19,'#5b6b76');
      b(x+.25,.74,z+.139,.055,.022,.087,pc);
      for(const k of [-1,1])b(x+.25+k*.013,.76,z+.119,.024,.009,.045,ink,0,-.132);
      b(x+.25,.761,z+.158,.047,.008,.032,ink);
      b(x+.25,.768,z+.117,.006,.006,.011,steel);
      beam('plain',V(x+.25,.757,z+.101),V(x+.271,.753,z-.035),.006,.006,ink,true);
      // Pale earcup rings and boom microphones in the elementary
      // gallery. The headband joins the cups under their outer edges.
      if(!open&&(j+row)%3!==1){
        const X=x-.295;
        for(let k=0;k<8;k++){
          const p=i=>V(X+.072*Math.cos(i*pi/8),.749,z-.087*Math.sin(i*pi/8));
          beam('plain',p(k),p(k+1),.013,.018,pc,true);
        }
        for(const a of [-1,1]){
          cyl('plain',X+a*.067,.734,z,.032,.043,pc,8,.027,2);
          plane('keys',X+a*.067,.778,z,.035,.035,'#ffffff',ring);
        }
        const mic=V(X-.036,.743,z+.081);
        beam('plain',V(X+.067,.758,z+.01),mic,.006,.006,pc,true);
        b(mic.x,.735,mic.z,.033,.016,.017,pc,.43);
      }
      const v=z+.661+.047*Math.sin(j*7+row);
      shadow(x,v,.409,.401);
      b(x,.399,v,.416,.05,.402,edge);
      b(x,.598,v+.174,.421,.229,.052,desk);
      for(const t of [-1,1])panel('plain',x+t*.145,.66,v+.202,.009,.108,0,edge);
      for(const a of [-1,1]){
        // The ends of the posts terminate in the chair or on the floor.
        b(x+a*.156,.188,v-.162,.034,.035,.411,steel,0,pi/2,0,true);
        b(x+a*.156,.34,v+.167,.034,.035,.715,steel,0,pi/2,0,true);
      }
    }
  }
  b(0,1.04,.072,5.218,1.407,.108,steel);
  b(0,1.08,.132,5.135,1.323,.035,'#e1ebe9');
  b(0,1.03,.181,5.15,.054,.125,edge);
  b(0,1.38,8.63,5.282,1.112,.097,steel);
  b(0,1.416,8.547,5.201,1.034,.084,'#dfeae8');
  b(-3.56,0,8.321,1.019,2.235,.605,trim);
  for(const s of [-1,1]){
    b(-3.56+s*.244,1.131,8.012,.456,1.071,.037,'#9faeaa');
    b(-3.56+s*.244,.06,8.012,.457,1.026,.037,pearl);
    b(-3.56+s*.06,.871,7.962,.022,.143,.063,ink);
  }
}

// The International School Showcase shows a hinged panel set into a
// honey-coloured worktop. Keep one demonstration row and the bilingual
// programme's free-standing monitors in the rest of the room.
export function foldingConsole(W,b,x,z,screen='maze'){
  const alloy='#d2d4ce',graphite='#353744';
  b(x,.733,z,.609,.009,.349,alloy);
  b(x,.741,z,.461,.006,.269,'#6a7475');
  for(const s of [-1,1]){
    b(x+s*.277,.743,z-.002,.057,.029,.329,alloy);
    b(x+s*.257,.743,z-.029,.027,.107,.031,steel,.01,0,s*.029);
    b(x+s*.254,.755,z-.018,.044,.057,.045,graphite);
    b(x+s*.276,.797,z-.041,.034,.027,.059,steel,0,.29);
    W.cyl('plain',x+s*.276,.773,z+.118,.012,.002,ink,8);
  }
  b(x,.75,z-.078,.575,.333,.023,alloy,0,-.192);
  b(x,.772,z-.049,.489,.289,.049,graphite,0,-.192);
  b(x,1.075,z-.102,.056,.011,.025,ink,0,-.192);
  b(x,1.087,z-.107,.067,.007,.021,steel,0,-.192);
  // The face follows the same rake as the monitor and its back plate.
  const a=.192,c=Math.cos(a),s=Math.sin(a);
  const p=(u,v)=>[x+u,.917+c*v+s*.026,z-.049-s*v+c*.026];
  W.buf(screen).quad(p(-.224,-.125),p(.224,-.125),p(.224,.125),p(-.224,.125),
    [0,s,c],[[0,0],[1,0],[1,1],[0,1]],W.lin(pearl));
  b(x,.741,z+.159,.49,.033,.019,alloy);
  for(const t of [-1,1])W.beam('plain',W.V(x+.196*t,.78,z+.018),W.V(x+.138*t,.747,z+.109),.005,.005,ink);
}

export function computerLesson(W,b,{height=3.48,depth=8.7,stationery}={}){
  const {art,panel}=W;
  const blue='#365cbd',green='#29966c',red='#b85439',cream='#f8f5e9';
  // An original maze exercise and an enlarged teaching example. The
  // contrasting blue barriers and green targets come from the footage.
  art('maze',512,288,(g,w,h)=>{
    g.fillStyle='#e1f1f6';g.fillRect(0,0,w,h);
    g.fillStyle='#b7d6e7';g.fillRect(0,0,w,38);
    g.fillStyle='#264e69';g.font='bold 16px sans-serif';g.fillText('Grid paths',11,25);
    for(let i=0;i<3;i++)g.fillRect(437+18*i,13,13,10);
    g.fillStyle=pearl;g.fillRect(92,46,328,216);
    g.fillStyle=blue;
    for(const [x,y,u,v] of [[0,0,9,1],[11,1,8,1],[2,2,1,5],[5,2,1,3],[7,3,8,1],
      [0,8,8,1],[0,10,3,1],[6,5,5,1],[9,7,1,5],[12,7,2,1],[12,9,7,1],
      [16,3,1,5],[18,5,1,3],[20,7,1,6],[13,11,5,1],[4,11,4,1]])
      g.fillRect(98+x*15,56+y*15,u*15,v*15);
    g.fillStyle=green;for(const [x,y] of [[0,4],[4,9],[12,4],[15,8],[10,12],[19,1]])g.fillRect(98+x*15,56+y*15,15,15);
    g.fillStyle=red;g.beginPath();g.arc(110,239,8,0,2*pi);g.fill();
    g.fillStyle='#223748';g.fillRect(0,h-15,w,15);
    for(let i=0;i<12;i++){g.fillStyle=[pearl,'#7ce1ce',red][i%3];g.fillRect(8+i*15,h-12,9,8)}
  },true);
  art('logic',384,224,(g,w,h)=>{
    g.fillStyle='#f5f6f2';g.fillRect(0,0,w,h);
    g.fillStyle=blue;g.fillRect(0,0,w,20);
    g.fillStyle='#c9d6ed';g.fillRect(0,20,85,h);
    g.fillStyle='#43516c';g.font='bold 14px sans-serif';g.fillText('Step by step',103,46);
    for(let i=0;i<7;i++){
      g.fillStyle=[blue,green,red][i%3];g.fillRect(11,33+25*i,56,15);
      g.fillRect(111+(i%4)*9,59+20*i,73+(i%3)*11,18);
      g.fillStyle=pearl;g.fillRect(124+(i%4)*9,66+20*i,33,3);
    }
    g.fillStyle='#dceedd';g.fillRect(259,65,102,112);
    for(let i=0;i<6;i++){
      g.fillStyle=i===5?red:green;
      g.fillRect(271+13*i,154-16*i,14,16*(1+i));
    }
  },true);
  b(0,1.123,.18,2.494,1.381,.048,ink);
  panel('maze',0,1.166,.206,2.39,1.302);
  for(const s of [-1,1]){
    b(s*2.784,2.112,.079,.207,.386,.143,ink);
    b(s*2.784,2.148,.163,.168,.315,.037,'#242a2d');
    b(s*1.951,1.083,.201,.269,.024,.032,green);
    for(const y of [1.62,1.94]){
      b(2.02*s,y,.172,.71,.231,.031,pearl);
      for(const t of [-1,1])b(2.02*s+t*.311,y+.194,.194,.031,.021,.018,t<0?red:green);
      for(let j=0;j<4;j++)b(2.02*s,y+.051+j*.031,.192,.398+(j%3)*.09,.008,.006,steel);
    }
  }
  // Left wall, high black rules band above a hub diagram and reference charts.
  // Room 407 shares the rules and diagrams with the demonstration row.
  // Its keyboard legends and inventory cards fit just below the posters.
  art('labRules',1024,stationery?512:384,(g,w,h)=>{
    const colours=['#e7b04a','#e7886c','#648abf','#99d6ce',cream];
    g.fillStyle='#f2efe8';g.fillRect(0,0,w,h);
    const rules=['Work safely','Water outside','Save your files','Quiet voices','Ask first','Print less','Get help','Sign out','Screen off'];
    for(const [i,label] of rules.entries()){
      const x=114*i;
      g.fillStyle='#272b33';g.fillRect(x,0,110,105);
      g.fillStyle=colours[i%5];g.save();g.translate(x+55,37);
      if(i===0||i===6){
        g.beginPath();g.arc(0,0,26,0,2*pi);g.fill();
        g.fillStyle=ink;g.beginPath();g.arc(0,0,15,0,2*pi);g.fill();
      }else if(i===7){
        g.strokeStyle=cream;g.lineWidth=4;g.beginPath();g.arc(0,-6,13,pi,0);g.stroke();
        g.fillRect(-20,-6,40,28);g.fillStyle=ink;g.fillRect(-3,0,6,16);
      }else if(i===2||i===5||i===8){
        g.fillRect(-30,-21,60,38);g.fillRect(-10,17,20,4);
        g.fillStyle='#324f71';g.fillRect(-26,-17,52,28);
      }else{
        g.fillRect(-16,-24,32,47);g.fillStyle=ink;
        for(let j=0;j<5;j++)g.fillRect(-12,-18+j*7,j===4?16:22,2);
      }
      g.restore();g.fillStyle=pearl;g.textAlign='center';g.font='bold 13px sans-serif';
      g.fillText(label,x+55,88,102);
    }
    for(let i=0;i<5;i++){
      const x=8+i*205,c=i===2?'#173059':pearl,d=i===2?cream:ink;
      g.fillStyle=c;g.fillRect(x,124,184,240);
      g.fillStyle=d;g.font='bold 14px sans-serif';g.fillText(['Colour','Storage','Networks','Input','Output'][i],x+92,152);
      if(i===2){
        for(let j=0;j<13;j++){
          const X=x+92+65*Math.cos(j*2.39),Y=251+73*Math.sin(j*2.39);
          g.strokeStyle='#7ca6cc';g.lineWidth=1;g.beginPath();g.moveTo(x+92,251);g.lineTo(X,Y);g.stroke();
          g.fillStyle=colours[j%5];g.fillRect(X-11,Y-4,22,8);
        }
      }else if(i===0){
        for(let j=0;j<3;j++){
          g.fillStyle=[blue,green,red][j]+'aa';g.beginPath();
          g.arc(x+92+33*Math.sin(2.1*j),251-33*Math.cos(2.1*j),51,0,2*pi);g.fill();
        }
      }else for(let j=0;j<5;j++){
        g.fillStyle=colours[(i+j)%4];g.fillRect(x+14,183+32*j,32,22);
        g.fillStyle='#647277';for(let k=0;k<4;k++)g.fillRect(x+57,183+32*j+k*6,78+(i+j+k)%5*5,2);
      }
    }
    if(stationery)stationery(g);
  });
  // Leave the Upper Elementary door reveal clear. Room 407 has its own layout.
  panel('labRules',-4.765,.95,stationery?5.277:5.385,stationery?5.962:5.746,2.246,pi/2,'#ffffff',
    stationery?[[0,.25],[1,.25],[1,1],[0,1]]:undefined);
  // The classroom photo shows a low line of cables, small grommets and
  // a clean rear board. Preserve the empty field of that board.
  for(let j=1;j<16;j++)b(-4.8+.6*j,height-.006,depth/2,.008,.006,depth-.006,'#d4d1c6');
  for(let j=1;j*.6<depth;j++)b(0,height-.008,.6*j,9.59,.008,.009,'#cdcbc6');
  for(const x of [-1.49,1.49]){
    b(x,height-.027,3.315,.552,.019,.537,steel);
    for(let i=0;i<10;i++)b(x,height-.034,3.114+i*.045,.482,.012,.019,ink);
  }
  for(const s of [-1,1])b(2.212+s*.058,1.791+.071*s,depth-.212,.025,.023,.015,red);
}

export function computersWayBack({x,z}){
  // Leave the two banks of desks along the centre or a wall aisle.
  // Stay on the desk side of the tall cupboard at the back left.
  if(x>4.23&&z>8.25)return [4.12,z];
  if(x< -4.26&&z>7.71)return [x,7.62];
  if(z>7.45&&x> -4.21&&Math.abs(x)>.15){
    if(z<7.625||z>7.73)return [x,7.68];
    return [x< -3.6?-4.29:0,z];
  }
  if(z>1.4){
    const aisle=Math.abs(x)<2?0:x<0?-4.27:4.19;
    if(Math.abs(x-aisle)>.077)return [aisle,z];
    return [x,1.16];
  }
  if(z<.94)return x< -4.35?[-4.22,z]:[x,1.19];
}
