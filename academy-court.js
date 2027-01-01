// Secondary courtyard, building 5776. Layout from the return visit
// at 01:46–01:51. See docs/school-tour.md for scale and orientation.
import {groundFinish} from './school-ground.js';
import {studyWindows} from './school-windows.js';
import {teachingRoof} from './academy-court-roof.js';
import {classroomGlass} from './academy-lawn.js';
import {topiary} from './xueyuan-planting.js';
import {schoolLenses} from './school-lenses.js';
const uv=[[0,0],[1,0],[1,1],[0,1]];
const frame='#bbc2c0';
function paint(g,w,d){
  g.fillStyle='#b4a68f';g.fillRect(0,0,w+1,d+1);
  g.fillStyle='#d1c3b1';
  for(let i=0;i<34;i++)for(let j=0;j<44;j++)g.fillRect(i*.6+.014,j*.6+.014,.572,.572);
  g.fillStyle='#a44448';g.fillRect(.04,0,18.682,23.385);
  // Slotted channel along the gallery, painted flush with the red border.
  g.fillStyle='#763239';g.fillRect(18.066,.4,.184,22.94);
  g.fillStyle='#4c292c';
  for(let i=0;i<162;i++)g.fillRect(18.087,.45+.141*i,.142,.055);
  // Keep the proportions of doubles markings within the surveyed piers.
  // The court under the motto runs across the other three.
  function court(x,z,across=false){
    const k=.84,line=.068;
    function rect(u,v,w,h){
      if(across)g.fillRect(x+k*v,z+k*u,k*h,k*w);
      else g.fillRect(x+k*u,z+k*v,k*w,k*h);
    }
    g.fillStyle='#167e6c';rect(0,0,6.1,13.4);
    g.fillStyle='#1a806b';
    for(let j=0;j<9;j++)rect(0,j*1.48,6.1,.714);
    g.fillStyle='#ebece4';
    for(const u of [0,.46,5.64,6.1])rect(u-line/2,0,line,13.4);
    for(const v of [0,.76,4.72,8.68,12.64,13.4])rect(0,v-line/2,6.1,line);
    for(const v of [0,8.68])rect(3.05-line/2,v,line,4.72);
  }
  court(3.75,3.5,true);
  for(const x of [.99,6.82,12.65])court(x,9.95);
  // Contact shadows under the stair and the two rows of square piers.
  for(let i=0;i<7;i++){
    const r=i*.095;
    g.fillStyle='#34273412';
    g.fillRect(6.98-r,0,6.44+2*r,1.44+r);
    for(const x of [.38,18.81])for(let j=-2;j<=2;j++)
      g.fillRect(x-.302-r,12.898+j*6.24-r,.604+2*r,.604+2*r);
  }
  // Two shaded edges of the yard show through as the sun moves.
  const edge=g.createLinearGradient(0,0,w,0);
  for(const [t,c] of [[0,'#3c353b8c'],[.074,'#3c353b00'],[.87,'#3c353b00'],[1,'#3c353b8c']])edge.addColorStop(t,c);
  g.fillStyle=edge;g.fillRect(0,0,w,d);
}

