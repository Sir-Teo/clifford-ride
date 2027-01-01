// International library aisle. See docs/school-shelves.md for references.
import {roomFittings} from './school-details.js';
import {roomShell,ink,steel,pearl,pi} from './school-fittings.js';

export const shelfViews=[
  [4.21,1.411,3.66,0,-3,59],[3.77,1.411,3.66,0,-3,59],
  [1.88,1.411,3.66,0,-3,59],[-.14,1.411,3.66,0,-3,59],
  [-4.17,1.411,3.66,0,-3,59],[2.06,1.31,1.65,62,-4,26.5],
  [3.09,.946,4.07,227,-6,57]
];

const sides=[-1,1],uv=[[0,0],[1,0],[1,1],[0,1]];
const pitch=1.96,green='#c9d1c1',grey='#c3c6c4',line='#777e7a';
const bindings=['#254877','#2e85a6','#cc4940','#394053','#6e9650','#f1ce33','#e3e0d4','#7c3827',
  '#385453','#192336','#e0b688','#53535c','#661e38','#24212d','#802f27','#226ab1'];

// Five original studies, ordered left to right along the back wall.
// Colour, subject and a few silhouettes are visible between the cabinets.
function pictures({art,panel,box},r){
  art('studies',1600,240,g=>{
    const rect=(c,...p)=>{g.fillStyle=c;g.fillRect(...p)};
    function shape(c,...points){
      g.fillStyle=c;g.beginPath();
      for(const p of points)g.lineTo(...p);
      g.fill();
    }
    function ridge(col,i,lower){
      g.fillStyle=col;g.beginPath();g.moveTo(0,152);
      for(let x=0;x<=320;x+=2){
        const y=lower?86:53;
        g.lineTo(x,y+23*Math.sin(.02*x+i*2)+8*Math.sin(.062*x+i)+5*Math.cos(.19*x+i)+r()*7);
      }
      g.lineTo(320,152);g.fill();
    }
    function blend(c,d,y=0){
      const a=g.createLinearGradient(0,y,0,y+115);
      a.addColorStop(0,c);a.addColorStop(1,d);
      rect(a,0,y,320,240-y);
    }
    for(let i=0;i<5;i++){
      g.save();g.translate(i*320,0);g.beginPath();g.rect(0,0,320,240);g.clip();
      if(i===3){
        rect('#f3eee8',0,0,320,240);
        // A knotted red ribbon above a curved charcoal sole.
        shape('#35333b',[141,157],[185,180],[240,143],[249,157],[219,178],[175,188]);
        shape('#d6beb0',[126,59],[171,71],[197,144],[237,149],[185,177],[147,163]);
        g.strokeStyle='#a13442';g.lineWidth=7;g.beginPath();g.moveTo(147,89);
        g.bezierCurveTo(119,22,201,46,147,89);g.bezierCurveTo(205,42,211,136,147,89);
        g.lineTo(114,125);g.moveTo(147,89);g.lineTo(177,134);g.stroke();
        rect('#363237',211,118,9,24);rect('#363237',106,141,7,5);
      }else{
        blend(['#889bb3','#617874','#628384','#ccc','#e5bf69'][i],'#ecd8b1');
        const far=['#ae5950','#556755','#33545b','#eee','#537493'][i];
        const near=['#6e3434','#203e3c','#213c50','#eee','#203c5b'][i];
        ridge(far,i,false);ridge(near,1+i,true);
        blend(i===4?'#83acb2':'#54808d',near,128);
        for(let j=0;j<270;j++){
          const y=129+r()*110;
          rect(r()<.3?far+'94':'#e2e7e980',r()*298,y,3+r()*16,.4+r()*2);
        }
        if(i<2)for(let j=0;j<42;j++){
          const x=r()*(j%2?100:-110)+(j%2?0:320),h=(j%2?.33:.7)*(60+r()*117);
          shape(i?'#264040':'#ad4d39',[x-13,140],[x,140-h],[x+14,140]);
        }
        if(i===2){
          shape('#102633',[22,103],[201,120],[176,154],[68,150]);
          shape('#d4d3ba',[55,103],[59,76],[143,84],[164,116]);
          for(let j=0;j<4;j++)rect(ink,70+j*19,84+j*2,13,14);
          rect(ink,103,9,5,82);
          shape('#c6c9ba',[110,13],[113,74],[177,79]);
        }
      }
      for(let j=0;j<4500;j++)rect(j%2?'#fff8eb15':'#26081012',r()*315,r()*237,r()*5,r()*4);
      g.restore();
    }
  });
  for(let i=0;i<5;i++){
    const x=(i-2)*pitch;
    box('plain',x,1.379,.021,.938,.713,.042,i===3?steel:ink);
    panel('studies',x,1.389,.044,.918,.693,0,pearl,uv.map(([u,v])=>[(i+.007+.986*u)/5,v]));
  }
}

