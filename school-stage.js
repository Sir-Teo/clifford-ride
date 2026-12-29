// Stage only. The source photos do not identify the venue, audience plan
// or building. See docs/school-stage.md for the photographic evidence.
import {DoubleSide} from './lib/three.module.min.js';
import {makeAssembly} from './school-assembly.js';
export const stageViews=[
  [.19,1.34,10.27,359,1,43],
  [-7.418,1.327,4.547,47,1,58],
  [4.551,1.574,4.537,329,2,64],
  [-2.204,1.265,3.447,341,6,60],
  [6.072,1.246,3.678,304,6,61],
  [.188,1.062,5.482,358,5,45],
  [-.66,1.635,24.1,3.54,12.69,51,{widen:.31}],
  [7.608,1.487,29.783,333,9,53,{widen:.22}]
];

const pi=Math.PI,sides=[-1,1],dark='#171322',inkMetal='#4c4c61';
const unit=[[0,0],[1,0],[1,1],[0,1]];
const washes=[
  [-6.07,'#0d95df'],[-4.43,'#5936e8'],[-2.68,'#c02a93'],
  [-1,'#fd505a'],[.774,'#683fc7'],[2.669,'#07c797'],[4.236,'#2a7895'],[5.682,'#de783e']
];
function pool(g,x,y,w,h,col,strength){
  g.save();g.translate(x,y);g.scale(w,h);
  const a=g.createRadialGradient(0,0,0,0,0,1);
  a.addColorStop(0,col);a.addColorStop(.4,col+'94');a.addColorStop(1,col+'00');
  g.globalCompositeOperation='lighter';g.globalAlpha=strength;
  g.fillStyle=a;g.fillRect(-1,-1,2,2);g.restore();
}

// Paint a new spring meadow for the centre drop. The actual artwork,
// performer imagery and music never enter this scene.
function backdrop(g,w,h,r){
  const a=g.createLinearGradient(0,0,0,h);
  for(const [k,c] of [[0,'#7999ec'],[.29,'#cec7f6'],[.6,'#e1e3ed'],[1,'#7eb380']])a.addColorStop(k,c);
  g.fillStyle=a;g.fillRect(0,0,w,h);
  for(let i=0;i<236;i++)pool(g,r()*w,h*(.19+r()*.59),41+r()*57,18,'#d7eae2',.062);
  for(let i=0;i<670;i++){
    const x=r()*w,y=h*(.63+.411*r())-56*Math.cos(x*.009);
    g.strokeStyle=i%2?'#459749':'#1c7d61';g.lineWidth=1+r()*2;
    g.beginPath();g.moveTo(x,h);g.quadraticCurveTo(x,y+42,x-9+r()*19,y);g.stroke();
    if(i%4)continue;
    g.save();g.translate(x,y);
    const color=['#ffedf3','#ffd761','#eeaec5','#b6bdfc'][i/4%4];
    g.fillStyle=color;
    for(let k=0;k<6;k++){
      g.rotate(pi/3);
      g.beginPath();g.ellipse(0,7,3+r()*4,7+r()*6,.12,0,2*pi);g.fill();
    }
    g.fillStyle='#ef9137';g.beginPath();g.arc(0,0,5,0,pi*2);g.fill();g.restore();
  }
  for(const [x,c] of washes)pool(g,w*(x+2)/4,h*.45,w*.32,h*.84,c,.54);
  g.save();g.globalCompositeOperation='multiply';
  const lamp=g.createLinearGradient(0,0,w,0);
  lamp.addColorStop(0,'#e57285');lamp.addColorStop(.46,'#d296ff');lamp.addColorStop(1,'#75cffa');
  g.fillStyle=lamp;g.fillRect(0,0,w,h);g.restore();
  g.font='bold 78px Georgia,serif';g.textAlign='center';g.fillStyle='#21173a';
  g.fillText('Spring Concert',w/2,106,w*.915);
  for(let i=0;i<6;i++){
    g.fillStyle='#f4e0df1e';g.fillRect(120*i,0,2,h);
    g.fillStyle='#36224d28';g.fillRect(120*i+3,0,2,h);
  }
  g.strokeStyle='#e1d7e4';g.lineWidth=3;g.strokeRect(4,4,w-8,h-8);
  for(const s of sides)for(let j=0;j<10;j++){
    g.fillStyle='#342f49';g.beginPath();g.arc(s>0?w-13:13,14+j*63,3.5,0,2*pi);g.fill();
  }
}

