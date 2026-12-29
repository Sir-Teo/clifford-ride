import {roomShell,bookcase,bookSpine,workBoard,pi,ink,trim,pearl,steel,wood,paint} from './school-fittings.js';

// Floor-relative viewpoints, then clockwise bearing, pitch and vertical FOV.
export const classViews=[
  [-.73,1.47,8.47,4,-4,56],[2.11,1.424,2.38,314,-21,56],
  [2.93,1.23,7.59,237,-15,56],[3.31,1.47,1.69,209,-8,64],
  [-3.46,1.2,5.14,77,-8,61]
];

function teachingStation(W,b,shadow){
  const {art,panel,plane,box,cyl}=W;
  b(0,.9,.07,5.96,1.49,.13,'#a5b2b1');
  art('writing',1024,256,(g,w,h)=>{
    g.fillStyle='#e3eceb';g.fillRect(0,0,w,h);
    g.font='18px cursive';g.fillStyle='#275379';
    ['Our reading circle','1. Choose a story','2. Take turns','3. Draw a map','4. Share your ideas'].forEach((s,i)=>g.fillText(s,19,36+41*i));
    g.fillStyle='#25675e';g.fillText('Today  /  今天',805,31);
    g.font='17px sans-serif';
    for(let i=0;i<6;i++){
      g.fillStyle=i%2?'#354b63':'#973631';
      g.fillText(['English','语文','Maths','Science','Music','Reading'][i],812,68+i*29);
      g.beginPath();g.arc(789,62+i*29,5,0,2*pi);g.fill();
    }
    g.strokeStyle='#bfad89';g.strokeRect(760,7,249,236);
  });
  panel('writing',0,.929,.14,5.88,1.435);
  b(0,.889,.163,5.98,.044,.13,steel);
  for(let i=0;i<4;i++)b(-1.9+i*.21,.941,.184,.158,.021,.023,paint[i]);
  for(const s of [-1,1]){
    b(s*3.27,2.24,.135,.23,.405,.245,wood);
    b(s*3.27,2.263,.265,.197,.359,.025,ink);
    box('glow',s*2.02,2.48,.18,1.96,.067,.074,'#ffffff');
  }
  b(0,2.875,.29,2.89,.125,.135,trim);
  b(0,1.31,.291,2.75,1.58,.06,ink);
  art('lesson',768,432,(g,w,h)=>{
    g.fillStyle='#e4eef1';g.fillRect(0,0,w,h);
    g.fillStyle='#204e61';g.font='bold 40px sans-serif';g.fillText('Around the lake',46,66);
    g.font='24px sans-serif';g.fillText('What can you see along the way?',47,109);
    g.fillStyle='#bad6dd';g.fillRect(46,142,676,251);
    g.fillStyle='#598b7a';g.beginPath();g.moveTo(46,277);
    for(let j=0;j<12;j++)g.lineTo(46+j*61,218+35*Math.sin(j*1.7));
    g.lineTo(722,287);g.lineTo(46,287);g.fill();
    g.fillStyle='#81b8c6';g.fillRect(46,280,676,113);
    g.fillStyle='#f8cd78';g.beginPath();g.arc(554,199,29,0,pi*2);g.fill();
    for(let i=0;i<28;i++){
      g.fillStyle=i%2?'#cee4e0':'#6699ab';
      g.fillRect(56+(i*137)%607,289+(i*49)%95,45,3);
    }
    g.fillStyle='#f6f2d8';g.beginPath();g.moveTo(289,209);g.lineTo(289,324);g.lineTo(373,324);g.fill();
    g.fillStyle='#b05f51';g.fillRect(273,332,122,11);
  },true);
  panel('lesson',0,1.35,.33,2.66,1.49);

  // The orange-edged lectern has a separate pull-out visualizer tray.
  const p=(x,y,z,w,h,d,c=trim)=>b(x+.16,y,z+.994,w,h,d,c);
  shadow(.21,1,1.53,.72);
  p(0,.045,0,1.34,.76,.619);
  p(0,.005,0,1.36,.07,.65,steel);
  for(let j=0;j<14;j++)p(-.45+j*.067,.13,.311,.026,.098,.008,steel);
  p(0,.799,0,1.42,.056,.74,wood);
  p(0,.854,.347,1.4,.062,.052,'#8c4629');
  p(0,.85,.134,.54,.029,.222,ink);
  p(0,.86,.136,.055,.183,.06,ink);
  p(0,.967,.145,.508,.297,.05,ink);
  p(-.42,.857,-.12,.229,.013,.29,pearl);
  p(.922,.58,0,.58,.042,.534,steel);
  p(1.219,.534,0,.04,.325,.573,trim);
  p(.93,.631,0,.441,.046,.43,ink);
  p(.936,.679,0,.37,.012,.27,pearl);
  p(.87,.682,.202,.034,.376,.036,ink);
  p(.87,1.026,.093,.044,.052,.253,ink);
  p(.87,1.003,-.038,.091,.073,.093,ink);
  p(.86,.685,.009,.009,.007,.24,'#db5e54');
  p(.93,.694,.023,.32,.006,.008,'#d37e83');
  cyl('metal',1.088,.797,1.12,.021,.024,'#578e86');
}

