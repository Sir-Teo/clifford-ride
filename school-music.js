// Clifford Elementary's Music Room. The camera looks across the rug
// toward the blue cabinet and the teaching desk. See docs/school-music.md.
import {sockets,switches} from './school-room-fittings.js';
import {ensemble,instruments} from './school-ensemble.js';
import {roomShell,bookSpine,ink,steel,pearl,trim,paint,pi} from './school-fittings.js';

export const musicViews=[
  [-3.53,1.28,4.41,96,-6,56],[1.19,1.54,5.967,218,-28,49],
  [1.01,1.17,2.13,111,-5,54],[3.38,1.4,6.796,292,-10,62],
  [-2.81,1.52,6.75,26,-10,62],[-.621,1.49,2.904,4,-3,57],
  [.851,1.39,4.13,331,-41,62],[-2.12,1.249,6.115,201,-14,53],[.845,1.233,5.774,170,-18,53]
];

const black='#222631',chrome='#a7abad',blue='#338bb6',paper='#faf8ec';

function carpet({art,plane,compact,cv},b){
  const w=6.39,d=4.84,x=-.45,z=3.526;
  b(x,.001,z,w,.015,d,'#645e56');
  art('weave',compact?512:1024,compact?384:768,(g,W,H)=>{
    g.scale(W/1024,H/768);
    g.fillStyle='#838182';g.fillRect(0,0,1024,768);
    g.fillStyle='#aaa99a';g.fillRect(51,51,922,666);
    // Short irregular fibres and a line of binding along the four edges.
    let seed=19;
    function random(){seed=seed*16807%2147483647;return seed/2147483647}
    const tile=cv(169,153),weave=tile.getContext('2d');
    for(const col of ['#514e411e','#eeeeeb23']){
      weave.fillStyle=col;
      for(let j=0;j<1020;j++)weave.fillRect(random()*169,random()*153,1+random()*2,1.55);
    }
    g.fillStyle=g.createPattern(tile,'repeat');
    g.fillRect(0,0,1024,768);
    for(let a=1;a<=6;a+=2){
      g.strokeStyle=a===3?'#bab7a4':'#696a65';g.lineWidth=1;
      g.strokeRect(a,a,1024-2*a,768-2*a);
    }
    const light=g.createLinearGradient(0,0,1024,230);
    light.addColorStop(0,'#3a3e4c61');light.addColorStop(.63,'#faf0d012');light.addColorStop(1,'#f0ede060');
    g.fillStyle=light;g.fillRect(0,0,1024,768);
    // The floor atlas ends below the rug, so bind the instrument shadows
    // to the weave in the same local coordinates used for the instruments.
    for(const [X,Z,yaw,size] of instruments){
      g.save();g.translate(512+(X-x)*1024/w,384+(Z-z)*768/d);
      g.rotate(-yaw);g.scale(size,size);
      g.shadowColor='#261510';g.shadowBlur=17;g.fillStyle='#36190f63';
      g.fillRect(-67,-16,134,32);g.restore();
    }
  });
  plane('weave',x,.017,z,w,d);
}

