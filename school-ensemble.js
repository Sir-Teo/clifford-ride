// Portable teaching equipment seen in the International programme's
// Grade 3 Music film. The host room is the bilingual room. All equipment
// in this study is silent. See docs/school-film.md.
import {pi,ink,steel,trim,pearl} from './school-fittings.js';
const ebony='#211f28',frame='#353743',wood='#c17b48',dark='#572f2b';
const uv=[[0,0],[1,0],[1,1],[0,1]];

// Section through a turned part, with the axis running toward the player.
function turned(W,x,y,z,sections,material='metal'){
  const b=W.buf(material);
  for(let k=1;k<sections.length;k++){
    const [r,a]=sections[k-1],[R,d,c]=sections[k],len=Math.hypot(r-R,d-a);
    for(let j=0;j<18;j++){
      const u=j*pi/9,v=u+pi/9,t=(u+v)/2;
      const p=(a,r,d)=>[x+r*Math.sin(a),y+r*Math.cos(a),z-d];
      b.quad(p(u,r,a),p(v,r,a),p(v,R,d),p(u,R,d),
        [Math.sin(t)*(d-a)/len,Math.cos(t)*(d-a)/len,(R-r)/len],uv,W.lin(c));
    }
  }
}

export const instruments=[[-.11,2.27,-.11,.97],[.776,2.406,-.335,.75],
  [1.238,2.928,-1.09,.73],[.223,3.682,-.091,.993],[-.688,2.993,1.39,.86]];

function practice(W){
  const {box,V,cyl,beam}=W;
  // Three long resonator boxes and two shorter ones face the centre.
  function bars(x,z,heading,scale){
    const c=Math.cos(heading),s=Math.sin(heading),y=.021;
    const local=(a,h,d)=>V(x+c*a*scale+s*d*scale,y+h*scale,z+(c*d-s*a)*scale);
    const p=(a,h,d,w,H,l,col)=>box('plain',...local(a,h,d).toArray(),w*scale,H*scale,l*scale,col,heading);
    p(0,.016,0,.795,.113,.226,wood);
    p(0,.123,0,.737,.009,.196,'#552e26');
    for(const t of [-1,1]){
      p(t*.414,0,0,.051,.15,.27,'#ce854b');
      p(t*.398,.137,0,.124,.017,.285,'#e7a765');
      p(0,.134,t*.09,.706,.012,.009,ebony);
    }
    for(let j=0;j<13;j++){
      const u=(j-6)*.053;
      p(u,.145,0,.048,.021,.327-.009*j,j%3?dark:'#653733');
      for(const t of [-1,1]){
        const pos=local(u,.166,t*.086);
        cyl('metal',pos.x,pos.y,pos.z,.0054,.006,ink,6);
      }
    }
    for(const t of [-1,1]){
      const tip=local(.14*t,.201,.066*t);
      beam('plain',local(-.138*t,.174,.086*t),tip,.007,.007,'#e2bd8b');
      for(let i=0;i<5;i++){
        const r=.022*Math.sqrt(1-((i-2)*.42)**2);
        cyl('plain',tip.x,tip.y+(i-2.5)*.008,tip.z,r,.009,scale>.8?'#a72841':'#cd9854',8);
      }
    }
  }
  for(const instrument of instruments)bars(...instrument);
  // Low microphone on a tripod with the lead curling off to one side.
  const x=.371,z=3.116;
  cyl('metal',x,.02,z,.017,.216,frame,8);
  for(let j=0;j<3;j++){
    const a=j*2*pi/3;
    beam('metal',V(x,.136,z),V(x+.142*Math.sin(a),.026,z+.142*Math.cos(a)),.017,.017,ebony);
  }
  turned(W,x,.241,z,[[.001,-.103],[.021,-.103,steel],[.024,.027,ebony],
    [.033,.034,frame],[.033,.142,'#292632'],[.028,.154,frame],[.001,.161,ebony]]);
  const lead=[[x,.241,z+.099],[.362,.089,3.23],[.43,.022,3.303],[.547,.023,3.3],[.68,.023,3.287],
    [.869,.023,3.429],[.98,.023,3.634],[1.14,.023,3.746],[1.335,.023,3.777]];
  for(let i=1;i<lead.length;i++)beam('plain',V(...lead[i-1]),V(...lead[i]),.008,.008,ink);
}

