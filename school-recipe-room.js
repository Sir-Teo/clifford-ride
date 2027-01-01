// The 01:33–01:36 recipe sequence in the CIS Showcase informs the Grade
// 6 classroom. Programme numbers are from March 2026. All art is original.
import {roomShell,ink,pearl,steel,pi,trim,paint,rearBookcase} from './school-fittings.js';
import {width,depth,doorZ} from './international-plan.js';
import {lessonDoor} from './school-lessons.js';
import {blueCurtain,studySet} from './school-secondary.js';

const navy='#153563',blue='#2755b4',red='#c33537',paper='#fffdf4',ochre='#f8c950';
const magnets=[blue,'#cd6037',red,'#966eb8'];
const uv=(x,y,w,h)=>[[x,y+h],[x+w,y+h],[x+w,y],[x,y]].map(([u,v])=>[u/1024,1-v/1024]);
const screen=uv(0,0,766,434),pennant=uv(768,0,256,352);
const card=i=>uv(i*242,448,240,366),strip=i=>uv(i*126,828,123,186);

function graphics(g,food){
  const fill=(x,y,w,h,c)=>{g.fillStyle=c;g.fillRect(x,y,w,h)};
  const dot=(x,y,r,c)=>{g.fillStyle=c;g.beginPath();g.arc(x,y,r,0,2*pi);g.fill()};
  function type(x,y,s,size,c=ink,width=220){
    g.font='bold '+size+'px sans-serif';g.textAlign='center';g.fillStyle=c;g.fillText(s,x,y,width);
  }
  if(food){
    // A paused process video, illustrated as a still-life of the workbench.
    fill(0,0,768,438,'#232831');
    for(let j=0;j<12;j++)fill(203,j*33,363,33,j%2?'#dfb17d':'#e4bc87');
    fill(238,51,293,303,'#f5d3a7');
    dot(382,199,121,'#936e47');dot(382,197,116,steel);dot(382,197,101,'#5a5957');
    for(let i=0;i<91;i++){
      const r=78*Math.sqrt(i/91);
      fill(370+r*Math.sin(i*2.4),185+r*Math.cos(i*2.4),25,21,[ochre,'#deaa4b','#86a264','#ffe3a1'][i%4]);
    }
    fill(20,391,723,4,'#b6c2c6');fill(20,391,441,4,red);dot(461,393,8,red);
    type(105,107,'GRADE 6',27,pearl);type(105,147,'Recipes',35,pearl);
    type(663,329,'STEP  3',26,ochre);type(663,359,'Mix',26,pearl);
    // The right marker-board leaf is just visible before the camera
    // turns toward the checked tables. Only its heading is legible.
    fill(768,354,256,90,paper);
    type(895,402,'ELA Homework',34,ink,241);
    fill(782,411,222,3,'#39888c');
    for(let j=0;j<5;j++)fill(782+j*44,424,24+j*4,3,paint[j]);
  }else{
    fill(0,0,768,438,navy);
    for(let i=0;i<15;i++){
      fill(24+i*50,0,2,432,'#386494');
      fill(0,15+i*30,768,2,'#2d507d');
    }
    dot(381,189,158,'#346fac');
    for(let i=0;i<11;i++){
      g.lineWidth=3;g.strokeStyle='#73adca';g.beginPath();
      g.ellipse(381,189,158,Math.max(1,158-i*15),i%2*pi/2,0,pi*2);g.stroke();
    }
    fill(43,26,140,52,red);type(112,66,'LIVE',39,pearl);
    fill(0,233,768,124,navy);fill(0,357,768,65,red);
    type(384,314,'CAMPUS NEWS',77,paper,720);type(384,404,'Clifford School   ·   校园新闻',38,paper,720);
  }
  // Blue house pennant, gold text and painted emblem.
  fill(768,0,256,352,navy);type(896,66,food?'Dragons':'Reporters',40,ochre);
  dot(896,190,94,ochre);dot(896,190,88,'#161e31');
  for(let i=0;i<26;i++){
    const t=i/26*pi*1.75;
    dot(896+(68-i)*Math.cos(t),190+(68-i)*Math.sin(t),13-i*.39,'#4b96c9');
  }
  type(896,205,food?'龙':'PRESS',38,paper);
  fill(768,328,256,24,ochre);
  // The four round magnets at 01:33 occupy the narrow margin beside
  // the last exhibit card. Their small interior marks are illustrative.
  for(const [i,c] of magnets.entries()){
    const y=476+i*56;
    dot(996,y,22,c);dot(996,y,16,navy);dot(996,y,11,c);dot(990,y-6,4,paper);
  }
  const titles=food?[['GERMAN','POTATO','SALAD'],['Recipe','Process','Writing'],['GREEK','PITA','BREAD'],['SPICE','&','RICE']]:
    [['WHO','WHAT','WHEN'],['WHERE','WHY','HOW'],['ON','THE','AIR'],['EDIT','AND','CHECK']];
  for(let i=0;i<4;i++){
    const x=i*242,y=448,c=paint[i];
    fill(x,y,240,366,c);fill(x+7,y+7,226,352,food&&!i?'#fff291':paper);
    if(food&&!i){
      // Uneven lettering, a close-up of the bowl, a blue paper fold
      // and short notes on the yellow board seen at 01:35.
      for(const [j,word] of titles[0].entries()){
        for(const [k,letter] of [...word].entries()){
          g.save();g.translate(23+24*k,507+46*j+3*Math.sin(k*4-j));
          g.rotate(.066*Math.cos(k*2+j));
          type(0,0,letter,47,[ink,red,'#43766b'][j],24);
          g.restore();
        }
      }
      fill(160,474,67,103,paper);
      dot(193,525,31,steel);
      for(let j=0;j<34;j++){
        const r=Math.sqrt(j)*4.2;
        dot(193+r*Math.cos(j*2.4),525+r*Math.sin(j*2.4),5,[ochre,'#b79643','#72984e','#fbe9b6'][j%4]);
      }
      g.fillStyle=blue;g.beginPath();g.moveTo(28,650);g.lineTo(105,622);
      g.lineTo(88,721);g.closePath();g.fill();
      // Illustrated fold-out and ingredient key, without student text.
      for(let j=0;j<7;j++)fill(37+j*6,654+j*6,52-j*6,2,'#81add4');
      type(171,645,'INGREDIENTS',14,'#b55134',98);
      fill(123,649,96,2,'#b55134');
      for(let j=0;j<3;j++){
        const x=137+32*j;
        dot(x,675,11,['#edbf63','#7d994a','#e4ab96'][j]);
        fill(x-9,693,18,2,ink);
      }
      for(let j=0;j<3;j++)fill(122,706+j*9,55+j*21%43,3,paint[(j+2)%8]);
      for(let j=0;j<4;j++)fill(22,747+j*13,128+j*19,4,ink);
      continue;
    }
    for(let j=0;j<3;j++)type(x+120,514+j*44,titles[i][j],43,j===1?red:ink,210);
    dot(x+73,680,51,c);dot(x+73,680,43,'#f3dec0');
    for(let j=0;j<31;j++)dot(x+73+Math.sin(j*2.38)*j,y+231+Math.cos(j*2.38)*j,7,paint[(i+j)%8]);
    for(let j=0;j<11;j++)fill(x+137,637+j*9,57+j*23%29,3,ink);
    for(let j=0;j<4;j++)fill(x+28,749+j*11,127+(i*31+j*27)%56,4,ink);
  }
  for(let i=0;i<8;i++){
    const x=i*126;
    fill(x,828,123,186,paper);fill(x+4,833,115,31,paint[i]);
    type(x+61,857,(food?['PREP','MIX','TASTE','SERVE']:['PLAN','FILM','EDIT','CHECK'])[i%4],19,paper,109);
    for(let k=0;k<5;k++)fill(x+9,878+k*9,54+(i*9+k*17)%51,3,ink);
    fill(x+8,934,107,69,paint[(i+3)%8]);dot(x+57,970,21,ochre);
  }
}

