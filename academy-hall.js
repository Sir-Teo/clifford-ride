import {recreationApron,gateWalk} from './school-apron.js';
import {approachWidth} from './academy-site.js';
import {walkingJoints} from './academy-paving.js';
import {topiary,vergeSprays} from './xueyuan-planting.js';
import {crest} from './international-wing.js';
import {fieldGate,fieldApproachY} from './school-garage.js';
// Repeated teal spandrels, narrow grilles and overhanging pale roofs on
// the recreation building. See the track and corner photos in docs/academy.md.
const white='#f6f4eb',stone='#e2dfd0',plinth='#b6b5aa',sash='#aeb8b8',
  vent='#566468',teal='#368384',grey='#87979b',ink='#3b4b51';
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
    for(let j=0;j<=10;j++)shell(274.94+j*4.99,275.06+j*4.99,.069,stone);
    for(const x of [275,324.9]){
      const A=point(x,a),B=point(x,d),edges=[[x,y-.04,A[2]],A,B,[x,y-.04,B[2]]];
      const sign=x>300?1:-1;
      if(sign<0)edges.reverse();
      b.quad(...edges,[sign,0,0],uv,W.lin('#dacdb0'));
    }
  }
}

// The facade continues below the school datum at the track. Five ranks
// of panes and a shorter clerestory fit between the two stair towers.
function hallFace(W,t,x,z,ry,north){
  const h=t.top-t.lo,half=north?34.8:23.45,step=north?11.65:8.25;
  const {p,block,window}=facade(W,x,t.lo,z,ry,(u,v)=>{
    const a=.18+.005*u,b=.05+.01*v;
    const k=.54+.24*Math.cos(u*4.62+v*.6);
    return [[[a,b],[a+.64,b],[a+.64,b+.73],[a,b+.73]],[k,k*1.14,k*1.23]];
  });
  const base=north?-2.78:-1.94,floor=(h-4.12-base)/4.58;
  const reserve=(u,w,d)=>{
    const [X,,Z]=p(u,0,d/2);
    W.solid(X,Z,w,d,ry);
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
  for(let j=-1;j<=1;j++){
    const u=j*step,w=north?5.99:6.31;
    // Projecting frame around a shadowed recess, with boxed heads.
    const jamb=north?1.09:.65;
    for(const s of [-1,1])block(u+s*(w+jamb)/2,base,.32,jamb,h-3.36-base,.72,white);
    block(u,h-3.56,.31,w,.77,.73,white);
    block(u,h-3.72,.28,w,.16,.63,plinth);
    for(let k=0;k<5;k++){
      const y=base+k*floor,H=floor*.556;
      if(k>0){
        block(u,y+H-floor,.19,w,floor-H,.34,north?'#337f7d':stone);
        block(u,y-.13,.35,w,.12,.15,north?'#426463':plinth);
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
    for(const offset of [.5,1.5]){
      const u=s*step*offset;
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
    block(a,base,.93,width+.23,h-1.49-base,.14,stone);
    const pitch=(h-1.75-base)/4.53;
    for(let k=0;k<5;k++){
      const y=base+pitch*k,H=pitch*.53;
      if(k>0)block(a,y+H-pitch,1.05,width,pitch-H,.14,teal);
      if(!north||s===1){
        block(a,y,1.008,width,H,.08,vent,'metal');
        for(let l=0;l<10;l++)block(a,y+H*(l+.5)/10,1.09,width,.056,.083,sash,'metal');
        block(a,y,1.10,.06,H,.085,sash,'metal');
      }else window(a,y,width,H,6,1.063);
    }
    block(a,h-1.43,.934,5.91,3.57,.13,'#d6dbd4');
    block(a,h+1.93,1,6.03,.22,.26,plinth);
    for(const sign of [-1,1]){
      block(a+sign*3.12,h-6.21,1.05,.39,8.65,.71,white);
      block(a+sign*3.12,h-6.39,.91,1.05,.82,1.21,white);
    }
    reserve(a,7.76,1.14);
    const stairs=north?[9.36,13.15]:[9.12];
    for(const offset of stairs)for(let k=0;k<6;k++){
      const u=s*(half-offset),y=base+.65+k*(h-3.17-base)/5;
      window(u,y,1.07,1.09,2,.09);
      block(u,y-.127,.15,1.23,.12,.35,stone);
    }
  }
  reserve(0,half*2,.4);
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
    [315.9,10.2,2.45],[323.1,8.4,2.16],[329.4,9.6,2.23]]);
}

function plantRow(W,axis,trees){
  for(const [x,height,spread] of trees){
    const z=axis+.25*Math.sin(x),y=W.ground(x,z);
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
        const col=.65+.38*t+.25*rand();
        for(const sign of [-1,1]){
          const w=sign*r*(.37+.31*rand()),drop=.22+.59*rand();
          const side=(v,d)=>[x+c*v-s*w,h+d-drop,z+s*v+c*w];
          const root=[x,h,z],end=[x+c*r,h+rise,z+s*r],normal=[-s*sign*.6,.8,c*sign*.6];
          if(sign>0)b.quad(root,side(0,0),side(r,rise),end,normal,
            [[.5,0],[1,0],[1,1],[.5,1]],[col,col,col]);
          else b.quad(side(0,0),root,end,side(r,rise),normal,
            [[0,0],[.5,0],[.5,1],[0,1]],[col,col,col]);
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

// The Chinese campus gallery looks across the southern basketball courts.
// Unlike the three frames on the track wall, four broad teal bays flank
// three narrower vertical strips. Stacks appear over both stair towers.
function courtHall(W,t){
  const {lo,top}=t,H=top-lo;
  const x=334.6,z=-373.95;
  const {block,window}=facade(W,x,lo,z,Math.PI/2,(u,v)=>{
    const a=.189+.005*u,b=.055+.008*v;
    const k=.615+.163*Math.cos(u*4.62+v*.6);
    return [[[a,b],[a+.623,b],[a+.623,b+.738],[a,b+.738]],[k,k*1.19,k*1.26]];
  });
  const pitch=7.998,w=5.88,base=-3.13;
  block(0,base,.078,46.86,3.44,.206,plinth);
  block(0,H-.724,.716,45.96,.43,1.467,'#bebfb5');
  block(0,H-.321,.833,46.36,.386,1.812,white);
  block(0,H+.063,.851,46.53,.098,1.93,stone);
  for(const k of [-1.5,-.5,.5,1.5]){
    const u=pitch*k;
    for(const s of [-1,1]){
      block(u+s*(w/2+.369),base,.422,.742,H+.36,.777,white);
      block(u+s*(w/2+.051),.18,.373,.102,H-2.968,.368,stone);
    }
    for(let i=0;i<5;i++){
      const h=.542+3.38*i;
      window(u,h,w,1.647,7,.203);
      if(i<4){
        block(u,h+1.647,.212,w,1.718,.202,'#2c8383');
        block(u,h+1.656,.327,w,.038,.084,'#5caaa5','metal');
      }
      block(u,h-.088,.253,w+.03,.085,.315,stone);
    }
    block(u,15.723,.425,w,.702,.781,white);
    block(u,15.613,.386,w,.11,.581,plinth);
    window(u,16.718,w-.33,1.116,6,.226);
  }
  for(let i=-1;i<=1;i++){
    const u=i*pitch;
    block(u,3.127,.124,.629,10.648,.189,'#617477');
    for(let j=0;j<30;j++)block(u,3.392+.35*j,.247,.622,.088,.093,sash,'metal');
    block(u,13.847,.541,.306,H-14.15,.817,white);
    block(u,13.37,.603,.744,.653,.929,white);
  }
  for(const s of [-1,1]){
    const u=s*19.67;
    block(u,-2.92,.317,7.56,H+4.93,.685,white);
    for(const du of [-3.54,3.54])block(u+du,-2.91,.721,.395,H+5.02,.626,stone);
    for(const du of [-1.91,1.91])for(let k=0;k<5;k++){
      const h=1.04+3.22*k;
      window(u+du,h,.982,.951,2,.716);
      block(u+du,h-.125,.814,1.135,.118,.332,plinth);
    }
    block(u,H-1.255,.731,5.88,.225,.283,stone);
  }
  W.solid(335.15,z,1.1,46.85);

  // Set the narrow canopy back from the painted sideline. Each support
  // has a solid footing. Leave an open path between them and the glazing.
  const path=W.patch(334.73,-390.15,339.53,-351.42,7,(g,w,d)=>{
    g.fillStyle='#bcb39f';g.fillRect(0,0,w,d);
    g.fillStyle='#958977';g.fillRect(0,0,.297,d);g.fillRect(w-.228,0,.228,d);
    for(let i=0;i<7;i++){
      g.fillStyle='#2f27251c';g.fillRect(0,0,w-.188*i,d);
    }
    for(let k=0;k<7;k++){
      g.fillStyle='#3531284f';g.fillRect(2.739,1.243+k*5.91,1.121,1.095);
    }
  },.044);
  walkingJoints(path,4.8,38.73,.469,.316);
  const cap=lo+3.373,middle=-370.58;
  W.box('plain',337.036,cap,middle,3.877,.237,38.15,'#cccbba');
  W.box('white',337.126,cap+.237,middle,4.119,.146,38.38,white);
  for(let k=0;k<7;k++){
    const X=338.02,Z=-388.31+5.91*k,y=W.ground(X,Z);
    W.box('white',X,y-.134,Z,.404,cap-y+.134,.409,white);
    W.box('plain',X,y+.042,Z,.542,.215,.542,plinth);
    W.box('white',X,cap-.13,Z,.569,.13,.569,stone);
    W.box('plain',337.018,cap-.182,Z,3.218,.192,.248,plinth);
    W.solid(X,Z,.551,.551);
    if(k===6)continue;
    const lens=Z+2.955;
    W.box('metal',336.95,cap-.045,lens,.31,.053,1.17,sash);
    W.box('white',336.95,cap-.066,lens,.236,.025,1.094,'#ffefc9');
    W.canopyLamps?.push({x:336.95,z:lens,h:cap-.066-W.ground(336.95,lens)});
    // Low beds against the canopy edge. Leave a break beside each
    // support so the covered walk still opens onto the sideline.
    const u=339.99,v=Z+2.955,Y=W.ground(u,v);
    W.box('plain',u,Y-.58,v,1.056,.784,4.116,stone);
    W.box('plain',u,Y+.204,v,1.11,.091,4.184,white);
    W.box('hedge',u,Y+.295,v,.888,.192,3.958,[.713,.912,.419]);
    W.cyl('plain',u,Y+.461,v,.087,1.541,'#5d5037',7,.057);
    if(W.mats?.white){
      topiary(W,u,Y+2.365+.267*Math.cos(k*2),v,.872+.119*Math.sin(k));
      for(const s of [-1,1])vergeSprays(W,u,v-1.973,v+1.973,.899,.542,s);
    }
    W.solid(u,v,1.11,4.184);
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
  // The dark strip and repeated fine marks are visible from above.
  // Parking use, layout and bay count are a visual interpretation.
  slab('pave',r,361,-398,-388,'#d3c4ae');
  slab('lane',361,394,-398,-388,'#333940');
  slab('plain',360.65,361,-398,-388,stone,.014);
  for(let i=0;i<13;i++){
    const x=361.48+2.65*i;
    slab('white',x,x+.086,-397.46,-393.32,'#d6d0c1',.016);
    if(i<12)slab('white',x+.26,x+1.78,-390.71,-390.62,'#c79844',.016);
  }
  slab('white',361.48,393.36,-397.54,-397.46,'#d6d0c1',.016);
  for(const [a,b] of [[357,375],[377.6,394]]){
    const x=(a+b)/2,Y=W.ground(x,-398.12);
    W.box('plain',x,Y-.37,-398.12,b-a,.93,.3,stone);
    W.box('white',x,Y+.56,-398.12,b-a+.07,.098,.34,white);
    W.solid(x,-398.12,b-a+.07,.34);
  }
}

function hall(W,t){
  fieldTrees(W);
  trackApproach(W);
  hallFace(W,t,299.8,-397.4,Math.PI,true);
  hallFace(W,t,265,-373.95,-Math.PI/2,false);
  courtHall(W,t);
  vault(W,t.top);
  // Low service roofs flank the barrel. The north caps sit above the
  // lower eave, with slimmer paired stacks and recessed weathering decks.
  const roof=(x,z,w,d,y,h,c)=>W.box('plain',x,t.top+y,z,w,h,d,c);
  for(const x of [270.7,328.9]){
    roof(x,-374,10.38,23.92,-.62,.74,'#998b7e');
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
    for(const z of [-391.7,-356.3]){
      const X=x+(x>300?.4:-.4),Z=z+(z<-375?-.41:.41);
      roof(x,z,11.38,11.32,-.65,2.79,stone);
      roof(X,Z,13.47,13.47,2.13,.19,plinth);
      roof(X,Z,14.35,14.35,2.32,.23,white);
      roof(X,Z,13.84,13.84,2.55,.07,'#9e9486');
      for(const s of [-1,1]){
        roof(X+s*7.03,Z,.25,14.31,2.54,.21,white);
        roof(X,Z+s*7.03,13.87,.25,2.54,.21,white);
        const u=x+1.17*s;
        roof(u,z,1.57,1.79,2.62,.35,stone);
        roof(u,z,1.02,1.31,2.97,2.48,white);
        roof(u,z,.93,1.2,5.45,.22,vent);
        roof(u,z,1.15,1.4,5.67,.11,white);
      }
    }
  }
}

function recreation(W,t){
  const {block,pane,window}=facade(W,304.3,t.lo,-327,0);
  const h=t.top-t.lo;
  for(const s of [-1,1]){
    for(let i=0;i<3;i++){
      const u=s*(10.3+6.98*i);
      block(u,3.36,.11,5.11,6.31,.28,teal);
      for(let j=0;j<3;j++)window(u,.89+3.6*j,5.1,1.88,7,.274);
      block(u-3.14,0,.14,.64,h,.52,white);
    }
    block(s*7,-.85,.51,1.51,6.32,1.12,white);
    block(s*7,4,1.1,.76,.55,.19,stone);
    block(s*3.47,.02,.86,.74,5.44,.93,white);
    // Slope the cheeks with the treads. Leave the west return open
    // where the ramp and landing meet the upper end of the stairs.
    const width=s<0?1.98:4.29,d=4.605-width/2,x=304.3+s*6.56;
    const rise=width*.14/.472,angle=Math.atan(.14/.472),length=Math.hypot(width,rise);
    for(let i=0;i<14;i++){
      const q=(i+.5)/14;
      W.box('plain',x,t.lo-.44,-327+d+(q-.5)*width,.42,1.264+rise*(1-q),width/14+.001,stone);
    }
    W.box('plain',x,t.lo+.768+rise/2,-327+d,.46,.126,length+.04,white,0,angle);
    W.solid(x,-327+d,.44,width);
    W.solid(304.3+s*3.47,-326.14,.74,.93);
    block(s*5.25,4.04,1.654,.81,.93,.184,stone);
    for(const a of [2.95,3.94])block(s*6.93,a,1.682,.088,.229,.057,'#bc4331','metal');
    W.box('white',304.3+24.32*s,t.top-.56,-333.5,11.11,2.16,11.26,stone);
    W.box('white',304.3+24.32*s,t.top+1.56,-333.5,11.89,.26,12.13,white);
  }
  block(0,h-.12,.31,61.8,.29,.96,white);
  block(0,3.46,.79,15.58,2.02,1.54,white);
  block(0,3.46,1.32,7.84,2.56,.82,white);
  block(0,3.38,1.29,7.89,.106,.89,stone);
  const front=W.buf('plain',304.3,-325.28);
  for(const a of [-1,1]){
    const x=304.3+a*3.91;
    const p=(x,y)=>[x,t.lo+y,-325.27];
    front.quad(p(304.3,6),p(x,6),p(x,6.17),p(304.3,7.06),[0,0,1],uv,W.lin(white));
    W.box('plain',304.3+a*1.955,t.lo+6.607,-325.33,4.087,.113,.322,white,0,0,-a*.224);
    block(a*5.83,5.47,1.45,3.87,.105,.44,stone);
  }
  for(let i=-3;i<=3;i++)window(i*2.11,7.34,1.98,2.47,3,.17);
  pane(0,1.13,11.8,2.54,.12,true);
  for(const h of [1.18,1.9,2.51,3.23])block(0,h,.197,11.8,.053,.109,sash,'metal');
  for(const side of [-1,1])for(const i of [0,1])
    block(side*(.126+i*2.637),1.96,.293,.047,.395,.161,stone,'metal');
  for(let i=-4;i<=4;i++)block(i*1.44,1.13,.18,.072,2.42,.13,grey,'metal');
  for(let i=0;i<9;i++)block(0,-1.2,.52+i*.472,12.65,2.33-i*.14,.49,'#d1cabe');
  W.solid(304.3,-326.9,12,.26);
  W.sign(['体 艺 综 合 楼','RECREATION CENTER'],304.3,t.lo+4.31,-325.24,0,6.74,1.36,
    {fg:'#303745',fill:.88,weight:650,serif:true,glow:.34});
  W.sign('',304.3,t.lo+5.68,-325.24,0,1.07,1.07,{draw:crest,glow:.23});
  // A framed door in the first window bay serves the top landing.
  block(-8.68,1.13,.334,1.861,2.361,.12,white);
  pane(-8.68,1.22,1.727,2.164,.402,true);
  block(-8.68,1.16,.451,.059,2.253,.095,sash,'metal');
  block(-8.68,2.874,.454,1.769,.066,.095,sash,'metal');
  for(const a of [-1,1])block(-8.68+.119*a,1.94,.568,.046,.42,.167,stone,'metal');
  W.solid(295.62,-326.608,1.87,.135);
  plantRow(W,-323.79,[[315.83,9.32,2.11],[320.27,7.21,2.17],[324.46,8.33,1.99],[328.62,6.91,1.92]]);
  recreationApron(W,t.lo);
}

// The upper school's recessed north face is visible from the Recreation
// Center. The four angled walls follow the outline. Bay divisions and
// entrance glazing use the language of the south and west facades.
function teachingForecourt(W,t){
  gateWalk(W);
  const X=306.75;
  const apron=W.patch(281,-309,331,-284,10,g=>{
    for(let j=0;j<125;j++){
      const z=j/5,r=approachWidth(z-309);
      g.fillStyle='#987f69';g.fillRect(25.75-r,z,r*2,.24);
      g.fillStyle=j===22||j===23||j===69||j===70?'#aa826d':'#c8b49e';
      g.fillRect(26.12-r,z,2*r-.74,.24);
    }
    for(let j=0;j<6;j++){
      g.fillStyle='#453e3417';
      g.fillRect(22.07,24.7-.33*j,7.36,.3+.33*j);
    }
  },.045);
  walkingJoints(apron,50,25,.46,.32,true);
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
  const y=W.ground(X,-284.1)+.045;
  const {block,pane}=facade(W,X,y,-284,Math.PI);
  const H=t.top-y;
  pane(0,0,6.28,3.46,.152,true);
  block(0,.113,.167,2.05,2.211,.025,'#425257','metal');
  for(let j=-3;j<=3;j++)block(1.04*j,0,.19,.079,3.48,.094,grey,'metal');
  for(const h of [.079,.87,2.38,3.35])block(0,h,.196,6.32,.074,.098,sash,'metal');
  for(const s of [-1,1]){
    block(.121*s,.985,.283,.045,.416,.099,ink,'metal');
    block(2.598*s,.193,.249,.915,1.84,.044,'#6c8588','metal');
    for(const h of [.162,1.19,2.16])block(2.598*s,h,.29,1.01,.041,.051,sash,'metal');
    block(3.58*s,-.2,7.399,.42,H+.23,.396,white);
    block(3.66*s,.03,3.72,.194,.288,7.36,plinth);
  }
  for(let j=1;j<t.floors;j++){
    const h=t.lo-y+j*3.6;
    block(0,h-.38,3.78,7.51,.321,7.59,stone);
    block(0,h-.214,7.48,7.43,1.037,.296,white);
    block(0,h+.794,7.48,7.46,.103,.343,plinth);
    block(0,h+.897,7.48,7.31,.059,.197,sash,'metal');
    pane(0,h+.49,5.74,2.32,.165);
    for(let i=-2;i<=2;i++)block(i*.946,h+.49,.195,.059,2.32,.073,sash,'metal');
  }
  block(0,H-.877,3.874,7.92,.254,7.982,white);
}

export function upperClassrooms(W,t,westOnly=false){
  const height=t.top-t.lo,step=(height-1)/t.floors;
  // Long window walls alternate with solid stair bays every ten metres.
  for(const s of westOnly?[-1]:[-1,1])for(let i=0;i<8;i++){
    const x=s<0?277.2:335.4,z=-269+i*10;
    const {block,window}=facade(W,x,t.lo,z,s*Math.PI/2);
    if(westOnly)block(0,-.54,.019,6,height+.51,.052,white);
    for(let j=0;j<t.floors;j++){
      const y=j*step;
      if(j)block(0,y-.62,.1,5.26,1.5,.19,teal);
      window(0,y+.86,5.28,1.97,7,.23);
    }
    for(const u of [-2.83,2.83])block(u,0,.207,.32,height-.2,.45,white);
    block(0,height-.24,.29,6.1,.37,.94,white);
    for(const a of [-1,1]){
      const X=x-s*1.37,Z=z+1.23*a,h=t.top;
      W.box('plain',X,h,Z,.98,.91,1.49,stone);
      W.box('metal',X+s*.48,h+.08,Z,.055,.73,1.33,vent);
      for(let k=0;k<4;k++)W.box('metal',X+s*.522,h+.19+k*.14,Z,.05,.031,1.32,sash);
    }
  }
}
// The foyer material has a diagonal streak on its left. Shift the crop
// across a row so the streak trails off instead of restarting in every bay.
// Keep a common horizon per storey and mirror only on the opposite faces.
const poolTints=[[.78,.94,1],[.71,.85,.94],[.83,.96,.97],[.74,.91,.98],[.67,.82,.89]];
function poolGlass(u,v,angle){
  const left=.03+(u+9)*.022,right=left+.56,low=.05+.019*v,high=.8+.015*v;
  const [a,b]=angle>0?[right,left]:[left,right];
  const tint=poolTints[Math.round((u+10+v)*10)%poolTints.length];
  return [[[a,low],[b,low],[b,high],[a,high]],tint];
}

// Three-storey block south of the outdoor stand. The two survey views
// show the north return and covered approach, with the east face hidden.
function poolWing(W,t){
  if(!t)return;
  const {lo,top}=t;
  for(const [x,z,angle,L] of [[391,-203.5,Math.PI/2,21],[383,-203.5,-Math.PI/2,21],
    [387,-193,0,8],[387,-214,Math.PI,8]]){
    const {block,window,pane}=facade(W,x,lo,z,angle,poolGlass);
    const west=x===383,east=x===391,north=z===-214;
    block(0,-.45,.026,L,.67,.075,plinth);
    block(0,top-lo-.39,.08,L+.36,.23,.46,stone);
    block(0,top-lo-.18,.09,L+.58,.18,.49,white);
    for(let f=0;f<3;f++){
      const y=f*3.6;
      block(0,y+3.42,.052,L,.138,.119,stone);
      if(north){
        // The steps of the stand end two metres short of this crosswall.
        if(f===0)window(-1.65,y+1.49,1.54,.72,3);
        continue;
      }
      const bays=west?[-7.94,-4.53,-1.12,2.29]:east?[-7.78,-3.89,0,3.89,7.78]:[-1.74,1.74];
      for(const u of bays){
        if(west&&!f&&u===-4.53)continue;
        const width=L===8?1.69:east?2.15:1.95;
        window(u,y+1.04,width,1.69,4);
        block(u,y+.91,.116,width+.23,.109,.31,stone);
      }
    }
    if(north){
      for(const u of [-2.74,2.74]){
        block(u,0,.142,.095,top-lo-.29,.118,grey,'metal');
        for(let j=0;j<5;j++)block(u,j*2.19+.5,.073,.19,.074,.25,sash,'metal');
      }
    }
    if(west){
      // Enclosed stairs behind the tall slot facing the pool.
      block(6.52,0,.08,3.39,9.98,.22,white);
      for(let j=0;j<5;j++){
        window(6.52,.96+j*1.81,1.64,1.36,3,.246);
        block(6.52,.78+j*1.81,.24,1.94,.115,.27,stone);
      }
      const door=-4.53;
      block(door,-.13,.109,2.39,2.79,.24,ink);
      pane(door,.015,2.16,2.5,.248,true);
      block(door,0,.275,.065,2.55,.085,sash,'metal');
      block(door,2.07,.28,2.21,.068,.086,sash,'metal');
      for(const s of [-1,1]){
        block(door+s*.117,.85,.32,.045,.46,.16,stone,'metal');
        block(door+s*1.73,-.46,1.32,.13,3.44,.13,white);
      }
      block(door,-.49,.83,3.72,.5,1.76,plinth);
      block(door,-.49,1.875,3.72,.36,.33,stone);
      block(door,2.96,.82,4.08,.14,1.73,stone);
      block(door,3.10,.82,4.2,.085,1.88,white);
      for(const s of [-1,1])W.solid(381.68,z+door+s*1.73,.13,.13);
    }
  }
}

// A compact export can reverse a surveyed ring. Require matching points
// and floor count before covering the generic window atlas on that side.
export function academyBlock(t,D){
  if(!D?.academy||![765,766,5773,5774,5775,5776,5778,5779].includes(t.academy))return false;
  const b=D.buildings[t.academy],n=t.p.length;
  if(!b||b[1]!==t.floors||b[4].length!==2*n)return false;
  const matches=(j,x,z)=>b[4][j*2]===Math.round(x*100)/10&&b[4][j*2+1]===Math.round(z*100)/10;
  return [false,true].some(turn=>t.p.every(([x,z],i)=>matches(turn?n-1-i:i,x,z)));
}

export function makeAcademyHall(W){
  const top=i=>W.tops.find(t=>t.academy===i&&(!W.compact||academyBlock(t,W.D)));
  const gym=top(5773),entry=top(5774),wing=top(5778);
  if(gym)hall(W,gym);
  if(entry)recreation(W,entry);
  const upper=top(5776);
  if(upper){
    teachingForecourt(W,upper);
    if(!W.compact)upperClassrooms(W,upper);
  }
  // Pale rectangular cap on the small wing beside the spectator stand.
  poolWing(W,wing);
  const h=wing?.top;
  if(h!==undefined){
    // h is the parapet crest. The flat roof sits 95 cm below it.
    W.box('white',388.8,h-.98,-198.9,3.16,2.36,9.21,stone);
    W.box('white',388.8,h+1.38,-198.9,3.53,.17,9.55,white);
    W.box('white',383.17,h-.98,-203.5,.30,1.30,21.1,white);
  }
}
