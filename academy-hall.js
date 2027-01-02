import {clippedGlobe} from './xueyuan-planting.js';
import {studyWindows} from './school-windows.js';
import {hallPost as column,firstPost as start,postStep as step,postZ} from './school-sports-layout.js';
import {highX,highZ,highY} from './secondary-stair.js';
import {courtWalk} from './school-court-walk.js';
import {recreationApron,gateWalk,gymDoorZ} from './school-apron.js';
import {southPaving} from './international-plaza.js';
import {walkingJoints} from './academy-paving.js';
import {topiary,vergeSprays} from './xueyuan-planting.js';
import {crest} from './international-wing.js';
import {fieldGate,fieldApproachY} from './school-garage.js';
import {barYard,yard,courtTop} from './school-bar-yard.js';
import {poolClassrooms} from './academy-court.js';
import {westClassrooms} from './academy-west-facade.js';
// Repeated teal spandrels, narrow grilles and overhanging pale roofs on
// the recreation building. See the track and corner photos in docs/academy.md.
const white='#f6f4eb',stone='#e2dfd0',plinth='#b6b5aa',sash='#aeb8b8',
  slateWash='#7a858d',vent='#566468',teal='#368384',grey='#87979b',ink='#3b4b51';
const uv=[[0,0],[1,0],[1,1],[0,1]];
const defaultGlass=[uv,[.78,.94,1]];
function facade(W,x,y,z,angle,glass){
  const c=Math.cos(angle),s=Math.sin(angle);
  const p=(u,v,h)=>[x+u*c+h*s,y+v,z-u*s+h*c];
  const block=(u,v,h,w,H,d,col,m='plain')=>W.box(m,...p(u,v,h),w,H,d,col,angle);
  const pane=(u,v,w,H,d,light=false)=>{
    const a=u-w/2,b=u+w/2;
    const [texture,tint]=glass&&!light?glass(u,v,angle):defaultGlass;
    W.buf(light?'lobbyGlass':'foyer',x,z).quad(p(a,v,d),p(b,v,d),p(b,v+H,d),p(a,v+H,d),
      [s,0,c],texture,tint);
  };
  const window=(u,v,w,H,n,d=.13)=>{
    block(u,v-.04,d-.048,w+.11,H+.11,.079,vent);
    pane(u,v,w,H,d);
    for(let k=1;k<n;k++)block(u+w*(k/n-.5),v,d+.018,.045,H,.049,sash,'metal');
    block(u,v+H*.68,d+.022,w,.048,.053,sash,'metal');
  };
  return {p,block,pane,window};
}

function vault(W,y){
  // Barrel roof rests on both long parapets. Sample the same arc for
  // the standing seams and flat vertical cheeks on its ends.
  const b=W.buf('white',300,-376),radius=70,limit=Math.asin(17.8/radius);
  const point=(x,a,h=0)=>[x,y+.26+(radius+h)*Math.cos(a)-radius*Math.cos(limit),
    -376+Math.sin(a)*(radius+h)];
  for(let i=0;i<20;i++){
    const a=limit*(i/10-1),d=a+limit/10,m=(a+d)/2;
    const shell=(l,r,h,col)=>b.quad(point(l,a,h),point(l,d,h),point(r,d,h),point(r,a,h),
      [0,Math.cos(m),Math.sin(m)],uv,W.lin(col));
    shell(275,324.9,0,'#ede1c2');
    // Pale standing seams run with the arch. A darker lip at the west
    // side of every second rib catches the grazing view above the plaza.
    for(let j=0;j<=40;j++){
      const x=275+j*1.2475;
      shell(x-.054,x+.054,.073,j%2?stone:'#d4ccae');
      if(j%2===0)shell(x-.066,x-.042,.075,'#aa9c86');
    }
    for(const x of [275,324.9]){
      const A=point(x,a),B=point(x,d),edges=[[x,y-.04,A[2]],A,B,[x,y-.04,B[2]]];
      const sign=x>300?1:-1;
      if(sign<0)edges.reverse();
      b.quad(...edges,[sign,0,0],uv,W.lin('#dacdb0'));
    }
  }
}

// The street panorama shows two inscriptions. The higher one runs across
// a continuous head below the clerestory. The track wall has no such band.
function highLetters(g,w,h){
  g.font='bold '+h*.84+'px Georgia,"Songti SC",serif';
  g.fillStyle='#333a46';
  [...'体艺综合楼'].forEach((v,i)=>g.fillText(v,w*(.042+i*.097),h*.54));
  g.fillText('RECREATION CENTER',w*.765,h*.56,w*.45);
  g.translate((w-h)/2,0);
  crest(g,h,h);
}

// Narrow folds behind the sash. Leave the middle lights clear.
function curtains(W,p,u,y,d,w,h){
  const b=W.buf('metal',265,gymDoorZ);
  for(const s of [-1,1]){
    let a=u+s*w*.49;
    for(let j=0;j<10;j++){
      const c=a-s*w*(s===1?.031:.026),l=Math.min(a,c),r=Math.max(a,c);
      const top=y+h-.02,side=s===1?.035:-.035;
      b.quad(p(l,y,d),p(r,y,d),p(r+side,top,d),p(l+side,top,d),
        [-1,0,0],uv,W.lin(['#526889','#8295ab','#7088a5','#52627a'][j%4]));
      a=c;
    }
  }
}

function streetBanks(W,{p,block,pane},h){
  const b=W.buf('metal',265,gymDoorZ);
  // The steeply angled views below these windows show the colour in
  // the reveals. Give them depth and keep the repeated subdivisions flat.
  const bar=(u,y,d,w,H,tint=sash)=>{
    const l=u-w/2,r=u+w/2;
    b.quad(p(l,y,d),p(r,y,d),p(r,y+H,d),p(l,y+H,d),[-1,0,0],uv,W.lin(tint));
  };
  const head=h-4.18;
  block(0,head,.324,28.32,1.39,.72,white);
  block(0,head-.105,.271,26.28,.105,.739,plinth);
  W.sign('',...p(0,head+.693,.714),-Math.PI/2,18.82,1.089,
    {draw:highLetters,pixelsPerMetre:32,glow:.25});
  for(const j of [-1,0,1]){
    const u=j*10.09;
    for(const [k,y] of [3.23,7.47,11.71,15.94,h-2.69].entries()){
      if(!j&&!k)continue;
      const H=k===4?1.46:2.09,w=6.06;
      if(k&&k<4)block(u,y-2.15,.174,w+.074,2.15,.364,j?teal:'#d5d7d4');
      // Ground-floor canopy returns stand .215 m proud of the wall.
      block(u,y-.036,.225,w+.063,H+.065,.074,vent);
      pane(u,y,w,H,.273);
      if(!W.study&&(k===3||!k))curtains(W,p,u,y,.286,w,H);
      for(let i=0;i<=8;i++)bar(u+w*(i/8-.5),y,.312,.048,H);
      for(let i=1;i<=2;i++)bar(u,y+H*i/3,.316,w,.052);
      block(u,y-.089,.307,w+.089,.084,.191,stone);
    }
  }
  block(0,3.26,.174,6.13,2.07,.364,white);
  for(const s of [-1,1]){
    block(s*13.634,3.26,.303,1.052,head-3.26,.76,white);
    block(s*5.045,3.26,.223,4.024,12.293,.45,white);
    block(s*5.045,16.034,.243,1.282,1.298,.547,white);
    // Two thin screens per side with a central spine and pale cross ties.
    for(const [off,w,d] of [[5.045,1.57,.488],[14.83,1.12,.181]]){
      const bottom=3.32,span=10.533,u=s*off;
      bar(u,bottom,d,w,span,'#424d53');
      for(let i=0;i<49;i++)bar(u,bottom+i*span/49,d+.022,w,i%12===0?.174:.056);
      block(u,bottom,d+.049,.052,span,.067,white,'metal');
    }
  }
}