// The dark keyboard is cropped in the photograph. Reconstruct it as a
// digital upright with a standard A0–C8 keybed. The rack is left empty.
function piano({box,cyl,beam,V},b,shadow){
  const X=.271,Z=7.231;
  const part=(x,y,z,w,h,d,c=black,m='plain')=>box(m,X+x,y,Z+z,w,h,d,c);
  shadow(X,Z,1.528,.591,.47);
  part(0,.113,.194,1.363,.511,.042,'#2f3339');
  for(const s of [-1,1]){
    part(s*.675,.011,0,.069,.719,.411);
    part(s*.675,.005,-.018,.097,.064,.496);
    part(s*.673,.668,0,.071,.09,.454,'#2b2f38');
  }
  part(0,.583,0,1.455,.095,.483);
  part(0,.673,-.122,1.245,.035,.19,'#4a4140');
  part(0,.661,.104,1.337,.124,.269,'#31343c');
  part(0,.719,-.035,1.282,.008,.012,'#a2453e');
  part(0,.782,.04,1.266,.014,.025,'#151622');
  part(0,.787,.126,.627,.281,.023,'#373940');
  part(0,.796,.075,.683,.023,.107);
  part(0,.037,.124,1.33,.116,.086);
  for(let j=-1;j<=1;j++)part(j*.066,.041,.019,.04,.031,.152,'#c19d55','metal');
  const pitch=.02335;
  for(let i=0;i<52;i++){
    const x=(25.5-i)*pitch;
    part(x,.676,-.129,pitch-.0016,.044,.199,pearl);
    if(i<51&&i%7!==1&&i%7!==4)part(x-pitch/2,.717,-.092,.0125,.035,.117,'#12141a','metal');
  }
  for(let i=0;i<10;i++)part(.497-.031*i,.783,-.008,.019,.008,.026,i===1?'#b4453e':'#797d86');
  part(-.493,.783,-.008,.132,.006,.028,'#6e9193','glow');
  for(let i=0;i<2;i++)cyl('metal',X+.601-i*.054,.785,Z-.007,.018,.018,chrome,10);
  // Cantilever chair. Follow the bent tube from each back support
  // around the front leg and back under the padded seat.
  const z=6.372;
  shadow(X,z,.526,.475,.34);
  for(const side of [-1,1]){
    const u=X+side*.234;
    const pts=[[-.239,.802],[-.199,.493],[-.144,.454],[.155,.454],[.226,.398],
      [.173,.083],[.117,.025],[-.167,.025],[-.227,.056],[-.252,.162],[-.176,.455]];
    for(let j=1;j<pts.length;j++){
      const p=([v,h])=>V(u,h,z+v);
      beam('metal',p(pts[j-1]),p(pts[j]),.021,.021,chrome,true);
    }
    b(u,.002,z-.112,.036,.022,.081,ink);
    b(u,.002,z+.084,.036,.022,.081,ink);
  }
  b(X,.439,z,.464,.06,.409,'#171c24');
  box('plain',X,.55,z-.241,.484,.259,.041,'#191d24',0,-.095);
  b(X,.51,z-.197,.492,.031,.086,black);
}