function stageArt({art,mats,compact},r){
  const size=compact?768:1280;
  art('stageDeck',size,size*.5,(g,w,h)=>{
    g.scale(w/17,h/7.8);g.translate(8.5,0);
    g.fillStyle='#0e0a17';g.fillRect(-8.5,0,17,7.8);
    for(let i=0;i<58;i++){
      const z=i*.136;
      g.fillStyle=i%4?'#271625':'#291827';g.fillRect(-8.5,z,17,.132);
      for(let j=0;j<6;j++){
        g.fillStyle='#120d1580';g.fillRect(-8.51+j*3.55+(i%3)*.844,z,.006,.13);
      }
    }
    for(const [x,c] of washes){
      pool(g,x,.288,1.582,6.875,c,.57);pool(g,x,4.82,1.27,2.67,c,.26);
      for(let j=0;j<100;j++)pool(g,x+r()-.5,1+r()*5.87,.049+.53*r(),.016,c,.17);
    }
    for(const s of sides){
      pool(g,s*3.669,3.169,2.145,1.022,'#8b55d5',.18);
      g.fillStyle='#090716a5';g.fillRect(s*3.684-1.411,0,2.829,2.215);
      g.fillStyle='#0404116e';g.fillRect(s*2.487-.418,4.924,.839,.556);
      pool(g,s*6.742,1.426,2.72,2.957,'#005bca',.343);
    }
    const fade=g.createLinearGradient(0,5,0,7.799);
    fade.addColorStop(0,'#03030800');fade.addColorStop(1,'#05040e');
    g.fillStyle=fade;g.fillRect(-8.5,5,17,2.8);
  },true);
  art('stagePanels',size,size*.375,(g,w,h)=>{
    g.scale(w/17,h/6.375);g.translate(8.5,0);
    g.fillStyle='#261322';g.fillRect(-8.5,0,17,6.375);
    for(const [x,c] of washes){
      pool(g,x,3.936,1.585,3.236,c,.689);
      pool(g,x,4.412,.745,1.565,c,.237);
    }
    for(let i=0;i<9600;i++){
      g.fillStyle=i%2?'#05040b17':'#ece1cc08';
      g.fillRect(r()*17-8.5,r()*6.4,.08*r()+.074,.01);
    }
    for(let j=0;j<6;j++){
      const y=5.223-j*1.18;
      for(let i=-11;i<11;i++){
        const x=i*.812+j%2*.376;
        g.lineWidth=.013;g.strokeStyle='#110c1bb7';g.strokeRect(x,y,.812,1.18);
        g.lineWidth=.006;g.strokeStyle='#bbb5ea3f';g.strokeRect(x+.009,y+.009,.784,1.155);
      }
    }
    for(const s of sides){
      g.fillStyle='#11112489';g.fillRect(s>0?5.45:-8.5,0,3.052,6.375);
      for(let j=0;j<70;j++){
        g.fillStyle='#161228a0';g.fillRect(s*(5.47+j*.043),0,.014,6.375);
      }
    }
    const fade=g.createLinearGradient(0,0,0,6.375);
    fade.addColorStop(0,'#050510');fade.addColorStop(.21,'#0c071989');
    fade.addColorStop(.45,'#13091800');fade.addColorStop(.85,'#13091819');fade.addColorStop(1,'#100919aa');
    g.fillStyle=fade;g.fillRect(-8.5,0,17,6.375);
  },true);
  art('drop',720,600,(g,w,h)=>backdrop(g,w,h,r),true);
  art('tissue',128,96,g=>{
    g.fillStyle='#eae5e4';g.fillRect(0,0,128,96);
    for(let j=0;j<128;j++){
      const b=Math.round(207+24*Math.sin(.6*j)+21*r());
      g.fillStyle='rgb('+b+','+b+','+b+')';g.fillRect(j,0,1,96);
      g.clearRect(j,0,1,2+r()*7);
    }
  },true);
  mats.tissue.side=DoubleSide;
  mats.tissue.alphaTest=.48;
  art('exitPlate',264,98,g=>{
    g.fillStyle='#09322d';g.fillRect(0,0,264,98);
    g.strokeStyle='#5be58c';g.lineWidth=3;g.strokeRect(4,4,256,90);
    g.fillStyle='#68e297';g.font='bold 36px sans-serif';g.fillText('出口',109,46);
    g.font='bold 25px sans-serif';g.fillText('EXIT',112,76);
    g.lineWidth=8;g.beginPath();g.moveTo(30,49);g.lineTo(85,49);g.moveTo(52,30);
    g.lineTo(30,49);g.lineTo(52,70);g.stroke();
    g.fillRect(203,22,31,54);g.fillStyle='#0c4840';g.fillRect(203,26,23,50);
  },true);
  art('grille',256,128,g=>{
    g.fillStyle='#322d3d';g.fillRect(0,0,256,128);
    for(const x of [64,181]){
      for(const [r,c] of [[56,'#0e1120'],[49,'#4d435b'],[44,'#343042'],[17,'#1b1524']]){
        g.fillStyle=c;g.beginPath();g.arc(x,64,r,0,2*pi);g.fill();
      }
    }
    g.fillStyle='#12121e';
    for(let i=0;i<43;i++)for(let j=0;j<21;j++){
      g.beginPath();g.arc(i*6+j%2*3,4+j*6,2.22,0,2*pi);g.fill();
    }
  });
}