// The facade continues below the school datum at the track. Five ranks
// of panes and a shorter clerestory fit between the two stair towers.
function hallFace(W,t,x,z,ry,north){
  const h=t.top-t.lo,half=north?34.8:23.45,step=11.65;
  const face=facade(W,x,t.lo,z,ry,(u,v)=>{
    const a=.18+.005*u,b=.05+.0088*v;
    const k=.54+.24*Math.cos(u*4.62+v*.6);
    return [[[a,b],[a+.64,b],[a+.64,b+.73],[a,b+.73]],[k,k*1.14,k*1.23]];
  });
  const {p,block,window}=face;
  const base=north?-2.78:-1.94,floor=(h-4.12-base)/4.58;
  const reserve=(u,w,d)=>{
    const [X,,Z]=p(u,0,d/2);
    if(north)W.solid(X,Z,w,d,ry);
    else W.solid(X,Z,d,w);
  };
  block(0,-5.43,.06,2*half,5.43+base,.19,plinth);
  block(0,base-.19,.18,2*half,.24,.44,stone);
  // The thin central eave stops against each tower. Darken the soffit
  // and the shallow reveal below it even when shadows are out of range.
  const wing=2*half-13.9;
  block(0,h-1.03,.13,wing,.79,.31,'#cccabe');
  block(0,h-.39,.82,wing,.21,1.85,'#bab8ab');
  block(0,h-.18,.96,wing,.23,2.12,white);
  block(0,h+.05,.98,wing,.08,2.21,stone);
  if(!north)streetBanks(W,face,h);
  else for(let j=-1;j<=1;j++){
    const u=j*step,w=5.99;
    // Projecting frame around a shadowed recess, with boxed heads.
    const jamb=1.09;
    for(const s of [-1,1])block(u+s*(w+jamb)/2,base,.32,jamb,h-3.36-base,.72,white);
    block(u,h-3.56,.31,w,.77,.73,white);
    block(u,h-3.72,.28,w,.16,.63,slateWash);
    for(let k=0;k<5;k++){
      const y=base+k*floor,H=floor*.556;
      if(k>0){
        block(u,y+H-floor,.19,w,floor-H,.34,'#1f8c8d');
        block(u,y-.13,.35,w,.12,.15,'#426463');
      }
      window(u,y,w-.09,H,8,.174);
      block(u,y+H*.31,.204,w,.058,.05,sash,'metal');
      block(u,y-.06,.36,w+.11,.088,.25,stone);
    }
    window(u,h-2.61,w-.37,1.38,8,.16);
    reserve(u,w+2*jamb,.68);
  }
  for(const s of [-1,1]){
    // Long narrow fins descend from the eave into boxed corbels.
    for(const offset of north?[step*.5,step*1.5]:[14.85]){
      const u=s*offset;
      block(u,h-6.29,.48,.42,5.93,.99,white);
      block(u,h-6.56,.49,1.31,1.05,1.05,white);
      block(u,h-6.65,.52,1.45,.12,1.17,stone);
      block(u,h-5.55,.54,1.45,.12,1.19,white);
      block(u,h-6.38,1.039,.76,.63,.056,stone);
      if(north){
        block(u,h-12.86,.059,2.18,4.72,.132,plinth);
        block(u,h-12.72,.14,1.97,4.49,.21,'#eeede6');
      }
    }
    // The end chimneys are wider at the crown than the glazed shaft.
    const a=s*(half-3.86),width=3.76;
    block(a,-5.47,.43,7.76,5.47+base,.94,stone);
    block(a,base,.43,7.76,h+2.42-base,.97,white);
    reserve(a,7.76,1.14);
    if(!north){
      // The narrow lights sit in the otherwise plain returns below
      // each projecting cap, one pair at each storey.
      const u=s*18.48;
      for(let k=0;k<6;k++){
        const y=h-2.56-4.08*k;
        window(u,y,1.26,1.18,2,1.012);
        block(u,y-.083,1.065,1.38,.086,.259,stone);
      }
      block(a,h+.05,.879,7.44,2.03,.182,'#d6dbd4');
      block(a,h-.18,.932,7.79,.23,2.047,white);
      block(a,h-.39,.92,7.79,.21,1.831,stone);
      for(const sign of [-1,1])block(a+sign*3.65,h+.048,1.179,.263,2.072,.577,white);
      continue;
    }
    block(a,base,.93,width+.23,h-1.49-base,.14,stone);
    const pitch=(h-1.75-base)/4.53;
    for(let k=0;k<5;k++){
      const y=base+pitch*k,H=pitch*.53;
      if(k>0)block(a,y+H-pitch,1.05,width,pitch-H,.14,'#1f8c8d');
      if(s===1){
        block(a,y,1.008,width,H,.08,vent,'metal');
        for(let l=0;l<10;l++)block(a,y+H*(l+.5)/10,1.09,width,.056,.083,sash,'metal');
        block(a,y,1.10,.06,H,.085,sash,'metal');
      }else window(a,y,width,H,6,1.063);
    }
    block(a,h-1.43,.934,5.91,3.57,.13,slateWash);
    block(a,h+1.93,1,6.03,.22,.26,plinth);
    for(const sign of [-1,1]){
      block(a+sign*3.12,h-6.21,1.05,.39,8.65,.71,white);
      block(a+sign*3.12,h-6.39,.91,1.05,.82,1.21,white);
    }
    for(const offset of [9.36,13.15])for(let k=0;k<6;k++){
      const u=s*(half-offset),y=base+.65+k*(h-3.17-base)/5;
      window(u,y,1.07,1.09,2,.09);
      block(u,y-.127,.15,1.23,.12,.35,stone);
    }
  }
  if(north){
    // By April 2023 the recesses behind the white frames are painted a
    // pale blue-grey, and so are the cheeks and heads of both towers.
    const paint=W.buf('white',x,z),c=W.lin(slateWash);
    const sheet=(l,r,b,t,d)=>{
      const w=r-l,H=t-b;
      paint.quad(p(l,b,d),p(r,b,d),p(r,t,d),p(l,t,d),[Math.sin(ry),0,Math.cos(ry)],
        [[l/3,0],[l/3+w/3,0],[l/3+w/3,H/3],[l/3,H/3]],c,undefined,[.94,.94,1,1]);
    };
    const inner=step/2-3,top=h-1.03,ledge=h-4.9,jambs=2.995+1.09;
    for(const s of [-1,1]){
      const strip=(a,b,l,t,d=.036)=>s>0?sheet(a,b,l,t,d):sheet(-b,-a,l,t,d);
      strip(jambs,step-jambs,base,top);
      strip(step+jambs,19.3,base,ledge);
      strip(step+jambs,20.75,ledge,top);
      const a=half-3.86,f=.926;
      strip(a-3.88,a-2.86,base,h+2.42,f);strip(a+2.86,a+3.88,base,h+2.42,f);
      strip(a-2.86,a+2.86,h-1.43+3.57,h+2.42,f);
    }
    // Above the frames the same paint surrounds the clerestory.
    for(const j of [-1,0,1])sheet(j*step-jambs,j*step+jambs,h-2.8,top,.036);
  }
  if(north)reserve(0,half*2,.4);
}

