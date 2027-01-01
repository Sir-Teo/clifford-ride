import {exitSign,grille,speaker} from './school-room-fittings.js';
import {roomShell,bookcase,bookSpine,workBoard,pi,ink,trim,pearl,steel,paint} from './school-fittings.js';
export const libraryViews=[
  [1.46,1.41,12.7,340,-6,57],[-1.96,1.25,8.54,279,8,61],
  [-1.06,1.38,4.97,334,-6,64],[3.44,1.19,6.63,206,-13,62]
];

export function libraryExit(x,z){
  // Shelf aisles narrow around two pillars before the cross aisle.
  if(z<4.58){
    const lane=x< -4.4?-5.1:x< -2.86?-3.65:x< -.31?-1.34:x<1.36?.53:x<3.61?2.84:4.66;
    if(Math.abs(x-lane)>.094)return [lane,z];
  }
  if(z<4.73)return [x,4.87];
  if(z<6.88){
    // Step back out of a space between two chair backs before turning.
    if(z>5&&(Math.abs(x+3.31)<.48||Math.abs(x-.68)<.48))return [x,4.87];
    if(x< -4.97||x>5.15||x> -4.39&&x< -2.23||x> -.4&&x<1.77)
      return [x< -3.3?-4.62:x<.68?-1.34:2.78,z];
  }
  if(z<7.32)return [x,7.51];
  if(z>8.06){
    if(x< -4.52)return [-3.64,z];
    // Far wall cabinets and table leave a narrow gap around the column.
    if(z>11.12&&Math.abs(x)>1.68){
      if(z>13.2)return [x,12.8];
      if(x>3&&z>12.9&&z<13.05)return [x,13.11];
      if(z>12.04&&x> -2.71||Math.abs(x)<2.22)return [0,z];
      if(x<0&&x> -2.71)return [-3.64,z];
      if(x>0&&x<3.95&&(x<2.71||x>2.94))return [2.83,z];
    }
    return [x,7.67];
  }
}

// A class in white shirts stands in a row below two lines of lettering.
// The words are too small to read, so short strokes stand in for them.
function hanging(g){
  g.save();g.translate(768,0);
  const sky=g.createLinearGradient(0,0,0,320);
  sky.addColorStop(0,'#c6d4d8');sky.addColorStop(.5,'#8fa9ab');sky.addColorStop(1,'#4d6058');
  g.fillStyle=sky;g.fillRect(0,0,256,320);
  g.fillStyle='#35534a';
  for(const [x,y,s] of [[28,74,1],[222,62,1.2],[193,96,.8]]){
    g.fillRect(x-2,y,4,96);
    for(let k=0;k<9;k++){
      g.save();g.translate(x,y);g.rotate(k*.7);g.beginPath();g.ellipse(17*s,0,19*s,4,0,0,2*pi);g.fill();g.restore();
    }
  }
  g.fillStyle='#6d8589';g.beginPath();g.moveTo(0,168);
  for(let k=0;k<9;k++)g.lineTo(k*32,150-14*Math.sin(k*2.1));
  g.lineTo(256,200);g.lineTo(0,200);g.fill();
  g.fillStyle='#8e3a3c';
  for(let k=0;k<9;k++)for(const [u,v,w,h] of [[0,0,15,3],[2,7,11,3],[6,0,3,19],[0,15,15,3],[k%3*4,3,3,13]])
    g.fillRect(39+k*20+u,22+v,w,h);
  g.fillStyle='#39464c';for(let k=0;k<11;k++)g.fillRect(28+k*18,54,11+k*3%5,7);
  for(let row=0;row<2;row++)for(let k=0;k<10;k++){
    const x=20+k*24-row*5,y=168+row*27+2*Math.sin(k*3+row);
    g.fillStyle='#f0efe9';g.fillRect(x-9,y+10,19,40);
    g.fillStyle='#27324a';g.fillRect(x-8,y+46,17,46);
    g.fillRect(x-1,y+13,3,19);
    g.fillStyle='#dcb393';g.beginPath();g.ellipse(x,y+2,6.5,8,0,0,2*pi);g.fill();
    g.fillStyle='#28231f';g.beginPath();g.ellipse(x,y-2,7.4,6.5,0,pi,2*pi);g.fill();
    if(k%2)g.fillRect(x-7.5,y-3,3,13);
  }
  g.fillStyle='#4b5148';g.fillRect(0,292,256,28);
  g.fillStyle='#e9ebe7';g.fillRect(0,0,256,6);g.fillRect(0,314,256,6);
  g.restore();
}

