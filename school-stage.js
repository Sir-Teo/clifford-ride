// The spring concert and the front audience rows. See docs/school-stage.md
// for the two events and the inferred room layout.
import {DoubleSide} from './lib/three.module.min.js';
import {makeAssembly,potX} from './school-assembly.js';
import {concertDesk} from './school-concert-desk.js';
import {concertSeats} from './school-concert-seats.js';
export const stageViews=[
  [.19,1.34,10.27,359,1,43],
  [-7.418,1.327,4.547,47,1,58],
  [4.551,1.574,4.537,329,2,64],
  [-2.204,1.265,3.447,341,6,60],
  [6.072,1.246,3.678,304,6,61],
  [7.67,1.34,6.46,229,-5,63,{turn:6}],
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
  for(const [k,c] of [[0,'#909ee5'],[.33,'#ded6ff'],[.56,'#fff0c1'],[1,'#589861']])a.addColorStop(k,c);
  g.fillStyle=a;g.fillRect(0,0,w,h);
  for(let i=0;i<62;i++)pool(g,r()*w,h*(.19+r()*.59),41+r()*57,18,'#d7eae2',.075);
  // Tapering blue flower spikes above the meadow, visible near the
  // right seam in the fifth photograph.
  for(const x of [35,139,203,398,588,635,674]){
    const y=232+r()*107;
    g.fillStyle='#548353';g.fillRect(x,y+28,4,h-y);
    for(let j=0;j<29;j++){
      g.fillStyle=['#3342a9','#614fa8','#6e87d1'][j%3];
      g.beginPath();g.arc(x+.6*j*Math.cos(2.38*j),y+2.55*j,3+r()*4,0,2*pi);g.fill();
    }
  }
  for(let i=0;i<440;i++){
    const x=r()*w,y=h*(.616+.391*r())-25*Math.cos(x*.021);
    g.strokeStyle=i%2?'#459749':'#1c7d61';g.lineWidth=1+r()*2;
    g.beginPath();g.moveTo(x,h);g.quadraticCurveTo(x,y+42,x-9+r()*19,y);g.stroke();
    if(i%3)continue;
    g.save();g.translate(x,y);
    g.fillStyle=['#ffffef','#ffdc68','#ffefb9','#f8c1ba'][i/3%4];
    for(let k=0;k<8;k++){
      g.rotate(pi/4);
      g.beginPath();g.ellipse(0,11,4+r()*5,9+r()*7,.12,0,2*pi);g.fill();
    }
    g.fillStyle='#ef9137';g.beginPath();g.arc(0,0,5,0,pi*2);g.fill();g.restore();
  }
  // The concert pictures show different cues. Keep the strong blue
  // centre wash above the flowers and a warm band beside the left seam.
  for(const [x,c] of [[0,'#ff435b'],[.43,'#a073ff'],[1,'#56e6ff']])
    pool(g,w*x,h*.39,w*.36,h*.54,c,.38);
  g.save();g.globalCompositeOperation='multiply';
  const lamp=g.createLinearGradient(0,0,w,0);
  lamp.addColorStop(0,'#ff6559');lamp.addColorStop(.39,'#794af9');lamp.addColorStop(1,'#66cbff');
  g.fillStyle=lamp;g.fillRect(0,0,w,h);g.restore();
  const title='Spring Concert';
  g.font='bold 92px Georgia,serif';g.textAlign='center';g.fillStyle='#191233';
  g.strokeStyle='#261845';g.lineJoin='round';g.lineWidth=2.25;
  g.strokeText(title,w/2-4,102,w*.867);
  g.fillText(title,w/2,102,w*.867);
  for(let i=0;i<19;i++){
    g.beginPath();g.moveTo(i%2?w:0,i*29);
    g.lineTo(i%2?w:0,i*29+22);
    g.lineTo(i%2?420+r()*175:130+r()*173,i*26+37);
    g.fillStyle=i%2?'#f4e0df1e':'#36224d13';g.fill();
  }
  for(const s of sides){
    g.fillStyle=s<0?'#ffd1c4':'#d9e7ff';g.fillRect(s>0?w-15:0,0,15,h);
    for(let j=0;j<10;j++){
      g.fillStyle='#342f49';g.beginPath();g.arc(s>0?w-8:8,11+j*57,2.7,0,2*pi);g.fill();
    }
  }
}