function display({art,panel,plane,cyl},b,shadow){
  const x=3.367,z=2.951;
  shadow(x,z,.536,1.494);
  b(x,.018,z,.491,.79,1.513,blue);
  b(x,.783,z,.526,.051,1.559,'#56abce');
  b(x+.216,.808,z,.074,1.046,1.532,blue);
  for(const side of [-1,1]){
    b(x-.248,.066,z+side*.376,.034,.708,.739,'#449ac0');
    b(x-.275,.559,z+side*.091,.04,.067,.022,steel);
  }
  // Paper pinwheels hung from individual pegs. Their asymmetrical blades,
  // ribbons and cast shadows are drawn together on a small display panel.
  art('pinwheels',512,336,(g,w,h)=>{
    const grad=g.createLinearGradient(0,0,0,h);
    grad.addColorStop(0,'#479cbd');grad.addColorStop(1,'#387da2');
    g.fillStyle=grad;g.fillRect(0,0,w,h);
    g.fillStyle='#e8ce83';g.beginPath();g.arc(471,65,30,0,2*pi);g.fill();
    for(let i=0;i<3;i++){
      const x=82+i*132,y=63+16*Math.sin(3*i+1),r=47+5*Math.cos(i);
      g.save();g.translate(x,y);
      g.strokeStyle='#e6efd3';g.lineWidth=1.8;
      g.beginPath();g.moveTo(0,-59);g.lineTo(0,161+i%3*19);g.stroke();
      g.rotate(i*.713);
      for(let j=0;j<5;j++){
        g.rotate(2*pi/5);
        g.fillStyle='#204f696d';
        g.beginPath();g.moveTo(0,0);g.lineTo(3,-r+6);g.lineTo(.77*r,-r*.61);g.fill();
        g.fillStyle=paint[(i*3+1)%8];
        g.beginPath();g.moveTo(0,0);g.lineTo(0,-r);g.lineTo(.71*r,-r*.81);g.fill();
        g.fillStyle=paper;g.globalAlpha=.67;
        g.beginPath();g.moveTo(0,0);g.lineTo(.15*r,-.66*r);g.lineTo(.71*r,-r*.81);g.fill();
        g.globalAlpha=1;
      }
      g.fillStyle='#efbc4e';g.beginPath();g.arc(0,0,7,0,2*pi);g.fill();g.restore();
    }
    g.strokeStyle='#ceede6';g.lineWidth=2;
    for(let i=0;i<12;i++){
      g.beginPath();g.arc(22+i*44,139+(i*47)%138,4+3*(i%3),0,2*pi);g.stroke();
    }
  });
  panel('pinwheels',x+.175,.834,z,1.513,1.008,-pi/2);
  // The pale rim on the round red object suggests a drum. Two slotted
  // baskets hold separate red and green clusters in the class photo.
  const u=x-.052;
  cyl('plain',u,.834,z-.523,.124,.154,'#b93239',14,.163,0);
  cyl('plain',u,.988,z-.523,.171,.019,'#f2d7a8',14,.171,3);
  for(let j=0;j<2;j++){
    const Z=z-.104+j*.373,c=j?'#e2a7b7':'#efdb9a',shade=j?'#a87189':'#af8b48';
    b(u,.834,Z,.277,.112,.337,c);
    b(u,.944,Z,.302,.022,.359,c);
    plane('plain',u,.967,Z,.254,.311,shade);
    for(let k=-4;k<=4;k++)panel('plain',u-.14,.857,Z+.034*k,.015,.068,-pi/2,shade);
    for(let k=-1;k<=1;k++){
      const Y=.998+.035*Math.cos(k*2+j);
      cyl('plain',u+.065*k,.966,Z+.064*k,.044,Y-.95,j?'#56954d':'#b52631',8,.058,0);
      cyl('plain',u+.065*k,Y+.016,Z+.064*k,.058,.039,j?'#8abf62':'#df4046',8,.026,2);
    }
  }
}

function plant({cyl,beam,V,buf,lin},x,y,z,r){
  cyl('plain',x,y,z,.127*r,.258*r,'#a06746',10,.181*r);
  cyl('plain',x,y+.222*r,z,.19*r,.048*r,'#d18a57',10);
  cyl('plain',x,y+.27*r,z,.163*r,.012*r,'#47332b',10);
  const b=buf('plain'),uv=[[0,0],[1,0],[1,1],[0,1]];
  for(let i=0;i<13;i++){
    const a=i*2.39,h=.53+.039*i,reach=.32-.011*i,c=Math.cos(a),s=Math.sin(a);
    const p=(v,k,u=0)=>V(x+(v*c-u*s)*r,y+k*r,z+(v*s+u*c)*r);
    beam('plain',p(0,.256),p(reach*.656,h),.011*r,.011*r,'#496333',true);
    const leaf=[[-.064,-.185,.008],[0,-.05,.061],[.101,.057,.073],[.193,.063,.048],[.27,-.01,.004]];
    const base=reach*.555,col=lin(['#36764a','#49764b','#759146'][i%3]);
    const point=(j,side)=>{
      const [d,g,w]=leaf[j];
      return p(base+d,h+g+Math.abs(side)*w*.28,w*side).toArray();
    };
    for(let j=0;j<4;j++)for(const side of [-1,1]){
      const q=[point(j,0),point(j,side),point(j+1,side),point(j+1,0)];
      if(side<0)q.reverse();
      const u=V(...q[1]).sub(V(...q[0])),v=V(...q[3]).sub(V(...q[0]));
      const n=u.cross(v).normalize();
      b.quad(...q,n.toArray(),uv,col);
      b.quad(...q.reverse(),n.negate().toArray(),uv,col);
    }
  }
}

