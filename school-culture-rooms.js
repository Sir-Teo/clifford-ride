// The 2026 Showcase schedule identifies these three activities. The easels,
// writing equipment and presentation board use earlier school photographs.
// See docs/school-culture-rooms.md for the inferred details.
import {turned} from './school-details.js';
import {roomShell,ink,pearl,steel,pi,trim,paint} from './school-fittings.js';
import {width,depth,doorZ} from './international-plan.js';
import {lessonDoor} from './school-lessons.js';
import {blueCurtain,studySet} from './school-secondary.js';

const paper='#fffaf0',navy='#19365b',teal='#137b79',red='#b62e3b',blue='#305da2',oak='#ba7e45',dark='#653c31',gold='#e7b44b';
const uv=(x,y,w,h)=>[[x,y+h],[x+w,y+h],[x+w,y],[x,y]].map(([u,v])=>[u/1024,1-v/1024]);
const screen=uv(2,2,700,380),card=uv(706,2,316,380);
const poster=i=>uv(256*i+2,386,252,380),note=i=>uv(256*i+2,770,252,252);
const glyphs='春山水福';
const topics=['WATER','ENERGY','FORESTS','OCEANS'];
const questions=['Where does rain go?','Can sunlight power a bus?','Who lives in a tree?','Where does plastic go?'];
const roles=['LISTEN','DISCUSS','AGREE','REVIEW'];
const prompts=['Who is missing?','Where do we agree?','What can we do?','How will we know?'];

