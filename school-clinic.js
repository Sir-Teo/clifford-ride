// The two-bed end of the school clinic follows the unoccupied view in
// the facilities gallery. The reverse is an estimate. All units in metres.
import {ink,trim,pearl,steel,pi} from './school-fittings.js';

export const clinicViews=[
  [-1.433,1.32,4.473,9,-9,48,{turn:-8,widen:.19}],[1.39,1.442,2.63,312,-19,58],
  [-1.233,1.19,1.52,359,-12,55],[-1.96,1.59,.591,152,-15,67],[-.271,1.424,3.755,312,-20,58]
];

const silver='#adb1b3',glaze='#e9eeef';
function linen(W,x,y,z,w,h,d,seed,c){
  // Round the corners of the pillow and pinch its edges into a seam.
  // A folded quilt has a thicker profile with longer horizontal creases.
  const {buf,lin,V}=W,b=buf('plain'),tint=lin(c),n=W.compact?12:20;
  const p=(a,t)=>{
    const u=Math.cos(t)*Math.cos(a),v=Math.cos(t)*Math.sin(a),r=Math.sin(t);
    const soft=(s,p=.39)=>Math.sign(s)*Math.abs(s)**p;
    const fold=.016*Math.sin(a*9+seed)*Math.sin(3*t)*Math.cos(4*t+seed);
    const X=x+w*soft(u)/2,Z=z+d*soft(v)/2;
    const Y=y+h*(.5+soft(r,.64)/2)+fold;
    return V(X,Y,Z);
  };
  const uv=[[0,0],[1,0],[1,1],[0,1]];
  for(let i=0;i<n;i++)for(let j=-5;j<5;j++){
    const a=i*2*pi/n,t=j*pi/10;
    const q=[p(a,t),p(a,t+pi/10),p(a+2*pi/n,t+pi/10),p(a+2*pi/n,t)];
    const norm=q[2].clone().sub(q[0]).cross(q[3].clone().sub(q[1])).normalize();
    b.quad(...q.map(a=>a.toArray()),norm.toArray(),uv,tint,undefined,[.94,.98,1,.95]);
  }
}
// A continuous drape, in lieu of a row of cuboids. Vary the amount gathered
// at the tie and spread the folds again just above the sill.
function drapes({buf,V,lin,compact},s){
  const b=buf('plain'),n=compact?28:50;
  const p=(u,t)=>{
    const y=.61+2.36*t,fold=2*pi*(5.7*u+.13*Math.sin(6*t+u));
    const gather=1-.28*Math.exp(-((t-.57)**2)/.014);
    const x=-2.516+.047*Math.cos(fold)*gather+.07*(1-t)**4;
    return V(x,y+.018*Math.sin(28*u)*(1-t),1.83+s*(1.51-.527*u*gather));
  };
  for(let i=0;i<n;i++)for(let j=0;j<10;j++){
    const q=[p(i/n,j/10),p(i/n,(j+1)/10),p((i+1)/n,(j+1)/10),p((i+1)/n,j/10)];
    const norm=q[2].clone().sub(q[0]).cross(q[3].clone().sub(q[1])).normalize();
    if(norm.x<0)norm.negate();
    const v=.73+.25*Math.cos(36*i/n);
    b.quad(...q.map(a=>a.toArray()),norm.toArray(),[[0,0],[1,0],[1,1],[0,1]],lin('#b8c8d5'),undefined,[v,v,v+.03,v+.03]);
  }
}

