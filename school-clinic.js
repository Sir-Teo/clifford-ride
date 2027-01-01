// The two-bed end of the school clinic follows the unoccupied view in
// the facilities gallery. The reverse is an estimate. All units in metres.
import {eyeChart,firstAid,switches} from './school-room-fittings.js';
import {ink,trim,pearl,steel,pi} from './school-fittings.js';

export const clinicViews=[
  [-1.433,1.32,4.473,9,-9,48,{turn:-8,widen:.19}],[1.39,1.442,2.63,312,-19,58],
  [-1.233,1.19,1.52,359,-12,55],[-1.96,1.59,.591,152,-15,67],[-.271,1.424,3.755,312,-20,58]
];

const silver='#adb1b3',glaze='#e9eeef';
const sill=5.4,door=1.41,half=.85,head=2.41;
export function clinicExit(x,z){
  // Keep to the narrow slot between the two chairs until clear of
  // their feet. Approach the threshold squarely from either corner.
  if(x< -.68&&z<3.59){
    if(x< -2.12&&z>3.3)return [x,3.87];
    if(x< -1.41&&z<3.22)return [-1.29,z];
    if(x> -.99)return [-1.15,z];
    return z<2.57?[-1.153,2.74]:[-1.29,3.94];
  }
  if(z<2.68)return [Math.min(1.24,Math.max(.84,x)),3.4];
  if(z>4.92&&Math.abs(x-door)>.54)return [x,4.69];
  if(Math.abs(x-door)>.41)return [door,Math.min(4.74,z+.96)];
}
function linen(W,x,y,z,w,h,d,seed,c){
  // Round the corners of the pillow and pinch its edges into a seam.
  // A folded quilt has a thicker profile with longer horizontal creases.
  const b=W.buf('plain'),tint=W.lin(c),n=W.compact||h<.07?12:20;
  const soft=(s,p)=>Math.sign(s)*Math.abs(s)**p;
  // Share the rings and let the gathers fade into a single smooth
  // pole at either end. The centre of a folded pillow stays flat.
  const bottom=b.v(x,y,z,0,-1,0,0,0,...tint),top=b.v(x,y+h,z,0,1,0,0,0,...tint);
  const base=b.nv;
  for(let j=-3;j<=3;j++)for(let i=0;i<n;i++){
    const a=i*2*pi/n,t=j*pi/8;
    const u=Math.cos(t)*Math.cos(a),v=Math.cos(t)*Math.sin(a),r=Math.sin(t);
    const fold=.012*Math.sin(a*9+seed)*Math.sin(3*t)*Math.cos(4*t+seed)*Math.cos(t);
    const X=x+w*soft(u,.39)/2,Z=z+d*soft(v,.39)/2;
    const Y=y+h*(.5+soft(r,.64)/2)+fold;
    const normal=W.V(soft(u,1.61)/w,soft(r,1.36)/h,soft(v,1.61)/d).normalize();
    const k=b.v(X,Y,Z,normal.x,normal.y,normal.z,0,0,...tint);
    const next=base+(j+3)*n+(i+1)%n;
    if(j===-3)b.tri(bottom,k,next);
    else b.tri(k-n,k,next,k-n,next,next-n);
    if(j===3)b.tri(top,next,k);
  }
}
// A continuous drape, in lieu of a row of cuboids. Vary the amount gathered
// at the tie and spread the folds again just above the sill.
function drapes({buf,V,lin,compact},s){
  const b=buf('plain'),n=compact?28:50;
  const p=(u,t)=>{
    const y=.61+2.36*t,fold=2*pi*(5.7*u+.13*Math.sin(6*t+u));
    const gather=1-.28*Math.exp(-((t-.57)**2)/.014);
    const x=-2.494+.046*Math.cos(fold)*gather+.073*(1-t)**4;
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
  // The gallery stops at the couch. These clinic fittings are inferred.
  eyeChart(W,2.699,1.16,3.72,-Math.PI/2);
  firstAid(W,-1.1,1.3,5.4,Math.PI);
  switches(W,.29,5.4,Math.PI,2);
  const {box,cyl,plane,panel,art,beam,V}=W;
  const b=(...a)=>box('plain',...a);
  const hardware=(...a)=>box('metal',...a);
  const rod=(x,y,z,r,h,c=silver,caps=3)=>cyl('metal',x,y,z,r,h,c,8,r,caps);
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
  for(const [x,y,z,s] of [[.516,.391,.013,1],[-.182,.192,sill-.013,-1]]){
    b(x,y,z,.087,.089,.023,'#d7d7cc');
    for(const u of [-1,1])b(x+u*.015,y+.043,z+s*.011,.005,.018,.006,ink,0,0,-.42*u);
  }
  b(0,0,-.066,5.41,3.2,.132,glaze);
  b(0,0,.016,5.395,.135,.032,'#bcbcb6');
  b(-2.37,.135,.042,.638,3.051,.082,'#dee3e6');
  // The burgundy inner lining stops where the passage frame takes over.
  const frame='#743337';
  for(const s of [-1,1]){
    const jamb=door+s*half,length=2.705-s*jamb-.074,X=jamb+s*(length/2+.074);
    b(X,0,5.466,length,3.2,.132,glaze);
    b(X,0,5.384,length,.135,.032,'#bcbcb6');
    b(jamb+s*.037,0,5.447,.074,head,.17,frame);
  }
  b(door,head+.079,5.466,2*half+.148,3.121-head,.132,glaze);
  b(door,head,5.447,2*half+.148,.079,.17,frame);
  plane('metal',door,.002,sill+.066,2*half,.132,silver);
  b(0,3.186,2.7,5.405,.11,5.42,pearl);
  for(const s of [-1,1]){
    b(s*2.769,0,2.7,.138,3.193,5.416,glaze);
    b(s*2.686,0,2.7,.029,.135,5.406,'#bbbcb6');
    // Suspended warm-white fittings seen elsewhere on this campus.
    for(const z of [2.21,3.15])hardware(s*.975,2.946,z,.012,.241,.012,steel);
    b(s*.975,2.89,2.681,.258,.066,1.23,trim);
    box('glow',s*.975,2.879,2.681,.202,.012,1.191,'#fffbea');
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
      for(const y of [.841,1.876]){
        hardware(-2.584,y,z+.34,.026,.036,.088,'#918a80');
        beam('metal',V(-2.582,y+.022,z+.34),V(-2.566,y+.102,z+.419),.018,.017,steel,true);
      }
    }
  }
  for(const y of [.783,1.821,2.801])hardware(-2.597,y,1.833,.098,.054,2.772,silver);
  b(-2.602,.737,1.836,.191,.045,2.882,trim);
  hardware(-2.494,2.962,1.83,.05,.041,3.14,silver);
  for(const s of [-1,1]){
    hardware(-2.594,2.958,1.83+s*1.507,.212,.044,.039,steel);
    drapes(W,s);
    b(-2.469,1.904,1.83+s*1.32,.059,.065,.411,'#98adbd');
  }
  // The fabric shows long, shallow creases and a stitched edge.
  art('sheet',384,512,(g,w,h)=>{
    g.fillStyle='#e1e5ec';g.fillRect(0,0,w,h);
    for(let k=0;k<56;k++){
      const x=k%2?w:0,y=k*137%h,d=(k%2?-1:1)*(23+.15*(k*71%w));
      g.beginPath();g.moveTo(x,y);
      g.quadraticCurveTo(x+d*.34,y-6,x+d,y+Math.sin(k)*16);
      g.strokeStyle=k%3?'#98a2b15c':'#ffffffe0';g.lineWidth=1+k%4;g.stroke();
    }
    const edge=g.createLinearGradient(0,0,0,h);
    edge.addColorStop(0,'#80787070');edge.addColorStop(.32,'#6d748244');edge.addColorStop(.42,'#fffffc12');
    edge.addColorStop(.98,'#ffffff1f');edge.addColorStop(1,'#6863553f');
    g.fillStyle=edge;g.fillRect(0,0,w,h);
    g.strokeStyle='#d8d5d0';g.lineWidth=2;g.strokeRect(4,4,w-8,h-8);
  });
  // The dark knobs flare towards the mattress. A short square stem
  // joins each paddle to its post, with both ends inside the fittings.
  function clamp(x,z,s){
    beam('metal',V(x,.813,z),V(x+s*.034,.813,z),.013,.014,'#373b3b',true);
    const mesh=W.buf('metal'),colour=W.lin(ink),uv=[[0,0],[1,0],[1,1],[0,1]];
    const p=(i,u,v)=>[x+s*(.032+.025*i),.813+u*(.009+.016*i),z+.012*v];
    for(const t of [-1,1]){
      mesh.quad(p(0,-1,t),p(1,-1,t),p(1,1,t),p(0,1,t),[0,0,t],uv,colour);
      mesh.quad(p(0,t,-1),p(1,t,-1),p(1,t,1),p(0,t,1),[-s*.539,t*.842,0],uv,colour);
    }
    for(const i of [0,1])mesh.quad(p(i,-1,-1),p(i,1,-1),p(i,1,1),p(i,-1,1),[i?s:-s,0,0],uv,colour);
  }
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
        rod(x+a*.49,0,z,.017,1.072,silver,0);
        rod(x+a*.49,0,z,.022,.06,ink,2);
        rod(x+a*.49,1.049,z,.024,.031,silver,1);
        cyl('metal',x+a*.49,1.079,z,.024,.016,pearl,8,.014,2);
        rod(x+a*.49,1.036,z,.018,.012,'#68747b',0);
        rod(x+a*.49,.914,z,.022,.057,'#7e888b');
        hardware(x+a*.49,.931,z+s*.022,.009,.009,.01,'#383e43');
        clamp(x+a*.49,z,-a);
        rod(x+a*.49,.058,z,.019,.014,silver,2); // lower cap inside the rubber foot
        rod(x+a*.49,.511,z,.026,.065);
      }
      beam('metal',V(x-.49,.948,z),V(x+.49,.948,z),.023,.028,silver,true);
      if(s<0)for(let i=-2;i<=2;i++)rod(x+.167*i,.544,z,.009,.395,silver,0);
      else{
        // One central upright on the footboard, a low stretcher and
        // flat hooks on the facing side of the mattress rail.
        hardware(x,.168,z+.009,.974,.022,.021,silver);
        hardware(x,.531,z+.017,.962,.027,.04,steel);
        rod(x,.548,z,.012,.397,silver,0);
        hardware(x,.48,z+.022,.041,.077,.021,'#758082');
      }
    }
    const left=x< -1;
    linen(W,x,.693,.633,.837,left?.191:.13,.624,seed,'#d3d8e0');
    linen(W,x,left?.867:.804,left?.577:.624,left?.875:.824,.162,.541,seed+.81,'#e2e7eb');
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
  hardware(-1.08,0,.422,.479,.082,.43,'#727982');
  hardware(-1.08,.08,.422,.526,.759,.481,silver);
  // The shallow top drawer has a centred pull. The pale label is
  // just below the second break, near the left edge of the bottom drawer.
  for(const [y,h] of [[.112,.279],[.407,.279],[.702,.108]]){
    const u=y+h/2;
    hardware(-1.08,y,.67,.495,h,.028,'#c8cbcc');
    hardware(-1.08,u,.704,.145,.025,.029,'#6a7278');
    panel('plain',-1.08,u+.016,.719,.145,.009,0,pearl);
    for(const a of [-1,1])hardware(-1.08+a*.066,u-.016,.692,.021,.045,.027,steel);
  }
  panel('plain',-1.25,.335,.685,.065,.043,0,pearl);
  hardware(-1.08,.827,.423,.575,.031,.509,trim);
  linen(W,-1.083,.863,.44,.253,.066,.153,.71,'#dbac78');
  // Two stacked cartons below the window bed, coloured packets above.
  shade(-1.931,1.875,.597,.416);
  for(let i=0;i<2;i++){
    const y=.002+.194*i,x=-1.931+i*.016;
    b(x,y,1.875,.595,.191,.401,i?'#af8967':'#a8805d');
    panel('plain',x,y+.002,2.077,.099,.189,0,'#c6a383');
    plane('plain',x,y+.192,1.875,.098,.399,'#dbb692');
  }
  for(let j=0;j<3;j++)b(-2.121,.082+j*.022,2.08,.129,.008,.003,'#7d654a');
  for(let i=0;i<5;i++){
    const y=.698+.031*i,x=-2.127+.004*i,z=1.882+.006*i;
    b(x,y,z,.237,.03,.181,i?'#e1845f':'#72a18b');
    panel('plain',x-.031,y+.005,z+.092,.164,.022,0,pearl);
    panel('plain',x-.073,y+.009,z+.093,.067,.012,0,steel);
    plane('plain',x,y+.0305,z,.235,.178,pearl);
  }
  // A pale yellow couch and folded blanket on the opposite wall.
  shade(2.107,1.413,.831,1.93);
  b(2.112,.063,1.41,.863,.352,1.939,'#d6c887');
  b(2.518,.221,1.41,.186,.694,1.93,'#dcca91');
  for(const s of [-1,1]){
    b(2.123,.306,1.41+s*.954,.801,.268,.118,'#d2bd7b');
    for(const x of [1.746,2.443])b(x,.004,1.41+s*.917,.077,.061,.073,'#786853');
  }
  linen(W,2.066,.417,1.43,.736,.195,1.711,1.7,'#e4d99c');
  // The photo crops this small blue, yellow and white stack.
  for(const [i,c] of ['#ddbe8e','#afc6d8','#e5d766',pearl].entries()){
    const x=2.048+.014*(i%2),y=.602+.045*i;
    linen(W,x,y,.881,.545,.055,.491,3.7+i,c);
    if(i===3)for(const offset of [-.156,.087]){
      plane('plain',x+offset,y+.056,.881,.083,.372,'#e7db78');
    }
  }
  // Armchair with a cloth draped over the back. The other chair swivels.
  for(const [x,z,swivel] of [[-.56,2.988,false],[-2.098,3.076,true]]){
    const chair=swivel?'#425776':'#ced5e0';
    shade(x,z,.488,.471);
    b(x,.397,z,.479,.048,.437,ink);
    linen(W,x,.427,z,.5,.079,.47,2.82,chair);
    box('plain',x,.451,z-.199,.49,.476,.081,chair,0,-.153);
    if(!swivel){
      linen(W,x,.545,z-.176,.477,.411,.091,3,pearl);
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
  cyl('plain',.083,.01,2.59,.095,.305,'#80848b',12,.13,0);
  cyl('plain',.083,.262,2.59,.145,.089,'#252934',12,.134,0);
  cyl('plain',.083,.342,2.59,.137,.018,'#171923',12,.125,2);
}