// The field-side trees have clear trunks and flat, widely separated
// whorls. Draw one branching spray, then fold its two sides around a
// radial stem. All the tiers share a single mipmapped material.
function spray({mats,cv,tx,rng}){
  if(!mats?.white||mats.hallSpray)return;
  const [c,g]=cv(512,512),rand=rng(5773);
  g.scale(2,2);
  const twig=(x,y,X,Y,w)=>{
    g.strokeStyle='#60553d';g.lineWidth=w;g.beginPath();
    g.moveTo(x,y);g.lineTo(X,Y);g.stroke();
  };
  twig(128,256,126,28,5);
  const colors=['#2c3620','#394926','#435c31','#536b32','#738548','#81984e'];
  for(let j=0;j<28;j++){
    const u=j/28,y=216-u*186,x=128+(j%2?-1:1)*(33+67*Math.sin(u*3.2))*(.6+.4*rand());
    const Y=Math.max(22,y-16-rand()*43);
    twig(128,y,x,Y,2);
    for(let k=0;k<94;k++){
      const t=k/94,X=128+(x-128)*t+(rand()-.5)*33,Z=y+(Y-y)*t+(rand()-.5)*31;
      g.fillStyle=colors[Math.floor(rand()*4+1.9*t)];
      g.beginPath();g.ellipse(X,Z,3+rand()*6,1.7+rand()*2.4,rand()*3,0,Math.PI*2);g.fill();
    }
  }
  const m=mats.hallSpray=mats.white.clone();
  m.map=tx(c);m.map.anisotropy=4;m.alphaTest=.31;m.roughness=.94;
}

function fieldTrees(W){
  spray(W);
  for(const [a,b] of [[268,292],[295,312],[315,332]]){
    for(let x=a;x<b;x+=3){
      const width=Math.min(3,b-x),X=x+width/2,y=W.ground(X,-401.06);
      W.box('hedge',X,y-.18,-401.06,width,1.37+.056*Math.sin(X),1.14,[.45,.52,.32]);
    }
    W.solid((a+b)/2,-401.06,b-a,1.14);
  }
  plantRow(W,-400.98,[[271,8.7,2.23],[276.5,11.9,2.49],[282.6,9.6,2.46],
    [288.2,11.2,2.53],[296.4,9.5,2.23],[302.1,10.7,2.49],[309.7,12.4,2.52],
    [322.6,10.8,2.05],[329.4,9.6,2.23]]);
  // Sports day, 06:57. Three palms sit between the east pergola and
  // the taller field trees. Reuse the same spray for each arching frond.
  for(const [x,h] of [[315.84,7.28],[318.16,7.55],[320.33,7.08]]){
    const z=-401.06,y=W.ground(x,z),top=y+h;
    W.cyl('plain',x,y-.19,z,.121,h+.19,'#80654e',8,.083);
    W.cyl('plain',x,top-.51,z,.107,.57,'#6b8946',8,.14);
    if(!W.mats?.hallSpray)continue;
    const b=W.buf('hallSpray',x,z);
    for(let i=0;i<13;i++){
      const a=i*2.4+x,c=Math.cos(a),s=Math.sin(a),t=i/12;
      const reach=1.89-.96*t*t,peak=.42+t*.83,drop=1.29*t-.84;
      const p=(r,d,w)=>[x+c*r-s*w,top+d,z+s*r+c*w];
      const l=p(reach*.58,peak,-.43),r=p(reach*.58,peak,.43);
      const tint=[1.31+t*.55,1.27+t*.54,.84];
      b.quad(p(0,0,-.09),p(0,0,.09),r,l,[-c*.6,.8,-s*.6],
        [[0,0],[1,0],[1,.55],[0,.55]],tint);
      b.quad(l,r,p(reach,drop,.26),p(reach,drop,-.26),[c*.8,.6,s*.8],
        [[0,.55],[1,.55],[1,1],[0,1]],tint);
    }
  }
}

function plantRow(W,axis,trees,alongZ=false){
  for(const [u,height,spread] of trees){
    const cross=axis+.25*Math.sin(u),x=alongZ?cross:u,z=alongZ?u:cross,y=W.ground(x,z);
    W.cyl('plain',x,y-.26,z,.134,height+.26,'#554736',8,.037);
    if(!W.mats?.hallSpray)continue;
    const b=W.buf('hallSpray',x,z),rand=W.rng(Math.round(x*10));
    const levels=Math.round(height*.58)+2,tip=.22+rand()*.48,bare=axis> -350?.49+.055*rand():.27+.17*rand();
    const leaf=W.rng(Math.round(x*40));
    for(let i=0;i<levels;i++){
      const t=i/(levels-1),Y=y+height*(bare+(.965-bare)*t),phase=rand()*6.28;
      const radius=spread*(1-(1-tip)*t**3),n=7+Math.floor(rand()*4);
      for(let j=0;j<n;j++){
        const angle=phase+(j+rand()*.47)*Math.PI*2/n,c=Math.cos(angle),s=Math.sin(angle);
        const r=radius*(.69+.38*rand()),h=Y+rand()*.86-.43,rise=-.07+.84*rand();
        // Vertex colour holds at most twice the sheet.
        const col=.9+.36*t+.24*rand();
        for(const sign of [-1,1]){
          const w=sign*r*(.37+.31*rand()),drop=.22+.59*rand();
          const side=(v,d)=>[x+c*v-s*w,h+d-drop,z+s*v+c*w];
          const root=[x,h,z],end=[x+c*r,h+rise,z+s*r],normal=[-s*sign*.6,.8,c*sign*.6];
          if(sign>0)b.quad(root,side(0,0),side(r,rise),end,normal,
            [[.5,0],[1,0],[1,1],[.5,1]],[col,col,col*.86],undefined,[.42,.62,1.2,1.3]);
          else b.quad(side(0,0),root,end,side(r,rise),normal,
            [[0,0],[.5,0],[.5,1],[0,1]],[col,col,col*.86],undefined,[.62,.42,1.3,1.2]);
        }
        // A smaller upright spray breaks up the flat edge of each fan.
        const along=(t,v)=>[x+c*r*t,h+rise*t+v,z+s*r*t],lift=.37+.31*leaf();
        const tint=col*(.88+.38*leaf());
        b.quad(along(.19,0),along(1.08,0),along(1.08,lift),along(.19,lift),
          [-s*.8,.6,c*.8],uv,[tint,tint,tint]);
      }
    }
  }
}