// Free-standing tissue decorations in the wings on either side of the
// choir. Each fan has its own tilt and the outer corners flare outwards.
function flowers(W,r){
  const {V,buf,lin,beam,cyl}=W;
  const petals=buf('tissue');
  function fan(origin,aim,w,reach,tint){
    const axis=aim.normalize(),across=V(0,1,0).cross(axis).normalize();
    const up=axis.clone().cross(across);
    const point=(u,d)=>{
      const v=origin.clone().addScaledVector(axis,reach*d-.028*d*u*u);
      v.addScaledVector(across,w*u*(.11+.89*d));
      v.addScaledVector(up,w*d*(.27*Math.cos(u*9)-.21*u*u));
      return v.toArray();
    };
    for(let i=0;i<6;i++){
      const u=i/3-1,v=u+1/3;
      const uv=unit.map(([x,y])=>[(i+x)/6,y]);
      const q=[point(u,0),point(v,0),point(v,1),point(u,1)];
      petals.quad(...q,up.toArray(),uv,tint,undefined,[.39,.42,.82+.18*r(),.68+.31*r()]);
    }
  }
  for(const s of sides)for(const [i,[x,z,y]] of [[1.48,1.498,1.627],[4.96,1.279,1.554]].entries()){
    const t=s>0?i?'#ffbb73':'#89f8ea':i?'#b6b7ff':'#f795d8';
    const base=V(x*s,0,z+r()*.312);
    cyl('metal',base.x,0,z,.235,.034,dark,16);
    for(let j=0;j<3;j++){
      const u=j-1;
      const bud=V(base.x+u*(.247+.175*r()),y+.301*Math.cos(u*2.534+i)+.148*r(),z+r()*.37);
      const bend=base.clone().lerp(bud,.59).add(V(.083*u,0,.049));
      beam('plain',base,bend,.019,.023,t);
      beam('plain',bend,bud,.014,.018,t);
      for(let k=0;k<3;k++){
        const leaf=bend.clone().lerp(base,.08+.193*k);
        fan(leaf,V(k%2?1:-1,.41+.33*r(),.46*r()),.098,.269,lin('#78c7b8'));
      }
      for(let k=0;k<18;k++){
        const a=2*pi*k/11+.72*j,flare=k<11?1:.55;
        const v=V(Math.cos(a)*flare+.26*u,.38+.64*r()+Math.sin(a)*flare,.29+r()*.51);
        const tint=lin(t).map(c=>Math.min(1,c*(.81+r()*.42)));
        fan(bud,v,.086+r()*.068,.22+.223*r(),tint);
      }
      cyl('glow',bud.x,bud.y-.029,bud.z+.036,.066,.077,t,9,.027);
    }
  }
}