export function makeShowcase(W,d){
  const {block:b,shadow}=roomShell(W,width,depth,3.29,{doorway:{z:doorZ,width:1.3,height:2.4}});
  const {panel,art,plane}=W,food=d.id==='recipes';
  lessonDoor(W,depth);
  art('display',1024,1024,g=>graphics(g,food),true);
  // Wide sliding marker board, garland and house magnets. The demo
  // display sits forward of both leaves, with cards below the tray.
  b(0,.874,.066,6.84,1.629,.128,'#7d7061');
  b(0,.938,.14,6.706,1.5,.035,paper);
  b(0,.88,.179,6.831,.046,.19,steel);
  b(0,.895,.212,2.857,1.614,.105,ink);
  panel('display',0,.936,.27,2.766,1.549,0,paper,screen);
  for(let i=0;i<8;i++)panel('display',(i-3.5)*.289,.226,.037,.247,.39,0,paper,strip(i));
  // The screen covers the middle of the trim. Keep both exposed runs.
  for(let k=0;k<32;k++)if(k<9||k>22)
    panel('plain',(k-15.5)*.205,2.372,.176,.185,.055,0,paint[k%8]);
  for(let i=0;i<4;i++){
    const x=-2.762+i%2*.866,y=2.045-.421*Math.floor(i/2);
    panel('plain',x,y,.173,.638,.094,0,magnets[i]);
    // Clip to the disc so the unlit artwork leaves no bright square
    // around each magnet when the marker board is in shade.
    const disc=W.buf('display'),start=disc.nv;
    for(let j=0;j<12;j++){
      const a=j*pi/6,c=Math.cos(a),s=Math.sin(a);
      disc.v(x+.301+.091*c,y+.047+.091*s,.179,0,0,1,
        (996+21*c)/1024,1-(476+i*56-21*s)/1024,1,1,1);
      if(j>1)disc.tri(start,start+j-1,start+j);
    }
  }
  if(food)panel('display',2.354,1.899,.166,1.582,.553,0,paper,uv(768,354,256,90));
  for(let i=0;i<6;i++)panel('plain',2.254,(food?1.742:2.107)-i*.127,.171,1.157-i%3*.16,.018,0,i===0?navy:steel);
  for(const k of [-1,1]){
    b(3.345*k,2.64,.114,.198,.392,.201,steel);
    b(3.345*k,2.662,.22,.173,.342,.016,'#626669');
    b(k*1.04,.002,.18,1.254,.071,.207,trim);
  }
  b(3.961,2.566,.094,.908,.035,.04,ochre);
  panel('display',3.961,1.365,.093,.856,1.209,0,paper,pennant);
  blueCurtain(W,4.412,1.61,2.341,'#4273c4');
  blueCurtain(W,4.412,8.451,1.425);
  b(4.457,2.84,4.97,.057,.053,9.393,steel);
  for(let j=0;j<8;j++)panel('display',4.343,2.28,3.17+j*.64,.259,.424,-pi/2,pearl,strip(j));
  for(const x of [-3.377,3.377]){
    shadow(x,9.451,2.128,.422);
    rearBookcase(W,x,9.451,2.04,1.85,4,2);
  }
  // Exhibition boards on the rear and corridor walls.
  for(let i=0;i<2;i++){
    const u=i?-4.703:0,z=i?5.963:9.67;
    b(u,1.009,z,i?.132:4.418,1.673,i?5.924:.132,'#a2613d');
    b(u+(i?.073:0),1.065,z-(i?0:.073),i?.027:4.314,1.56,i?5.79:.027,i?'#992f37':'#196f75');
    if(i){
      for(let j=0;j<20;j++)panel('display',u+.092,1.16+.699*Math.floor(j/10),z-(j%10-4.5)*.553,.411,.632,pi/2,pearl,strip(j%8));
    }else for(let j=0;j<4;j++)panel('display',(1.5-j)*1.017,1.172,z-.095,.897,1.358,pi,pearl,card(j));
  }
  // Teaching desk, cabling and paired blue plastic stools.
  shadow(-2.441,.617,1.833,.739);
  b(-2.441,.024,.631,1.761,.761,.567,'#e0ded6');
  b(-2.441,.785,.631,1.824,.063,.618,'#eeeae1');
  b(-2.441,.702,.925,1.713,.032,.013,ink);
  b(-2.516,.848,.532,.318,.222,.089,ink);b(-2.516,1.009,.566,.624,.35,.061,'#343842');
  b(-2.008,.848,.67,.378,.069,.258,navy);
  for(let j=0;j<6;j++)b(-2.008,.918+.003*j,.67,.337,.003,.232,paper,j*.047);
  for(let j=0;j<2;j++){
    const x=-1.246+j*.414;
    shadow(x,.615,.379,.391);
    for(const l of [-1,1])for(const k of [-1,1])
      b(x+.138*l,.014,.615+.138*k,.055,.394,.055,blue,0,k*.083,-l*.083);
    b(x,.392,.615,.34,.047,.343,blue);
    b(x,.272,.615,.324,.051,.312,blue);
  }
  function bench(x,z,w){
    shadow(x,z,w+.084,.809);
    b(x,.744,z,w,.047,.776,'#e6ddca');
    b(x,.677,z,w-.14,.067,.646,steel);
    for(const k of [-1,1])for(const a of [-1,1]){
      b(x+(w/2-.123)*k,.021,z+.283*a,.051,.667,.051,steel);
      b(x+(w/2-.123)*k,.001,z+.283*a,.064,.035,.066,ink);
    }
  }
  if(food)recipes(W,b,bench);
  else newsroom(W,b,shadow,bench);
  for(const k of [-1,1])for(let j=0;j<3;j++){
    const x=k*(1.044+j*1.094),z=7.751;
    studySet(W,shadow,x,z);
    plane('display',x,.754,z,.213,.316,pearl,strip(j));
    b(x+.18,.755,z,.012,.009,.175,paint[j],-.17);
    if(!food){
      b(x-.155,.754,z-.073,.315,.02,.244,ink);
      b(x-.155,.773,z-.174,.322,.21,.017,ink,0,-.125);
      panel('display',x-.155,.79,z-.151,.303,.172,0,pearl,screen);
    }
  }
}