// BV1w4411K7jb, 00:00.76 and 03:55. The four frames extend past the
// vault, across the joint with the wing facing the International gallery.
function courtHall(W,t){
  const {lo,top}=t,H=top-lo;
  const x=334.6,z=-362.2,pitch=11.1,w=6.94;
  const {block,p,pane}=facade(W,x,lo,z,Math.PI/2,(u,v)=>{
    const a=.176+.004*u,b=.037+.008*v;
    const k=.486+.149*Math.cos(u*4.62+v*.6);
    return [[[a,b],[a+.61,b],[a+.61,b+.74],[a,b+.74]],[k,k*1.19,k*1.26]];
  });
  // Fine bars and grilles have a single visible side. Keep depth at
  // the flanking ribs, deep window heads and square collars.
  function bar(u,y,d,width,h,c=sash){
    const l=u-width/2,r=u+width/2;
    W.buf('metal',x,z-u).quad(p(l,y,d),p(r,y,d),p(r,y+h,d),p(l,y+h,d),[1,0,0],uv,W.lin(c));
  }
  function glass(u,h,width,height,d,n,open){
    bar(u,h-.046,d-.018,width+.104,height+.089,vent);
    pane(u,h,width,height,d);
    const a=width/n;
    if(open!=null){
      // A top-hinged light casts a dark slit along the lower rail.
      const U=u+a*(open+.5-n/2),y=h+height*.678,l=U-a/2+.043,r=U+a/2-.043;
      const b=y+.1,t=h+height-.025,span=Math.hypot(t-b,.171);
      bar(U,y,d+.009,a-.047,t-y,'#1c2c32');
      W.buf('metal',x,z-u).quad(p(l,b,d+.21),p(r,b,d+.21),p(r,t,d+.039),p(l,t,d+.039),
        [(t-b)/span,.171/span,0],uv,W.lin('#738790'));
      block(U,b-.024,d+.21,a-.072,.055,.047,sash,'metal');
    }
    for(let j=1;j<n;j++)bar(u+a*(j-n/2),h,d+.025,.067,height);
    for(const r of n===2?[.5]:[.329,.675])bar(u,h+height*r-.032,d+.031,width,.065);
  }
  // Leave the west end of the tiled court walk open into the gallery.
  for(const [a,b] of [[-397.4,-341.01],[-337.69,-327]]){
    const v=(a+b)/2;
    block(z-v,-3.13,.078,b-a,3.44,.206,plinth);
    W.solid(335.15,v,1.1,b-a);
  }
  block(0,3.17,.018,70.32,H-3.18,.066,white);
  block(0,H-.665,.743,50.44,.411,1.51,'#bebfb5');
  block(0,H-.263,.873,50.54,.346,1.848,white);
  block(0,H+.081,.933,50.75,.103,1.997,stone);
  for(const [j,k] of [-1.5,-.5,.5,1.5].entries()){
    const u=pitch*k;
    for(const s of [-1,1])block(u+s*(w/2+.565),-.91,.385,1.131,H-1.985,.815,white);
    block(u,H-4.016,.385,w,1.118,.815,white);
    block(u,H-4.172,.379,w,.162,.72,plinth);
    glass(u,.251,w,2.638,.197,6);
    block(u,.16,.207,w+.021,.093,.431,stone);
    for(let i=0;i<4;i++){
      const h=4.374+3.869*i;
      glass(u,h,w,2.023,.222,6,(i+2*j)%3?null:(i+j)%6);
      const y=i?h-1.846:3.732;
      block(u,y,.177,w,h-y,.278,'#348782');
      bar(u,y,.324,w,.047,'#4a7778');
    }
    glass(u,H-2.85,w-.264,1.733,.204,6,j===2?4:null);
  }
  // Five paired louvre strips, with a solid infill in the outer pair.
  for(let i=-2;i<=2;i++){
    const u=i*pitch;
    bar(u,3.749,.127,1.887,11.073,'#434e52');
    for(let j=0;j<60;j++)bar(u,3.75+j*.184,.154,1.87,j%10===0?.123:.062,
      Math.abs(i)===2&&j%20>7?'#bec1b9':'#929e9f');
    bar(u,3.749,.18,.093,11.08,white);
    block(u,16.94,.526,.29,H-17.45,.896,white);
    block(u,16.11,.582,1.49,1.23,.924,white);
  }
  for(const s of [-1,1]){
    const u=s*29.95;
    block(u,-2.92,.308,10.49,H+4.93,.691,white);
    for(const v of [-4.931,4.931]){
      block(u+v,-2.91,.678,.574,H+5.02,.516,stone);
      block(u+v,16.216,.726,.355,H-14.09,.781,white);
      block(u+v,15.62,.696,.958,.872,.738,white);
    }
    for(const du of [-2.331,2.331])for(let k=0;k<5;k++)
      glass(u+du,.928+3.858*k,1.162,1.128,.698,2);
    block(u,H-1.255,.71,9.32,.166,.229,stone);
  }

  const north=-390.15,south=-337,span=south-north,middle=(north+south)/2;
  const path=W.patch(334.73,north,339.53,-341.34,7,(g,width,d)=>{
    g.fillStyle='#bcb39f';g.fillRect(0,0,width+1,d+1);
    g.fillStyle='#958977';g.fillRect(0,0,.297,d);g.fillRect(width-.228,0,.228,d);
    for(let i=0;i<7;i++){
      g.fillStyle='#2f27251c';g.fillRect(0,0,width-.188*i,d);
    }
    for(let k=0;k<9;k++){
      g.fillStyle='#3531284f';g.fillRect(3.518,start-north-.55+k*step,1.121,1.095);
    }
  },.044);
  walkingJoints(path,4.8,-341.34-north,.469,.316);
  // The short return butts against the pink courses of the sideline.
  const corner=W.buf('pave',336.96,-339.35);
  // Follow the grade breaks and the x+z=-2 diagonal in the rising cell.
  const cornerAt=(X,Z)=>[X,W.ground(X,Z)+.044,Z];
  for(const [a,b] of [[-341.34,-340],[-340,-337]])for(const [l,r] of [[334.73,335],[335,338],[338,338.75]]){
    const q=[cornerAt(r,a),cornerAt(l,a),cornerAt(l,b),cornerAt(r,b)];
    corner.quad(...q,[0,1,0],q.map(([X,,Z])=>[X*.46,Z*.46]),W.lin('#cfc5b4'));
  }
  const edge=cornerAt(338.75,-341.34),end=cornerAt(338.75,-337);
  const stepUp=([X,Y,Z])=>[X,Y+.041,Z];
  corner.quad(edge,end,stepUp(end),stepUp(edge),[-1,0,0],uv,W.lin(plinth));
  const cap=lo+3.373;
  W.box('plain',336.979,cap,middle,4.531,.236,span-.23,'#cccbba');
  W.box('white',337.01,cap+.236,middle,4.735,.146,span,white);
  W.box('plain',337.037,cap+.382,middle,4.28,.021,span-.46,'#555557');
  W.box('white',339.311,cap+.382,middle,.115,.092,span,stone);
  // The first second of the flight resolves different-sized white
  // condenser cabinets on the dark slab, with pipe runs between them.
  for(const u of [-20.34,-18.97,-9.34,-7.52,-6.13,-1.46,.33,1.571,8.47,10.25,11.61,15.88,19.41,21.07]){
    const tall=Math.abs(u%3)>1.27,h=tall?1.086:.691,b=tall?.627:.911,d=tall?1.41:1.553;
    block(u,3.776,d,b,h,.423,'#dbdcd6','metal');
    // The narrow cabinets have two grilles, the shorter ones one.
    for(const y of tall?[4.073,4.564]:[4.128]){
      const U=u+(tall?0:.078);
      bar(U,y-.215,d+.223,.438,.434,'#526065');
      for(const s of [-1,0,1])bar(U,y-.016+s*.12,d+.235,.441,.028,'#a9aca7');
    }
  }
  block(0,3.808,1.971,42.9,.081,.074,'#b8b8b5','metal');
  for(let k=0;k<=9;k++){
    const X=column,Z=postZ(k),y=W.ground(X,Z);
    W.box('white',X,y-.134,Z,.404,cap-y+.134,.409,white);
    W.box('plain',X,y+.042,Z,.542,.215,.542,plinth);
    W.box('white',X,cap-.13,Z,.569,.13,.569,stone);
    W.box('plain',337.023,cap-.182,Z,3.896,.192,.248,plinth);
    W.solid(X,Z,.551,.551);
    if(k===9)continue;
    if(k>0&&W.mats?.white){
      // Clipped foliage breaks the straight line of the canopy edge.
      W.box('plain',339.114,cap+.39,Z,.435,.197,1.366,'#ada89e');
      W.box('hedge',339.152,cap+.585,Z,.438,.235,1.414,[.45,.62,.33]);
      vergeSprays({...W,ground:()=>cap},339.18,Z-.811,Z+.811,.463,.812,1);
    }
    const lens=k===8?-339.35:Z+step/2;
    W.box('metal',336.95,cap-.045,lens,.31,.053,1.17,sash);
    W.box('white',336.95,cap-.066,lens,.236,.025,1.094,'#ffefc9');
    W.canopyLamps?.push({x:336.95,z:lens,h:cap-.066-W.ground(336.95,lens)});
    if(k===8)continue;
    const u=339.99,Y=W.ground(u,lens);
    W.box('plain',u,Y-.58,lens,1.056,.784,4.116,stone);
    W.box('plain',u,Y+.204,lens,1.11,.091,4.184,white);
    W.box('hedge',u,Y+.295,lens,.888,.192,3.958,[.713,.912,.419]);
    W.cyl('plain',u,Y+.461,lens,.087,2.873,'#5d5037',7,.057);
    if(W.mats?.white){
      topiary(W,u,Y+3.481+.267*Math.cos(k*2),lens,.972+.119*Math.sin(k));
      for(const s of [-1,1])vergeSprays(W,u,lens-1.973,lens+1.973,.899,.542,s);
    }
    W.solid(u,lens,1.11,4.184);
  }
}