// Three hopscotch lanes share a woven blue field in the wide view.
// Number 10 has a rounded end. See docs/school-library.md for both angles.
function displays({art,plane,panel,compact}){
  art('carpet',768,512,g=>{
    g.fillStyle='#a3bac6';g.fillRect(0,0,768,512);
    const edge='#a65c68';
    g.strokeStyle=edge;g.lineWidth=4;g.strokeRect(5,5,758,502);
    g.textAlign='center';g.textBaseline='middle';g.font='bold 52px serif';
    for(let i=0;i<3;i++){
      g.save();g.translate(702,96+160*i);g.rotate(-pi/2);
      const tile=(x,y,w,h,c)=>{
        g.fillStyle=c;g.strokeStyle=edge;g.lineWidth=4;
        g.fillRect(x,y,w,h);g.strokeRect(x,y,w,h);
      };
      for(const [x,y,w,h,c] of [[-77,-606,154,54,'#d9c856'],[-79,-472,158,52,'#85bad6'],
        [-79,-280,158,110,'#e7d59f'],[-79,-130,158,107,'#efa14e']]){
        tile(x,y,w,h,c);
        g.fillStyle='#33364970';
        for(let j=1;j<13;j++)g.fillRect(x+j*w/13,y,4,h);
        for(let j=1;j<6;j++)g.fillRect(x,y+j*h/6,w,2);
      }
      for(const [j,y] of [0,1,2,2,3,4,5,5,6,7].entries()){
        const x=j===2||j===6?-34:j===3||j===7?34:0,v=-68*y;
        if(j===9){
          g.beginPath();g.arc(x,v,66,pi,2*pi);g.closePath();
          g.fillStyle='#e58865';g.fill();g.stroke();
        }else tile(x-34,v-68,68,68,['#83b9a5','#91bede','#ebd6bd','#dd746a','#e7c257',
          '#aab6d8','#e89652','#e78085','#eed592'][j]);
        g.lineWidth=2;g.strokeStyle='#7e4658';g.fillStyle=paint[(j+3)%8];
        g.fillText(j+1,x,v-31);g.strokeText(j+1,x,v-31);
      }
      g.restore();
    }
    g.fillStyle='#f9f2e652';
    for(let j=0;j<768;j+=5)g.fillRect(j,0,1,512);
    for(let i=0;i<512;i+=5)g.fillRect(0,i,768,1);
    // Across the rug the sun patch breaks at the window mullions.
    const glow=g.createRadialGradient(713,308,12,713,308,162);
    glow.addColorStop(0,'#fff8c38a');glow.addColorStop(1,'#fff8c300');g.fillStyle=glow;
    for(let i=0;i<3;i++)g.fillRect(546,194+i*82,222,68);
  });
  plane('carpet',.43,.011,9.29,5.7,3.94);
  art('banner',compact?640:1024,compact?200:320,(g,w,h)=>{
    g.scale(w/1024,h/320);
    hanging(g);
    const sky=g.createLinearGradient(0,0,768,319);
    sky.addColorStop(0,'#28695e');sky.addColorStop(.66,'#69b3c9');sky.addColorStop(1,'#a3c6a2');
    g.fillStyle=sky;g.fillRect(0,0,768,320);
    for(let i=0;i<12;i++){
      g.save();g.translate(113,216);g.rotate(i*pi/6);
      g.fillStyle=i%2?'#ea94ad':'#df6089';g.beginPath();g.ellipse(0,-43,21,49,0,0,2*pi);g.fill();g.restore();
    }
    g.fillStyle='#e3b245';g.beginPath();g.arc(113,216,24,0,2*pi);g.fill();
    for(let i=0;i<7;i++){
      g.save();g.translate(253+i*75,242+13*Math.sin(i));g.rotate(Math.sin(i*14)*.22);
      g.fillStyle=paint[i];g.fillRect(-32,-62,64,128);
      g.fillStyle=pearl;g.fillRect(-25,-41,50,7);g.fillRect(-25,-23,35,4);
      g.restore();
    }
    g.fillStyle='#903947';g.strokeStyle=pearl;g.lineWidth=5;
    for(const [t,x,y,n] of [['知识就是力量。',55,64,53],['培根',525,62,40],['Knowledge is power.',56,124,49],['Francis Bacon',561,120,27]]){
      g.font='bold '+n+'px sans-serif';g.strokeText(t,x,y);g.fillText(t,x,y);
    }
  });
  const part=(a,b)=>[[a/1024,0],[b/1024,0],[b/1024,1],[a/1024,1]];
  panel('banner',-5.963,1.818,9.968,3.035,1.345,pi/2,pearl,part(0,767));
  // The tall hanging fills the next bay between the piers, above the
  // stacks. Its picture is a stand-in for the class seen in both views.
  panel('banner',-5.985,2.06,3.43,1.72,2.3,pi/2,pearl,part(770,1023));
  art('bookClub',768,128,(g,w,h)=>{
    g.fillStyle='#87b876';g.fillRect(0,0,w,h);
    g.strokeStyle='#b9ddab';g.lineWidth=13;
    for(let i=-1;i<23;i++){g.beginPath();g.moveTo(i*43,0);g.lineTo(i*43-67,h);g.stroke()}
    for(let i=0;i<9;i++){
      const x=i*85+41;
      g.fillStyle='#f4d472';g.beginPath();g.arc(x,68,19,0,pi*2);g.fill();
      g.fillStyle=paint[i%8];g.fillRect(x-26,77,52,31);
      g.fillStyle=pearl;g.fillRect(x-1,77,2,30);
    }
    g.fillStyle='#a13342';g.font='bold 31px sans-serif';g.textAlign='center';
    g.fillText('WE GO BANANAS FOR BOOKS',384,43);
    for(let i=0;i<32;i++){g.fillStyle=paint[i%8];g.fillRect(i*24,0,24,9);g.fillRect(i*24,h-10,24,10)}
  });
  panel('bookClub',-5.829,1.04,9.968,3.035,.75,pi/2);
}