// The long sides have open galleries. The short sides have aluminium
// classroom windows and project into the court at the two stair landings.
const pale='#e9ecec',shadow='#949e9f',sash='#dbe1e0',blue='#21b5c0';
function elevation(W,base,x,z,yaw){
  W=studyWindows(W,.34);
  const nx=Math.sin(yaw),nz=Math.cos(yaw),normal=[nx,0,nz];
  const v=(u,y,d)=>[x+u*nz+d*nx,base+y,z-u*nx+d*nz];
  function panel(m,u,y,d,w,h,c,light=1){
    const a=u-w/2,b=u+w/2,s=.82*light;
    W.buf(m,x,z).quad(v(a,y,d),v(b,y,d),v(b,y+h,d),v(a,y+h,d),normal,uv,
      Array.isArray(c)?c:W.lin(c),undefined,[light,light,s,s]);
  }
  const box=(u,y,d,w,h,D,c,m='plain',tilt=0)=>W.box(m,...v(u,y,d),w,h,D,c,yaw,tilt);
  function solid(u,d,w,D){
    const [X,,Z]=v(u,0,d);
    W.solid(X,Z,w,D,yaw);
  }
  // Hinged upper lights tilt out from the top. Glass and pleated blinds
  // share the materials used on the classroom walls facing the lawn.
  function window(u,y,w,h,cols,seed){
    const curtain=seed%3!==0,mat=curtain?(seed%5?'academyQuiet':'academyPane'):'foyer';
    panel('white',u,y-.057,.055,w+.12,h+.117,'#53646b');
    panel(mat,u,y,.068,w,h,curtain?[.96,1,1]:[.51,.62,.68]);
    for(let k=0;k<=cols;k++)panel('metal',u+w*(k/cols-.5),y,.092,.047,h,sash);
    for(let k=0;k<=3;k++)panel('metal',u,y+k*h/3-.022,.096,w+.06,.048,sash);
    box(u,y-.085,.097,w+.16,.075,.194,'#cdd3d3','white');
    if(seed%4===1||seed%5===3){
      const a=w/cols,b=u+((seed%cols+.5)*a-w/2),H=h/3-.056;
      panel('metal',b,y+h/3,.106,a-.038,H,'#34474d');
      box(b,y+h/3+.043,.201,a-.035,H,.047,sash,'metal',-.26);
      box(b,y+h/3+.092,.229,a-.113,H-.092,.032,'#8ba5ae','metal',-.26);
    }
  }
  return {panel,box,solid,window};
}

// On the pool side the school's southward view shows five storeys
// inside a projecting white surround, with a shorter window above it.
// Keep the eight surveyed bays and the recesses between them.
export function poolClassrooms(W,t){
  const h=t.top-t.lo,H=(h-1)/t.floors,white='#f5f4ee';
  const face=z=>elevation(W,t.lo,335.4,z,Math.PI/2).box;
  const eave=face(-234);
  eave(0,h-.35,.11,77.8,.204,3.98,'#b9bdb9');
  eave(0,h-.16,.146,78.18,.267,4.26,white);
  for(let i=0;i<8;i++){
    const z=-269+i*10,box=face(z);
    // Crop the common glass at slightly different offsets. Each glazing
    // bar needs only a front face against the window.
    function pane(u,y,d,w,height,c,m='metal',coords=uv){
      const p=(a,b)=>[335.4+d,t.lo+y+b,z-u-a];
      W.buf(m,335.4,z).quad(p(-w/2,0),p(w/2,0),p(w/2,height),p(-w/2,height),
        [1,0,0],coords,Array.isArray(c)?c:W.lin(c));
    }
    const head=5*H-.49;
    box(0,head,-.018,6,1.31,.52,white);
    box(0,head-.128,.076,5.31,.13,.31,'#a0abae');
    for(const s of [-1,1])box(s*2.81,-.36,.095,.38,head+.36,.31,white);
    box(0,head+1.31,.014,5.998,h-head-1.675,.077,'#d2d8d7');
    for(let j=0;j<t.floors;j++){
      const top=j===5,y=j*H+(top?.99:.86),w=top?4.96:5.26,g=top?1.64:1.97;
      if(j&&!top){
        pane(0,y-H+g,.126,w,H-g,'#217676','plain');
        pane(0,y-H+g,.132,w,.082,'#325d60');
      }
      const a=.154+.125*Math.cos(i*3.13+j*5.8),b=.032+.038*j,k=.45+.11*Math.sin(i+3.9*j);
      pane(0,y-.046,.081,w+.096,g+.098,'#54656e');
      pane(0,y,.102,w,g,[k,k*1.16,k*1.31],'foyer',[[a,b],[a+.67,b],[a+.67,b+.73],[a,b+.73]]);
      for(let n=-3;n<=3;n++)pane(n*w/8,y,.133,.075,g,'#98a9af');
      for(const v of [.32,.69])pane(0,y+g*v,.145,w,.076,'#98a9af');
    }
    if(i===7)continue;
    // The inset strips have tall, dark grilles. The fins descend from
    // the overhang to square pads above them in the Open Day image.
    const back=-1.8;
    pane(-5,-.41,back+.035,4,h+.385,'#d9dcd7','plain');
    box(-5,h-6.06,back/2,.321,5.72,2.746,white);
    box(-5,h-6.96,back/2,1.272,1.14,2.854,white);
    const tall=h-8.83;
    pane(-5,.321,back+.078,2.05,tall,'#38494e');
    for(let n=0;n<=44;n++)
      pane(-5,.321+n*tall/44,back+.111,2.08,n%11?.076:.112,'#889697');
    pane(-5,.321,back+.121,.078,tall,'#b6bebb');
  }
}