function workDesk(W,b,shadow){
  const {box,cyl}=W,x=2.496,z=5.53;
  shadow(x,z,.805,1.462);
  b(x,.739,z,.766,.061,1.397,'#e5e3da');
  // The class photo shows daylight between two pedestals, with a
  // short silver strip just below the top, facing the rug.
  b(x-.339,.309,z,.043,.437,.72,'#c3c7c5');
  box('metal',x-.379,.676,z,.049,.036,.535,chrome);
  for(const k of [-1,1]){
    b(x,.009,z+.662*k,.689,.74,.06,'#c3c6c1');
    b(x,.01,z+.662*k,.691,.047,.065,steel);
  }
  b(x-.402,.736,z,.022,.042,1.391,steel);
  for(const side of [-1,1]){
    b(x,.012,z+side*.497,.669,.727,.293,trim);
    b(x-.362,.012,z+side*.486,.043,.727,.328,'#bdc0b9');
  }
  // The two round fittings on the drawer face look out across the rug.
  const front=W.buf('plain');
  for(const y of [.221,.659]){
    const first=front.nv;
    for(let i=0;i<12;i++){
      const a=i*pi/6;
      front.v(x-.385,y+.03*Math.cos(a),z-.487+.03*Math.sin(a),-1,0,0,0,0,...W.lin(ink));
    }
    for(let i=1;i<11;i++)front.tri(first,first+i,first+i+1);
  }
  // Red paper tray with a handle, binder clips and a small potted cutting.
  b(x-.082,.804,z-.46,.323,.114,.32,'#bc3938');
  b(x-.082,.919,z-.46,.302,.004,.301,'#922f2b');
  for(const a of [-1,1])b(x-.081,.906,z-.46+.131*a,.023,.112,.018,'#cf5043');
  b(x-.081,1.015,z-.46,.025,.021,.285,'#cf5043');
  b(x-.112,.804,z+.171,.322,.038,.323,'#86624f');
  b(x-.115,.84,z+.174,.305,.007,.312,paper);
  b(x-.121,.847,z+.133,.277,.017,.231,paper);
  b(x-.121,.864,z+.133,.277,.005,.231,paper,.063);
  b(x-.164,.869,z+.208,.041,.023,.059,'#414445');
  b(x-.027,.872,z+.093,.176,.013,.013,'#48759b',-.28);
  plant(W,x+.139,.801,z+.476,.355);
  cyl('plain',x-.201,.8,z-.171,.052,.107,paint[7],9,.052,2);
  for(let j=-2;j<=2;j++)cyl('plain',x-.202+j*.013,.875,z-.172,.006,.119+.014*Math.cos(j),paint[j+3],6,.006,2);
  // Smaller white work table and the low chair by the left wall.
  const u=3.185,v=1.027;
  shadow(u,v,.911,1.604,.32);
  b(u,.631,v,.823,.039,1.457,'#eeede6');
  for(const s of [-1,1]){
    b(u,.013,v+s*.654,.722,.623,.049,trim);
    for(const k of [-1,1])box('metal',2.654+s*.161,.018,v+k*.158,.022,.353,.021,steel);
    b(2.516,.371,v+.162*s,.02,.292,.021,steel);
  }
  b(2.647,.349,v,.359,.036,.359,pearl);
  b(2.493,.526,v,.032,.192,.362,pearl);
  b(3.259,.674,.663,.311,.123,.445,'#a97947');
  for(let i=0;i<7;i++)cyl('plain',3.26,.789,.5+i*.052,.024,.056+.044*Math.cos(i),'#dca554',7);
  shadow(2.969,1.983,.296,.296,.37);
  plant(W,2.969,.001,1.983,.974);
}