// Two yellow seats and a soft toy in a striped top, under the book display.
function storyCorner({box,beam,V,lin,buf},shadow){
  const mesh=buf('plain'),fur='#b76436',navy='#304877';
  function oval(x,y,z,w,h,d,c,n=6){
    const vertex=(u,v,t)=>mesh.v(x+u*w,y+v*h,z+t*d,u,v,t,0,0,...lin(c));
    const lo=vertex(0,-1,0),hi=vertex(0,1,0),base=mesh.nv;
    for(let j=0;j<n;j++){
      const a=2*pi*j/n;
      for(const v of [-.707,0,.707]){
        const r=Math.sqrt(1-v*v);
        vertex(r*Math.cos(a),v,r*Math.sin(a));
      }
      const k=base+3*j,q=base+3*((j+1)%n);
      mesh.tri(lo,k,q,k,k+1,q,k+1,q+1,q,k+1,k+2,q+1,k+2,q+2,q+1,hi,q+2,k+2);
    }
  }
  const x=-5.068,z=10.251;
  for(const s of [-1,1]){
    const v=z+.628*s;
    shadow(x,v,.44,.44);
    oval(x,.166,v,.252,.211,.252,'#f2bd24',10);
    for(const t of [-1,1]){
      beam('metal',V(x+t*.239,0,z+s*.175),V(x+t*.133,.402,z+s*.171),.024,.024,steel,true);
    }
    beam('metal',V(x-.153,.403,z+s*.171),V(x-.201,.709,z+s*.171),.022,.022,steel,true);
  }
  shadow(x,z,.461,.423);
  box('plain',x,.378,z,.444,.069,.406,navy);
  box('plain',x-.202,.527,z,.059,.247,.392,navy,0,0,.12);
  const v=8.868;
  shadow(x,v,.426,.45);
  oval(x,.164,v,.147,.15,.165,'#2d3449',8);
  oval(x,.329,v,.128,.159,.163,'#f0c537',8);
  for(const t of [-1,1]){
    oval(x+.113,.101,v+t*.109,.151,.104,.099,fur);
    oval(x+.04,.311,v+t*.163,.095,.089,.083,fur);
    oval(x,.666,v+t*.148,.064,.075,.069,fur);
    oval(x+.146,.57,v+t*.067,.016,.021,.017,ink,5);
  }
  oval(x,.553,v,.164,.179,.197,fur,9);
  oval(x+.129,.521,v,.088,.08,.104,'#f4dec0',8);
  oval(x+.211,.549,v,.022,.02,.026,ink,5);
  for(const y of [.271,.309])oval(x,y,v,.131,.014,.165,'#343243',8);
}