// One sheet per classroom for the screen, wall panels and tabletop prints.
// All lettering, drawings and illustrations are original.
function sheet(g,id){
  const rect=(x,y,w,h,c)=>{g.fillStyle=c;g.fillRect(x,y,w,h)};
  const dot=(x,y,r,c)=>{g.fillStyle=c;g.beginPath();g.arc(x,y,r,0,pi*2);g.fill()};
  const type=(x,y,size,s,c=ink,w=225,font='sans-serif')=>{
    g.textAlign='center';g.fillStyle=c;g.font='bold '+size+'px '+font;g.fillText(s,x,y,w);
  };
  const path=(pts,c,width)=>{
    g.beginPath();
    for(const [x,y] of pts)g.lineTo(x,y);
    if(width){g.strokeStyle=c;g.lineWidth=width;g.stroke()}
    else{g.fillStyle=c;g.closePath();g.fill()}
  };
  const foods=['Croissant','Macaron','Café','Chocolat'];
  const cafe=id==='cafe',peace=id==='peace';
  rect(0,0,1024,1024,paper);
  if(cafe){
    // Tricolour awning and a chalked menu.
    rect(0,0,704,384,'#193c42');
    for(let j=0;j<16;j++){
      const c=[navy,paper,red,paper][j%4];
      rect(j*44,0,44,35,c);dot(j*44+22,34,22,c);
    }
    type(352,161,94,'Le petit café',paper,653,'serif');
    type(352,212,33,'Bonjour !   Vous désirez ?',gold,630);
    for(let j=0;j<4;j++)type(191+322*(j%2),278+66*(j>>1),48,foods[j],paper,284,'serif');
    rect(704,0,320,384,'#ffdf85');
    type(864,62,42,'La carte',navy,300,'serif');
    for(let j=0;j<4;j++){
      type(864,136+j*62,36,foods[j],j%2?red:navy);
      rect(750,149+j*62,228,2,navy);
    }
  }else if(peace){
    rect(0,0,704,384,navy);
    rect(0,359,704,25,'#85bfd5');
    // A paper dove over the blue screen. A smaller version marks the rostrum.
    for(const [x,y,r] of [[146,176,117],[864,179,132]]){
      g.save();g.translate(x,y);g.scale(r/100,r/100);
      dot(0,0,100,'#4aa3cf');
      path([[-67,46],[-25,10],[-74,-47],[5,-14],[45,-46],[74,-31],[54,-27],[29,14],[0,32]],paper);
      path([[-25,10],[-20,-66],[26,-20]],'#e0edf6');
      dot(48,-35,3,navy);
      path([[71,-31],[63,-7],[50,7]],'#d9df86',3);
      for(let i=0;i<3;i++)dot(70-i*7,-12+11*i,5,'#bad663');
      g.restore();
    }
    type(478,107,39,'STUDENT TALKS','#f3ca6b',368);
    type(478,189,62,'Peacekeeping',paper,398);
    type(478,266,49,'维和行动',paper,353);
    type(864,363,42,'FORUM',navy);
  }else{
    rect(0,0,704,384,'#f6e7c9');
    // Three ridges, washes of mist and a red sun.
    dot(160,110,71,'#c74632');
    for(let j=0;j<3;j++)for(let i=0;i<704;i++){
      const h=127-j*39+(50-j*15)*Math.cos(i*.017+4*j)+17*Math.sin(i*.041+j);
      rect(i,384-h,1,h,['#b4c4b1','#779a8e','#35635e'][j]);
    }
    type(468,133,88,'笔墨山水',ink,391,'serif');
    type(469,209,36,'INK  &  BRUSH',red,343);
    rect(704,0,320,384,'#eed7af');
    for(let i=0;i<2;i++)for(let j=0;j<3;j++)
      type(938-144*i,121+j*111,99,['学中文','写汉字'][i][j],ink,122,'serif');
  }
  for(let i=0;i<4;i++){
    g.save();g.translate(i*256,384);
    const c=[blue,'#bb5138',teal,navy][i];
    if(id==='culture'){
      rect(0,0,256,384,'#ecdfbd');rect(22,34,212,310,paper);
      type(128,233,173,glyphs[i],ink,194,'serif');
      rect(166,255,45,45,red);type(188,290,32,'印',paper);
      rect(0,384,256,256,i===3?'#ee5b3e':'#d4e3df');
      for(let j=0;j<4;j++)for(let k=0;k<4;k++){
        const x=64*j,y=384+k*64;
        rect(x,y,1,64,'#708a88');rect(x,y,64,1,'#708a88');
        // Faint registration marks on the practice sheets are inferred.
        for(let t=6;t<64;t+=9){
          rect(x+t,y+32,5,1,'#43565542');rect(x+32,y+t,1,5,'#43565542');
        }
        if(4*k+j<=3+i*3)type(x+31,y+52,53,glyphs[i],ink,60,'serif');
      }
    }else{
      // Display boards in the film alternate yellow and charcoal paper.
      const bg=cafe?(i%2?'#292f3b':'#ffe996'):c,fg=cafe&&i%2===0?ink:paper;
      rect(0,0,256,384,bg);
      // 01:25–27, Showcase film. Cut-out letters, a globe for the
      // O and paper clippings on the easels. The four topics are inferred.
      if(cafe){
        type(36,34,20,'GL',fg,27);type(133,34,20,'BAL ISSUES',fg,107);
        dot(64,27,11,blue);
        path([[57,21],[68,19],[66,25],[71,27],[65,36],[61,28],[55,26]],'#a1ca70');
        for(let j=0;j<3;j++)dot(195+j*17,26+6*Math.sin(j+i),7,[red,teal,gold][j]);
      }else type(128,34,20,'PEACEKEEPING',fg);
      type(128,86,43,(cafe?topics:roles)[i],fg,233);
      rect(13,100,230,135,'#b7dfef');dot(186,140,28,'#f3c753');
      if(cafe){
        if(i===1){
          for(let j=0;j<3;j++){
            const x=35+j*68,y=169-j*12;
            rect(x,y,54,223-y,navy);
            for(let k=0;k<6;k++)rect(x+3+k%3*17,y+6+(k>>1)*12,10,7,k%2?gold:paper);
          }
        }else if(i===2){
          for(let j=0;j<12;j++){
            const x=28+j*18,y=143+50*Math.abs(Math.sin(j));
            rect(x,y,5,231-y,dark);dot(x,y,15,[teal,'#659149','#98a644'][j%3]);
          }
        }else{
          for(let j=0;j<3;j++)for(let k=0;k<13;k++)
            dot(23+17*k,186+17*j+4*Math.sin(k*.72+j),15,[blue,teal,navy][j]);
          if(!i){
            for(let j=0;j<5;j++)dot(67+19*j,137+7*Math.cos(j),19,paper);
            for(let j=0;j<5;j++)rect(61+j*23,161,3,13,blue);
          }else{
            path([[59,188],[117,188],[109,201],[70,201]],paper);
            path([[86,137],[86,184],[54,184]],red);
          }
        }
      }else{
        dot(129,167,52,paper);type(129,195,77,'0'+(i+1),c);
      }
      // Pasted captions, clippings and a short question on a ticket.
      rect(14,249,228,42,paper);
      type(128,278,18,(cafe?questions:prompts)[i],ink,213);
      for(let k=0;k<2;k++){
        const x=14+k*116;
        rect(x,303,111,65,paper);
        for(let j=0;j<5;j++)rect(x+7,312+11*j,55+(k*31+i*3+j*23)%43,4,ink);
      }
      if(cafe){
        for(const x of [47,179]){
          g.save();g.translate(x,300);g.rotate(x===47?-.18:.1);
          rect(0,0,33,9,'#e2d0a4ce');g.restore();
        }
      }
      rect(0,384,256,256,paper);
      rect(0,384,256,63,c);
      type(128,430,39,(cafe?foods:roles)[i],paper);
      const lines=cafe?[
        ['Un croissant,','s’il vous plaît.','牛角包'],
        ['Deux macarons,','merci !','马卡龙'],
        ['Un café','au lait.','牛奶咖啡'],
        ['Un chocolat','chaud.','热巧克力']
      ]:[
        ['Who else','should speak?','倾听'],
        ['What do','we share?','讨论'],
        ['Which step','comes next?','协商'],
        ['How can we','check progress?','回顾']
      ];
      for(let k=0;k<3;k++)type(128,489+k*49,28,lines[i][k],k===2?c:ink,236);
      rect(151,612,88,11,c);
    }
    g.restore();
  }
}

