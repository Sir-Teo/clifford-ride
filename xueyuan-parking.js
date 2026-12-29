// Two parallel spaces south of 十六街. Positive Z faces Gate 5.
// All dimensions are estimates from the May 2017 street photographs.
import * as T from './lib/three.module.min.js';

export const pickupAxles={half:.721,front:1.467,rear:-1.432};
export const hatchAxles={half:.706,front:1.258,rear:-1.272};

function coachwork(add,axles,r){
  const box=(m,x,y,z,w,h,d,rx=0,rz=0)=>add(new T.BoxGeometry(w,h,d)
    .rotateX(rx).rotateZ(rz).translate(x,y,z),m);
  const rod=(m,a,b,w,d=w)=>{
    const v=new T.Vector3(...a),u=new T.Vector3(...b);
    const q=new T.Quaternion().setFromUnitVectors(new T.Vector3(0,0,1),u.clone().sub(v).normalize());
    const mid=v.lerp(u,.5);
    add(new T.BoxGeometry(w,d,2*mid.distanceTo(u)).applyQuaternion(q).translate(...mid),m);
  };
  const strip=(m,...pairs)=>{
    const g=new T.BufferGeometry().setFromPoints(pairs.flat().map(p=>new T.Vector3(...p)));
    const ix=[];
    for(let i=0;i<2*pairs.length-2;i+=2)ix.push(i,i+1,i+2,i+2,i+1,i+3);
    g.setIndex(ix);g.computeVertexNormals();add(g,m);
  };
  const across=(m,...rows)=>strip(m,...rows.map(([x,y,z])=>[[-x,y,z],[x,y,z]]));
  const oval=(m,x,y,z,w,h,d)=>add(new T.SphereGeometry(1,12,6).scale(w,h,d).translate(x,y,z),m);
  const slots=(m,s,x,outline)=>{
    const g=new T.ShapeGeometry(new T.Shape(outline.map(([z,y])=>new T.Vector2(-z,y))));
    add(g.rotateY(Math.PI/2).translate(s*x,0,0),m);
  };
  const arch=(z,R)=>Array.from({length:13},(_,j)=>[z+R*Math.cos(j*Math.PI/12),r+R*Math.sin(j*Math.PI/12)]);
  function flank(s,outline,front,rear,h,x){
    const lower=[[front,h]];
    for(const z of [axles.front,axles.rear]){
      const d=r+.046,inner=arch(z,d),outer=arch(z,d+.027);
      lower.push([z+d,h],...inner,[z-d,h]);
      strip('paint',...inner.map(([u,y],j)=>[[s*(x+.028),y,u],[s*x,outer[j][1],outer[j][0]]]));
      strip('rubber',...inner.map(([u,y])=>[[s*(x+.028),y,u],[s*.56,y,u]]));
    }
    slots('paint',s,x,[...outline,...lower,[rear,h]]);
    box('dark',s*(x-.06),h+.035,.01,.104,.07,axles.front-axles.rear-2*r-.08);
  }
  function wheels(s,n){
    for(const z of [axles.front,axles.rear]){
      const a=axles.half,d=r*.608;
      const disc=(m,x,R,w,N=20)=>add(new T.CylinderGeometry(R,R,w,N)
        .rotateZ(Math.PI/2).translate(s*x,r,z),m);
      add.wheels?.(true);
      disc('rubber',a,r,.19,24);
      disc('rubber',a+.088,r*.966,.033,24);
      disc('alloy',a+.104,d,.021);
      disc('dark',a+.116,d-.017,.007);
      disc('brake',a+.121,d*.75,.007);
      for(let j=0;j<n;j++){
        const ang=2*Math.PI*j/n,k=d*.537;
        box('alloy',s*(a+.128),r+k*Math.cos(ang),z+k*Math.sin(ang),.025,d*.863,.046,ang);
      }
      disc('alloy',a+.14,.057,.021,12);
      disc('brake',a+.153,.031,.013,10);
      add.wheels?.(false);
    }
  }
  return {box,rod,strip,across,oval,flank,wheels,slots};
}