export function makeClinic(W){
  const {box,cyl,plane,panel,art,beam,V}=W;
  const b=(...a)=>box('plain',...a);
  const hardware=(...a)=>box('metal',...a);
  const rod=(x,y,z,r,h,c=silver)=>cyl('metal',x,y,z,r,h,c,10);
  let floor;
  art('linoleum',512,512,(g,w,h)=>{
    floor=g;
    g.scale(w/5.4,h/5.4);g.translate(2.7,0);
    g.fillStyle='#a9aaa4';g.fillRect(-2.7,0,5.4,5.4);
    for(let i=0;i<12;i++)for(let j=0;j<12;j++){
      g.fillStyle=['#edece5','#e9e8e2','#e6e7e0'][(i*5+j*7)%3];
      g.fillRect(-2.7+i*.45+.004,j*.45+.004,.443,.443);
    }
    const grad=g.createLinearGradient(-2.7,0,2.7,0);
    grad.addColorStop(0,'#feffff88');grad.addColorStop(1,'#38342c55');
    g.fillStyle=grad;g.fillRect(-2.7,0,5.4,5.4);
    g.fillStyle='#3435325c';g.shadowBlur=19;g.shadowColor='#403b38b0';
  });
  plane('linoleum',0,0,2.7,5.4,5.4);
  const shade=(x,z,w,d)=>floor.fillRect(x-w/2,z-d/2,w,d);
  // A shallow wash of window light across the wall behind the headboards.
  art('wash',512,256,(g,w,h)=>{
    const grad=g.createLinearGradient(0,0,w,h/3);
    grad.addColorStop(0,'#f3f5f5');grad.addColorStop(.58,'#d9dcdc');grad.addColorStop(1,'#bdc0bd');
    g.fillStyle=grad;g.fillRect(0,0,w,h);
    for(const x of [-1.937,-.247]){
      const X=(x+2.7)*w/5.4;
      const shade=g.createRadialGradient(X,212,0,X,212,81);
      shade.addColorStop(0,'#4e484074');shade.addColorStop(1,'#4e484000');
      g.fillStyle=shade;g.fillRect(0,110,w,h);
    }
  });
  panel('wash',0,0,.001,5.414,3.2);
  b(.516,.391,.013,.087,.089,.023,'#d7d7cc');
  for(const u of [-1,1])b(.516+u*.015,.434,.024,.005,.018,.006,ink,0,0,-.42*u);
  b(0,0,-.066,5.41,3.2,.132,glaze);
  b(0,0,5.466,5.41,3.2,.132,glaze);
  b(0,3.186,2.7,5.405,.11,5.42,pearl);
  for(const s of [-1,1]){
    b(s*2.769,0,2.7,.138,3.193,5.416,glaze);
    b(s*2.686,0,2.7,.029,.135,5.406,'#bbbcb6');
    b(0,0,s<0?.016:5.384,5.395,.135,.032,'#bcbcb6');
    b(s*.975,3.12,2.681,.258,.066,1.23,steel);
    box('glow',s*.975,3.09,2.681,.202,.031,1.191,pearl);
  }
  // Four tall panes, small push-out lower casements and gathered curtains.
  art('frost',128,256,(g,w,h)=>{
    const grad=g.createLinearGradient(0,0,0,h);
    grad.addColorStop(0,'#cfddf2');grad.addColorStop(.6,'#f8f9ff');grad.addColorStop(1,'#eef1e2');
    g.fillStyle=grad;g.fillRect(0,0,w,h);
  },true);
  panel('frost',-2.649,.806,1.83,2.707,1.986,pi/2);
  for(let i=0;i<=4;i++){
    const z=.482+i*.674;
    hardware(-2.611,.768,z,.066,2.074,.048,steel);
    if(i<4){
      hardware(-2.589,.89,z+.34,.026,.036,.088,'#918a80');
      beam('metal',V(-2.585,.896,z+.34),V(-2.575,.982,z+.388),.018,.017,steel);
    }
  }
  for(const y of [.783,1.821,2.801])hardware(-2.597,y,1.833,.098,.054,2.772,silver);
  b(-2.58,.737,1.836,.24,.045,2.882,trim);
  for(const s of [-1,1]){
    drapes(W,s);
    b(-2.463,1.904,1.83+s*1.32,.059,.065,.411,'#98adbd');
  }
  // The fabric shows long, shallow creases and a stitched edge.
  art('sheet',384,512,(g,w,h)=>{
    g.fillStyle='#ecebe7';g.fillRect(0,0,w,h);
    for(let k=0;k<56;k++){
      const x=k%2?w:0,y=k*137%h,d=(k%2?-1:1)*(23+.15*(k*71%w));
      g.beginPath();g.moveTo(x,y);
      g.quadraticCurveTo(x+d*.34,y-6,x+d,y+Math.sin(k)*16);
      g.strokeStyle=k%3?'#c7c9c627':'#ffffffe0';g.lineWidth=1+k%4;g.stroke();
    }
    const edge=g.createLinearGradient(0,0,0,h);
    edge.addColorStop(0,'#80787055');edge.addColorStop(.37,'#9a98902b');edge.addColorStop(.42,'#fffffc24');
    edge.addColorStop(.98,'#ffffff1f');edge.addColorStop(1,'#6863553f');
    g.fillStyle=edge;g.fillRect(0,0,w,h);
    g.strokeStyle='#d8d5d0';g.lineWidth=2;g.strokeRect(4,4,w-8,h-8);
  });
  const bed=(x,seed)=>{
    shade(x,1.296,.934,2.003);
    b(x,.465,1.255,.957,.094,1.994,'#929898');
    for(const s of [-1,1]){
      hardware(x+s*.464,.451,1.264,.032,.019,1.991,'#666d6f');
      b(x+s*.477,.643,1.255,.019,.027,1.984,'#c5c6be');
      // The edge of each fitted sheet lies over the rounded mattress.
      const B=W.buf('sheet');
      for(let k=0;k<12;k++){
        const p=(j,top)=>[x+s*(top?.487:.494+.005*Math.sin(j*1.84)),
          top?.697:.635+.012*Math.cos(j*3+seed),.258+j*.1663];
        const u=k/12,v=(k+1)/12;
        B.quad(p(k,false),p(k+1,false),p(k+1,true),p(k,true),[s,0,0],
          [[u,.05],[v,.05],[v,.1],[u,.1]],W.lin(pearl),undefined,[.71,.71,1,1]);
      }
    }
    b(x,.551,1.255,.968,.118,1.986,'#e6e6e4');
    b(x,.669,1.256,.976,.027,1.997,pearl);
    for(const s of [-1,1]){
      const z=1.255+s*1.024;
      for(const a of [-1,1]){
        rod(x+a*.49,0,z,.017,1.072);
        rod(x+a*.49,.014,z,.022,.046,ink);
        rod(x+a*.49,1.049,z,.024,.042);
        cyl('metal',x+a*.49,1.079,z,.023,.016,pearl,10,.014);
        rod(x+a*.49,1.036,z,.017,.012,'#68747b');
        rod(x+a*.49,.914,z,.022,.057,'#7e888b');
        hardware(x+a*.49,.931,z+s*.022,.009,.009,.01,'#383e43');
        hardware(x+a*.467,.799,z,.038,.028,.039,'#373b3b');
        hardware(x+a*.442,.789,z,.017,.048,.023,ink);
        rod(x+a*.49,.058,z,.019,.014,silver);
        rod(x+a*.49,.511,z,.026,.065);
      }
      hardware(x,.934,z,.988,.028,.023,silver);
      for(let i=-2;i<=2;i++)rod(x+.167*i,.544,z,.009,.395);
    }
    linen(W,x,.693,.633,.837,.147,.624,seed,'#e4e6e6');
    linen(W,x,.811,.544,.779,.162,.468,seed+.81,'#f7f6f3');
    plane('sheet',x,.697,1.256,.976,1.997);
    for(let k=0;k<3;k++){
      const z=.229;
      hardware(x+(k-1)*.286,.934,z+.013,.016,.028,.012,'#727b7d');
    }
    for(const s of [-1,1]){
      rod(x+s*.482,.829,2.279,.022,.056,ink);
      b(x+s*.475,.513,1.254,.034,.028,2.04,'#87898d');
    }
  };
  bed(-1.937,2);bed(-.247,5.2);
  // Steel drawers between the two bedsteads, pull on each drawer.
  shade(-1.08,.422,.56,.485);
  hardware(-1.08,.08,.422,.526,.759,.481,silver);
  for(let i=0;i<3;i++){
    hardware(-1.08,.112+i*.238,.67,.495,.222,.028,'#c8cbcc');
    hardware(-1.08,.276+i*.238,.704,.145,.025,.029,'#6a7278');
    hardware(-1.08,.292+i*.238,.718,.145,.009,.008,pearl);
    for(const a of [-1,1])hardware(-1.08+a*.066,.26+i*.238,.692,.021,.045,.027,steel);
  }
  hardware(-1.08,.827,.423,.575,.031,.509,trim);
  linen(W,-1.083,.863,.44,.253,.066,.153,.71,'#dbac78');
  b(-1.931,.007,1.875,.595,.335,.401,'#ad865f');
  b(-1.931,.342,1.875,.122,.004,.401,'#dbb692');
  b(-1.931,.021,2.077,.122,.323,.004,'#c6a383');
  for(let j=0;j<3;j++)b(-2.121,.082+j*.022,2.08,.129,.008,.003,'#7d654a');
  for(let i=0;i<3;i++){
    const y=.698+.045*i,x=-2.127+.004*i,z=1.882+.011*i;
    b(x,y,z,.237,.045,.181,['#80a38b','#eb8f64',pearl][i]);
    b(x-.015,y+.008,z+.092,.187,.029,.003,'#f7f5e6');
    for(let j=0;j<3;j++)b(x-.069+j*.051,y+.012,z+.094,.038,.013,.003,steel);
  }
  // A pale yellow couch and folded blanket on the opposite wall.
  shade(2.107,1.413,.831,1.93);
  b(2.112,.063,1.41,.863,.352,1.939,'#d6c887');
  b(2.518,.221,1.41,.186,.694,1.93,'#dcca91');
  for(const s of [-1,1])b(2.123,.306,1.41+s*.954,.801,.268,.118,'#d2bd7b');
  linen(W,2.066,.417,1.43,.736,.195,1.711,1.7,'#e4d99c');
  linen(W,2.063,.582,.841,.585,.16,.587,3.7,'#d9d78e');
  // Armchair with a cloth draped over the back. The other chair swivels.
  for(const [x,z,swivel] of [[-.56,2.988,false],[-2.098,3.076,true]]){
    const chair=swivel?'#425776':'#ced5e0';
    shade(x,z,.488,.471);
    b(x,.397,z,.479,.048,.437,ink);
    linen(W,x,.427,z,.5,.079,.47,2.82,chair);
    box('plain',x,.451,z-.199,.49,.476,.081,chair,0,-.153);
    if(!swivel){
      linen(W,x,.545,z-.161,.477,.411,.094,3,pearl);
      // The cloth seen on the visitor chair hangs in loose folds.
      const p=(i,j)=>[x-.23+.46*i/34,.519+.414*j/4+.009*Math.sin(i)*(1-j/4),
        z-.096-.022*Math.cos(i*1.135)+.007*Math.sin(2*j)];
      for(let i=0;i<34;i++)for(let j=0;j<4;j++){
        const n=(i+.5)*1.135,u=i/34,v=(i+1)/34,r=j/4,t=(j+1)/4;
        W.buf('sheet').quad(p(i,j),p(i+1,j),p(i+1,j+1),p(i,j+1),
          [-.42*Math.sin(n),0,.9],[[u,r],[v,r],[v,t],[u,t]],W.lin(pearl));
      }
    }else linen(W,x,.656,z-.242,.502,.317,.133,4,chair);
    for(const s of [-1,1]){
      b(x+s*.245,.661,z,.058,.039,.344,swivel?ink:'#784e46');
      for(const k of [-1,1])rod(x+s*.24,swivel?.418:.011,z+k*.149,.016,swivel?.249:.667,ink);
    }
    if(swivel){
      rod(x,.07,z,.045,.355,ink);
      for(let j=0;j<5;j++){
        const a=j*2*pi/5,X=x+Math.sin(a)*.3,Z=z+Math.cos(a)*.3;
        beam('metal',V(x,.133,z),V(X,.082,Z),.039,.055,ink);
        rod(X,.008,Z,.033,.071,ink);
      }
    }
  }
  shade(.083,2.59,.253,.252);
  cyl('plain',.083,.01,2.59,.095,.305,'#80848b',12,.13);
  cyl('plain',.083,.297,2.59,.137,.049,ink);
  // Wall and door on the reverse are inferred.
  b(1.211,0,5.35,1.097,2.32,.091,steel);
  b(1.211,.036,5.271,.97,2.208,.081,'#83aaa5');
  b(1.211,1.33,5.217,.621,.611,.059,'#bcc9c4');
  hardware(.867,.978,5.193,.18,.048,.067,steel);
}