function gallery(W,base,H,side){
  const depth=side<0?.84:2.05;
  const {panel,box,solid,window}=elevation(W,base,307.1+side*10.5,-240.5,-side*Math.PI/2);
  // A shade wash behind the two projecting corridors also covers the
  // residential texture that the compact shell carries around its cut.
  box(0,-.33,.004,26.98,6*H+.95,.064,'#bec6c6');
  box(0,-.17,.155,26.98,.254,.312,'#c3bdb4');
  solid(0,.155,26.98,.312);
  for(let j=0;j<6;j++){
    const y=j*H;
    box(0,y+H-.275,depth*.5,26.64,.272,depth,'#ccd0cd');
    if(j){
      box(0,y-.31,depth-.068,26.74,1.205,.166,blue);
      box(0,y+.89,depth-.069,26.73,.066,.191,pale,'metal');
      box(0,y+1.081,depth-.074,26.76,.047,.058,sash,'metal');
      for(let i=-7;i<=7;i++)box(i*1.67,y+.955,depth-.071,.042,.133,.048,sash,'metal');
    }
    for(let i=0;i<4;i++){
      const u=(i-1.5)*6.24;
      window(u,y+(j?1.345:1.49),2.46,j?1.38:1.19,4,5*i+3*j);
      for(const s of [-1,1]){
        const a=u+s*2.031;
        panel('white',a,y-.056,.061,1.156,2.64,'#35535a');
        panel('metal',a,y-.044,.081,1.02,2.541,'#18787b');
        panel('metal',a,y+1.36,.107,.709,.767,'#8ea9a9');
        panel('foyer',a,y+1.427,.117,.598,.649,[.28,.45,.48]);
        if(!j){
          box(a+s*.377,y+.827,.149,.077,.194,.079,frame,'metal');
          box(a+s*.323,y+.968,.209,.163,.029,.055,sash,'metal');
          panel('metal',a,y+.26,.111,.906,.043,'#3a6564');
          // The door-side notices are unreadable in the event views.
          const b=a+s*.779;
          panel('metal',b,1.29,.077,.294,.422,pale);
          panel('metal',b,1.452,.082,.24,.216,'#964b47');
          for(const v of [1.346,1.393])panel('metal',b,v,.087,.203,.018,'#466776');
        }
      }
      if(!W.compact||!j){
        box(u,y+H-.323,depth*.48,1.59,.049,.143,'#eeeee1','white');
        // Light the tubes along the three lower galleries for 晚自修.
        if(j<3&&(j===0||(i+j)%4))schoolLenses.push({form:'strip',x:307.1+side*(10.5-depth*.48),y:base+y+H-.329,
          z:-240.5+side*u,half:.055,tall:.74,normal:[0,-1,0],tint:[.93,.97,1],
          ...!j&&{reach:5.2,level:.5,lift:1.5}});
      }
    }
  }
  for(let i=-2;i<=2;i++){
    const u=i*6.24;
    box(u,-.31,depth-.16,.572,H*6+.93,.58,pale);
    solid(u,depth-.16,.572,.58);
    if(i%2===0){
      box(u,2.321,depth+.198,.217,.406,.157,'#495355','metal');
      for(let k=0;k<4;k++)panel('metal',u,2.39+k*.068,depth+.284,.167,.019,'#242f33');
    }
  }
  box(0,H*6-.247,depth-.027,26.97,.97,.474,pale);
  box(0,H*6+.696,depth-.039,27,.101,.53,'#e5e7e1','white');
}