export function lemonHatch(add){
  const {box,rod,strip,across,oval,flank,wheels,slots}=coachwork(add,hatchAxles,.291);
  box('dark',0,.419,0,1.206,.431,3.67);
  box('paint',0,.801,-.417,1.586,.28,2.798);
  box('paint',0,.549,-1.803,1.52,.64,.249);
  box('paint',0,.526,1.716,1.539,.541,.339);
  across('paint',[.786,.767,1.954],[.812,.856,1.781],[.825,.963,.982]);
  // Rounded cap, spoiler, dark liftback and high centre stop.
  across('glass',[.802,.961,.98],[.69,1.451,.205],[.632,1.503,.054]);
  across('paint',[.658,1.48,.139],[.687,1.53,-.085],[.696,1.55,-.71],[.689,1.526,-1.45],[.668,1.48,-1.707]);
  across('glass',[.631,1.48,-1.659],[.687,1.214,-1.812],[.719,.957,-1.925]);
  box('paint',0,1.48,-1.641,1.323,.041,.148,.11);
  box('red',0,1.458,-1.712,.449,.024,.028);
  box('dark',0,.954,-1.933,1.238,.044,.05);
  rod('black',[-.05,.968,-1.965],[.36,1.024,-1.921],.023);
  rod('black',[.183,1.001,-1.949],[.533,1.048,-1.924],.016);
  oval('chrome',0,1.02,-1.919,.05,.038,.01);
  oval('gold',.51,1.091,-1.873,.074,.074,.027);
  // Plate recess and folded lower valance with dark triangular insets.
  across('paint',[.718,.941,-1.956],[.686,.699,-1.966],[.568,.689,-1.993],[.536,.443,-1.971]);
  across('paint',[.643,.478,-1.975],[.718,.442,-2.03],[.712,.293,-2.032],[.603,.227,-1.98]);
  box('dark',0,.222,-1.935,1.472,.073,.146);
  box('plate',0,.817,-1.982,.431,.138,.024);
  across('black',[.563,.565,1.978],[.535,.459,1.984],[.631,.317,1.983]);
  for(let i=0;i<4;i++)box('dark',0,.341+i*.057,1.985,1.048,.014,.013);
  box('dark',0,.67,1.941,.976,.185,.081);
  across('alloy',[.518,.643,1.988],[.46,.618,1.989]);
  oval('chrome',0,.689,1.988,.068,.048,.019);
  box('plate',0,.536,1.992,.431,.138,.022);
  box('paint',0,.281,1.929,1.48,.069,.134);
  for(const s of [-1,1]){
    const P=(x,y,z)=>[s*x,y,z];
    wheels(s,9);
    flank(s,[[-1.927,.951],[.978,.951],[1.765,.849],[1.935,.695]],1.935,-1.927,.222,.82);
    box('paint',s*.818,.246,0,.055,.118,1.815);
    // Wrap the side glazing between the belt line and the tapering roof.
    const pane=(z,Y,Z,w=.701)=>[P(.819,.949,z),P(w,Y,Z)];
    strip('glass',pane(-1.44,1.276,-1.445,.765),pane(-1.253,1.458,-1.24),
      pane(-.443,1.485,-.47),pane(.733,1.449,.15),pane(.991,1.024,.947,.801));
    strip('paint',pane(-1.93,1.481,-1.659,.631),pane(-1.44,1.276,-1.445,.765),pane(-1.253,1.458,-1.24));
    rod('black',P(.821,.948,-.448),P(.695,1.507,-.467),.037,.09);
    rod('paint',P(.817,.957,.984),P(.681,1.49,.146),.045,.067);
    strip('paint',[P(.624,1.485,-1.66),P(.763,1.233,-1.468)],
      [P(.691,1.526,-1.45),P(.708,1.451,-1.258)],
      [P(.699,1.55,-.71),P(.704,1.479,-.45)],
      [P(.654,1.48,.145),P(.701,1.449,.153)]);
    strip('paint',[P(.815,.957,.989),P(.803,.978,.973)],[P(.819,.954,-1.472),P(.805,.966,-1.46)]);
    strip('paint',[P(.821,.948,1.002),P(.788,.978,.969)],[P(.82,.851,1.769),P(.792,.864,1.777)],[P(.821,.705,1.935),P(.759,.779,1.957)]);
    rod('paint',P(.827,.898,-1.734),P(.825,.818,.998),.018,.037);
    rod('brake',P(.825,.93,-.44),P(.825,.295,-.459),.006,.009);
    for(const z of [-1.135,-.255])oval('paint',s*.835,.879,z,.026,.025,.093);
    rod('black',P(.805,.973,.659),P(.913,1.025,.598),.049);
    oval('black',s*.917,1.051,.611,.1,.069,.131);
    oval('glass',s*.918,1.047,.512,.083,.046,.019);
    // Corner lamps climb the outside of the rear glass.
    const lens=(x,y,z)=>[P(x-.062,y,z-.02),P(x+.037,y,z+.032)];
    strip('red',lens(.656,1.473,-1.675),lens(.706,1.19,-1.847),lens(.736,.927,-1.946));
    strip('red',[P(.561,.973,-1.971),P(.637,.685,-1.969)],
      [P(.841,1.021,-1.961),P(.833,.699,-1.956)],
      [P(.842,1.008,-1.711),P(.836,.833,-1.771)]);
    box('lamp',s*.696,.843,-1.974,.14,.071,.023);
    strip('dark',[P(.721,.433,-2.034),P(.713,.293,-2.037)],[P(.538,.433,-2.037),P(.639,.293,-2.037)]);
    strip('paint',[P(.686,.69,-1.967),P(.533,.446,-1.978)],[P(.768,.713,-1.951),P(.708,.43,-1.997)],[P(.821,.697,-1.93),P(.823,.423,-1.928)]);
    strip('paint',[P(.711,.442,-2.032),P(.705,.291,-2.032)],[P(.788,.462,-1.992),P(.778,.261,-1.983)],[P(.827,.45,-1.881),P(.824,.23,-1.881)]);
    oval('lamp',s*.629,.719,1.884,.194,.09,.098);
    strip('paint',[P(.537,.611,1.98),P(.635,.275,1.982)],[P(.762,.601,1.946),P(.757,.271,1.938)],[P(.821,.629,1.827),P(.821,.221,1.844)]);
    oval('dark',s*.691,.413,1.953,.07,.069,.021);
    oval('lamp',s*.691,.413,1.97,.042,.042,.013);
    box('paint',s*.776,.494,-1.839,.089,.443,.216);
    slots('paint',s,.826,[[1.933,.662],[1.765,.845],[1.393,.857]]);
  }
}