// CIS Showcase 01:34–01:35, before the camera closes in on the yellow
// board. The steel bowls curve inward at the foot, with most of the
// rim visible above the salad. The adjacent cups sit in rows in front
// of a black handled pot. Fill levels and the number of cups are inferred.
// Share vertices along the rings, except at the lip and the fill line.
// The table hides the bases, so neither vessel needs a bottom cap.
const circle=n=>Array.from({length:n},(_,i)=>[Math.cos(2*pi*i/n),Math.sin(2*pi*i/n)]);
const bowlRim=circle(16),cupRim=circle(9);
function vessel(W,x,y,z,bowl){
  const b=W.buf(bowl?'metal':'plain'),points=bowl?bowlRim:cupRim,n=points.length;
  const ring=(r,h,angle,tint)=>{
    const start=b.nv,c=W.lin(tint),ny=Math.cos(angle),radial=Math.sin(angle);
    for(const [u,v] of points){
      b.v(x+r*u,y+h,z+r*v,u*radial,ny,v*radial,0,0,...c);
    }
    return start;
  };
  const join=(a,c)=>{
    for(let i=0;i<n;i++){
      const j=(i+1)%n;
      b.tri(a+i,a+j,c+i,c+i,a+j,c+j);
    }
  };
  const r=bowl?.234:.056,h=bowl?.19:.114,depth=bowl?.067:.022;
  const base=ring(bowl?.092:.039,0,bowl?2.65:1.72,bowl?'#8d7a71':trim);
  const rim=ring(r,h,1.72,bowl?'#deded4':paper);
  if(bowl){
    const middle=ring(.196,.075,2.11,'#a4a4ab');
    join(base,middle);join(middle,rim);
  }else join(base,rim);
  const inner=bowl?.224:.051,floor=bowl?.19:.048;
  join(ring(r,h,0,paper),ring(inner,h,0,paper));
  join(ring(inner,h,-1.38,bowl?steel:pearl),ring(floor,h-depth,bowl?-.95:-1.44,bowl?'#817b70':trim));
  const fill=ring(floor,h-depth,0,bowl?'#c6ae75':'#d5c2a1');
  for(let i=1;i<n-1;i++)b.tri(fill,fill+i,fill+i+1);
}