// The 2023 Showcase classroom photo shows a black display recessed between
// brass-coloured sliding whiteboards with clusters of small round magnets.
function classroom(W,b,shadow,id){
  const {panel,box}=W;
  b(0,.783,.073,6.63,1.892,.137,ink);
  for(const k of [-1,1]){
    b(k*2.412,.839,.158,1.713,1.772,.048,paper);
    b(k*1.53,.844,.195,.055,1.815,.081,'#ac8651');
    b(0,1.693+k*.921,.173,6.689,.072,.145,'#aa8a56');
    // Rounded caps in two loose clusters beside the upper track. One
    // shaded fan per magnet replaces two intersecting square blocks.
    const caps=W.buf('plain'),colours=[2,1,4,3,0,2,6,4,3,2];
    for(let j=0;j<10;j++){
      const x=k*(1.604+.056*(j%3)+.009*Math.sin(j+k)),y=2.552-.057*Math.floor(j/3)+.008*Math.cos(j*2);
      const c=W.lin(paint[colours[j]]),start=caps.nv;
      caps.v(x,y,.206,0,0,1,0,0,...c);
      for(let i=0;i<8;i++){
        const a=i*pi/4,u=Math.cos(a),v=Math.sin(a);
        caps.v(x+.024*u,y+.024*v,.182,.8*u,.8*v,.6,0,0,...c);
        caps.tri(start,start+i+1,start+(i+1)%8+1);
      }
    }
    panel('display',k*2.43,1.126,.19,.777,1.17,0,paper,poster(k<0?0:1));
    b(k*3.552,2.339,.132,.235,.409,.226,ink);
    for(let j=0;j<7;j++)b(k*3.552,2.389+.038*j,.248,.171,.019,.016,'#686d71');
    blueCurtain(W,4.416,4.873+3.671*k,1.449,'#4470a9');
  }
  b(0,.872,.137,2.968,1.658,.05,'#292a31');
  panel('display',0,.92,.168,2.878,1.557,0,'#ffffff',screen);
  // A blue status light, dark header and brass channel pulls are
  // visible in the 2023 classroom shot. Their dimensions are inferred.
  b(1.251,.888,.165,.03,.011,.006,'#338eff');
  b(0,2.543,.15,2.897,.052,.023,'#26282d');
  for(const k of [-1,1])b(k*1.53,1.561,.237,.021,.161,.008,dark);
  box('metal',0,.767,.254,6.582,.044,.185,steel);
  for(let j=0;j<4;j++)b(-.48+j*.305,.813,.276,.192,.024,.021,paint[j]);
  b(4.438,3.118,4.875,.054,.043,9.426,steel);
  // Low cupboards flank the rear display space.
  for(const x of [-3.858,3.858]){
    shadow(x,9.436,1.349,.497);
    b(x,.013,9.458,1.329,.787,.476,'#b9b8aa');
    b(x,.8,9.458,1.381,.036,.495,pearl);
    for(const k of [-1,1]){
      b(x+k*.332,.084,9.202,.652,.692,.047,trim);
      box('metal',x+.064*k,.513,9.162,.028,.179,.043,ink);
    }
    if(id==='culture')foldingFan(W,b,x,9.438,x>0?teal:red);
    else for(let i=0;i<7;i++)
      b(x,.838+.037*i,9.451,.405,.036,.296,paint[i],i*.042);
  }
  if(id!=='culture'){
    b(0,.988,9.676,5.88,1.713,.117,oak);
    b(0,1.034,9.605,5.777,1.62,.039,id==='cafe'?'#b03644':navy);
    if(id==='cafe')issueBoard(W);
    else for(let i=0;i<4;i++){
      panel('display',(1.5-i)*1.271,1.161,9.579,.893,1.347,pi,pearl,poster(i));
      b((1.5-i)*1.271,2.453,9.561,.19,.076,.012,gold);
    }
  }
  b(-4.706,.912,6.024,.137,1.71,5.842,oak);
  b(-4.628,.97,6.024,.038,1.595,5.711,id==='culture'?'#843937':'#2f6e69');
  for(let i=0;i<8;i++)for(let j=0;j<2;j++)
    panel('display',-4.601,1.095+.713*j,6.024+(3.5-i)*.69,.611,.611,pi/2,paper,note((i+2*j)%4));
}

function table(W,b,shadow,x,z,w,d,col){
  shadow(x,z,w,d,.24);
  b(x,.736,z,w,.056,d,col);
  for(const s of [-1,1]){
    b(x,.65,z+s*(d/2-.082),w-.144,.086,.056,col);
    for(const k of [-1,1]){
      const u=x+k*(w/2-.098),v=z+s*(d/2-.082);
      b(u,.018,v,.077,.715,.077,col);
      b(u,.004,v,.088,.039,.087,ink);
      shadow(u,v,.089,.087);
    }
  }
}