// A low open bed with corrugated floor, return flanges, inner wheel
// housings and red/white retroreflective tape along the three edges.
export function darkPickup(add){
  const {box,rod,across,strip,oval,flank,wheels}=coachwork(add,pickupAxles,.342);
  box('dark',0,.468,-.033,1.16,.431,4.722);
  box('paint',0,.923,.762,1.664,.329,2.966);
  box('paint',0,.689,-1.596,1.674,.141,1.759);
  box('dark',0,.777,-1.614,1.566,.041,1.639);
  for(let i=-6;i<=6;i++)box('brake',i*.111,.792,-1.619,.046,.019,1.564);
  box('paint',0,.941,-2.456,1.645,.445,.072);
  box('black',0,1.027,-2.503,.293,.079,.025);
  box('brake',0,.461,-2.458,1.674,.155,.134);
  box('plate',0,.652,-2.492,.445,.14,.029);
  for(let j=0;j<9;j++)box(j%2?'red':'white',.166*(j-4),1.123,-2.502,.161,.051,.012);
  box('paint',0,1.193,-.714,1.664,.136,.165);
  box('glass',0,1.405,-.71,1.484,.456,.082);
  box('paint',0,1.659,.084,1.509,.106,1.745,.012);
  across('glass',[.801,1.104,1.485],[.731,1.646,.926]);
  across('paint',[.841,1.15,1.385],[.855,1.112,2.267],[.814,1.047,2.414]);
  box('paint',0,.844,2.313,1.659,.416,.188);
  box('brake',0,.514,2.362,1.707,.218,.184);
  box('black',0,.912,2.415,.898,.258,.033);
  box('plate',0,.652,2.453,.445,.14,.023);
  for(let j=0;j<4;j++)box('alloy',0,.818+j*.061,2.438,.889,.024,.013);
  for(const s of [-1,1]){
    const P=(x,y,z)=>[s*x,y,z];
    wheels(s,6);
    flank(s,[[-2.461,1.168],[1.365,1.168],[2.272,1.106],[2.394,1.044]],2.394,-2.461,.326,.849);
    box('brake',s*.852,.428,.026,.037,.235,2.121);
    box('dark',s*.868,.557,.02,.029,.073,2.01);
    box('alloy',s*.86,.301,.019,.041,.031,2.089);
    // Cab shoulders, split door glass and a shallow crease on the roof.
    const pane=(z,v)=>[P(.838,1.125,z),P(.743,1.657,v)];
    strip('glass',pane(-.706,-.679),pane(.129,.145),pane(.896,.91),pane(1.425,.94));
    for(const [z,v] of [[-.713,-.69],[.14,.151],[1.41,.94]])
      rod('paint',P(.838,1.11,z),P(.737,1.666,v),.066,.072);
    rod('dark',P(.849,1.141,-.716),P(.849,1.141,1.428),.044,.046);
    rod('paint',P(.722,1.66,-.776),P(.722,1.654,.935),.086,.09);
    box('paint',s*.537,1.711,.096,.038,.025,1.434,.012);
    for(const z of [-.461,.332]){
      box('black',s*.853,1.023,z,.024,.075,.191);
      box('chrome',s*.867,1.036,z,.021,.032,.146);
    }
    for(const z of [-.719,.141,1.088])box('black',s*.851,.862,z,.005,.595,.012);
    oval('paint',s*.918,1.205,1.211,.099,.086,.158);
    oval('glass',s*.918,1.2,1.096,.081,.064,.026);
    box('paint',s*.849,1.171,1.234,.158,.068,.086);
    box('lamp',s*.626,.933,2.419,.311,.163,.047);
    box('black',s*.636,.494,2.455,.244,.07,.016);
    box('lamp',s*.64,.496,2.47,.156,.048,.016);
    box('amber',s*.792,.921,2.406,.057,.162,.059);
    box('red',s*.762,.894,-2.49,.132,.28,.051);
    box('lamp',s*.761,.901,-2.522,.115,.066,.017);
    box('dark',s*.811,1.152,-1.617,.076,.052,1.643);
    box('dark',s*.704,.869,-1.43,.209,.147,.743);
    box('brake',s*.792,.941,-1.605,.041,.403,1.674);
    box('dark',s*.843,.47,-2.171,.045,.176,.557);
    box('dark',s*.828,.475,2.119,.071,.179,.535);
    for(let j=0;j<9;j++)box(j%2?'red':'white',s*.854,1.099,-.871-j*.185,.012,.056,.178);
    // Tubular rack over the forward end of the load box.
    rod('black',P(.789,1.173,-.834),P(.73,1.731,-.842),.047);
    rod('black',P(.743,1.184,-1.223),P(.741,1.585,-.841),.031);
  }
  box('black',0,1.728,-.842,1.495,.051,.044);
  box('dark',0,1.359,-.841,1.484,.025,.027);
}