function shelving(W,b,shadow){
  // Two open bookcases flank the window. Alternate ring binders, cases,
  // empty shelf space and stacked boxes with recessed label holders.
  for(const [i,x,z,yaw] of [[0,3.41,4.27,-pi/2],[1,3.038,7.357,pi]]){
    const c=Math.cos(yaw),s=Math.sin(yaw),wide=1.039;
    const p=(u,v)=>[x+u*c+v*s,z-u*s+v*c];
    const board=(u,y,v,w,h,d,col=trim)=>{
      const [X,Z]=p(u,v);
      b(X,y,Z,w,h,d,col,yaw);
    };
    shadow(x,z,i?wide:.396,i?.396:wide);
    board(0,0,-.189,wide,2.219,.018,'#9d9791');
    for(const k of [-1,1])board(k*.524,0,0,.039,2.238,.399,pearl);
    for(let j=0;j<=6;j++){
      const y=.059+j*.356;
      board(0,y,0,wide,.039,.405);
      if(j===6)break;
      const first=j===3?7:j===4||j===0?12:2;
      for(let k=0;k<first;k++){
        const [X,Z]=p(-.459+.048*k,.141);
        bookSpine(W,X,y+.04,Z,.044,.241+.028*Math.sin(3*j+k),.251,k+j*3+i,yaw);
      }
      if(j===4)continue;
      const a=paint[(i+j+2)%8];
      board(.302,y+.039,.037,.338,.131,.279,a);
      board(.302,y+.168,.037,.346,.028,.296,trim);
      board(.302,y+.086,.184,.127,.051,.016,paper);
      board(.302,y+.109,.195,.069,.01,.014,ink);
    }
  }
}

function curtains(W,b){
  // Close the extra shell bays behind the shelving. Only the wide
  // section between the pale blue drapes is visible in the reference.
  b(3.952,0,2.475,.346,3.34,4.95,pearl);
  b(3.952,0,7.364,.346,3.34,.492,pearl);
  b(3.869,.834,6.047,.302,.098,2.288,trim);
  b(3.985,1.559,6.031,.079,.062,2.215,steel);
  b(3.716,3.136,6.041,.068,.039,2.604,steel);
  // In the class photo the pleats fan out to a hem at the sill.
  // Share both edges of each fold, including at the gathered rail.
  const m=W.buf('plain');
  for(const side of [-1,1]){
    for(let j=0;j<=16;j++){
      const t=j/16-.5,z=6.043+side*1.09,k=m.nv;
      const c=W.lin(j%2?'#95b4c8':'#c2d4e0'),d=j%2?.028:-.028;
      m.v(3.687+d,.856+d*.29,z+t*.36,-1,0,0,0,0,...c);
      m.v(3.716+d*.66,3.14,z+t*.297,-1,0,0,0,0,...c);
      if(j)m.tri(k-2,k,k+1,k-2,k+1,k-1);
    }
  }
}