// Each binding gets a physical top and sides, a narrow highlight down
// the spine and a hand-applied catalogue ticket of varying height.
function books({art,lin,buf},r){
  art('titles',1024,384,g=>{
    bindings.forEach((c,i)=>{
      const x=i*64;
      g.fillStyle=c;g.fillRect(x,0,64,384);
      const language=i===1||i===10;
      const foil=i===6||i===10?ink:i%3?'#f7e6ad':pearl;
      g.fillStyle=foil;
      g.fillRect(x+3,13,58,3);g.fillRect(x+4,21,56,1);
      g.save();g.translate(x+23,36);g.rotate(pi/2);
      if(language){
        g.font='bold 13px sans-serif';g.fillText('Elements of',23,-18);
        g.font='bold 34px sans-serif';g.fillText('Language',22,14);
      }else{
        g.font='bold 21px serif';
        g.fillText(['Rivers','Language','Poetry','Atlas','Orchards','Sunset','Design','Science'][i%8],0,0);
      }
      g.restore();
      for(let t=0;t<4;t++){
        const w=2+r()*5,h=20+r()*13;
        if(!language)g.fillRect(x+44,36+36*t,w,h);
      }
      if(i===10){g.fillStyle='#922c39';g.fillRect(x,0,8,384)}
      g.fillStyle=foil;
      g.fillRect(x+17,248,30,3);
      const shade=g.createLinearGradient(x,0,x+64,0);
      for(const [u,v] of [[0,'#00071299'],[.17,'#ffffff44'],[.49,'#ffffff08'],[.83,'#000c1738'],[1,'#14121ba5']])
        shade.addColorStop(u,v);
      g.fillStyle=shade;g.fillRect(x,0,64,384);
      const y=273+r()*31;
      g.fillStyle=pearl;g.fillRect(x,y,64,54);
      g.fillStyle=ink;g.font='bold 16px sans-serif';g.fillText(''+(121+47*i),x+15,y+21);
      for(let k=0;k<10;k++)g.fillRect(x+6+5*k,y+27,1+r()*3,16);
    });
  });
  const spine=buf('titles'),pg=buf('plain'),paper=lin('#d5ccba'),tint=lin(pearl),colors=bindings.map(lin);
  const labels=colors.map((_,i)=>uv.map(([u,v])=>[(i+.009+.982*u)/16,v]));
  return (x,y,z,s,w,h,d,tilt,i,left,right)=>{
    const p=(u,v,q)=>[x+s*q,y+v*h,z+u+tilt*v];
    const a=p(0,0,0),b=p(w,0,0),c=p(w,1,0),e=p(0,1,0);
    const A=p(0,0,-d),B=p(w,0,-d),C=p(w,1,-d),E=p(0,1,-d);
    const f=s<0?[a,b,c,e]:[b,a,e,c];
    spine.quad(...f,[s,0,0],labels[i],tint,undefined,[.77,.79,.93,.91]);
    if(left)pg.quad(a,e,E,A,[0,tilt/h,-1],uv,colors[i],undefined,[1,1,.63,.57]);
    if(right)pg.quad(b,c,C,B,[0,-tilt/h,1],uv,colors[i],undefined,[1,1,.63,.57]);
    pg.quad(c,e,E,C,[0,1,0],uv,paper,undefined,[.95,.95,.59,.59]);
  };
}