// 01:25–27. Individual three-legged easels, alternating bright and
// dark backing cards, top clips, sliding ledges and little brass pins.
function easel(W,b,shadow,x,z,i){
  const {V,beam,panel,cyl}=W,s=Math.sign(x);
  shadow(x+s*.16,z,.625,.819,.19);
  for(const k of [-1,1]){
    const v=z+k*.455;
    beam('plain',V(x,.026,v),V(x,2.048,z+k*.168),.052,.064,oak);
    b(x,.005,v,.06,.039,.062,dark);
    b(x,.397,z+k*.39,.072,.041,.042,gold);
    b(x,.541,z+k*.442,.113,.174,.052,dark);
  }
  beam('plain',V(x+s*.608,.016,z),V(x,1.744,z),.056,.069,oak);
  b(x,.408,z,.056,.056,.824,oak);
  b(x,.612,z,.259,.072,1.122,oak);
  b(x-s*.065,.684,z,.041,1.479,.994,i%2?ink:'#f1ce71');
  panel('display',x-s*.089,.692,z,.98,1.469,-s*pi/2,paper,poster(i));
  b(x,2.062,z,.055,.253,.062,dark);
  b(x-s*.056,2.156,z,.156,.063,.215,oak);
  cyl('metal',x,2.316,z,.038,.046,gold,8);
}

// Sweep ridged pastry across a bent centre line. Shared vertices at every
// fold keep the ends closed and the undersides just above the tray.
function croissant({buf,lin},x,y,z){
  const batch=buf('plain'),start=batch.nv,n=10;
  const glaze=['#d7862f','#f3b35f','#b55b1e','#dc8c3a'].map(c=>lin(c));
  for(let i=0;i<=24;i++){
    const t=(i-12)/12,a=1.355*t,s=Math.sin(a),c=Math.cos(a);
    const r=.068*(1-.92*Math.abs(t))*(i%3===1?.84:1);
    for(let k=0;k<n;k++){
      const angle=k*2*pi/n,u=Math.cos(angle),v=Math.sin(angle);
      const d=.149+u*r;
      batch.v(x+s*d,y+(.97+v)*r,z+.091-c*d,s*u,v,-c*u,0,0,...glaze[i%3===1?1:v<0?2:i%3?0:3]);
      if(!i)continue;
      const j=start+(i-1)*n+k,m=start+(i-1)*n+(k+1)%n;
      batch.tri(j,m,j+n,j+n,m,m+n);
    }
  }
  for(const j of [start,start+n*24])for(let k=1;k<n-1;k++)batch.tri(j,j+k,j+k+1);
}

// A wider classroom noticeboard behind the two counters. The two strips
// of clipped notes frame an illustrated skyline and the project title.
function issueBoard(W){
  W.art('issues',1024,288,g=>{
    g.fillStyle='#ae3242';g.fillRect(0,0,1024,288);
    g.textAlign='center';
    g.font='bold 63px Georgia,serif';
    g.fillStyle=paper;g.fillText('Global Issues',512,93,462);
    g.fillStyle='#ffdd98';g.font='bold 34px sans-serif';g.fillText('全球议题',512,149);
    for(let i=0;i<31;i++){
      const x=278+15*i,h=27+(17*i+13*i*i)%49;
      g.fillStyle=i%2?'#ffd49f':'#e1a96d';g.fillRect(x,269-h,14,h);
      g.fillStyle=navy;
      for(let j=0;j<(h-8)/9;j++)g.fillRect(x+4,273-h+9*j,6,6);
    }
    for(let i=0;i<4;i++){
      const x=79+i%2*125+742*(i>>1),y=i%2?110:172;
      g.save();g.translate(x,y);g.rotate(i%2?.071:-.1);
      g.fillStyle=paper;g.fillRect(-54,-89,108,178);
      g.fillStyle=[blue,'#c85147',teal,navy][i];g.fillRect(-47,-80,94,31);
      g.fillStyle=paper;g.font='bold 18px sans-serif';g.fillText(topics[i],0,-58,91);
      for(let j=0;j<9;j++){
        g.fillStyle=ink;g.fillRect(-42,23+j*7,43+(j*13+i*24)%42,2);
        g.fillStyle=paint[i];g.fillRect(-42+j*9,-37,7,4+(i*9+j*13)%48);
      }
      g.fillStyle='#e5bd68';g.fillRect(-17,-94,34,13);
      g.restore();
    }
  });
  W.panel('issues',0,1.034,9.569,5.722,1.579,pi,paper);
}