// The photographer's side of the room is unseen. A small, original
// percussion display keeps it useful to explore without a second piano.
function rhythmShelf(W,b,shadow){
  const {cyl,V,beam,art,panel,box}=W;
  const honey='#d3a376',dark='#946443',x=-.398,z=.326;
  shadow(x,z,3.883,.562);
  for(const y of [.045,.477,.917])b(x,y,z,3.891,.044,.544,honey);
  b(x,.067,.078,3.89,.869,.027,dark);
  for(let j=-2;j<=2;j++)b(x+j*.957,0,z,.046,.931,.526,honey);
  for(let j=0;j<8;j++){
    const X=x+(.5+j%4-2)*.957,Y=.089+Math.floor(j/4)*.432;
    const c=paint[(j*3+5)%8];
    b(X,Y,.367,.712,.243,.407,c);
    b(X,Y+.23,.347,.737,.042,.477,c);
    b(X,Y+.268,.349,.691,.008,.393,'#564e48');
    b(X,Y+.06,.579,.193,.096,.024,pearl);
    b(X,Y+.094,.595,.108,.031,.016,ink);
  }
  // A pair of laced drums, with a raised hoop and a skin inset at the rim.
  for(const [X,r,h] of [[-1.957,.211,.474],[-1.47,.174,.37]]){
    const n=14,y=.966;
    cyl('plain',X,y,z,r*.82,h,dark,n,r,0);
    for(const v of [0,h])cyl('metal',X,y+v,z,r*(v?1.053:.884),.035,ink,n);
    cyl('plain',X,y+h+.031,z,r*.928,.009,'#e6d6b8',n,r*.928,2);
    const p=(a,d,Y)=>V(X+Math.sin(a)*d,y+Y,z+Math.cos(a)*d);
    for(let j=0;j<n;j++){
      const a=2*pi*j/n;
      beam('plain',p(a,r*.871,.019),p(a+pi/n,r*1.041,h+.012),.009,.009,trim,true);
      beam('plain',p(a,r*.871,.019),p(a-pi/n,r*1.041,h+.012),.009,.009,trim,true);
    }
  }
  // Rainbow bars sit on two tapered ranks. A pair of dowels rests beside them.
  b(-.498,.961,z,1.222,.087,.484,honey);
  for(const s of [-1,1])b(-.498,1.045,z+s*.091,1.204,.069,.026,ink);
  for(let j=0;j<13;j++){
    const X=-1.042+j*.09;
    box('metal',X,1.113,z,.084,.019,.481-j*.019,paint[(j+1)%8]);
    for(const s of [-1,1])cyl('metal',X,1.132,z+s*.091,.009,.009,steel,6,.009,2);
  }
  for(const v of [.417,.484]){
    b(.396,.965,v,.455,.019,.019,dark);
    cyl('plain',.621,.963,v,.029,.029,ink,8);
  }
  // Repeated bell handles stand in a shallow oak tray.
  b(1.041,.962,z,.638,.081,.411,dark);
  for(let j=0;j<4;j++){
    const X=.821+j*.143;
    cyl('metal',X,1.044,z,.067,.092,paint[j+2],10,.037);
    cyl('plain',X,1.133,z,.019,.127,'#f2d3a1',8);
    cyl('plain',X,1.258,z,.031,.027,paint[j+2],8);
  }

  art('sounds',768,320,(g,w,h)=>{
    const colours=['#47758e','#c87b4e','#538674'];
    const disc=(x,y,r,c)=>{g.fillStyle=c;g.beginPath();g.arc(x,y,r,0,2*pi);g.fill()};
    for(let j=0;j<3;j++){
      g.save();g.translate(128+256*j,0);
      g.fillStyle=colours[j];g.fillRect(-128,0,256,h);
      disc(0,133,93,'#f4e9d3');
      g.textAlign='center';g.font='bold 27px sans-serif';g.fillStyle=paper;
      g.fillText(['Tap   敲','Shake   摇','Ring   响'][j],0,278);
      if(j===0){
        g.fillStyle='#aa564a';g.fillRect(-59,109,118,65);
        g.fillStyle=ink;g.fillRect(-61,103,122,9);g.fillRect(-61,169,122,9);
        g.lineWidth=4;g.strokeStyle=paper;g.beginPath();
        for(let i=0;i<9;i++)g.lineTo(-55+i*13.75,i%2?164:114);
        g.stroke();
        g.rotate(-.38);g.fillStyle=ink;g.fillRect(-25,65,85,5);disc(60,68,10,'#c18939');
      }else if(j===1){
        g.translate(0,143);g.rotate(-.443);
        g.fillStyle=ink;g.fillRect(-8,-43,16,111);
        disc(0,-39,41,'#3d938f');
        g.fillStyle='#ddab55';g.fillRect(-41,-44,82,14);
        for(let i=-1;i<=1;i++)disc(i*19,-37,4,ink);
      }else{
        g.fillStyle=ink;g.fillRect(-7,68,14,75);
        disc(0,75,12,'#a35234');disc(0,174,14,ink);disc(0,142,37,'#dda641');
        g.fillStyle='#dda641';g.beginPath();g.moveTo(-35,131);
        g.lineTo(35,131);g.lineTo(55,168);g.lineTo(-55,168);g.fill();
        g.fillStyle='#a65c31';g.fillRect(-55,165,110,8);
      }
      g.restore();
    }
  });
  for(let j=0;j<3;j++){
    const X=x+(j-1)*.975,l=j/3+.002,r=(j+1)/3-.002;
    b(X,1.69,.04,.865,1.066,.062,trim);
    panel('sounds',X,1.717,.075,.806,1.009,0,pearl,[[l,0],[r,0],[r,1],[l,1]]);
  }
}