// Both gingham patterns and all the folded hems use a single batch.
function recipes(W,b,bench){
  const {art,cyl,beam,V,panel,plane}=W;
  const top=.796;
  art('gingham',256,160,g=>{
    g.fillStyle=paper;g.fillRect(0,0,256,160);g.globalAlpha=.57;
    for(const [i,tint] of ['#d8374a','#57a886'].entries()){
      g.fillStyle=tint;
      for(let j=0;j<32;j++)g.fillRect(8*j,i*80,4,80);
      for(let j=0;j<10;j++)g.fillRect(0,i*80+8*j,256,4);
    }
  });
  for(const [i,x] of [-2.114,2.114,-2.114,2.114].entries()){
    const z=i<2?3.38:6.102,w=2.837,v=i===0||i===3?.5:0;
    const cloth=(u,h)=>[[0,v+.498-h],[u,v+.498-h],[u,v+.498],[0,v+.498]];
    bench(x,z,w);
    plane('gingham',x,top,z,w,.806,paper,cloth(1,.496));
    for(const k of [-1,1]){
      panel('gingham',x,top-.578,z+k*.402,w,.578,k===1?0:pi,paper,cloth(1,.35));
      panel('gingham',x+k*w/2,top-.578,z,.804,.578,k*pi/2,paper,cloth(.28,.35));
    }
    // Coloured easel, ingredient card and a small folded menu.
    const side=Math.sign(x),u=x+side*.744;
    b(u,top,z-.24,.749,1.064,.054,paint[i]);
    panel('display',u,top+.026,z-.209,.679,1.023,0,pearl,card(i));
    panel('display',u,top+.029,z-.272,.669,1.011,pi,pearl,card(i));
    if(i!==0)b(u,top+.765,z-.235,.034,.575,.023,steel);
    if(i===0){
      // The close-up shows the German tricolour attached to the top
      // left edge, and a smaller matching sample tucked at the foot.
      for(let j=0;j<3;j++){
        b(u-.222,top+1.063+j*.05,z-.238,.228,.05,.018,[ochre,red,ink][j]);
        b(u-.279,top+.021+j*.035,z-.204,.118,.035,.012,[ochre,red,ink][j]);
      }
    }
    b(u,top,z+.288,.227,.141,.018,paper);
    panel('display',u,top+.006,z+.299,.212,.13,0,pearl,strip(i));
    if(i===0||i===3){
      // Rolled rims, recessed steel interiors, spoons and diced potato.
      for(let j=0;j<2;j++){
        const a=x-side*(.085+j*.612);
        vessel(W,a,top,z,true);
        for(let n=0;n<19;n++){
          const r=.036*Math.sqrt(n),t=n*2.4;
          b(a+r*Math.cos(t),top+.117+n%3*.004,z+r*Math.sin(t),.057,.035,.044,n%5?'#efcb7d':'#8baf5a',t,.12);
        }
        if(j){
          beam('metal',V(a,top+.162,z),V(a-side*.229,top+.391,z-.119),.024,.012,steel);
          cyl('plain',a,top+.146,z,.042,.023,'#85af5a',10,.057,2);
        }
      }
    }else{
      // Insulated pot, sample cups and the propped tablet in the film.
      cyl('plain',x,top,z,.16,.286,ink,14);
      cyl('metal',x,top+.285,z,.179,.023,steel,14);
      cyl('plain',x,top+.305,z,.055,.038,ink,12);
      for(const s of [-1,1])b(x+.18*s,top+.216,z,.086,.052,.087,ink,0,0,-s*.24);
      for(let j=0;j<15;j++){
        const a=x-side*(.295+(j%5)*.125),v=z-.123+.156*Math.floor(j/5);
        vessel(W,a,top,v,false);
      }
      b(x-side*1.049,top,z+.05,.299,.207,.026,ink);
      panel('display',x-side*1.049,top+.014,z+.065,.268,.169,0,paper,screen);
    }
  }
}