// The route beyond the volleyball court in the school's 2022 drone
// footage. Ease over the retaining wall, then follow the same sampled
// grade as the path to the three southerly basketball courts.
function trackApproach(W){
  const {l,r,z}=fieldGate;
  const y=v=>fieldApproachY(352.5,v,W.ground);
  const slab=(m,a,b,n,s,col,lift=0)=>{
    const g=W.buf(m,(a+b)/2,(n+s)/2);
    for(let v=n;v<s;v++){
      const next=Math.min(v+1,s),low=y(v)+lift,high=y(next)+lift;
      const points=[[a,low,v],[a,high,next],[b,high,next],[b,low,v]];
      const rise=(low-high)/(next-v),k=1/Math.hypot(1,rise);
      g.quad(...points,[0,k,rise*k],points.map(([u,,w])=>[.35*u,.35*w]),W.lin(col));
    }
  };
  slab('pave',l,r,z,-388,'#d3c4ae');
  for(const x of [l,r]){
    // Short returns against the deck edge. Keep the full width of
    // the opening clear of the side walls and their coping.
    const s=x===l?-1:1,X=x+.118*s;
    const v=z+3,lo=y(z)-.92,h=y(-398)-y(z),slope=-Math.atan(h/6);
    W.box('plain',X,lo,v,.236,1.143,6,stone);
    W.box('white',X,y(v)+.213,v,.312,.118,Math.hypot(6,h),white,0,slope);
    W.box('metal',X,y(v)+1.032,v,.072,.062,Math.hypot(6,h),grey,0,slope);
    for(let i=0;i<=4;i++)W.box('metal',X,y(z+i*1.5)+.266,z+i*1.5,.066,.78,.066,grey);
    W.solid(X,v,.312,6.056);
  }
  // Beside the exercise yard the pavement meets the covered court walk.
  slab('pave',r,yard.l,-398,courtTop,'#d3c4ae');
  slab('pave',341,r,-388,courtTop,'#d3c4ae');
  barYard(W);
}

function hall(W,t){
  fieldTrees(W);
  trackApproach(W);
  hallFace(W,t,299.8,-397.4,Math.PI,true);
  hallFace(W,t,265,gymDoorZ,-Math.PI/2,false);
  westPortico(W);
  courtHall(W,t);
  courtWalk(W);
  vault(W,t.top);
  // A low horizontal head breaks the roof profile in the 01:31.67
  // aerial. The positions of individual seams and vents are inferred.
  const ridge=t.top+2.454;
  W.box('plain',299.95,ridge,-376,46.7,.556,1.625,'#c3bda9');
  W.box('white',299.95,ridge+.55,-376,47.07,.111,1.846,stone);
  for(const s of [-1,1]){
    W.box('metal',299.95,ridge+.176,-376+s*.826,46.35,.225,.049,'#8b8574');
    for(let i=-15;i<=15;i++)
      W.box('plain',299.95+i*1.497,ridge+.158,-376+s*.865,.067,.283,.075,stone);
    W.box('metal',299.95,t.top+.142,-376+s*17.911,48.51,.271,.266,'#a39a8b');
    W.box('white',299.95,t.top+.385,-376+s*18.048,48.52,.045,.054,stone);
  }
  // Low service roofs flank the barrel. The north caps sit above the
  // lower eave, with slimmer paired stacks and recessed weathering decks.
  const roof=(x,z,w,d,y,h,c)=>W.box('plain',x,t.top+y,z,w,h,d,c);
  for(const x of [270.7,328.9]){
    roof(x,-374,10.38,23.92,-.62,.74,'#915e55');
    // Rows of metal hoods on either side of the vault. Distinct from
    // the paired tall flues already visible in the track photograph.
    for(let i=0;i<6;i++){
      const u=x+(x<300?3.584:-3.584),v=-383.5+3.71*i;
      roof(u,v,1.376,1.834,.107,.164,plinth);
      roof(u,v,1.184,1.722,.271,.86,'#dddcd3');
      roof(u,v,1.236,1.777,1.13,.069,white);
      roof(u,v+.868,.942,.035,.391,.618,ink);
      for(let j=1;j<5;j++)roof(u,v+.909,.976,.046,.395+j*.116,.037,grey);
      roof(x,v,9.58,.036,.122,.044,'#baa097');
    }
    for(const sign of [-1,1])roof(x+sign*4.87,-374,.21,23.91,.1,.42,stone);
    // Low parallel strips on the darker flat roof, beside the vault.
    for(const s of [-1,1]){
      const u=x+s*1.61;
      roof(u,-374,.49,16.9,.12,.17,plinth);
      for(const z of [-378.3,-369.7]){
        roof(u,z,1.12,5.76,.29,.29,stone);
        for(let i=-3;i<=3;i++)roof(u,z+i*.77,.88,.53,.58,.055,grey);
      }
    }
    for(const z of [-391.7,x>300?-332.7:-356.3]){
      // The southeast pair stands beside the existing International
      // penthouse. Stop the eave at the south face of that penthouse.
      const se=z===-332.7,base=se?332.75:x;
      const X=se?333.55:x+(x>300?.4:-.4),Z=se?z:z+(z<-375?-.41:.41);
      const w=se?5.74:14.35,d=se?12.54:14.35;
      roof(base,z,se?4.36:11.38,se?10.38:11.32,-.65,2.79,stone);
      roof(X,Z,w-.88,d-.88,2.13,.19,plinth);
      roof(X,Z,w,d,2.32,.23,white);
      roof(X,Z,w-.51,d-.51,2.55,.07,'#9e9486');
      for(const s of [-1,1]){
        roof(X+s*(w/2-.145),Z,.25,d-.04,2.54,.21,white);
        roof(X,Z+s*(d/2-.145),w-.48,.25,2.54,.21,white);
        const u=base+1.17*s;
        roof(u,z,1.57,1.79,2.62,.35,stone);
        roof(u,z,1.02,1.31,2.97,2.48,white);
        roof(u,z,.93,1.2,5.45,.22,vent);
        for(const d of [-1,1]){
          roof(u,z+d*.67,.763,.039,4.49,.891,'#b4b2a9');
          for(let k=0;k<6;k++)roof(u,z+d*.701,.823,.054,4.55+k*.142,.057,white);
        }
        roof(u,z,1.15,1.4,5.67,.11,white);
      }
    }
  }
}