// An original display of sounds one might hear around the estate.
// Only the reverse views see this wall.
function soundWall({art,panel,box},b){
  art('landscape',768,288,(g,w,h)=>{
    g.fillStyle='#a9cbd6';g.fillRect(0,0,w,h);
    function circle(x,y,r,c){
      g.fillStyle=c;g.beginPath();g.arc(x,y,r,0,2*pi);g.fill();
    }
    circle(648,66,39,'#fee3a0');
    for(let j=0;j<27;j++){
      const x=j*30,y=118+30*Math.sin(j*.723);
      g.fillStyle=j%2?'#65929f':'#7facb7';g.fillRect(x,y,29,98);
      for(let a=0;a<3;a++)for(let t=0;t<7;t++){
        g.fillStyle=(a+t+j)%4?'#9dc7d0':'#f2e1b7';
        g.fillRect(x+3+a*8,y+4+t*9,5,5);
      }
    }
    for(let i=0;i<33;i++)circle(24*i,168+10*Math.cos(i*.49),23,i%2?'#477d6e':'#629673');
    g.fillStyle='#367a91';g.fillRect(0,187,w,101);
    for(let i=0;i<72;i++){
      g.fillStyle=i%4?'#4e91a2':'#8cbdc0';g.fillRect(193*i%w,190+43*i%94,i%6*9+11,3);
    }
    for(let i=0;i<2;i++){
      const x=465+i*127,y=207+i*26;
      g.fillStyle=paper;g.beginPath();g.moveTo(x,y);g.lineTo(x,y-72);g.lineTo(x-48,y);g.fill();
      g.fillStyle='#cf5d40';g.beginPath();g.moveTo(x-65,y+4);g.lineTo(x+32,y+4);g.lineTo(x+14,y+25);g.lineTo(x-47,y+25);g.fill();
    }
    g.fillStyle='#376470';g.font='bold 27px sans-serif';g.fillText('Sounds by the lake',32,46);
    g.font='21px sans-serif';g.fillText('湖边的声音',33,77);
  });
  b(-4.074,1.119,4.424,.102,1.355,3.444,'#be8959');
  b(-4.018,1.158,4.424,.021,1.274,3.366,trim);
  panel('landscape',-4.004,1.192,4.424,3.26,1.214,pi/2);
  for(const v of [-1,1]){
    const z=4.424+v*1.591;
    b(-4.011,2.691,z,.217,.344,.25,ink);
    box('metal',-3.886,2.72,z,.039,.276,.203,'#252830');
  }
}

export function makeMusic(W){
  // Plates by the door, at inferred heights.
  switches(W,-4.125,2.56,Math.PI/2,2);
  sockets(W,-4.125,2.56,Math.PI/2,1);
  const {block:b,shadow}=roomShell(W,8.25,7.61,3.34,{doorway:{z:1.46,width:1.66,height:2.46}});
  carpet(W,b);
  curtains(W,b);
  piano(W,b,shadow);
  display(W,b,shadow);
  shelving(W,b,shadow);
  workDesk(W,b,shadow);
  rhythmShelf(W,b,shadow);
  soundWall(W,b);
  ensemble(W,b,shadow);
}

export function musicExit(x,z){
  // Beside the piano and keyboard chair, come through the gap
  // between the window desk and the drum before crossing the rug.
  if(x>2.96&&z>4.7||x>1.81&&z>6.36){
    if(z<6.51||z>6.76)return [x,6.64];
    return [1.43,z];
  }
  if(z>5.75&&x>0)return [x,5.43];
  if(z>6.4&&x< -3.58)return [x,6.3];
  if(z>6.31&&x> -1.3)return [x,5.64];
  // The strip on the door side of the five low instruments connects
  // the sound desk, the row of chairs and the entrance.
  if(z>4.11||z>2.51&&x<-.41||z>4&&x<.53){
    return x> -1.35||x< -3?[-2.03,z]:[x,1.43];
  }
  if(z>3.4&&z<3.65&&x<1.1)return [x,3.78];
  if(z>2.52)return x>2.19||x<1.82?[2,z]:[x,1.43];
  if(z<1||z>1.79){
    if(x< -3.62)return [-3.4,z];
    if(x>2.16)return [2,z];
    return [x,1.32];
  }
}