function cafeRoom(W,b,shadow){
  const {plane,panel,cyl,beam,V}=W;
  for(let j=0;j<4;j++)easel(W,b,shadow,(j%2?1:-1)*3.578,j<2?3.573:6.007,j);

  // Cotton checks wrap the sides of the joined school desks. Plates of
  // petits fours and the chalked menu are an interpretation of the café.
  W.art('gingham',256,128,g=>{
    g.fillStyle=paper;g.fillRect(0,0,256,128);
    g.fillStyle='#28448f';g.globalAlpha=.54;
    for(let i=0;i<16;i++)g.fillRect(i*16,0,8,128);
    for(let i=0;i<8;i++)g.fillRect(0,i*16,256,8);
  });
  const top=.796;
  function cup(x,z){
    cyl('plain',x,top,z,.099,.015,paper,14,.099,2);
    cyl('plain',x,top+.015,z,.044,.106,pearl,14,.066,2);
    cyl('plain',x,top+.121,z,.059,.002,'#69351b',14,.059,2);
    for(let j=0;j<6;j++){
      const a=j*pi/6,q=t=>V(x+.053+.038*Math.sin(t),top+.07+.032*Math.cos(t),z);
      beam('plain',q(a),q(a+pi/6),.011,.011,paper);
    }
    cyl('plain',x-.017,top+.124,z,.022,.002,'#e1b37b',8,.022,2);
  }
  for(const s of [-1,1]){
    const x=s*1.837,z=7.866,w=2.392;
    table(W,b,shadow,x,z,w,1.074,steel);
    plane('gingham',x,top,z,w,1.092);
    for(const k of [-1,1]){
      panel('gingham',x,top-.554,z+k*.546,w,.554,k>0?0:pi,paper,[[0,0],[1,0],[1,.48],[0,.48]]);
      panel('gingham',x+k*w/2,top-.554,z,1.092,.554,k*pi/2,paper,[[0,0],[.46,0],[.46,.48],[0,.48]]);
    }
    // Menu holder, sample cards, metal tray with rolled lip.
    const u=x+s*.84;
    b(u,top,z+.241,.501,.663,.035,navy);
    b(u,top,z+.249,.532,.035,.283,oak);
    for(const k of [-1,1])panel('display',u,top+.062,z+.241+.022*k,.464,.565,k===1?0:pi,paper,card);
    b(x-.286*s,top,z,1.235,.033,.768,steel);
    b(x-.286*s,top+.033,z,1.19,.004,.727,ink);
    for(const k of [-1,1]){
      b(x-.286*s,top+.033,z+k*.366,1.221,.027,.028,trim);
      b(x-.286*s+k*.596,top+.033,z,.022,.028,.744,trim);
    }
    if(s>0){
      // Scored, curved pastry segments with a paler ridge on each roll.
      for(let j=0;j<3;j++)for(let k=0;k<3;k++)
        croissant(W,x-.662+j*.378,top+.038,z-.221+k*.231);
    }else{
      // Paired macaron shells, lighter filling and taper into the crown.
      for(let j=0;j<5;j++)for(let k=0;k<4;k++){
        const a=x-.155+j*.219,v=z-.262+k*.177,col=['#c77686','#8da156','#db9947','#b4826f'][(j+k)%4];
        cyl('plain',a,top+.037,v,.062,.038,col,9,.078,2);
        cyl('plain',a,top+.075,v,.071,.018,paper,9,.071,0);
        cyl('plain',a,top+.093,v,.078,.039,col,9,.061);
      }
    }
    cup(u,z-.226);
    const X=s*1.446;
    for(let j=0;j<2;j++){
      const Z=3.451+j*2.271;
      shadow(X,Z,.705,.687,.18);
      cyl('metal',X,.017,Z,.313,.054,ink,16,.247);
      cyl('metal',X,.06,Z,.061,.679,steel,10);
      cyl('plain',X,.738,Z,.498,.055,oak,28);
      cyl('plain',X,.792,Z,.488,.004,paper,28,.488,2);
      plane('display',X+.158,top+.003,Z,.204,.204,pearl,note(j+(s>0?2:0)));
      cup(X-.168,Z+.011);
      for(const k of [-1,1]){
        const v=Z+k*.624;
        shadow(X,v,.372,.359);
        for(const a of [-1,1])for(const l of [-1,1])
          b(X+a*.127,.018,v+l*.123,.048,.387,.049,blue,0,-l*.096,a*.096);
        b(X,.392,v,.347,.047,.347,blue);
        b(X,.273,v,.312,.045,.312,blue);
      }
    }
  }
  // Strings of tricolour paper flags between the display walls.
  for(const z of [2.357,7.049]){
    const point=i=>V((i-7)*.582,2.935-.007*i*(14-i),z);
    for(const s of [-1,1])beam('plain',point(s>0?14:0),V(s*4.796,3.01,z),.011,.011,dark);
    for(let j=0;j<14;j++){
      const a=point(j),c=point(j+1),q=a.clone().lerp(c,.5);
      beam('plain',a,c,.011,.011,dark);
      for(let k=-1;k<=1;k++)b(q.x+k*.124,q.y-.238+k*.124*(c.y-a.y)/.582,q.z,.125,.24,.009,[blue,paper,red][k+1],0,0,(c.y-a.y)/.582);
    }
  }
}

// Folded paper, visible from either side. Use the fold planes themselves
// for shading and keep them in the same draw call as the classroom.
function fold(W,a,b,c,col){
  const mesh=W.buf('plain'),n=b.clone().sub(a).cross(c.clone().sub(a)).normalize();
  const color=W.lin(col);
  for(const side of [1,-1]){
    const start=mesh.nv;
    for(const v of [a,b,c])mesh.v(v.x,v.y,v.z,side*n.x,side*n.y,side*n.z,0,0,...color);
    mesh.tri(start,start+1,start+2);
  }
}