function hangingWork(W,b){
  const {panel,art,box}=W;
  art('pages',768,256,(g,w,h)=>{
    for(let i=0;i<6;i++){
      const x=i*128;
      g.fillStyle=paint[i];g.fillRect(x,0,128,h);
      for(let j=0;j<2;j++){
        g.fillStyle=pearl;g.fillRect(x+10,14+119*j,108,106);
        g.fillStyle=paint[(i+3*j+4)%8];g.beginPath();g.arc(x+63,47+119*j,21,0,pi*2);g.fill();
        for(let k=0;k<4;k++)g.fillRect(x+22,78+119*j+8*k,68+(i+k)%3*8,3);
      }
    }
  });
  for(const side of [-1,1]){
    const x=side*2.354;
    b(x,2.859,4.64,.013,.014,8.5,ink);
    for(let j=0;j<17;j++){
      const z=.82+.465*j,y=2.197+.045*Math.sin(j),n=(j+side+1)%6;
      const a=pi/2+.06*Math.cos(j*9);
      const uv=[[n/6,0],[(n+1)/6,0],[(n+1)/6,1],[n/6,1]];
      for(const s of [-1,1])panel('pages',x+s*.002,y,z,.408,2.86-y,a+(s<0?pi:0),pearl,uv);
      box('metal',x-.004,2.807,z,.042,.091,.028,steel);
    }
  }
  // Projector cage with square-section rails and one dark lens.
  b(0,2.793,3.24,.431,.187,.41,'#586170');
  b(0,3.02,3.24,.065,.503,.065,trim);
  b(.104,2.833,3.012,.105,.08,.061,'#30435b');
  for(const s of [-1,1]){
    for(const y of [2.75,3.03]){
      b(s*.279,y,3.24,.026,.024,.551,pearl);
      b(0,y,3.24+s*.269,.56,.024,.026,pearl);
    }
    for(let i=-2;i<=2;i++){
      b(s*.279,2.75,3.24+i*.134,.019,.29,.019,pearl);
      b(i*.117,2.75,3.24+s*.269,.016,.29,.016,pearl);
    }
  }
}