// Pilotis, tiled cheeks, low gable and glazed returns in the school's
// photograph. The vault faces the road at right angles to the track.
function westPortico(W){
  const y=recreationApron(W),z=gymDoorZ,angle=-Math.PI/2;
  const {p,block,pane,window}=facade(W,265,y,z,angle,
    u=>[[[.09,.09],[.79,.09],[.79,.83],[.09,.83]],[.54+.04*Math.cos(u),.64,.69]]);
  // Continue a pale wall around the recessed entrance and side landing.
  block(0,2.4,.095,2,3.53,.24,stone);
  for(const s of [-1,1]){
    block(s*7.1175,-4.3,.095,12.235,10.23,.24,stone);
    block(s*10.44,3.676,.212,5.62,.092,.46,white);
    for(const u of [8.76,12.17]){
      if(s<0&&u===8.76)continue;
      window(u*s,-.21,3.04,2.33,5,.264);
      curtains(W,p,u*s,-.21,.272,3.04,2.33);
      block(u*s,2.163,.226,3.24,.061,.208,plinth);
      block(u*s,-.322,.292,3.22,.111,.16,sash);
      block(u*s,.649,.309,3.04,.045,.08,sash,'metal');
    }
    const depth=s<0?1.396:1.836;
    block(s*7.01,-3.52,.107+depth/2,1.128,8.013,depth,white);
    block(s*3.49,-.12,1.026,.731,4.42,1.837,white);
    W.solid(263.975,z+s*3.49,1.838,.73);
    W.solid(264.893-depth/2,z+s*7.01,depth,1.128);
    block(s*5.27,3.188,1.982,.894,.91,.164,stone);
    for(const h of [2.423,3.032])block(s*7.14,h,h>2.8?1.959:.135+depth,.083,.22,.064,'#b44531','metal');
    block(s*5.26,2.748,1.004,3.998,.132,1.806,[1,.86,.8]);
    block(s*5.26,2.715,1.014,.828,.046,.337,'#f9f9f1','white');
    block(s*5.728,4.471,1.742,3.669,.13,.47,stone);
  }
  block(0,2.796,.991,15.313,1.687,1.904,white);
  block(0,2.734,1.533,7.84,2.316,1.052,white);
  // The white ceiling takes its light from the pale landing.
  W.buf('plain',265,z).quad(p(-3.1,2.729,.33),p(3.1,2.729,.33),p(3.1,2.729,1.01),p(-3.1,2.729,1.01),[0,-1,0],uv,[1.42,1.24,1.15]);
  block(0,2.695,1.551,7.901,.084,1.092,[1.22,1.06,.98]);
  for(const s of [-1,1]){
    const front=W.buf('plain',262.925,z);
    const face=[p(0,5.041,2.06),p(s*3.92,5.041,2.06),p(s*3.92,5.175,2.06),p(0,6.061,2.06)];
    if(s<0)face.reverse();
    front.quad(...face,[-1,0,0],uv,W.lin(white));
    W.box('plain',...p(s*1.955,5.568,1.977),4.093,.114,.324,white,angle,0,-s*.224);
  }
  // White aluminium doors below a short transom. The two central
  // leaves fold outward, as in the 09:21 graduation sequence.
  pane(0,2.384,2,.284,.248,true);
  block(0,2.643,.305,11.86,.054,.109,sash,'metal');
  block(0,2.368,.305,11.86,.064,.109,sash,'metal');
  block(0,-.043,.226,2.04,.052,.605,plinth);
  for(const s of [-1,1]){
    pane(s*3.477,.018,4.955,2.65,.248,true);
    for(const h of [.036,.78,1.363,1.95])block(s*3.47,h,.305,4.98,.054,.109,sash,'metal');
    for(let i=0;i<=5;i++)block(s*(.968+i*.991),.018,.296,.074,2.632,.136,sash,'metal');
    block(s*4.836,.091,.34,1.783,.217,.058,sash,'metal');
    for(const d of [.324,1.276])block(.98*s,.018,d,.083,2.345,.064,sash,'metal');
    for(const h of [.034,.78,1.363,1.95,2.29])block(.98*s,h,.8,.076,h===.034?.134:.053,.94,sash,'metal');
    for(const h of [.849,1.181])block(.98*s,h,1.185,.281,.026,.034,stone,'metal');
    for(const u of [.854,1.106])block(u*s,.836,1.185,.031,.379,.036,stone,'metal');
  }
  W.solid(264.779,z,.223,12.44);
  W.sign(['体 艺 综 合 楼','RECREATION CENTER'],...p(0,3.747,2.079),angle,6.458,1.375,
    {fg:'#303745',fill:.88,weight:650,serif:true,glow:.34});
  W.sign('',...p(0,5.078,2.081),angle,1.01,1.01,{draw:crest,glow:.23});
  const door=-8.677;
  block(door,.011,.267,1.993,2.493,.102,white);
  pane(door,.078,1.824,2.365,.332,true);
  curtains(W,p,door,.078,.341,1.824,2.365);
  for(const i of [-1,0,1])block(door+i*.466,.061,.377,.053,2.335,.088,sash,'metal');
  for(const v of [.716,1.319])block(door,v,.379,1.855,.057,.101,sash,'metal');
  block(door,1.927,.379,1.855,.067,.101,sash,'metal');
  for(const a of [-1,1])block(door+.113*a,.85,.451,.044,.433,.127,stone,'metal');
  W.solid(264.595,z+door,.161,1.932);
  plantRow(W,261.93,[[-363.62,8.88,2.027],[-359.29,7.296,2.131],[-354.51,8.27,1.916]],true);
}

// The upper school's recessed north face is visible from the Recreation
// Center. The four angled walls follow the outline. Bay divisions and
// entrance glazing use the language of the south and west facades.
function teachingForecourt(W,t){
  gateWalk(W);
  const X=highX;
  southPaving(W);
  const height=t.top-t.lo;
  for(const [x,z,u,v,count] of [[333.4,-289,323,-288,2],[323,-288,310.5,-291.5,3],
    [303,-291.5,290,-288,3],[290,-288,280,-289,2]]){
    const length=Math.hypot(u-x,v-z),step=length/count;
    const {block,pane}=facade(W,(x+u)/2,t.lo,(z+v)/2,Math.atan2(z-v,u-x));
    const width=step-.84;
    for(let i=0;i<count;i++){
      const a=(i+.5)*step-length/2;
      block(a-step/2+.119,-.61,.096,.27,height+.65,.273,white);
      for(let j=0;j<t.floors;j++){
        const h=3.6*j+.77;
        if(j)block(a,h-1.41,.087,width,1.38,.138,teal);
        pane(a,h,width,2.09,.184);
        block(a,h+1.45,.193,width,.062,.068,sash,'metal');
        for(const s of [-1,0,1])block(a+width*s*.25,h,.194,.044,2.1,.063,sash,'metal');
        block(a,h-.091,.135,width+.16,.091,.319,plinth);
      }
    }
    block(0,-.72,.038,length,.81,.114,plinth);
    block(0,height-.79,.316,length+.22,.212,.794,white);
  }
  const y=highY(W.ground);
  const {block,pane}=facade(W,X,y,highZ,Math.PI);
  const H=t.top-y;
  // Keep the top lights and fixed side panels. The central opening
  // looks straight into the stair lobby from 小广场.
  pane(0,2.41,6.28,1.05,.152,true);
  block(0,2.38,.196,6.32,.074,.098,sash,'metal');
  block(0,3.35,.196,6.32,.074,.098,sash,'metal');
  block(0,2.39,.19,.079,1.09,.094,grey,'metal');
  block(0,.002,.129,2.04,.018,.35,stone);
  for(const s of [-1,1]){
    pane(s*2.079,0,2.107,2.414,.152,true);
    for(let j=1;j<=3;j++)block(1.04*j*s,0,.19,.079,3.48,.094,grey,'metal');
    for(const h of [.079,.87])block(2.084*s,h,.196,2.12,.074,.098,sash,'metal');
    block(1.014*s,0,.03,.107,2.412,.434,sash,'metal');
    block(2.598*s,.193,.249,.915,1.84,.044,'#6c8588','metal');
    for(const h of [.162,1.19,2.16])block(2.598*s,h,.29,1.01,.041,.051,sash,'metal');
    block(3.58*s,-.2,7.399,.42,H+.23,.396,white);
    block(3.66*s,.03,3.72,.194,.288,7.36,plinth);
  }
  for(let j=1;j<t.floors;j++){
    const h=t.lo-y+j*3.6;
    // Pale tiles lift the whole ceiling. The sky probe has only lawn below.
    block(0,h-.38,3.78,7.51,.321,7.59,[1.3,1.23,1.2]);
    block(0,h-.214,7.48,7.43,1.037,.296,white);
    block(0,h+.794,7.48,7.46,.103,.343,plinth);
    block(0,h+.897,7.48,7.31,.059,.197,sash,'metal');
    pane(0,h+.49,5.74,2.32,.165);
    for(let i=-2;i<=2;i++)block(i*.946,h+.49,.195,.059,2.32,.073,sash,'metal');
  }
  block(0,H-.877,3.874,7.92,.254,7.982,white);
  // North entrance in the 2019 graduation film at 02:04–02:05. A
  // deep, plain header spans three openings. The approach looks south
  // to an arriving spectator, so local left is east of the axis.
  const lintel=t.lo-y+3.6;
  block(0,lintel-.598,7.638,7.625,2.013,.445,white);
  block(0,lintel-.65,7.634,7.739,.066,.505,stone);
  block(0,lintel+1.41,7.629,7.779,.091,.557,stone);
  const lettering={serif:true,fg:'#323033',fill:.84,weight:600,glow:.18,pixelsPerMetre:180};
  W.sign('SECONDARY',X,y+lintel-.134,-291.88,Math.PI,4.27,.648,lettering);
  W.sign('',X,y+lintel+.761,-291.88,Math.PI,1.084,1.084,{draw:crest,glow:.22});
  for(const s of [-1,1]){
    W.sign(s===1?'中':'学',X+s*1.243,y+lintel+.668,-291.88,Math.PI,.643,.619,lettering);
    const u=X+s*1.966;
    block(s*1.966,-.28,7.418,.384,lintel-.319,.442,white);
    block(s*1.966,-.28,7.418,.421,.392,.481,stone);
    W.solid(u,-291.418,.421,.481);

    // Raised beds stand clear of the return walls. Keep the mature
    // canopy and palm in their mapped positions behind the low planting.
    const x=X+s*6.54,z=-292.516,g=W.ground(x,z),w=5.046,d=1.543;
    W.box('plain',x,g-.15,z,w-.063,.523,d-.063,'#dddcd4');
    W.box('plain',x,g+.367,z,w,.071,d,'#efefe6');
    W.box('plain',x,g+.438,z,w-.182,.013,d-.191,'#584d36');
    W.solid(x,z,w,d);
    for(let j=-2;j<=2;j++){
      const a=x+j*.939,h=.391+.065*Math.sin(a*5.91);
      W.box('hedge',a,g+.43,z,.954,h,1.137,'#577441');
      if(!W.mats?.hedge||!W.rng||!W.mats.white)continue;
      const v=z+.155*Math.cos(a),r=.371+.071*Math.sin(5*a);
      // Clipped like the pots at 国际楼, pressed close enough to touch.
      clippedGlobe(W,a,g+.75+h*.21,v,r+.14,.8);
    }
  }
}