function equipment(W){
  const {box,cyl,beam,buf,V,lin}=W;
  for(const s of sides){
    const x=s*2.487,z=5.153;
    const p=(u,y,d)=>[x+u,y,z+d];
    const body=buf('plain'),col=lin('#282639');
    const profile=[[.019,-.291],[.103,-.291],[.4,.129],[.4,.231],[.019,.231]];
    for(const t of sides){
      const side=profile.map(([y,d])=>p(.404*t,y,d));
      const n=[t,0,0];
      body.quad(side[0],side[1],side[2],side[3],n,unit,col);
      body.quad(side[0],side[3],side[4],side[4],n,unit,col);
      box('metal',x+t*.353,.003,z,.058,.028,.31,dark);
      box('plain',x+t*.409,.182,z+.03,.012,.069,.168,'#0f0e19');
    }
    for(let i=0;i<5;i++){
      const [a,b]=profile[i],[c,d]=profile[(i+1)%5];
      const q=[p(-.404,a,b),p(.404,a,b),p(.404,c,d),p(-.404,c,d)];
      const normal=V(0,d-b,a-c).normalize().toArray();
      if(i===1)buf('grille').quad(...q,normal,unit,lin('#adc3e5'));
      else body.quad(...q,normal,unit,col);
    }
    const cable=[p(.406*s,.061,.147),p(.537*s,.012,.184),p(.826*s,.013,.126),p(1.15*s,.012,-.118),
      p(2.147*s,.012,-.319),p(3.326*s,.012,-.235),p(5.973*s,.012,.077)];
    for(let j=1;j<cable.length;j++)beam('metal',V(...cable[j-1]),V(...cable[j]),.012,.013,'#100c1a');
  }
  // Twin boom stands by the ribbed left wall. Model a clipped microphone,
  // the thumb screw, tripod feet and the cable falling down the upright.
  for(let j=0;j<2;j++){
    const x=-5.967-j*.592,z=2.55+j*.184;
    for(let i=0;i<3;i++){
      const t=i*2*pi/3+j*.417;
      const toe=V(x+.323*Math.cos(t),.028,z+.323*Math.sin(t));
      beam('metal',V(x,.148,z),toe,.022,.02,dark);
      cyl('metal',toe.x,.006,toe.z,.021,.046,'#242033',8);
    }
    cyl('metal',x,.049,z,.016,1.015,'#262337',8);
    cyl('metal',x,.849,z,.034,.057,'#141220',8);
    const base=V(x,1.025,z),tip=V(x+.262,1.511+j*.078,z+.186);
    beam('metal',base.clone().lerp(tip,-.257),tip,.02,.02,dark);
    cyl('metal',x,1.002,z,.044,.057,'#463d58',12);
    beam('metal',tip.clone().add(V(-.05,.002,.146)),tip,.034,.042,'#363747');
    cyl('metal',tip.x,tip.y-.033,tip.z,.04,.074,'#514e5f',10);
    const path=[tip,base,V(x-.017,.043,z),V(x-.114,.015,z-.168),
      V(x-.433,.013,z-.185),V(-7.73,.015,z-.012),V(-8.46,.013,z-.064)];
    for(let k=1;k<path.length;k++)beam('metal',path[k-1],path[k],.012,.011,'#100e17');
  }
}