// A small mobile over each end of the audience. Leave a clear view of the
// display from all three rows, with the lowest point above the taller guests.
function mobile(W,x,z){
  const {beam,V}=W;
  const point=(u,h,v)=>V(x+u,h,z+v);
  beam('metal',point(0,2.882,0),point(0,3.29,0),.008,.008,ink);
  beam('plain',point(0,2.889,-.896),point(0,2.889,.896),.026,.025,oak);
  for(let j=-1;j<=1;j++){
    const angle=j*1.428-.52,s=Math.sin(angle),c=Math.cos(angle),h=2.245+(.256*j*j-.051*j);
    const p=(u,y,v)=>point(c*u+s*v,y+h,c*v-s*u+j*.775);
    beam('metal',p(0,0,0),p(0,2.889-h,0),.004,.004,steel);
    const tail=p(-.34,.093,0),keel=p(0,-.075,0),chest=p(.132,.022,0),head=p(.233,.153,0);
    for(const side of [-1,1]){
      const hinge=p(-.078,.004,side*.039),wing=p(-.149,.229,side*.341);
      const back=p(-.111,.049,side*.018),tip=p(.301,.1,0);
      fold(W,tail,keel,back,pearl);
      fold(W,back,keel,chest,side===1?'#c5e9f7':'#86c5e1');
      fold(W,hinge,wing,chest,paper);
      fold(W,hinge,wing,back,'#add5eb');
      fold(W,keel,chest,head,paper);
      fold(W,head,p(.19,.106,side*.018),tip,gold);
    }
  }
}

// Standing fan from the edge of the writing demonstration. Each pleat has
// two faces, bamboo ribs and a narrow coloured band just inside the rim.
function foldingFan(W,b,x,z,c){
  const {beam,V}=W;
  const point=(i,r)=>{
    const t=1.172*(i-16)/16;
    return V(x+r*Math.sin(t),.919+r*Math.cos(t),z+(i%2?.022:-.022)*r/.512);
  };
  b(x,.837,z,.689,.046,.224,dark);
  for(let i=0;i<32;i++){
    if(i%2===0)beam('plain',point(i,0),point(i,.506),.014,.012,oak);
    for(const [a,d,col] of [[.182,.429,paper],[.429,.454,c],[.454,.512,'#f3e5bf']]){
      fold(W,point(i,a),point(i+1,a),point(i+1,d),col);
      fold(W,point(i,a),point(i,d),point(i+1,d),col);
    }
  }
  beam('plain',point(32,0),point(32,.51),.014,.012,oak);
  b(x,.882,z,.101,.106,.064,dark);
  b(x,.906,z-.035,.032,.032,.016,gold,0,0,pi/4);
}

function peaceRoom(W,b,shadow){
  const {plane,panel,beam,V,cyl}=W;
  for(const s of [-1,1])mobile(W,s*3.752,5.875);
  const x=2.414,z=2.535;
  shadow(x,z,1.28,.714);
  b(x,.014,z,1.194,.121,.616,dark);
  b(x,.115,z,.881,.772,.451,'#7f4233');
  for(let j=0;j<13;j++)b(x+(j-6)*.066,.151,z+.227,.048,.721,.039,dark);
  b(x,.847,z,1.253,.246,.648,dark);
  b(x,.872,z+.331,1.269,.248,.051,'#853d36');
  b(x,1.093,z,1.298,.033,.677,oak);
  for(const k of [-1,1])b(x+.589*k,.873,z,.074,.224,.679,dark);
  panel('display',x,.246,z+.251,.422,.511,0,paper,card);
  plane('display',x,1.127,z,.329,.329,paper,note(0));
  cyl('metal',x-.405,1.126,z+.245,.081,.027,ink,12);
  beam('metal',V(x-.405,1.148,z+.245),V(x-.307,1.431,z-.015),.018,.017,ink);
  function mic(u,y,v,dx,dy,dz){
    const p=t=>V(u+dx*t,y+dy*t,v+dz*t);
    beam('metal',p(0),p(.76),.041,.042,ink);
    beam('metal',p(.76),p(.82),.049,.049,'#ec8538');
    beam('metal',p(.82),p(1),.063,.064,steel);
  }
  mic(x-.422,1.431,z-.011,.267,.032,-.083);
  mic(x+.275,1.158,z-.189,.127,0,.291);
  for(const k of [-1,1])b(x+.295+k*.042,1.126,z-.128,.016,.043,.086,ink,.407);

  // Three rows of paired tables. Desk colours alternate in the classroom image.
  for(const s of [-1,1])for(let j=0;j<3;j++){
    const X=s*(1.991+.131*(j%2)),Z=4.084+1.735*j;
    table(W,b,shadow,X,Z,2.558,.748,(j+(s>0))%2?'#c4c8c4':'#865346');
    b(X,.217,Z-.283,2.374,.445,.055,navy);
    b(X,.212,Z-.313,2.385,.044,.028,'#63b8cc');
    for(let k=0;k<3;k++){
      const u=X+.825*(k-1),i=(j+k+(s>0?1:0))%4;
      studySet(W,shadow,u,Z,{seat:.608,desk:false});
      plane('display',u,.795,Z+.105,.296,.296,paper,note(i));
      b(u+.219,.795,Z+.096,.016,.013,.239,paint[i],.169);
      b(u,.795,Z-.214,.327,.197,.026,navy);
      panel('display',u,.805,Z-.23,.292,.169,pi,paper,note(i));
      panel('display',u,.805,Z-.198,.292,.169,0,paper,note(i));
    }
    // A small blue water bottle on either end of each row.
    const u=X+s*1.15;
    // The classroom photo shows a blue wrap with a narrow white band.
    // Joined rings have no internal caps.
    cyl('plain',u,.793,Z-.146,.046,.183,'#94ccdd',10,.046,0);
    cyl('plain',u,.976,Z-.146,.046,.051,'#81b4d2',10,.021,0);
    cyl('plain',u,1.027,Z-.146,.021,.023,navy,10,.021,2);
    cyl('plain',u,.842,Z-.146,.048,.074,blue,10,.048,0);
    cyl('plain',u,.887,Z-.146,.049,.014,pearl,10,.049,0);
  }
}