function ranges(W,block,shadow,r){
  const book=books(W,r);
  // 12:09–10. The two Language volumes lean together, with a narrow red
  // edge before the tan binding. The surrounding order and angle are a fit.
  const languageRow=[6,7,13,13,0,1,10,8,15,4,2];
  const flat=(x,y,z,w,d,n)=>{
    for(let j=0;j<n;j++){
      const a=r()*.21-.105,c=bindings[Math.floor(16*r())];
      W.box('plain',x,y+j*.019,z,w,.018,d,c,a);
      // The two horizontal faces are inside the cover. Turn the local
      // open ends upright so only the four page edges are built.
      W.box('plain',x,y+j*.019+.002,z,w+.002,d+.002,.014,'#ddd5c0',a,pi/2,0,true);
    }
  };
  for(let i=0;i<6;i++){
    const x=(i-2.5)*pitch;
    shadow(x,1.47,.63,2.85);
    // Two long bays and one short extension. The top surface of the
    // extension is only just above the camera in the lateral sweep.
    for(const [base,n,tiers,col] of [[.12,2,6,grey],[1.95,1,4,green]]){
      const tall=n===2,depth=n*.9,z=base+depth/2,h=.124+tiers*.336;
      // Each run terminates inside the two solid end plates.
      const run=(y,w,t,c)=>W.box('plain',x,y,z,w,t,depth,c,0,0,0,true);
      run(.004,.52,.103,line);
      const open=!tall&&i===3;
      run(.08,.019,h-.113-(open?.336:0),line);
      for(let b=0;b<=n;b++){
        const Z=base+b*.9;
        block(x,0,Z,.574,h,.034,col);
        if(b===n)for(const s of sides)block(x+s*.216,.014,Z+.019,.021,h-.033,.011,col);
      }
      for(let j=0;j<=tiers;j++)run(.093+j*.336,.567,.031,col);
      block(x,h,z,.604,.022,depth+.064,col);
      for(const s of sides)for(let b=0;b<n;b++)for(let j=0;j<tiers;j++){
        const y=.124+j*.336,Z=base+b*.9+.034;
        if(!tall&&i===4&&s===1){
          for(let k=0;k<3;k++)flat(x+.146,y,Z+.137+k*.28,.221,.23,1+(k+j)%3);
          continue;
        }
        if(tall&&i===5&&s===-1&&b===0&&j<4){
          flat(x-.154,y,Z+.29,.239,.217,5+j);flat(x-.158,y,Z+.571,.23,.235,1+j);
          continue;
        }
        if(!tall&&i===3&&s===-1&&j===3){
          // The moving shot at 03:24.63 exposes the other row of books
          // behind a low rail. A hand slot pierces its return at the end.
          block(x,y,Z+.42,.023,.102,.859,green);
          const u=x-.143,v=Z+.018;
          for(const h of [0,.101])block(u,y+h,v,.253,.037,.026,green);
          for(const a of sides){
            block(u+.094*a,y+.037,v,.065,.064,.026,green);
            for(const h of [.04,.098])block(u+.057*a,y+h-.009,v,.026,.018,.026,green,0,0,pi/4);
          }
          W.panel('plain',u,y+.037,v-.016,.123,.064,0,'#4a514e');
          continue;
        }
        const lean=r()>.6?.083:0,span=.681+.14*r()-(r()<.15?.29:0)-lean;
        const close=tall&&i===4&&s===-1&&j===3&&b===1;
        const blue=!tall&&i===5&&s===-1&&j===3;
        const scale=blue?.88:1;
        let u=0,prev,index=0;
        while(u<span-.024){
          const w=Math.min(.022+.028*r(),span-u),height=.201+.093*r();
          // Keep the seeded draws for the other shelves independent of
          // these two hand-set sections of the original book sequence.
          const fixed=close&&u>.2&&u<.29;
          const yellow=!tall&&i===2&&s===1&&j===3&&u>.43&&u<.485;
          const pick=fixed||yellow?5:Math.floor(16*r());
          const k=close?(languageRow[index++]??pick):pick;
          const front=.241+.031*r(),d=.147+.074*r();
          const tilt=close?-.17*height:u>span*.65&&!(open&&j===3)&&!blue?lean*height/.31:0;
          if(open&&j===3)W.panel('plain',x+front-d,y,Z+u+w/2,w+.003,height,-pi/2,'#d1b897');
          // Where two upright volumes touch, keep only the exposed
          // cover faces. Leave all the faces on a leaning volume.
          const straight=prev&&!prev.tilt&&!tilt;
          if(prev)book(...prev.args,prev.left,!straight||front<prev.front||height<prev.height);
          const left=!straight||front>prev.front||height>prev.height;
          const start=Z+u*scale+(close?.038:0),width=(w+(tilt?0:.003))*scale;
          prev={front,height,tilt,left,args:[x+s*front,y,start,s,width,height,d,tilt,k]};
          u+=w+.003;
        }
        if(prev)book(...prev.args,prev.left,true);
        if(blue){
          // 03:23.72–93. As the camera passes the pink book, the pale
          // jacket is visible through the foot of the blue steel bookend.
          const X=x-.15,z=Z+u*scale+.029,c='#1452b3';
          block(X-.01,y,z-.018,.213,.248,.022,'#c42b65');
          W.panel('plain',X-.118,y+.032,z-.018,.022,.04,-pi/2,pearl);
          W.panel('plain',X-.01,y+.011,z-.005,.19,.199,0,'#eee4d3');
          block(X,y,z+.033,.206,.005,.074,c);
          block(X,y+.126,z,.204,.095,.008,c);
          for(const a of sides)block(X+a*.077,y+.005,z,.05,.121,.008,c);
        }else if(!lean&&u<.7){
          const col=j%2?'#245487':steel;
          block(x+s*.141,y,Z+u,.218,.175,.008,col);
          block(x+s*.141,y,Z+u+.044,.22,.009,.098,col);
        }
      }
      if(!tall&&i===4)for(let j=0;j<4;j++)flat(x+.113,h+.022,base+.13+j*.206,.289,.197,1+j%2);
    }
  }
}