// The grass trim in concert photos 5–6 occupies the bottom tenth of
// the same sheet as the drop. The black treads remain visible above.
function grass(g,r){
  g.fillStyle='#0c4336';g.fillRect(0,540,720,60);
  g.fillStyle='#fbf5ae';g.fillRect(0,557,720,4);
  for(let i=0;i<222;i++){
    const x=r()*720;
    g.fillStyle=['#00af79','#73d548','#289b58','#25bc89'][i%4];
    g.beginPath();g.moveTo(x-9,601);g.lineTo(x+17*r()-9,546+28*r());
    g.lineTo(x+8,601);g.fill();
  }
  g.fillStyle='#062a4396';g.fillRect(0,588,720,12);
}

function stageArt({art,mats,compact},r){
  const size=compact?768:1152;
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
    // Angled tape at the front corners in the graduation choir shot.
    g.strokeStyle='#99d7e98a';g.lineWidth=.03;g.beginPath();
    g.moveTo(-6.72,3.42);g.lineTo(-4.69,6.36);g.lineTo(0,6.36);g.lineTo(.045,4.67);
    g.moveTo(0,6.36);g.lineTo(4.69,6.36);g.lineTo(6.72,3.42);g.stroke();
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
  art('drop',compact?576:720,compact?480:600,(g,w,h)=>{
    g.scale(w/720,h/600);backdrop(g,720,540,r);grass(g,r);
  },true);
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
  grille(art);
}
function grille(art){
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

// The broad petals in photos 1 and 4 face the audience. Each pleated
// sheet gathers at one vertex on the centre of the flower.
function flowers(W,r){
  const {V,buf,lin,beam,cyl}=W;
  const petals=buf('tissue'),centres=buf('glow');
  function fan(origin,aim,w,reach,tint){
    const axis=aim.normalize(),across=V(0,0,1).cross(axis).normalize();
    const up=axis.clone().cross(across);
    const add=(v,u,d,k)=>petals.v(v.x,v.y,v.z,up.x,up.y,up.z,u,d,...tint.map(a=>a*k));
    const start=add(origin,.5,0,.34);
    for(let i=0;i<=5;i++){
      const u=i*.4-1;
      const p=origin.clone().addScaledVector(axis,reach-.03*u*u+.02*r());
      p.addScaledVector(across,w*u);
      p.addScaledVector(up,w*(i%2?.24:-.22));
      const j=add(p,i/5,1,i%2?.72:1);
      if(i)petals.tri(start,j-1,j);
    }
  }
  for(const s of sides)for(const [i,[x,z,y]] of [[1.48,1.498,1.627],[4.96,1.279,1.554]].entries()){
    const t=s>0?i?'#ffcc93':'#98f5f0':i?'#beb5ff':'#ff87d2';
    const base=V(x*s,.028,z+.096);
    cyl('metal',base.x,0,base.z,.211,.034,dark,12,.211,2);
    for(let j=0;j<3;j++){
      const u=j-1;
      const bud=V(base.x+u*(.324+.103*r()),y+.265*Math.cos(u*2.534+i)+.128*r(),z+r()*.3);
      const bend=base.clone().lerp(bud,.59).add(V(.083*u,0,.049));
      beam('glow',base,bend,.019,.023,t,true);
      beam('glow',bend,bud,.014,.018,t,true);
      for(let k=0;k<2;k++){
        const leaf=bend.clone().lerp(base,.08+.314*k);
        fan(leaf,V(k?1:-1,.41+.33*r(),.46*r()),.062,.23,lin('#b0d7ab'));
      }
      for(let k=0;k<16;k++){
        const a=2*pi*k/10+.72*j,outer=k<10;
        const v=V(Math.cos(a)+.176*u,.15+Math.sin(a),r()*.51+(outer?-.2:.12));
        const tint=lin(t).map(c=>Math.min(1,c*(.79+r()*.55)));
        fan(bud,v,.086+r()*.071,(outer?.29:.16)+r()*.119,tint);
      }
      const {x:X,y:Y,z:Z}=bud;
      const centre=centres.v(X,Y,Z+.115,0,0,1,0,0,1,.92,.49);
      for(let k=0;k<14;k++){
        const a=k*pi/7,d=k%2?.067:.086;
        const v=centres.v(X+d*Math.cos(a),Y+d*Math.sin(a),Z+.032,0,0,1,0,0,1,k%2?.5:.28,.074);
        centres.tri(centre,v,k===13?centre+1:v+1);
      }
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
    for(let j=1;j<cable.length;j++)beam('metal',V(...cable[j-1]),V(...cable[j]),.012,.013,'#100c1a',true);
  }
  // Twin boom stands by the ribbed left wall. Model a clipped microphone,
  // the thumb screw, tripod feet and the cable falling down the upright.
  for(let j=0;j<2;j++){
    const x=-5.967-j*.592,z=2.55+j*.184;
    for(let i=0;i<3;i++){
      const t=i*2*pi/3+j*.417;
      const toe=V(x+.323*Math.cos(t),.028,z+.323*Math.sin(t));
      beam('metal',V(x,.148,z),toe,.022,.02,dark,true);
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
    for(let k=1;k<path.length;k++)beam('metal',path[k-1],path[k],.012,.011,'#100e17',true);
  }
}

// The passage light falls across the carpet to the stair. Tint a
// shared grid of vertices instead of allocating another image or lamp.
function carpet({buf,lin}){
  const b=buf('glow'),base=lin('#775b49'),door=lin('#a87961'),wash=lin('#385490');
  const cols=35;
  for(let i=0;i<=9;i++)for(let j=0;j<cols;j++){
    const x=(j-17)*.5,z=7.79+i*.37;
    const d=Math.exp(-((8.5-x)*.8+(z-9.23)**2*2));
    const w=Math.exp(-((x+6.98)**2*.69+(z-8.8)**2));
    const c=base.map((v,k)=>v*(.64-.53*Math.cos(i*.7))+d*door[k]+.45*w*wash[k]);
    const a=b.v(x,-.576,z,0,1,0,0,0,...c);
    if(i&&j)b.tri(a-1,a,a-cols,a-1,a-cols,a-cols-1);
  }
}

// In the 2019 pan, white light panels stand out against the dark rig.
// Draw their open flaps and the warm recessed house lights from below.
function house({box,panel,buf,lin}){
  const light=buf('glow'),down=[0,-1,0];
  function lamp(x,y,z,w,d,drop,c){
    const inner=[],outer=[];
    for(let i=0;i<4;i++){
      const a=i===0||i===3?-1:1,b=i<2?-1:1;
      inner.push([x+w*a,y,z+d*b]);
      outer.push([x+(w+.09)*a,y-drop,z+(d+.09)*b]);
    }
    light.quad(...inner,down,unit,lin(c));
    const edge=lin(y>6?'#c29571':'#747074');
    for(let i=0;i<4;i++){
      const j=(i+1)%4;
      light.quad(outer[i],outer[j],inner[j],inner[i],down,unit,edge,undefined,[.08,.08,.81,.81]);
    }
  }
  for(const z of [4.79,6.74]){
    box('metal',0,5.896,z,16.8,.09,.083,inkMetal);
    for(let j=-4;j<=4;j++)lamp(1.73*j,5.869,z,.276,.199,.136,'#fffaf1');
  }
  box('plain',0,6.121,9.655,16.98,.25,3.29,'#af997c');
  for(const x of [-6,-2,2,6])lamp(x,6.111,9.58,1.26,.803,.112,'#ffdfb9');
  // Side monitor and flanking cabinets seen beyond the blue seats.
  panel('plain',-8.479,-.57,9.378,3.72,6.69,pi/2,'#b99370');
  box('plain',-8.399,2.32,9.31,.144,1.011,1.776,'#161521');
  panel('plain',-8.319,2.37,9.31,1.658,.895,pi/2,'#242236');
  for(const z of [7.954,10.68]){
    box('plain',-8.122,3.69,z,.312,.64,.391,'#201e26',0,0,-.15);
    panel('grille',-7.892,3.73,z,.368,.562,pi/2);
  }
  // The vertical timber strips continue around the right-hand pier.
  for(const s of sides){
    box('plain',8.167*s,0,7.578,.525,6.33,.717,'#8d6547');
    for(let i=0;i<10;i++){
      panel('plain',s*(7.939+.051*i),0,7.942,.016,6.33,0,'#443442');
      panel('plain',7.898*s,0,7.247+.073*i,.017,6.33,-s*pi/2,'#473542');
    }
  }
}

function stage(W){
  const {panel,plane,box,cyl}=W;
  const block=(...p)=>box('plain',...p);
  plane('stageDeck',0,0,3.9,17,7.8);
  panel('stagePanels',0,0,0,17,6.375);
  // The curtain closes off the unsurveyed area behind the front rows.
  // The side threshold lines up with the end of the court corridor.
  block(0,6.375,5.661,17,.17,11.342,'#06060e');
  block(0,-.58,3.897,17,.577,7.798,'#140d1e');
  block(0,-.608,9.504,17,.028,3.588,'#130f1a');
  concertSeats(W);
  concertDesk(W);
  carpet(W);
  house(W);
  block(0,-.59,11.264,17,7.1,.132,'#0e0a17');
  for(let j=-28;j<28;j++){
    const x=j*.3+.075;
    const shade=.39+.61*Math.cos(x*pi/4)**2;
    panel('glow',x,-.52,11.147,.17,6.9,pi+.49,[.053*shade,.032*shade,.035*shade]);
    panel('glow',x+.15,-.52,11.147,.17,6.9,pi-.49,[.138*shade,.088*shade,.065*shade]);
  }
  panel('glow',1.16,-.57,7.801,14.66,.524,0,'#25172a');
  panel('glow',1.16,-.051,7.819,14.66,.041,0,'#765540');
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
  for(const x of [-7.4,-.57,.57])panel('glow',x,-.526,11.048,.291,.029,pi,'#b98555');
  for(const s of sides){
    const x=s*5.931;
    if(s<0)block(-8.561,-.586,5.658,.125,7.061,11.316,'#120e1d');
    else{
      block(8.498,-.586,4.045,.125,7.061,8.09,'#120e1d');
      block(8.498,-.586,10.834,.125,7.061,.964,'#120e1d');
      block(8.498,2.41,9.22,.125,4.065,2.27,'#120e1d');
      // The wall lining covers the reverse face of the hall tile.
      for(const z of [8.096,10.346]){
        block(8.51,-.58,z,.205,2.99,.084,'#966445');
        panel('glow',8.369,-.58,z,.12,2.99,-pi/2,'#77463a');
      }
      panel('glow',8.369,2.379,9.22,2.395,.146,-pi/2,'#705056');
      panel('exitPlate',8.382,2.654,9.22,.908,.337,-pi/2);
      // A strip under the threshold also supports the lens on the jamb.
      block(8.78,-.614,9.22,1.05,.034,2.24,'#69443b');
    }
    // Shaded strips against both solid side walls.
    for(let j=0;j<68;j++){
      const shade=j<13?s>0?'#342035':'#142440':'#171223';
      const z=.055+j*.058;
      panel('plain',s*8.432,0,z,.027,6.375,-s*pi/2,shade);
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
      panel('drop',s*3.429,y-.244,z+.338,2.544,.244,0,s<0?'#9bc5ef':'#ccfcd7',
        [[.005,.005],[.995,.005],[.995,.095],[.005,.095]]);
      panel('glow',s*3.429,y+.014,z+.345,2.575,.013,0,s<0?'#9369b6':'#86c6be');
    }
  }
  panel('drop',0,.151,.049,3.994,3.318,0,'#ffffff',[[0,.102],[1,.102],[1,1],[0,1]]);
  for(const s of sides){
    block(s*1.995,.149,.028,.03,3.334,.043,'#caaacc');
    cyl('metal',s*1.923,3.47,.042,.008,2.811,inkMetal,6,.008,0);
  }
  block(0,3.455,.049,4.051,.044,.041,'#c899b5');
  // The hanging line and brass-coloured end by the last letter of
  // Concert appear against both the red wash and the cool blue cue.
  block(1.795,2.812,.078,.008,3.563,.009,dark);
  block(1.795,2.732,.078,.018,.081,.018,'#251428');
  box('glow',1.795,2.798,.078,.027,.015,.024,'#dc9e55');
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
}

export function makeAlumni(W){
  let seed=5525;
  const r=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
  grille(W.art);
  makeAssembly(W,r);
  lectern(W,r);
}

// Across the court the actual screen and LED strip stay on. Draw the
// visible faces around them in one batch, without a second light volume.
export function makeFarAlumni({buf,lin,panel,plane}){
  const b=buf('plain'),face=[0,0,1],down=[0,-1,0];
  const front=(x,y,z,w,h,c,a=0)=>panel('plain',x,y,z,w,h,a,c);
  const strip=(x,y,z,w,u,h,r,c,shade)=>b.quad([x-w,y,z],[x+w,y,z],[u+r,h,z],[u-r,h,z],
    face,unit,lin(c),undefined,shade);
  const folds=(y,z,w,h,n,c)=>{
    const r=w/(2*n),hem=i=>(2*i-n)*r+.013*Math.sin(i*1.7);
    for(let i=0;i<n;i++){
      const a=hem(i),v=hem(i+1);
      strip((a+v)/2,y,z,(v-a)/2,(2*i+1-n)*r,y+h,r,c,[.13,.66,.99,.19]);
    }
  };
  const soffit=(x,y,z,w,d,c)=>b.quad([x-w,y,z],[x+w,y,z],[x+w,y,z+d],[x-w,y,z+d],
    down,unit,lin(c),undefined,[.7,.7,1,1]);
  plane('plain',0,1.092,14.95,16.94,4.29,'#54354a');
  front(0,1.058,17.144,16.98,.033,'#a87990');
  front(0,.95,12.98,10.39,4.22,dark);
  front(0,4.98,15.147,16.88,.943,dark);
  front(0,5.81,15.56,17,.782,dark);
  front(0,6.621,18.391,17,1.014,'#a9a78e');
  soffit(0,6.621,15.367,8.5,3.024,'#a9a78e');
  for(let i=-6;i<=6;i++)soffit(i*1.308,6.612,15.37,.003,3.02,'#736c61');
  soffit(.37,6.59,15.88,.815,2.02,'#0a111c');
  soffit(0,6.589,15.56,8.4,.32,'#962e2d');
  folds(0,17.11,16.9,1.067,100,'#69203a');
  folds(4.743,15.282,16.89,.898,76,'#243638');
  folds(5.59,15.389,16.88,.29,32,'#2d1622');
  for(let i=-6;i<=6;i++)front((i-.38)*1.06,4.703,15.115,.108,.124,'#171622');
  for(const d of sides){
    front(d*8.45,0,14.98,4.32,1.09,'#1f1322',d*pi/2);
    front(d*8.434,1.026,14.484,2.98,5.56,'#d9bd88',d*pi/2);
    front(d*8.26,1.026,14.484,2.98,5.56,'#dcc08c',-d*pi/2);
    front(d*6.903,1.026,13.279,3.217,5.565,'#76634d');
    front(d*6.116,1.036,13.402,1.997,5.414,'#121a1c');
    front(d*8.5,5.81,15.39,.34,.782,dark,d*pi/2);
    front(d*8.5,6.621,16.879,3.024,1.014,'#a9a78e',d*pi/2);
    for(let j=0;j<3;j++){
      const x=d*(5.745+j*.989),u=x+.117*d;
      for(const i of [-1,0,1])strip(u+.147*i,2.14,14.16,.076,x+i*.36,5.898,.182,'#281c2a',[.28,.9,1,.37]);
      strip(u,1.092,14.24,.253,u,2.16,.22,'#211525',[.38,.8,.7,.35]);
      front(u,2.087,14.325,.574,.065,'#7c5d3b');
    }
    const x=d*4.35;
    b.quad([x-.42,1.097,17.043],[x+.42,1.097,17.043],[x+.42,1.46,16.764],[x-.42,1.46,16.764],
      [0,.61,.79],unit,lin('#363848'));
    for(const s of sides){
      const u=x+.42*s;
      b.quad([u,1.097,16.374],[u,1.097,17.043],[u,1.46,16.764],[u,1.46,16.374],
        [s,0,0],unit,lin('#1a1d28'));
    }
    front(d*4.181,1.094,15.341,.655,.625,'#330e27',d*pi/2);
    front(d*4.043,1.092,14.754,.463,.466,'#291627',d*pi/2);
    front(6.738+d*.283,1.092,15.48,.401,1.08,'#815347',d*pi/2);
    strip(6.738+d*.19,2.15,15.48,.01,6.738+d*.141,2.514,.012,inkMetal);
  }
  // Namecards, water and dark chair backs break the table silhouette.
  folds(1.092,15.69,8.37,.607,32,'#571932');
  front(0,1.686,15.693,8.411,.033,'#c89ab2');
  for(let i=-5;i<=5;i++){
    const x=i*.756;
    front(x,1.092,14.6,.526,.74,'#352032');
    front(x,1.719,15.613,.266,.103,'#ffdee2');
    front(x-.205,1.719,15.495,.069,.186,'#d2d8e0');
    strip(x+.221,1.719,15.43,.012,x+.161,2.031,.015,inkMetal);
  }
  // Keep every pot. Three pointed blades at different depths form each
  // fan, including in the long view from a sideline.
  for(let i=0;i<23;i++){
    const x=potX(i);
    strip(x,1.092,16.742,.07,x,1.188,.1,'#684038');
    for(const j of [-1,0,1]){
      const h=1.637-.071*Math.abs(j)+.043*Math.cos(i*1.8+j),z=16.794+.051*j;
      b.quad([x,1.181,z],[x+.092*j+.064,1.38,z],[x+.19*j+.035*Math.sin(i*2+j),h,z],
        [x+.092*j-.064,1.38,z],face,unit,lin((j+i)%2?'#2a6631':'#5d8031'),undefined,[.07,.24,1,.63]);
    }
  }
  front(6.738,1.092,15.68,.566,1.08,'#815347');
  front(6.738,2.093,15.764,.75,.131,'#70494b');
  strip(6.738,1.955,15.831,.223,6.738,2.281,.407,'#568333',[.14,.46,1,.57]);
  for(let j=0;j<13;j++){
    const x=6.738+.258*Math.sin(j*2.4),y=2.145+.107*Math.cos(j*2.4),z=15.93+.005*j;
    b.quad([x,y-.081,z],[x+.102,y,z],[x,y+.075,z],[x-.098,y,z],
      face,unit,lin(['#de2978','#ffa041','#da4947'][j%3]),undefined,[.49,.84,1,.75]);
  }
}