// The 2023 International Showcase photo resolves the scroll rods, cyan
// brush washer, pierced wooden rack, felt mat and dark rectangular inkstone.
function writing(W,b,shadow,x,z,n){
  const {beam,V,cyl,plane,panel}=W;
  table(W,b,shadow,x,z,2.646,1.226,'#864739');
  b(x,.794,z,2.597,.016,1.18,'#b3d4c7');
  const y=.81;
  for(const k of [-1,1]){
    const u=x+k*.622;
    b(u,y,z+.134,.971,.012,.761,'#9fb2bd');
    plane('display',u,y+.014,z+.126,.607,.607,paper,note((n+(k>0?1:0))%4));
    // Black inkstone, brush on the rest and a narrow brass paperweight.
    b(u+.361,y+.013,z-.099,.129,.027,.157,ink);
    // The shallow round well sits in a rectangular inkstone. A paler
    // patch at the back suggests reflected light from the windows.
    cyl('plain',u+.361,y+.04,z-.093,.052,.003,'#17171d',12,.052,2);
    b(u+.361,y+.043,z-.124,.044,.001,.004,'#515364');
    b(u+.358,y+.013,z+.258,.076,.024,.028,dark);
    b(u+.356,y+.039,z+.25,.016,.016,.303,oak,.108);
    b(u+.335,y+.041,z+.083,.018,.013,.053,ink,.108);
    b(u-.361,y+.014,z+.152,.042,.024,.51,'#c4954c');
    // Stacks of practice paper with a small upright example card.
    for(let j=0;j<4;j++)b(u+.059,y+.009*j,z-.418,.516,.009,.192,j%2?trim:paper,.017*j);
    b(u+.054,y+.036,z-.418,.027,.007,.192,dark);
    panel('display',u+.05,y+.081,z-.471,.221,.257,0,paper,card);
    b(u+.05,y+.034,z-.491,.269,.329,.031,dark);
    panel('display',u+.05,y+.063,z-.511,.201,.279,pi,paper,poster((n+(k>0?1:0))%4));
    // Round basin with a flattened lip and a darker pool in the middle.
    const a=u-.367,v=z-.397;
    cyl('plain',a,y,v,.068,.061,'#4498a5',12,.118,0);
    cyl('plain',a,y+.061,v,.118,.048,'#7cc4cb',12,.104,2);
    cyl('plain',a,y+.109,v,.091,.003,'#275965',12,.091,2);
  }
  const v=z-.131;
  b(x,y,v,.388,.029,.179,dark);
  b(x,y+.546,v,.441,.032,.035,dark);
  b(x,y+.171,v,.28,.027,.033,dark);
  for(const k of [-1,1]){
    const u=x+.151*k;
    b(u,y+.025,v,.028,.588,.029,dark);
    cyl('plain',u,y+.591,v,.024,.025,oak,8);
    b(u,y+.027,v,.056,.046,.131,ink);
    for(const sign of [-1,1]){
      beam('plain',V(u,y+.212,v),V(u,y+.046,v+sign*.087),.018,.018,dark);
      b(u,y+.063,v+.047*sign,.018,.066,.066,dark,0,pi/4);
    }
  }
  for(let i=-2;i<=2;i++){
    const u=x+.051*i,h=y+.239+.021*(i%2);
    b(u,y+.503,v,.006,.048,.006,ink);
    b(u,h,v,.014,y+.506-h,.014,i%2?oak:'#d4a55b');
    b(u,h,v,.018,.033,.018,ink);
    cyl('plain',u,h-.049,v,.001,.049,'#302933',7,.012);
    b(x+.046*i,y+.04,v,.016,.134,.017,dark);
    b(x+.046*i,y+.079,v,.037,.037,.027,oak,0,0,pi/4);
  }
}