function classroomEnds(W,base,H,north){
  const F=elevation(W,base,307.1,north?-254:-227,north?0:Math.PI);
  const {panel,box,solid,window}=F;
  box(0,-.4,.002,20.86,H*6+1.34,.062,pale);
  // The pavement ends 30 cm from the shell, just beyond the player's
  // 28.5 cm radius. A shallow plinth closes the last step down to grass.
  box(0,-.17,.155,20.94,.254,.312,'#c3bdb4');
  solid(0,.155,20.94,.312);
  for(const s of [-1,1]){
    for(let j=0;j<6;j++){
      const y=j*H;
      if(j&&north)box(s*6.34,y-.329,.093,5.997,1.39,.218,blue);
      for(let i=0;i<2;i++){
        const a=s*(4.62+2.92*i);
        window(a,y+(j?1.097:.757),1.83,j?2.145:2.447,3,i*3+j*7+(s<0?2:0));
        // A small box unit in the top corner and a narrow grille.
        if(i&&(j%3===0||(!north&&j===1))){
          const b=a-.571*s;
          box(b,y+2.584,.293,.729,.554,.48,'#d9dbd8','metal');
          panel('metal',b,y+2.654,.544,.556,.31,'#758086');
          for(let k=0;k<4;k++)panel('metal',b,y+2.711+.062*k,.551,.55,.027,frame);
        }
      }
      if(!north&&s>0&&j){
        box(0,y-.332,.136,3.229,1.337,.287,blue);
        window(0,y+1.08,3.061,2.103,4,4*j+1);
      }
    }
    const x=north?3.22:1.81;
    box(s*x,-.32,.178,.474,6*H+1.196,.421,pale);
    solid(s*x,.178,.474,.421);
    box(s*8.938,-.35,.288,.109,6*H+.43,.119,'#c7d1d1','metal');
    for(let j=0;j<6;j++)box(s*8.938,j*H+1.376,.175,.14,.07,.348,frame,'metal');
  }
  box(0,6*H-.281,.197,20.94,1.033,.43,pale);
  if(!north){
    // A blank, light-coloured square above the opening in the opposite view.
    box(0,H-.271,.33,.982,.989,.131,pale,'white');
    panel('white',0,-.168,.053,3.198,H-.183,'#516065');
    panel('foyer',0,.016,.076,3.07,2.72,[.36,.51,.53]);
    for(let i=-2;i<=2;i++)box(.756*i,-.099,.117,.054,2.894,.105,frame,'metal');
    box(0,2.276,.142,3.066,.071,.113,sash,'metal');
    for(const s of [-1,1])box(s*.116,.86,.208,.041,.388,.111,sash,'metal');
  }
}