export function makeClassroom(W){
  const {box,cyl,plane,art}=W;
  const {block:b,shadow}=roomShell(W,8.36,9.36,3.52,{shades:true});
  teachingStation(W,b,shadow);
  hangingWork(W,b);
  workBoard(W,-4.155,1.16,5.7,5.43,1.57,pi/2);
  for(const x of [-2.21,2.21])workBoard(W,x,1.49,9.334,3.59,1.421,pi);
  // The blue and white shelves share a short striped rug. Turn them to
  // face the classroom, with the shelf backs against the rear wall.
  const shelves={...W,box:(m,x,y,z,...a)=>box(m,-x,y,9.152-z,...a),
    spine:(x,y,z,...a)=>bookSpine(W,-x,y,9.152-z,...a,pi)};
  bookcase(shelves,-1.63,0,1.69,1.26,3,3,true);
  bookcase(shelves,.027,0,1.62,1.26,3,3);
  shadow(.81,9.11,3.48,.36);
  for(let j=0;j<6;j++)b(-.632+j*.56,.003,8.343,.561,.019,1.217,
    ['#922d32','#7b2a3b','#aa7784','#498ca5','#344865','#6b3948'][j]);
  art('workbook',192,256,(g,w,h)=>{
    g.fillStyle='#fffbee';g.fillRect(0,0,w,h);
    g.fillStyle='#288079';g.fillRect(11,12,125,16);
    for(let i=0;i<15;i++){
      g.fillStyle='#a0c2d5';g.fillRect(11,53+i*13,168,2);
      g.fillStyle='#556d73';if(i%4)g.fillRect(13,47+i*13,60+(i*97)%99,3);
    }
    g.fillStyle='#cd7060';g.fillRect(24,37,2,208);
  });
  for(const x of [-2.45,0,2.45])for(const z of [3.05,4.86,6.67]){
    shadow(x,z,1.22,1.19);
    for(const s of [-1,1]){
      const X=x+s*.308;
      b(X,.704,z,.611,.043,1.325,'#e9e5d9');
      for(const a of [-1,1])for(const c of [-1,1])box('metal',X+a*.252,.013,z+c*.592,.046,.695,.046,ink);
      for(const a of [-1,1]){
        const Z=z+a*.323,c=paint[(Math.round(z*13+x*6+s+a)+24)%8];
        b(X,.75,Z,.36,.024,.283,c);
        if(a*x>0){
          b(X,.75,Z-.218,.19,.047,.061,paint[(Math.round(3*z+s*2)+5)%8]);
          b(X,.796,Z-.218,.18,.005,.008,trim);
        }
        plane('workbook',X,.778,Z,.32,.251,pearl,
          s===1?[[0,1],[0,0],[1,0],[1,1]]:[[1,0],[1,1],[0,1],[0,0]]);
        if(x+z*a>1)b(X,.781,Z+.093,.181,.012,.015,wood,s*.19);
        // Powder-coated T feet with black plugs, plywood seat, black slip cover.
        const t=x+s*.855;
        shadow(t,Z,.43,.38);
        for(const v of [-1,1]){
          const off=Z+v*.156;
          b(t,.024,off,.417,.044,.043,steel);
          b(t,.044,off,.044,.374,.044,steel);
          for(const k of [-1,1])b(t+k*.207,.014,off,.029,.055,.049,ink);
        }
        b(t,.421,Z,.398,.029,.377,wood);
        b(t,.451,Z,.387,.027,.37,'#525153');
        box('plain',t+s*.194,.46,Z,.055,.353,.375,'#313339',0,0,-s*.1);
        if(a*s>0){
          b(t+s*.231,.54,Z,.061,.176,.266,c);
          b(t+s*.268,.589,Z,.013,.016,.251,trim);
        }
      }
    }
    cyl('plain',x,.752,z,.081,.118,trim,8,.104);
    for(let k=-2;k<=2;k++)cyl('plain',x+k*.028,.849,z,.006,.123+.019*Math.sin(k),paint[3+k],6);
  }
  // Ceiling cassette and supply louvres.
  for(const z of [2.1,7.53]){
    b(1.176,3.317,z,.88,.204,.878,pearl);
    for(let j=-5;j<=5;j++)b(1.176,3.31,z+j*.057,.61,.013,.028,steel);
  }
  // Tall supply cabinet and wire baskets by the board.
  b(-3.59,0,.348,.86,1.613,.586,trim);
  for(let i=0;i<6;i++)b(-3.48,1.62+.04*i,.31,.25,.037,.36,paint[i]);
}