// The reporter activity is listed for 210. The portable drop and folding
// screens follow the school's performance photos. Camera kit is inferred.
function newsroom(W,b,shadow,bench){
  const {panel,plane,cyl,beam,V}=W;
  for(const k of [-1,1]){
    const x=k*2.074;
    bench(x,3.31,2.76);
    b(x,.047,3.675,2.681,.679,.064,navy);
    b(x,.086,3.711,2.66,.038,.014,red);
    panel('display',x,.174,3.713,.886,.484,0,paper,screen);
    for(const j of [-1,1]){
      const u=x+.654*j;
      plane('display',u,.797,3.291,.246,.308,paper,strip(j+3));
      cyl('metal',u+.235,.793,3.444,.069,.023,ink,9);
      beam('metal',V(u+.235,.815,3.444),V(u+.235,1.051,3.277),.014,.016,steel);
      b(u+.235,1.018,3.277,.063,.065,.122,ink,0,-.44);
      b(u+.235,1.004,3.31,.073,.064,.052,red);
      studySet(W,shadow,u,1.989,{desk:false,seat:.498});
    }
    // Weighted tripod legs, spreaders and pan handle with a graduated
    // lens barrel. Both cameras point back towards the presenters.
    const z=k===1?5.722:6.17;
    shadow(x,z,1.14,.912,.23);
    for(let j=0;j<3;j++){
      const t=2*pi*j/3,dx=Math.sin(t),dz=Math.cos(t);
      const pt=(r,h)=>V(x+r*dx,h,z+r*dz);
      beam('metal',pt(.53,.033),pt(.08,1.173),.041,.037,steel);
      beam('metal',pt(.304,.608),pt(.08,1.173),.058,.046,ink);
      beam('metal',pt(0,.261),pt(.454,.241),.019,.017,ink);
      cyl('plain',x+.53*dx,.003,z+.53*dz,.035,.046,ink,8);
    }
    cyl('metal',x,.261,z,.022,.957,ink,10);
    cyl('metal',x,1.139,z,.134,.108,ink,10);
    b(x,1.247,z,.268,.214,.373,'#272936');
    b(x,1.458,z,.138,.026,.166,ink);
    b(x,1.426,z-.016,.055,.034,.083,red);
    for(let i=0;i<4;i++)
      beam('metal',V(x,1.355,z-.18-.042*i),V(x,1.355,z-.225-.042*i),.19,.178,i===2?steel:ink);
    b(x-.25,1.273,z+.116,.267,.161,.036,ink);
    panel('display',x-.25,1.281,z+.136,.241,.141,0,paper,screen);
    beam('metal',V(x+.105,1.209,z+.058),V(x+.18,1.022,z+.476),.025,.025,ink);
  }
  // Portable drop with upright supports and a three-leaf woven screen.
  for(const k of [-1,1]){
    cyl('metal',-3.961,0,5.48+k*1.191,.028,2.628,ink,8);
    b(-3.961,.006,5.48+k*1.191,.663,.042,.072,ink);
  }
  b(-3.961,2.561,5.48,.071,.071,2.499,ink);
  b(-3.951,.29,5.48,.036,2.263,2.327,'#dce9ed');
  panel('display',-3.926,.846,5.48,1.964,1.105,pi/2,paper,screen);
  for(let j=0;j<3;j++){
    const z=5.422+(j-1)*.702,t=j%2?.37:-.37;
    b(3.929,.051,z,.043,1.908,.76,'#cc9657',t);
    for(const k of [-1,1])b(3.929+k*.379*Math.sin(t),.011,z+k*.351,.053,1.968,.047,'#724533',t);
    for(let r=0;r<16;r++)b(3.899,.089+r*.117,z,.012,.012,.732,'#a76f45',t);
  }
}
