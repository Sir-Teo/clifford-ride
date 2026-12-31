import {roomShell,rearBookcase,workBoard,pi,ink,trim,pearl,steel,wood,paint} from './school-fittings.js';
import {makeFoyer} from './school-entries.js';

// In room coordinates the teacher faces +Z. In the Reading Month hall
// the classroom is straight ahead, with the board on the visitor's left.
const X=-1.46,Z=-14.58;

// Floor-relative viewpoints, then clockwise bearing, pitch and vertical FOV.
export const classViews=[
  [-.73,1.47,8.47,4,-4,56],[2.11,1.424,2.38,314,-21,56],
  [2.93,1.23,7.59,237,-15,56],[3.31,1.47,1.69,209,-8,64],
  [-3.46,1.2,5.14,77,-8,61],[-.954,1.364,7.212,236,-17,56],
  [2.09,1.39,2.28,26,-17,61]
].map(([x,y,z,h,...rest])=>[X+z,y,Z-x,h-90,...rest]);

function teachingStation(W,b,shadow){
  const {art,panel,box,cyl}=W;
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

// April 2025 Upper Elementary open house, see docs/primary-events.md.
// Paint the folds on the existing two-sided page panels. The near face
// and five shaded side faces share their edges around the paper rim.
function foldedPage(g,i){
  g.translate(64,64);
  g.rotate((i-3)*.13);
  const point=(j,r)=>[r*Math.sin(j*pi*.4),-r*Math.cos(j*pi*.4)];
  function face(points,colour,x,y,a){
    g.save();
    g.beginPath();
    for(const p of points)g.lineTo(...p);
    g.closePath();
    g.fillStyle=colour;g.fill();
    g.strokeStyle='#696370';g.lineWidth=1.4;g.stroke();
    g.clip();g.translate(x,y);g.rotate(a);
    g.fillStyle=paint[i];g.fillRect(-14,-14,28,3);
    g.fillStyle='#646373';
    for(let k=0;k<6;k++)g.fillRect(-17,-8+k*4,34-(k*7+i)%10,1.4);
    if(x===0&&y===0)g.strokeRect(-12,16,24,10);
    g.restore();
  }
  const page=[];
  for(let j=0;j<5;j++){
    const p=point(j,32),a=(j+.5)*pi*.4;
    page.push(p);
    face([p,point(j,61),point(j+.5,60),point(j+1,61),point(j+1,32)],
      ['#bfcbd0','#c2b7bc','#aba6ba','#dbd5bb','#d1dbc5'][(i+j)%5],
      ...point(j+.5,43),a);
  }
  face(page,pearl,0,0,0);
}

function hangingWork(W,b){
  const {panel,art,box}=W;
  const folded=i=>i===0||i===3||i===5;
  art('pages',768,256,(g,w,h)=>{
    for(let i=0;i<6;i++){
      const x=i*128;
      g.save();g.translate(x,0);
      if(folded(i)){foldedPage(g,i);g.restore();continue}
      g.fillStyle=i===1?'#fbe7aa':i===4?'#efebdb':paint[i];g.fillRect(0,0,128,h);
      // Alternating pairs of illustrated cards, narrow bookmarks
      // and a two-column reading log along the classroom wires.
      if(i%3===1){
        for(let k=0;k<3;k++){
          g.fillStyle=paint[k+i];g.fillRect(6+k*40,15,35,217);
          g.fillStyle=pearl;g.fillRect(8+k*40,34,31,173);
          for(let j=0;j<13;j++){
            g.fillStyle=paint[(j+i+k)%8];g.fillRect(11+k*40,44+j*12,12+(j*5+k)%13,4);
          }
        }
      }else{
        const d=54;
        for(let j=0;j<2;j++)for(let k=0;k<2;k++){
          g.save();g.translate(10+k*d,12+j*119);
          g.fillStyle=pearl;g.fillRect(0,0,d-3,108);
          g.fillStyle='#b8dde5';g.fillRect(5,6,d-13,50);
          g.fillStyle='#ffba4d';g.beginPath();g.arc(16+(j+k)*(d-37)*.5,18,8,0,pi*2);g.fill();
          for(let l=0;l<d-13;l+=2){
            const t=14+8*Math.sin(l*.094+i+j)+4*Math.cos(l*.17);
            g.fillStyle='#89a855';g.fillRect(l+5,56-t,2,t);
          }
          g.fillStyle=paint[(j+i+3)%8];
          for(let l=0;l<5;l++)g.fillRect(6,64+l*8,d-17-(l*5+i*7)%19,3);
          g.restore();
        }
      }
      g.restore();
    }
  });
  W.mats.pages.alphaTest=.45;
  for(const side of [-1,1]){
    const x=side*2.354;
    b(x,2.859,4.64,.013,.014,8.5,ink);
    for(let j=0;j<17;j++){
      const z=.82+.465*j,y=2.197+.045*Math.sin(j),n=(j*5+Math.floor(j/6)+side+2)%6;
      const a=pi/2+.06*Math.cos(j*9);
      const v=folded(n) ? .5 : 0,base=v?2.45:y;
      const uv=[[n/6,v],[(n+1)/6,v],[(n+1)/6,1],[n/6,1]];
      for(const s of [-1,1])panel('pages',x+s*.002,base,z,.408,2.86-base,a+(s<0?pi:0),pearl,uv);
      box('metal',x-.004,2.807,z,.042,.091,.028,v?ink:steel);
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

// A round reading table for the upper grades, beside the two low bookcases.
// The group's position in the room isn't given by the gallery.
function readingGroup({box,cyl,beam,V,plane},b,shadow){
  const x=-2.42,z=8.22;
  shadow(x,z,.945,.93);
  cyl('metal',x,.013,z,.321,.034,ink,24);
  cyl('metal',x,.036,z,.054,.681,steel);
  cyl('plain',x,.69,z,.557,.029,ink,36);
  cyl('plain',x,.719,z,.559,.034,'#f2ebdc',36);
  for(let j=0;j<4;j++){
    const a=j*pi/2;
    const X=x+.778*Math.cos(a),Z=z+.778*Math.sin(a);
    shadow(X,Z,.395,.368);
    b(X,.405,Z,.395,.041,.37,ink,a);
    b(X+.18*Math.cos(a),.43,Z+.18*Math.sin(a),.042,.319,.373,ink,a);
    for(const s of [-1,1])for(const d of [-1,1])
      box('metal',X+.151*s,.011,Z+d*.152,.031,.394,.032,steel);
  }
  for(let i=0;i<3;i++){
    b(x-.26,.754+i*.036,z+.071,.219,.035,.31,paint[i+3],.12*i);
    b(x-.26,.76+i*.036,z+.071,.224,.023,.28,'#e4e2d5',.12*i);
  }
  plane('workbook',x+.196,.755,z-.084,.215,.28);
  b(x+.063,.755,z-.097,.012,.012,.187,wood,-.16);

  // Three outlet plates, switches and a pedestal fan like the left edge
  // of the library photo. Keep the guard and blades in the shared batches.
  for(let i=0;i<3;i++){
    const X=-1.189+i*.099;
    b(X,.165,9.346,.095,.093,.02,trim);
    for(const s of [-1,1]){
      b(X+s*.013,.217,9.331,.005,.014,.011,ink);
      box('plain',X+s*.013,.185,9.331,.005,.014,.011,ink,0,0,-.49*s);
    }
  }
  const X=2.923,Z=8.88;
  shadow(X,Z,.356,.33);
  cyl('plain',X,.004,Z,.218,.04,trim,24,.19);
  cyl('plain',X,.041,Z,.029,.874,steel);
  b(X,.603,Z,.078,.373,.083,pearl);
  for(let k=0;k<4;k++)b(X,.677+.047*k,Z-.048,.037,.027,.014,paint[k]);
  b(X,.891,Z,.111,.124,.208,steel);
  const point=(a,r,d)=>V(X+Math.sin(a)*r,.981+Math.cos(a)*r,Z+d);
  for(let k=0;k<3;k++){
    const a=k*pi*2/3;
    const v=point(a,.112,-.127);
    box('plain',v.x,v.y-.078,v.z,.093,.161,.022,'#a6bdc0',.27,0,-a);
  }
  for(let k=0;k<24;k++){
    const a=k*pi/12;
    for(const r of [.219,.17,.085])
      beam('metal',point(a,r,-.171),point(a+pi/12,r,-.171),.005,.005,trim,true);
    beam('metal',point(a,.028,-.188),point(a,.219,-.171),.004,.005,trim);
  }
  b(X,.945,Z-.188,.076,.074,.022,pearl);
}

// A vertical box joined at both ends. Rotate local Z onto Y so that
// the buried faces are omitted at the basket rails and chair seats.
function upright(b,x,y,z,w,h,d,c){
  b(x,y+(h-d)/2,z,w,d,h,c,0,pi/2,0,true);
}

function basket(b,x,z){
  const rim='#dfac7b';
  b(x,.75,z,.203,.017,.331,rim);
  for(const s of [-1,1]){
    b(x+s*.099,.842,z,.016,.012,.341,rim);
    b(x,.842,z+s*.162,.201,.012,.015,rim);
    for(let j=-7;j<=7;j++)upright(b,x+s*.097,.762,z+j*.022,.006,.082,.008,'#edc793');
    for(let j=-4;j<=4;j++)upright(b,x+j*.022,.762,z+s*.161,.007,.082,.007,'#edc793');
  }
  for(let i=0;i<5;i++){
    b(x,.767+i*.014,z,.136,.014,.236,paint[(i+2)%8],.07*i);
    b(x,.77+i*.014,z+.001,.139,.008,.215,pearl,.07*i);
  }
}

export function makeClassroom(W){
  const {box,cyl,plane,art}=W;
  const {block:b,shadow}=roomShell(W,8.36,9.36,3.52,{
    shades:true,doorway:{z:1.46,width:1.36,height:2.4}
  });
  teachingStation(W,b,shadow);
  hangingWork(W,b);
  workBoard(W,-4.155,1.16,5.7,5.43,1.57,pi/2);
  for(const x of [-2.21,2.21])workBoard(W,x,1.49,9.334,3.59,1.421,pi);
  // The blue and white shelves share a short striped rug. Turn them to
  // face the classroom, with the shelf backs against the rear wall.
  rearBookcase(W,1.63,9.152,1.69,1.26,3,3,true);
  rearBookcase(W,-.027,9.152,1.62,1.26,3,3);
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
  readingGroup(W,b,shadow);
  // Bilingual Elementary specifies six or seven seats per group. Pair the
  // table halves and give each long side three places facing the other row.
  // Leave a passage between the last row of chairs and the shades.
  for(const x of [-2.38,0,2.25])for(const z of [3.45,6.089]){
    shadow(x,z,1.22,1.79);
    for(const s of [-1,1]){
      const X=x+s*.308;
      b(X,.69,z,.611,.025,1.939,ink);
      b(X,.715,z,.611,.032,1.933,'#e9e5d9');
      for(const a of [-1,1])for(const c of [-1,1])cyl('metal',X+a*.252,0,z+c*.899,.026,.708,ink,6,.026,0);
      for(const a of [-1,0,1]){
        const Z=z+a*.634,c=paint[(Math.round(z*13+x*6+s+a)+24)%8];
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
          // Both ends of the T foot sit inside the black plugs.
          box('plain',t,.024,off,.043,.044,.417,steel,pi/2,0,0,true);
          upright(b,t,.044,off,.042,.385,.044,steel);
          for(const k of [-1,1])b(t+k*.207,.014,off,.029,.055,.049,ink);
        }
        // A low stretcher is visible below the pink pocket.
        b(t,.155,Z,.019,.02,.312,steel,0,0,0,true);
        b(t,.421,Z,.398,.029,.377,wood);
        b(t,.451,Z,.387,.027,.37,'#525153');
        box('plain',t+s*.194,.46,Z,.055,.353,.375,'#313339',0,0,-s*.1);
        if(a*s>0){
          // A sheet shows above the V of the black slip cover. Keep the
          // fold parallel to the lip, with a pink example by the door.
          const page=W.buf('plain'),k=page.nv,col=W.lin(x<0&&s<0?'#ef9eb4':c);
          const pt=(u,y,l=1)=>page.v(t+s*(.22+.18*(y-.58)),y,Z+s*u,s*.984,-.177,0,0,0,
            col[0]*l,col[1]*l,col[2]*l);
          pt(0,.58);pt(-.107,.62);pt(-.107,.714,.8);pt(.107,.714,.8);pt(.107,.62);
          pt(-.107,.731,1.25);pt(.107,.731,1.25);
          page.tri(k,k+1,k+4,k+1,k+2,k+3,k+1,k+3,k+4,k+2,k+5,k+6,k+2,k+6,k+3);
        }
      }
    }
    basket(b,x,z);
    cyl('plain',x,.752,z+.51,.081,.118,trim,8,.104);
    for(let k=-2;k<=2;k++)cyl('plain',x+k*.028,.849,z+.51,.006,.123+.019*Math.sin(k),paint[3+k],6);
  }
  // Ceiling cassette and supply louvres.
  for(const z of [2.1,7.53]){
    b(1.176,3.317,z,.88,.204,.878,pearl);
    for(let j=-5;j<=5;j++)b(1.176,3.31,z+j*.057,.61,.013,.028,steel);
  }
  // Tall supply cabinet and wire baskets by the board.
  b(-3.59,0,.348,.86,1.613,.586,trim);
  for(let i=0;i<6;i++)b(-3.48,1.62+.04*i,.31,.25,.037,.36,paint[i]);
  b(-3.82,1.617,.327,.223,.34,.319,'#bd9967');
  for(const s of [-1,1])box('plain',-3.82+s*.146,1.933,.327,.13,.009,.319,'#d1b181',0,0,s*.35);
  // Sink, tap and short worktop at the front. The side is inferred.
  shadow(3.435,1.201,1.001,.568);
  b(3.435,0,1.201,1.021,.812,.589,trim);
  b(3.435,.812,1.201,1.081,.051,.62,pearl);
  box('metal',3.27,.862,1.213,.529,.009,.428,steel);
  box('metal',3.27,.871,1.213,.478,.005,.364,'#5a6060');
  for(const s of [-1,1]){
    box('metal',3.27+s*.255,.873,1.213,.031,.008,.424,'#caced1');
    box('metal',3.27,.873,1.213+s*.198,.51,.008,.029,'#caced1');
    b(3.435+s*.245,.103,1.501,.479,.639,.025,'#d8d5cc');
    box('metal',3.435+s*.064,.638,1.524,.026,.081,.027,steel);
  }
  cyl('metal',3.27,.865,.954,.019,.239,steel);
  box('metal',3.27,1.08,1.015,.031,.032,.158,steel);
  cyl('metal',3.27,1.045,1.099,.016,.068,steel);
  // The teaching-station close-up shows a small coffee maker and
  // a steel flask with a finger loop next to the basin.
  const pot=(m,y,r,h,c)=>cyl(m,3.753,y,1.096,r,h,c,16);
  pot('plain',.864,.115,.033,ink);
  pot('metal',.897,.085,.116,'#533930');
  pot('plain',1.013,.089,.019,ink);
  pot('plain',1.032,.103,.14,pearl);
  pot('plain',1.172,.105,.016,trim);
  b(3.849,.9,1.096,.056,.265,.159,trim);
  b(3.764,.92,1.202,.034,.1,.021,ink);
  cyl('metal',3.681,.865,1.36,.058,.146,steel,16);
  cyl('plain',3.681,1.011,1.36,.052,.025,ink);
  for(const s of [-1,1])b(3.681,1.034,1.36+s*.028,.012,.046,.012,ink);
  b(3.681,1.08,1.36,.012,.012,.061,ink);

  // The low stool has a brace partway down each splayed leg.
  const stool=-1.62;
  shadow(stool,.64,.353,.358);
  cyl('plain',stool,.457,.64,.16,.047,'#aaa69a',16);
  cyl('metal',stool,.439,.64,.134,.018,steel,16);
  const foot=(i,h,r)=>W.V(stool+r*Math.cos(i*2*pi/3),h,.64+r*Math.sin(i*2*pi/3));
  for(let i=0;i<3;i++){
    W.beam('metal',foot(i,.018,.202),foot(i,.447,.097),.016,.016,steel);
    W.beam('metal',foot(i,.18,.163),foot(i+1,.18,.163),.01,.01,steel);
    const {x,z}=foot(i,0,.202);
    cyl('plain',x,.002,z,.017,.033,ink,8);
  }

  W.turn(X,Z,true);
  makeFoyer(W,'upper');
  // Set the leaf against the left jamb so the threshold and the
  // passage between the two low bookcases remain open.
  for(const s of [-1,1]){
    b(s*.657,0,-10.212,.088,2.44,.417,'#20514d');
    b(s*.624,.014,-10.196,.025,2.349,.055,'#b4bdb5');
  }
  b(0,2.344,-10.209,1.37,.097,.417,'#20514d');
  b(0,-.084,-10.303,1.292,.087,.246,'#cec4b0');
  box('metal',0,.003,-10.244,1.247,.005,.039,steel);
  b(-.637,.024,-9.453,.072,2.313,1.188,'#216f69');
  b(-.637,.024,-9.453,.082,.158,1.186,steel);
  b(-.637,1.116,-9.39,.085,.932,.613,'#16443d');
  box('glow',-.637,1.141,-9.39,.09,.882,.565,'#bcd3ce');
  for(const s of [-1,1]){
    box('metal',-.637+s*.044,.87,-9.009,.022,.245,.051,steel);
    box('metal',-.637+s*.082,1.002,-9.009,.069,.03,.026,steel);
    box('metal',-.637+s*.111,1,-9.077,.03,.03,.162,steel);
  }
  for(const y of [.19,1.07,2.08])cyl('metal',-.617,y,-10.047,.024,.138,steel,9);
}