export function shelvesExit(x,z){
  const u=Math.abs(x),s=Math.sign(x);
  if(x< -6.65&&Math.abs(z-4.45)>.39)return [-6.55,z];
  if(z<3.22){
    const a=s*Math.min(6,Math.round(u/pitch)*pitch);
    return Math.abs(x-a)>.21?[a,z]:[x,4.45];
  }
  if(z>4.99){
    if(z>7.26&&u>3.84&&u<4.56){
      if(z>7.46)return [s*6.62,z];
      return u<(x<0?4.18:4.09)?[s*4.24,z]:[x,7.68];
    }
    if(u>=4.56)return u<6.5?[s*6.62,z]:[x,4.45];
    if(u>3.57)return [s*3.45,z];
  }
  if(z<4.09||z>4.81)return [x,4.45];
}

export function makeShelves(W){
  let seed=20355;
  const r=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
  const {block,shadow}=roomShell(W,14.4,8,3.03,{doorway:{z:4.45,width:1.54,height:2.36}});
  roomFittings(W,14.4,8,3.03,{z:4.45,width:1.54});
  shadow(0,1.57,14.4,3.1,.21);
  pictures(W,r);
  ranges(W,block,shadow,r);
  reading(W,block,shadow,r);
}

// The reverse side is a separate reading area suggested by the blue
// shelves in the 2022 and 2026 images. Its position here is inferred.
function reading(W,block,shadow,r){
  const {art,panel,plane,box}=W;
  const royal='#1656a9',navy='#193e75',aluminium='#c9c8c2';
  art('felt',640,384,(g,w,h)=>{
    g.fillStyle='#6b888c';g.fillRect(0,0,w,h);
    for(let i=0;i<41000;i++){
      g.fillStyle=i%2?'#aec1bb52':'#1d2c4438';
      g.fillRect(r()*w,r()*h,r()*3,1);
    }
  });
  plane('plain',.12,.008,5.93,6.38,2.72,'#465861');
  plane('felt',.12,.01,5.93,6.35,2.69);
  art('ranges',512,96,g=>{
    for(let j=0;j<4;j++){
      const x=j*128;
      g.fillStyle=pearl;g.fillRect(x,0,128,96);
      g.fillStyle=bindings[1+j];g.fillRect(x+4,4,120,8);
      g.fillStyle=ink;g.font='bold 30px sans-serif';
      const letters=['A – G','H – N','O – T','U – Z'][j];
      g.fillText(letters,22+x,42);
      g.font='16px sans-serif';g.fillText('F I C T I O N',18+x,61);
      g.font='bold 14px sans-serif';g.fillText('Fiction   '+letters,x+10,87,108);
    }
  });
  function label(x,y,z,s,k){
    panel('ranges',x,y,z,.131,.09,s,pearl,uv.map(([u,v])=>[(k%4+.012+.976*u)/4,.31+.69*v]));
  }
  for(let i=0;i<6;i++){
    const x=pitch*(i-2.5);
    label(x+.305,1.4,2.139,pi/2,i);label(x-.305,1.4,2.139,-pi/2,i+1);
    // 03:25.29–37. A second card hangs below the first row of spines.
    if(i===1)label(x-.287,1.042,2.139,-pi/2,i+1);
  }
  // Powder-coated uprights, open top bays and white classification cards.
  for(let i=0;i<4;i++){
    const x=-3.08+i*1.97;
    shadow(x,7.701,1.84,.47);
    block(x,.02,7.72,1.8,.084,.39,navy);
    for(const dx of [-.875,0,.875])for(const z of [7.56,7.887])
      block(x+dx,.01,z,.058,1.87,.064,royal);
    for(let j=0;j<=5;j++){
      const y=.1+.344*j;
      block(x,y,7.723,1.805,.043,.395,royal);
      if(j===5)break;
      for(const s of sides){
        if(j===4&&(i===1||s>0))continue;
        let u=.052;
        while(u<.798){
          const w=.026+.044*r(),h=.168+.12*r(),k=Math.floor(r()*16);
          const X=x+s*(u+w/2),z=7.57+r()*.06;
          if(i===1&&j===3&&u>.59)break;
          panel('titles',X,y+.043,z,w,h,pi,pearl,uv.map(([a,b])=>[(k+.012+.976*a)/16,b]));
          plane('plain',X,y+.043+h,z+.112,w,.224,'#c9c1b1');
          for(const t of sides)panel('plain',X+t*w*.5,y+.043,z+.112,.224,h,t*pi/2,bindings[k]);
          u+=w+.003;
        }
      }
    }
    // The Open Day photograph shows a broad white insert framed in
    // blue above the books. Use the lower strip of the existing sheet.
    block(x,1.856,7.56,1.805,.327,.064,royal);
    panel('ranges',x,1.917,7.524,1.07,.205,pi,pearl,
      uv.map(([u,v])=>[(i+.012+.976*u)/4,.013+.27*v]));
  }
  // Reading tables. Small open books sit on the blue rug and table tops.
  const rise=Math.tan(.12);
  // Rotating local Z upright leaves both ends inside the floor and seat.
  const leg=(x,z,w,h)=>block(x,(h-w)/2,z,w,w,h,steel,0,pi/2,0,true);
  function spread(x,y,z){
    for(const s of sides){
      box('plain',x+s*.1,y,z,.204,.009,.261,royal,0,0,s*.12);
      box('plain',x+s*.1,y+.009,z,.198,.016,.254,pearl,0,0,s*.12);
      // Flat ink follows the tilted page. The 2026 photo shows a
      // turquoise spine and a yellow panel on the right-hand cover.
      const mark=(u,v,w,d,c)=>{
        const pt=(a,b)=>[x+s*.1+a,y+.026+s*rise*a,z+b];
        W.buf('plain').quad(pt(u,v+d),pt(u+w,v+d),pt(u+w,v),pt(u,v),[-s*.12,.993,0],uv,W.lin(c));
      };
      for(let i=0;i<7;i++)mark(-.07,.01+.013*i,.14,.003,steel);
      mark(-.07,-.101,.14,.09,s>0?'#e7bf48':'#83b4ab');
      mark(-s*.088-.007,-.124,.014,.248,'#159698');
    }
  }
  spread(-.35,.0222,6.19);spread(1.3,.0222,5.58);
  for(const s of sides){
    const x=s*5.12,z=6.22;
    shadow(x,z,1.17,1.97,.25);
    block(x,.659,z,1.093,.06,1.91,aluminium);
    block(x,.719,z,1.102,.024,1.927,pearl);
    spread(x,.7552,z+.341);
    for(const u of sides)for(const v of sides){
      leg(x+u*.49,z+v*.896,.077,.669);
      const X=x+u*.769,Z=z+v*.44;
      shadow(X,Z,.46,.46);
      block(X,.395,Z,.43,.047,.444,ink);
      block(X+u*.21,.411,Z,.043,.39,.425,ink);
      for(const a of sides)for(const b of sides)
        leg(X+a*.184,Z+b*.181,.023,.398);
    }
  }
  // Pale mullions and an indistinct glazed partition beyond the tables.
  for(let j=0;j<3;j++){
    const z=5.78+j*.81;
    block(-7.146,0,z,.092,2.804,.806,'#b6c2c5');
    block(-7.087,0,z-.402,.065,2.802,.056,aluminium);
    block(-7.087,2.239,z,.065,.054,.807,aluminium);
    block(-7.087,.026,z,.065,.132,.81,aluminium);
    for(const s of sides)block(-7.096,1.912,z+s*.18,.011,.027,.205,'#d9deda');
  }
}