export function upperClassrooms(W,t,westOnly=false){
  if(!westOnly)poolClassrooms(W,t);
  westClassrooms(W,t);
}
// The foyer material has a diagonal streak on its left. Shift the crop
// across a row so the streak trails off instead of restarting in every bay.
// Keep a common horizon per storey and mirror only on the opposite faces.
const poolTints=[[.57,.68,.75],[.42,.53,.62],[.61,.73,.79],[.51,.61,.69],[.39,.48,.52]];
function poolGlass(u,v,angle){
  const left=.03+(u+9)*.022,right=left+.56,low=.05+.019*v,high=.8+.015*v;
  const [a,b]=angle>0?[right,left]:[left,right];
  const tint=poolTints[Math.round((u+10+v)*10)%poolTints.length];
  return [[[a,low],[b,low],[b,high],[a,high]],tint];
}

// The gallery shows a ribbed sheet behind the last seats. The contrasting
// runs on the pool side are clearer in the overhead views. Thin ribs on a
// solid sheet keep the underside continuous from the path.
function poolCover(W,{p,block},angle,l,r,reach,fall,ribs,pale=false){
  const y=3.36,span=Math.hypot(reach,fall),mid=(l+r)/2,tilt=Math.atan2(fall,reach);
  const b=W.buf('metal',383,-214);
  const n=[Math.sin(angle)*fall/span,reach/span,Math.cos(angle)*fall/span];
  const colour=pale?'#e4dfca':'#83b2a8',rib=pale?'#bcb7a9':'#538581';
  W.box('metal',...p(mid,y-fall/2-.076,reach/2),r-l,.076,span,colour,angle,tilt);
  const head=u=>p(u,y+.012,.017),toe=u=>p(u,y-fall+.012,reach-.015);
  for(let i=0;i<ribs;i++){
    const u=l+(r-l)*(i+.5)/ribs;
    b.quad(toe(u-.021),toe(u+.021),head(u+.021),head(u-.021),n,uv,W.lin(rib));
  }
  const bays=Math.ceil((r-l)/1.98);
  for(let j=1;j<bays;j++){
    const u=l+(r-l)*j/bays;
    W.box('metal',...p(u,y-fall/2-.14,reach/2),.052,.084,span,grey,angle,tilt);
  }
  for(const u of [l,r])W.box('metal',...p(u,y-fall/2-.123,reach/2),
    .064,.154,span+.05,sash,angle,tilt);
  block(mid,y-fall-.129,reach,r-l+.09,.155,.096,white);
  block(mid,y-fall-.133,reach+.052,r-l+.097,.04,.029,grey,'metal');
  // Tie the ends back to the wall without adding posts in the passage.
  for(const u of [l+.194,r-.194]){
    const d=reach*.54,H=.53;
    W.box('metal',...p(u,y-fall*.54-H/2-.111,d/2),.057,.081,Math.hypot(d,H),sash,
      angle,-Math.atan2(H,d));
  }
}

// The compact slab sits level with the parapet. The full-detail slab is
// recessed. Keep the darker sheets just above the respective surfaces.
function poolWingRoof(W,top){
  const deck=top+(W.compact?.024:-.917),b=W.buf('plain',387,-203);
  for(let i=0;i<12;i++){
    const l=383.24+i*.631,r=l+.631;
    const strip=(x,X,c)=>b.quad([x,deck,-193.14],[X,deck,-193.14],[X,deck,-213.86],[x,deck,-213.86],
      [0,1,0],[[0,0],[.19,0],[.19,6.91],[0,6.91]],W.lin(c));
    strip(l,r-.038,i%2?'#62594e':'#695e52');
    strip(r-.038,r,'#504838');
  }
}