export function makeLibrary(W){
  const {box,cyl,beam,V}=W;
  const {block:b,shadow}=roomShell(W,12,14,5.36,{planks:true,doorway:{z:7.51,width:1.76,height:2.46}});
  // Continue the passage's burgundy frame around the room-side reveal.
  for(const s of [-1,1])b(-6.04,0,7.51+s*.915,.192,2.46,.078,'#743337');
  b(-6.04,2.456,7.51,.192,.078,1.908,'#743337');
  displays(W);
  storyCorner(W,shadow);
  for(const x of [-3.54,0,3.54]){
    workBoard(W,x,1.27,13.962,3.1,1.56,pi);
    b(x,.088,13.699,3.116,.531,.46,trim);
    b(x,.619,13.699,3.146,.055,.48,'#b69270');
    shadow(x,13.66,3.1,.57);
    // Three air grilles high on the wall behind the stacks in the wide
    // view. One bright display shows below them, between the shelves.
    if(!x)workBoard(W,x,1.83,.029,3.14,1.48);
    grille(W,x*.36,3.52,.002,0);
  }
  speaker(W,2.5,3.36,.002,0);
  exitSign(W,-5.998,2.64,7.51,pi/2);
  for(const z of [1.6,5.26,11.7,13.65]){
    for(const x of [-5.71,5.71])b(x,0,z,.536,5.36,.41,pearl);
    b(0,4.891,z,12,.459,.41,pearl);
  }
  for(const x of [2.22,-2.22]){
    for(const z of [4.2,11.61]){
      cyl('plain',x,0,z,.202,5.36,pearl,20,.202,0);
      cyl('plain',x,0,z,.221,.19,steel,20,.221,2);
      shadow(x,z,.46,.47);
    }
  }
  // Compact shelving aisles. Use full-depth paired runs with shared
  // end panels. Only the visible spines carry labels and dividers.
  for(const x of [-4.41,-2.86,-.31,1.36,3.61]){
    shadow(x,2.74,.724,3.46);
    for(const s of [-1,1]){
      const side={...W,spine:(u,y,v,w,h,d,n)=>bookSpine(W,x+s*(.174+v),y,2.72+u,w,h,d,n,s*pi/2),
        box:(m,u,y,v,w,h,d,c)=>{
        box(m,x+s*(.174+v),y,2.72+u,d,h,w,c);
      }};
      bookcase(side,0,0,3.35,1.72,5,6,false,'#b9bbb5');
    }
    b(x,0,4.414,.73,1.76,.056,'#bcbdb6');
  }
  // Two round hanging decorations face the rug at different heights.
  // The scalloped border and short tails are inferred from the wide shot.
  for(const [x,y,c] of [[-.31,1.39,'#df6130'],[1.36,1.24,'#608659']]){
    W.panel('plain',x,y-.248,4.448,.136,.16,0,c);
    const m=W.buf('plain'),k=m.nv;
    m.v(x,y,4.456,0,0,1,0,0,...W.lin('#e55627'));
    for(let i=0;i<24;i++){
      const a=i*pi/12,r=i%2?.144:.176;
      m.v(x+r*Math.cos(a),y+r*Math.sin(a),4.452,0,0,1,0,0,...W.lin(i%2?'#e69b34':'#fff1a5'));
      m.tri(k,k+1+i,k+1+(i+1)%24);
    }
  }
  for(let i=0;i<4;i++){
    const z=8.831+i*.758;
    b(-5.72,0,z,.52,.65,.75,trim);
    b(-5.72,.647,z,.57,.048,.758,pearl);
    b(-5.72,.985,z,.53,.047,.758,trim);
    b(-5.72,.69,z-.372,.53,.295,.031,trim);
    b(-5.441,.524,z,.037,.046,.146,steel);
    if(i%2)for(let j=0;j<4;j++)b(-5.745,.704+.045*j,z,.272,.04,.341,paint[(i+j)%8]);
  }
  b(-5.72,.69,11.465,.53,.295,.031,trim);
  shadow(-5.72,9.968,.67,3.03);
  shadow(-5.631,6.007,.7,.946);
  b(-5.631,0,6.007,.65,2.14,.944,'#bcbdb1');
  // Both photographs show paired lower doors and two narrow vent
  // columns above the dark horizontal slots flanking the notice.
  for(const h of [0,1.07])b(-5.296,h+.026,6.007,.04,1.017,.9,trim);
  const face=(y,z,w,h,c=steel)=>W.panel('plain',-5.272,y,z,w,h,pi/2,c);
  face(.026,6.007,.013,1.017);
  for(const s of [-1,1]){
    b(-5.257,.417,6.007+s*.358,.036,.182,.039,steel);
    const z=6.007+s*.286;
    face(1.184,z,.108,.04,ink);
    for(let i=0;i<16;i++)if(i!==8)face(1.343+i*.04,z,.063,.012);
  }
  face(1.162,6.007,.278,.544,pearl);
  for(let j=0;j<7;j++)W.panel('plain',-5.268,1.228+j*.062,6.007,.141+.023*(j%3),.009,pi/2,steel);
  for(const [x,z] of [[-3.312,6.14],[.684,6.11],[3.934,12.21]]){
    const radius=z<8?.609:.72,reach=radius+.145;
    shadow(x,z,1.55,1.31);
    // Three dark legs are visible under the slim edging in both views.
    for(let j=0;j<3;j++){
      const a=j*2*pi/3,r=radius*.64;
      cyl('metal',x+r*Math.sin(a),0,z+r*Math.cos(a),.039,.666,ink,6,.039,0);
    }
    cyl('plain',x,.659,z,radius+.002,.039,ink,28,radius+.002,1);
    const top=W.buf('plain'),start=top.nv;
    for(let j=0;j<28;j++){
      const a=-j*pi/14;
      top.v(x+(radius+.002)*Math.cos(a),.698,z+(radius+.002)*Math.sin(a),0,1,0,0,0,...W.lin(pearl));
      if(j>1)top.tri(start,start+j-1,start+j);
    }
    for(let i=0;i<4;i++){
      const a=i*pi/2+(z<8?pi/4:.361),c=Math.cos(a),s=Math.sin(a);
      const u=x+reach*s,v=z+reach*c;
      const p=(t,h,d)=>V(u+c*t+s*d,h,v-s*t+c*d);
      shadow(u,v,.41,.421);
      for(const t of [-.15,.15]){
        for(const d of [-1,1])beam('metal',p(t,-.003,d*.202),p(t,.37,d*.148),.023,.023,steel,true);
        beam('metal',p(t,.37,.141),p(t,.737,.21),.023,.024,steel,true);
      }
      const tone='#cec2ae';
      box('plain',u,.359,v,.403,.053,.404,tone,a);
      box('plain',u+s*.207,.541,v+c*.207,.401,.213,.036,tone,a);
      // Small dark oval low on the back of the nearest pale chair.
      const k=top.nv;
      for(let j=0;j<8;j++){
        const t=j*pi/4;
        top.v(...p(.054*Math.cos(t),.599+.028*Math.sin(t),.228).toArray(),s,0,c,0,0,...W.lin(ink));
        if(j>1)top.tri(k,k+j-1,k+j);
      }
      if(i<3)box('plain',x+s*.431,.698,z+c*.431,.166,.029,.253,paint[i*2],a);
    }
  }
}