// The bowed stair projects over a shadowed opening. The glass is set
// tangent to the tile cylinder. Flat light banks leave a narrow curved
// wedge of plaster between them, as in the April photograph.
function stair(W,base,H){
  const x=307.1,z=-256.14,R=4.54,lo=H-1.176,hi=H*6+.93;
  const back=elevation(W,base,x,-254,0),shell=W.buf('plain',x,z);
  const p=(a,h)=>[x+R*Math.sin(a),base+h,z+R*Math.cos(a)];
  const wall=W.lin(pale),soffit=W.lin('#d0d2d3'),N=W.compact?16:32;
  for(let i=0;i<N;i++){
    const a=1.62*(i/N-.5),b=1.62*((i+1)/N-.5),mid=(a+b)*.5;
    shell.quad(p(a,lo),p(b,lo),p(b,hi),p(a,hi),[Math.sin(mid),0,Math.cos(mid)],uv,wall);
    for(const y of [lo,hi]){
      const l=p(a,y),r=p(b,y);
      shell.quad(l,r,[r[0],r[1],-253.91],[l[0],l[1],-253.91],
        [0,y===lo?-1:1,0],uv,y===lo?soffit:wall);
    }
  }
  for(const s of [-1,1]){
    back.box(s*3.191,-.197,.542,.548,hi+.197,1.074,pale);
    back.solid(s*3.191,.542,.548,1.074);
    for(const a of [.207,.604]){
      const [X,,Z]=p(s*a,0),F=elevation(W,base,X,Z,a*s);
      const w=a<.4?1.39:1.184;
      for(let j=1;j<6;j++){
        F.box(0,j*H+.072,-.043,w+.139,2.272,.182,'#b2bcbf','white');
        F.window(0,j*H+.14,w,2.139,2,3*j+(a<.4?0:2));
      }
      if(a<.4){
        const label=s<0?['双 语 教 育','Bilingual Education']:['学 贯 中 西','Biculturally Acquired'];
        W.sign(label,X,base+2*H-.594,Z+.027,s*a,1.834,1.012,{fg:'#253c82',fill:.94,glow:.17});
      }
    }
    W.cyl('metal',x+1.881*s,base+lo-.051,-252.91,.163,.052,frame,10);
    W.cyl('white',x+1.881*s,base+lo-.069,-252.91,.112,.021,'#f6f1de',10);
  }
  // Only the foot of the flight shows through the opening. Let it turn
  // into shadow behind the west pier. The court has no playable stair.
  back.panel('white',0,-.152,.061,6.21,lo+.16,'#9f9b9a',.82);
  back.panel('white',-2.004,-.127,.079,1.88,lo+.125,'#4b4448');
  back.box(1.011,lo-.284,.203,3.894,.284,.481,'#beb8b1');
  back.panel('white',1.616,.215,.074,2.41,1.648,'#655f60');
  back.panel('foyer',1.616,.296,.088,2.246,1.504,[.38,.49,.51]);
  for(const u of [.492,1.05,1.616,2.176,2.739])back.box(u,.236,.105,.045,1.577,.083,shadow,'metal');
  back.box(1.616,.219,.14,2.517,.096,.277,frame,'metal');
  for(let i=0;i<8;i++){
    const a=-.104-i*.279;
    back.box(a,-.15,.743,.28,.303+i*.158,1.303,'#9a938a');
    back.box(a+.021,.119+i*.158,.75,.304,.038,1.349,'#d2cbbd','metal');
    if(i%2===0)back.box(a,.149+i*.158,1.391,.041,.806,.047,frame,'metal');
  }
  back.box(-2.585,-.14,.688,.803,1.397,1.209,'#837d77');
  back.box(-2.585,1.257,.68,.802,.055,1.229,frame);
  W.box('metal',x-.975,base+1.412,-252.599,2.529,.063,.073,frame,0,0,-.511);
  back.box(-2.045,1.297,1.399,.057,.754,.058,frame,'metal');
  back.box(-2.452,2.028,1.399,.917,.062,.068,frame,'metal');
  back.solid(-1.427,.741,2.954,1.347);
  back.solid(1.529,.124,2.956,.172);
  for(const [u,d,r] of [[.974,.924,.552],[2.375,.744,.604]]){
    const X=x+u,Z=-254+d;
    W.cyl('plain',X,base-.061,Z,.254,.524,'#874d3b',12,.358);
    W.cyl('plain',X,base+.43,Z,.381,.094,'#b17354',12);
    W.cyl('white',X,base+.521,Z,.319,.017,'#594331',12);
    W.solid(X,Z,.701,.701);
    W.cyl('plain',X,base+.801,Z,.043,.327,'#625342',7,.039);
    topiary(W,X,base+.67+r,Z,r,true);
  }
}

export function upperCourt(W,t){
  classroomGlass(W);
  teachingRoof(W,t);
  // Acrylic inside the red border, square tiles with open joints around it.
  groundFinish(W.patch(296.9,-253.7,317.3,-227.3,W.compact?16:32,paint,.08),'acrylic',{sharp:true,name:'-yard',extra:`
    {
      vec2 q=groundPoint-vec2(296.9,-253.7),w=fwidth(q);
      if(q.x<.04||q.x>18.722||q.y>23.385){
        vec2 j=abs(fract(q/.6+.5)-.5)*.6;
        vec2 cut=vec2(paintLine(j.x,.0035,w.x),paintLine(j.y,.0035,w.y));
        float tone=cellHash(floor(q/.6));
        diffuseColor.rgb*=(.95+.09*tone)*(1.-.46*max(cut.x,cut.y));
        groundSheen-=.12*tone;
      }
    }
  `});
  const h=t.top;
  const base=W.ground(307.1,-240.5)+.08,H=(h-base-.98)/6;
  gallery(W,base,H,-1);
  gallery(W,base,H,1);
  classroomEnds(W,base,H,true);
  classroomEnds(W,base,H,false);
  stair(W,base,H);
}