function stage(W){
  const {panel,plane,box,cyl}=W;
  const block=(...p)=>box('plain',...p);
  plane('stageDeck',0,0,3.9,17,7.8);
  panel('stagePanels',0,0,0,17,6.375);
  block(0,6.375,6.22,17,.17,12.48,'#06060e');
  // No model of the auditorium beyond the camera. Keep the view back
  // from the platform in darkness, with the stage apron still visible.
  block(0,-.58,3.897,17,.577,7.798,'#140d1e');
  block(0,-.608,10.12,17,.028,4.772,'#070711');
  block(0,-.59,12.45,17,7.1,.132,'#06060f');
  block(0,-.043,7.797,17,.043,.028,'#443150');
  // A low stair at the left wing reaches the audience. Keep the camera
  // aisle and the apron clear across the rest of the platform.
  for(let j=0;j<3;j++){
    const z=7.98+j*.36,h=.435-j*.145;
    block(-7.08,-.58,z,1.82,h,.36,'#382b45');
    block(-7.08,h-.583,z+.156,1.82,.009,.044,'#c29868');
  }
  for(const x of [-7.99,-6.17]){
    for(const z of [7.73,8.93])block(x,z<8?0:-.58,z,.047,.923,.051,inkMetal);
    W.beam('metal',W.V(x,.923,7.73),W.V(x,.343,8.93),.051,.054,'#cca575');
  }
  for(let j=0;j<14;j++)box('glow',-7.02+1.08*j,-.526,12.357,.291,.029,.039,'#b98555');
  for(const s of sides){
    const x=s*5.931;
    if(s<0)block(-8.561,-.586,6.245,.125,7.061,12.49,'#120e1d');
    else{
      block(8.561,-.586,2.73,.125,7.061,5.46,'#120e1d');
      block(8.561,-.586,9.975,.125,7.061,5.03,'#120e1d');
      block(8.561,2.52,6.46,.125,3.955,2,'#120e1d');
    }
    // The slats run from floor to ceiling against a solid side wall.
    // Only their inward faces and the two narrow returns are exposed.
    for(let j=0;j<68;j++){
      const shade=j<13?s>0?'#342035':'#142440':'#171223';
      const z=.055+j*.058;
      panel('plain',s*8.432,0,z,.027,6.375,-s*pi/2,shade);
      for(const t of sides)panel('plain',s*8.467,0,z+t*.0135,.07,6.375,t>0?0:pi,shade);
    }
    block(x,0,.047,1.086,2.288,.099,'#171423');
    block(x,.058,.109,.964,2.146,.032,s<0?'#222c54':'#402330');
    block(x+.372*s,.911,.139,.073,.172,.024,inkMetal);
    block(x+.319*s,1.001,.166,.167,.025,.064,'#8b8699');
    block(x,2.322,.077,.491,.227,.131,'#121425');
    panel('exitPlate',x,2.346,.149,.432,.162);
    for(let j=0;j<3;j++)block(x-s*.452,.235+j*.836,.134,.026,.116,.036,inkMetal);
    // The three visible head heights of the choir suggest stepped risers.
    for(let j=0;j<3;j++){
      const y=.247*(j+1),z=1.944-.666*j;
      block(s*3.429,0,z,2.578,y,.669,'#161323');
      block(s*3.429,y,z,2.592,.034,.681,'#2d2139');
      box('glow',s*3.429,y+.014,z+.345,2.575,.013,.01,s<0?'#9369b6':'#55a2a1');
    }
  }
  panel('drop',0,.151,.049,3.994,3.318);
  for(const s of sides){
    for(let j=0;j<10;j++){
      const y=.262+j*.348;
      box('metal',s*1.937,y,.064,.027,.027,.021,inkMetal);
    }
    block(s*1.995,.149,.028,.03,3.334,.043,'#caaacc');
    cyl('metal',s*1.923,3.47,.042,.008,2.811,inkMetal,6);
  }
  block(0,3.455,.049,4.051,.044,.041,'#c899b5');
}

// The CA film pan at 01:55 shows two levels of glass. The view from
// the timber court in April 2026 resolves the corner nearest the stage.
function courtWindows({box,panel,buf,lin}){
  const frame='#6b7273',light='#bab7aa',grille='#444041';
  const face=(z,y,w,h,c,x=-11.28,m='plain')=>panel(m,x,y,z,w,h,pi/2,c);
  const bar=(z,y,w,h)=>face(z,y,w,h,frame,-11.261);
  for(const z of [21.07,27.73]){
    box('plain',-11.12,6.43,z,.138,1.394,4.975,light);
    box('metal',-11.058,6.418,z,.054,.044,4.989,frame);
  }
  // Glazed exit, recessed shutter and the guard across the lower windows.
  for(const [z,w,y,n] of [[20.54,1.63,.024,2],[27.73,4.86,.248,7]]){
    const glass=dy=>[-11.277,dy,z-w/2];
    const a=glass(y),b=glass(2.33);
    buf('glow').quad(a,b,[b[0],b[1],z+w/2],[a[0],a[1],z+w/2],
      [1,0,0],unit,lin('#dceaf0'),undefined,[.58,.97,1,.62]);
    for(let j=0;j<=n;j++)bar(z+w*(j/n-.5),y,.047,2.33-y);
    for(let j=0;j<=4;j++)bar(z,y+(2.33-y)*j/4-.018,w,.047);
  }
  panel('exitPlate',-11.26,2.431,20.54,.407,.151,pi/2);
  for(const t of sides)box('metal',-11.219,.891,20.54+t*.075,.094,.226,.036,frame);
  face(22.87,.547,1.782,2.338,'#998265');
  face(22.87,.618,1.646,2.181,grille,-11.259);
  for(let i=0;i<24;i++)face(22.87,.637+i*.09,1.641,.064,'#968e82',-11.243);
  box('metal',-11.119,.994,27.73,.061,.059,4.924,frame);
  for(let i=-10;i<=10;i++)face(27.73+i*.242,.211,.033,.799,frame,-11.119);
  box('plain',-11.224,.012,27.73,.28,.217,4.979,'#9c856f');
  // Round outlets sit below the concrete bays above the shades.
  box('plain',-11.064,7.938,24.203,.63,.74,13.65,'#605854');
  const vents=buf('plain'),n=10;
  for(let i=-4;i<=4;i++){
    const z=24.203+i*1.544;
    const p=(x,y,d,c)=>vents.v(x,y,z+d,1,0,0,0,0,...lin(c));
    const k=p(-10.738,8.281,0,'#0f1020');
    for(let j=0;j<n;j++){
      const a=j*2*pi/n,y=Math.cos(a),d=Math.sin(a);
      p(-10.667,8.281+.143*y,.143*d,'#302b31');
      p(-10.704,8.281+.222*y,.222*d,y<0?'#e2d7c6':'#948c86');
      const l=k+1+j*2,r=k+1+(j+1)%n*2;
      vents.tri(k,l,r,l,l+1,r,l+1,r+1,r);
    }
  }
}