// Keyboard accompaniment corner. Four strings follow the neck across
// the dark body. A forked stand holds it just ahead of the backdrop.
function bass(W,b,shadow){
  const {box,beam,V,buf,lin}=W;
  const x=1.426,z=7.114;
  shadow(x,z,.313,.139,.131);
  for(const s of [-1,1])shadow(x+.186*s,z-.084,.049,.033,.61);
  shadow(x,z+.188,.047,.035,.6);
  for(const s of [-1,1]){
    beam('metal',V(x, .61,z+.085),V(x+.186*s,.02,z-.084),.023,.023,ebony);
    b(x+.107*s,.17,z,.025,.028,.129,ink);
    b(x+.107*s,.17,z-.056,.025,.06,.025,ebony);
  }
  beam('metal',V(x,.63,z+.085),V(x,.018,z+.188),.022,.025,ink);
  // Softly scalloped outline of the body, laminated front/back and binding.
  const curve=[[-.026,.184],[-.11,.201],[-.154,.253],[-.16,.316],[-.144,.361],[-.09,.423],
    [-.084,.471],[-.13,.542],[-.136,.586],[-.102,.583],[-.046,.514],[0,.504],
    [.06,.479],[.113,.519],[.136,.513],[.132,.481],[.099,.437],[.097,.403],
    [.147,.331],[.156,.286],[.132,.231],[.082,.194],[.04,.184]];
  const geo=buf('metal'),centre=h=>geo.v(x,.351,z+h,0,0,Math.sign(h),0,0,...lin('#292532'));
  const front=centre(-.027),rear=centre(.027);
  for(let j=0;j<curve.length;j++){
    const [a,h]=curve[j],[c,d]=curve[(j+1)%curve.length];
    const v=(u,b,p)=>geo.v(x+u,b,z+p,0,0,Math.sign(p),0,0,...lin('#211d27'));
    geo.tri(front,v(a,h,-.027),v(c,d,-.027),rear,v(c,d,.027),v(a,h,.027));
    const L=Math.hypot(c-a,d-h);
    geo.quad([x+a,h,z-.027],[x+a,h,z+.027],[x+c,d,z+.027],[x+c,d,z-.027],
      [(h-d)/L,(c-a)/L,0],uv,lin('#3a3544'));
    beam('metal',V(x+a,h,z-.027),V(x+c,d,z-.027),.002,.003,'#837784');
  }
  b(x,.44,z,.058,.766,.038,wood);
  b(x,.427,z-.024,.056,.757,.018,'#654839');
  box('plain',x-.018,1.159,z,.068,.175,.026,'#b38453',0,0,.155);
  for(let j=0;j<19;j++)b(x,1.151-.019*j-.00099*j*j,z-.034,.056,.003,.003,steel);
  for(const h of [.294,.383])b(x,h,z-.033,.104,.041,.013,ebony);
  b(x,.223,z-.035,.085,.042,.02,steel);
  b(x,1.148,z-.037,.058,.008,.014,trim);
  for(let j=0;j<4;j++){
    const h=1.179+j*.041,u=x+(j-1.5)*.012;
    b(u,.241,z-.047,.0016,.912,.002,trim);
    const tuner=x-.035-.004*j;
    turned(W,tuner,h,z-.01,[[.011,0],[.009,.017,steel],[.002,.017,ebony]]);
    beam('metal',V(u,1.151,z-.047),V(tuner,h,z-.028),.0017,.0017,trim);
    b(x-.054-j*.004,h,z,.042,.018,.014,steel);
    b(x-.076-j*.004,h-.008,z,.014,.034,.018,steel);
    turned(W,x+.09,.249+.037*j,z-.028,[[.012,0],[.011,.01,steel],[.001,.012,ebony]]);
  }
}