// Two-storey block south of the outdoor stand. This is separate from
// the two rows of dark lights under the theatre's pale roof.
function poolWing(W,t){
  if(!t)return;
  const {lo,top}=t;
  poolWingRoof(W,top);
  for(const [x,z,angle,L] of [[391,-203.5,Math.PI/2,21],[383,-203.5,-Math.PI/2,21],
    [387,-193,0,8],[387,-214,Math.PI,8]]){
    const face=facade(W,x,lo,z,angle,poolGlass),{p,block,pane}=face;
    const west=x===383,east=x===391,north=z===-214;
    // Keep the projecting reveals and sills. At the glass, draw just
    // the exposed faces of the three-by-four metal light divisions.
    const frame=W.buf('metal',x,z),n=[Math.sin(angle),0,Math.cos(angle)];
    const bar=(u,y,d,w,h,c=sash)=>{
      const a=u-w/2,b=u+w/2;
      frame.quad(p(a,y,d),p(b,y,d),p(b,y+h,d),p(a,y+h,d),n,uv,W.lin(c));
    };
    const window=(u,y,w,h,count,d=.13)=>{
      block(u,y-.049,d-.049,w+.104,h+.097,.08,ink);
      pane(u,y,w,h,d);
      for(let j=0;j<=count;j++)bar(u+w*(j/count-.5),y-.013,d+.018,.042,h+.026);
      const rows=north?2:3;
      for(let j=0;j<=rows;j++)bar(u,y+j*h/rows-.023,d+.026,w+.054,.046);
    };
    block(0,-.45,.026,L,.67,.075,plinth);
    block(0,top-lo-.39,.08,L+.36,.23,.46,stone);
    block(0,top-lo-.18,.09,L+.58,.18,.49,white);
    if(east){wingPlant(W,face,lo);continue}
    for(let f=0;f<t.floors;f++){
      const y=f*3.6;
      block(0,y+3.42,.052,L,.138,.119,stone);
      if(north){
        // The steps of the stand end two metres short of this crosswall.
        if(f===0)window(-1.65,y+1.49,1.54,.72,3);
        continue;
      }
      const bays=west?[-7.94,-4.53,-1.12,2.29]:[-1.74,1.74];
      for(const u of bays){
        if(west&&!f&&u===-4.53)continue;
        const width=L===8?1.69:1.95;
        window(u,y+1.04,width,1.69,4);
        block(u,y+.91,.116,width+.23,.109,.31,stone);
      }
    }
    if(north){
      poolCover(W,face,angle,-3.99,.72,5.42,.58,10);
      // Complete the narrow paved strip under the end of the cover.
      // The main pool apron finishes at x 389. No new step or posts.
      const floor=W.ground(389,-217)+.055;
      W.box('plain',389.52,floor-.09,-217,1.04,.09,6,'#bdb5a6');
      W.box('plain',389.973,floor,-217,.114,.008,6,'#8a837b');
      for(let j=1;j<12;j++){
        const v=-214-j*.5,h=floor+.004;
        frame.quad([389,h,v],[389.916,h,v],[389.916,h,v-.014],[389,h,v-.014],[0,1,0],uv,W.lin('#9e9388'));
      }
      for(const u of [-2.74,2.74]){
        block(u,-.204,.142,.095,top-lo-.086,.118,grey,'metal');
        block(u,-.317,.138,.126,.149,.144,ink,'metal');
        for(let j=0;j*2.19+1<top-lo;j++)bar(u,j*2.19+.5,.212,.19,.074);
        block(u,top-lo-.64,.144,.17,.217,.207,ink,'metal');
      }
    }
    if(west){
      poolCover(W,face,angle,-10.308,1.24,1.985,.243,19);
      poolCover(W,face,angle,1.295,8.157,2.744,.377,12,true);
      // Enclosed stairs behind the tall slot facing the pool.
      block(6.52,0,.08,3.39,top-lo-1.82,.22,white);
      for(const y of [1.04,3.761,5.296,6.831,8.366]){
        if(y+2>top-lo)break;
        window(6.52,y,1.64,1.31,3,.246);
        block(6.52,y-.145,.24,1.94,.105,.27,stone);
      }
      const door=-4.53;
      block(door,-.13,.109,2.39,2.79,.24,ink);
      pane(door,.015,2.16,2.5,.248,true);
      block(door,0,.275,.065,2.55,.085,sash,'metal');
      block(door,2.07,.28,2.21,.068,.086,sash,'metal');
      for(const s of [-1,1]){
        bar(door+s*.54,.044,.291,1.01,.151,grey);
        bar(door+s*.54,.811,.291,1.01,.041);
        block(door+s*1.09,.011,.272,.065,2.55,.095,sash,'metal');
        block(door+s*.117,.85,.358,.04,.46,.044,stone,'metal');
        for(const h of [.876,1.247])block(door+s*.117,h,.302,.036,.038,.123,grey,'metal');
        block(door+s*1.73,-.46,1.32,.13,3.44,.13,white);
      }
      block(door,-.49,.83,3.72,.5,1.76,plinth);
      block(door,-.49,1.875,3.72,.36,.33,stone);
      for(const [d,h] of [[1.689,-.017],[2.021,-.157]])block(door,h,d,3.72,.029,.053,white);
      block(door,2.96,1.32,3.87,.174,.183,white);
      block(door,2.932,1.31,3.88,.032,.216,grey);
      block(door,2.507,.277,2.23,.056,.092,sash,'metal');
      for(const s of [-1,1])W.solid(381.68,z+door+s*1.73,.13,.13);
    }
  }
}

// The lane side is a blank wall over the pool plant. Three pairs of louvred
// openings, a small high vent and round outlets show in the 2017 street view.
function wingPlant(W,{p,block},lo){
  const B=W.buf('metal',391,-203.5),n=[1,0,0],c=W.lin('#cfd3d1');
  const blades=(u,y,w,h)=>{
    block(u,y-.06,.02,w+.12,h+.12,.06,'#c9ccc8','metal');
    block(u,y,.045,w,h,.04,'#4b5357','metal');
    const k=Math.round(h/.13);
    for(let i=0;i<k;i++){
      const v=y+h*(i+.5)/k;
      B.quad(p(u-w/2,v-.045,.13),p(u+w/2,v-.045,.13),p(u+w/2,v+.045,.07),p(u-w/2,v+.045,.07),n,uv,c);
    }
  };
  for(const [u,w] of [[-8.3,1.3],[-5.9,1.3],[-1.9,1.75],[-.02,1.75],[4.3,1.3],[5.7,1.3],[7.5,1.3]])
    blades(u,3.05,w,1.18);
  blades(.6,5.25,1.25,.62);
  for(const u of [-6.9,2.9,6.6]){block(u,4.85,.03,.26,.26,.16,'#8d9492','metal');block(u,4.9,.12,.16,.16,.09,ink,'metal')}
  // Two yellow gas cabinets, a steel door and pipe runs near the ground.
  for(const u of [3.35,5.05])block(u,1.15,.03,.72,.62,.28,'#d2a127','metal');
  block(-3.9,-.3,.03,1.15,2.3,.07,'#8c9a9c','metal');
  block(-3.9,2.02,.06,1.35,.09,.3,stone);
  block(4.1,1.0,.03,2.6,.06,.07,'#b98a2a','metal');
  for(const u of [-9.9,1.2,9.9])block(u,-.5,.02,.1,7.5,.1,'#d8d9d4','metal');
  W.canopyLamps?.push({x:391.5,z:-199.6,h:lo+3-W.ground(391.5,-199.6)});
  block(-3.9,2.68,.2,.26,.1,.34,'#e5e3d6','metal');
}

// A compact export can reverse a surveyed ring. Require matching points
// and floor count before covering the generic window atlas on that side.
export function academyBlock(t,D){
  if(!D?.academy||![765,766,767,5773,5774,5775,5776,5777,5778,5779].includes(t.academy))return false;
  const b=D.buildings[t.academy],n=t.p.length;
  if(!b||b[1]!==t.floors||b[4].length!==2*n)return false;
  const matches=(j,x,z)=>b[4][j*2]===Math.round(x*100)/10&&b[4][j*2+1]===Math.round(z*100)/10;
  return [false,true].some(turn=>t.p.every(([x,z],i)=>matches(turn?n-1-i:i,x,z)));
}

export function makeAcademyHall(W){
  const top=i=>W.tops.find(t=>t.academy===i&&(!W.compact||academyBlock(t,W.D)));
  const gym=top(5773),wing=top(5778),evening=studyWindows(W,.62);
  if(gym)hall(evening,gym);
  const upper=top(5776);
  if(upper){
    teachingForecourt(W,upper);
    if(!W.compact)upperClassrooms(studyWindows(W,.34),upper);
  }
  // Pale rectangular cap on the small wing beside the spectator stand.
  poolWing(studyWindows(W,.5),wing);
  const h=wing?.top;
  if(h!==undefined){
    // h is the parapet crest. The flat roof sits 95 cm below it.
    W.box('white',388.8,h-.98,-198.9,3.16,2.36,9.21,stone);
    W.box('white',388.8,h+1.38,-198.9,3.53,.17,9.55,white);
    W.box('white',383.17,h-.98,-203.5,.30,1.30,21.1,white);
  }
}