// A lectern between the gathered curtains appears in the Grade 7
// reception. The angled top and trailing flowers follow the 2026 close-up.
function lectern({box,beam,V,buf,lin},r){
  const x=6.738,z=15.48;
  box('plain',x,1.092,z,.704,.067,.536,'#493238');
  box('plain',x,1.159,z,.566,.976,.401,'#815347');
  box('plain',x,2.093,z,.749,.131,.577,'#70494b',0,-.18);
  box('plain',x,1.17,z+.203,.43,.958,.017,'#9e7058');
  for(const s of sides){
    const a=V(x+s*.198,2.231,z+.123),b=V(x+s*.141,2.514,z-.075);
    beam('metal',a,b,.016,.016,dark);
    beam('metal',b,b.clone().lerp(a,.245),.043,.044,inkMetal);
  }
  const spray=buf('foliage');
  for(let j=0;j<36;j++){
    const a=j*2.4,c=Math.cos(a),s=Math.sin(a),d=.324+r()*.172;
    const p=(u,t)=>[x+c*d*t-u*s,2.13+s*d*t-.198*t*t,15.764+.143*Math.sin(t*2.51)+u*.45];
    spray.quad(p(0,0),p(.045,.53),p(0,1),p(-.045,.53),[0,0,1],unit,
      lin(j%2?'#5d883d':'#98a44e'),undefined,[.29,.85,.64,1]);
  }
  const colours=['#d71b40','#ffd452','#f687b6','#ffecc1','#c11e5f'];
  for(let j=0;j<37;j++){
    const a=2.4*j,d=Math.sqrt(j/37),trail=j>=31;
    const X=x+.329*d*Math.cos(a),Y=2.145+.166*d*Math.sin(a)-(trail?.17:0);
    const Z=15.981-.065*d*d,R=trail?.045:.053+r()*.026;
    const colour=lin(trail?'#cc3aa7':colours[j%5]);
    const k=spray.v(X,Y,Z,0,0,1,0,0,...lin(j%2?'#a54136':'#e79534'));
    for(let i=0;i<15;i++){
      const t=a+i*2*pi/15,l=i%3?R:R*.62;
      spray.v(X+l*Math.cos(t),Y+l*Math.sin(t),Z+(i%3?.025:.007),0,0,1,0,0,
        ...colour.map(c=>c*[.53,1,.77][i%3]));
      spray.tri(k,k+i+1,k+(i+1)%15+1);
    }
  }
}

export function makeStage(W){
  let seed=5525;
  const r=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
  stageArt(W,r);
  stage(W);
  equipment(W);
  flowers(W,r);
  // A second event set. Keep the spring concert and its six bookmarks intact.
  makeAssembly(W,r);
  courtWindows(W);
  lectern(W,r);
}