// The tea set follows the circular tray and cream-and-blue porcelain
// in the photograph from 孟丽红国学馆. The fifth-floor placement is inferred.
function tea(W,b,shadow,x,z){
  const {cyl,beam,V}=W;
  table(W,b,shadow,x,z,2.628,1.201,'#914733');
  b(x,.794,z,2.534,.007,1.117,'#b96835');
  cyl('plain',x,.801,z,.419,.071,paper,32,.448);
  cyl('plain',x,.872,z,.415,.006,'#d2a54c',32);
  cyl('plain',x,.878,z,.37,.004,'#d9b66d',32);
  const y=.882;
  // Three cups and saucers around the pot.
  for(let j=0;j<3;j++){
    const a=pi*.667*j+.127,u=x+.306*Math.sin(a),v=z+.306*Math.cos(a);
    cyl('plain',u,y,v,.098,.018,pearl,14,.112);
    cyl('plain',u,y+.018,v,.045,.083,paper,12,.081);
    cyl('plain',u,y+.101,v,.081,.009,blue,12);
    cyl('plain',u,y+.11,v,.075,.002,'#ae6927',12);
  }
  cyl('plain',x,y,z,.118,.14,pearl,16,.171);
  cyl('plain',x,y+.14,z,.171,.069,paper,16,.111);
  cyl('plain',x,y+.207,z,.119,.012,blue,14);
  cyl('plain',x,y+.219,z,.119,.035,paper,14,.048);
  cyl('plain',x,y+.254,z,.028,.034,blue,10);
  for(let j=0;j<12;j++){
    const a=j*pi/6;
    b(x+.166*Math.sin(a),y+.123,z+.166*Math.cos(a),.018,.03,.016,blue,a,0,pi/4);
  }
  for(let i=0;i<8;i++){
    const p=t=>V(x-.139-.093*Math.sin(t),y+.122+.083*Math.cos(t),z);
    beam('plain',p(i*pi/8),p((i+1)*pi/8),.027,.028,paper);
  }
  beam('plain',V(x+.135,y+.094,z),V(x+.245,y+.214,z),.063,.069,paper);
  beam('plain',V(x+.243,y+.21,z),V(x+.306,y+.229,z),.051,.047,paper);
  // Tea tin, loose tools, folded towel and two short stacks of boxes.
  cyl('plain',x-.733,.802,z-.175,.108,.29,red,14);
  cyl('metal',x-.733,1.092,z-.175,.112,.024,gold,14);
  cyl('plain',x-.707,.802,z+.155,.079,.199,dark,12);
  for(let i=0;i<6;i++)b(x-.707+.016*i,.956,z+.125+.013*i,.019,.178+.022*i,.018,oak,0,0,-.087*i);
  b(x+.657,.803,z+.163,.269,.046,.428,'#e7ad79');
  for(let i=0;i<5;i++)for(const s of [-1,1]){
    b(x+s*1.019,.803+i*.064,z,.329,.061,.544,s===1?red:teal);
    b(x+s*1.019,.859+i*.064,z,.341,.009,.544,gold);
  }
}

function cultureRoom(W,b,shadow){
  const {beam,V,panel,cyl}=W;
  for(let i=0;i<4;i++){
    const x=(1.5-i)*1.341;
    for(const k of [-1,1]){
      beam('plain',V(x-.557,1.601+k*.751,9.592),V(x+.557,1.601+k*.751,9.592),.048,.051,dark);
      beam('plain',V(x+.422*k,2.357,9.592),V(x,2.681,9.605),.007,.007,ink);
    }
    panel('display',x,.859,9.592,.986,1.469,pi,paper,poster(i));
  }
  writing(W,b,shadow,-1.994,3.634,0);
  writing(W,b,shadow,1.994,3.634,1);
  writing(W,b,shadow,1.994,6.857,2);
  tea(W,b,shadow,-1.994,6.857);
  // Cylindrical lanterns, folded paper and tassels over the back tables.
  for(const s of [-1,1])for(const j of [-1,1]){
    const x=s*2.033+j*.743,z=6.887;
    cyl('plain',x,2.766,z,.013,.524,dark,7,.013,0);
    // Paper swells between the cane hoops, brightest around the lamp.
    const paperRings=[],glow=[];
    for(let i=0;i<=8;i++){
      const u=i/4-1;
      paperRings.push([.152+.078*Math.sqrt(1-u*u*.94)-(i%2?.005:0),i*.0544]);
      glow.push(i%2?red:i>1&&i<7?'#f6784a':'#dc4b37');
    }
    turned(W,'plain',x,2.311,z,paperRings,glow,16);
    for(const h of [2.292,2.745])cyl('metal',x,h,z,.153,.026,gold,12);
    cyl('plain',x,2.129,z,.044,.181,gold,7,.016);
  }
}

const rooms={cafe:cafeRoom,peace:peaceRoom,culture:cultureRoom};
export function makeCultureRoom(W,id){
  const {block,shadow}=roomShell(W,width,depth,3.29,{doorway:{z:doorZ,width:1.3,height:2.4}});
  lessonDoor(W,depth);
  W.art('display',1024,1024,g=>sheet(g,id));
  classroom(W,block,shadow,id);
  rooms[id](W,block,shadow);
}