function desk(W,b,shadow){
  const {art,panel,box,beam,V}=W;
  const x=-2.444,z=7.065;
  shadow(x,z,1.937,.85,.37);
  b(x,.747,z,1.949,.057,.759,'#e0bf98');
  for(const s of [-1,1]){
    b(x+.9*s,.006,z,.071,.737,.672,trim);
    const u=x+.599*s;
    b(u,.805,z+.196,.224,.354,.234,'#2a2b35');
    for(const [h,r] of [[.924,.084],[1.078,.041]]){
      turned(W,u,h,z+.083,[[r,0],[r,.007,ebony],[r*.86,.013,steel],[r*.72,.013,trim],
        [r*.36,.004,'#9a8265'],[r*.28,.012,ebony],[.002,.021,frame]]);
    }
  }
  b(x,.81,z+.256,.39,.026,.149,frame);
  b(x,.824,z+.278,.051,.206,.04,steel);
  b(x,.957,z+.27,.82,.489,.052,ebony);
  art('mixDisplay',384,216,(g,w,h)=>{
    g.fillStyle='#192137';g.fillRect(0,0,w,h);
    g.fillStyle='#405e70';g.fillRect(0,0,w,18);
    g.fillStyle=pearl;g.font='bold 10px sans-serif';g.fillText('Input levels',12,13);
    for(let j=0;j<9;j++){
      const x=14+j*41;
      g.fillStyle='#243650';g.fillRect(x,27,33,179);
      g.fillStyle='#72879c';g.fillRect(x+8,41,3,145);
      g.fillStyle=pearl;g.fillRect(x+3,79+(j*29)%93,13,8);
      for(let k=0;k<8+(j*5)%13;k++){
        g.fillStyle=k>15?'#ba6749':'#51c0ab';g.fillRect(x+21,184-k*7,7,5);
      }
    }
  },true);
  panel('mixDisplay',x,.985,z+.242,.774,.437,pi);
  b(x,.805,z-.144,.385,.019,.26,'#abb0b9');
  b(x,.826,z-.216,.149,.003,.084,'#969da4');
  for(let j=0;j<5;j++)for(let i=0;i<12;i++)b(x+(i-5.5)*.027,.824,z-.062-j*.023,.024,.004,.019,frame);
  box('plain',x,.825,z-.012,.381,.236,.013,ebony,0,.214);
  const p=(u,v)=>[x-u,.946+v*Math.cos(.214),z-.023+v*Math.sin(.214)];
  W.buf('mixDisplay').quad(p(-.178,-.102),p(.178,-.102),p(.178,.102),p(-.178,.102),[0,.212,-.977],uv,W.lin(pearl));
  // Red interface and cabled headphones, matching the window-side rig.
  b(x+.467,.806,z-.133,.233,.056,.144,'#a43448');
  for(let j=0;j<4;j++)turned(W,x+.402+j*.04,.831,z-.205,[[.014,0],[.014,.018,ink],[.001,.018,steel]]);
  for(const t of [-1,1])b(x+.75+.075*t,.808,z-.157,.059,.073,.1,ebony);
  let prev=V(x+.675,.833,z-.157);
  for(let i=1;i<=15;i++){
    const a=pi*i/15,next=V(x+.75-.085*Math.cos(a),.836,z-.163-.153*Math.sin(a));
    beam('metal',prev,next,.018,.018,ink);prev=next;
  }
  const pts=[[.425,-.211],[.489,-.304],[.325,-.331],[.262,-.212],[.192,-.148]];
  for(let i=1;i<pts.length;i++)beam('plain',V(x+pts[i-1][0],.824,z+pts[i-1][1]),
    V(x+pts[i][0],.824,z+pts[i][1]),.006,.006,ink);
  b(x-.315,.806,z-.141,.054,.032,.093,ink);
}

export function ensemble(W,b,shadow){
  // The back wall behind the keyboard is outside the bilingual photograph.
  // Keep the cloth and clamps separate from the instrument.
  b(.321,.08,7.519,3.251,2.433,.025,'#7aaf42');
  for(const s of [-1,1]){
    b(.321+s*1.655,.006,7.523,.029,2.628,.029,steel);
    b(.321+s*1.635,2.486,7.513,.122,.057,.066,ebony);
  }
  b(.321,2.526,7.525,3.411,.028,.03,steel);
  for(let i=0;i<5;i++)b(-1.27+i*.053,.078,7.493,.038,2.435,.046,i%2?'#66963c':'#679f45');
  desk(W,b,shadow);
  bass(W,b,shadow);
  // Dark chairs line the perimeter away from the photographed corner.
  for(const z of [2.818,3.439,5.17,5.808]){
    const x=-3.735;
    shadow(x,z,.39,.399,.18);
    for(const t of [-1,1]){
      for(const s of [-1,1]){
        W.beam('metal',W.V(x+.209*s,.006,z+.197*t),W.V(x+.158*s,.392,z+.163*t),.024,.022,ink);
      }
      b(x-.192,.36,z+.142*t,.021,.343,.023,ink);
    }
    b(x,.39,z,.396,.045,.422,frame);
    W.box('plain',x-.201,.513,z,.033,.264,.419,frame,0,0,.105);
    b(x-.212,.775,z,.036,.021,.386,frame);
  }
  practice(W);
}
