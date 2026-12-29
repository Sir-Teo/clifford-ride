// Infiniti QX80, second-generation facelift. The origin is on the road,
// midway between the bumpers. Dimensions are in metres, nose along +Z.
import * as T from './lib/three.module.min.js';
import {rearBadge,plateCaps} from './rear-trim.js';

export function qx80(add){
  const pi=Math.PI,TAU=pi*2,sides=[-1,1],up=new T.Vector3(0,1,0);
  const panels=new Map();
  const vec=p=>new T.Vector3(...p);
  function quad(key,a,b,c,d,out){
    if(!panels.has(key))panels.set(key,[]);
    const P=panels.get(key);
    const n=vec(b).sub(vec(a)).cross(vec(c).sub(vec(a)));
    if(n.dot(vec(out))<0)P.push(...a,...c,...b,...a,...d,...c);
    else P.push(...a,...b,...c,...a,...c,...d);
  }
  function box(key,x,y,z,w,h,d,rx=0,ry=0,rz=0){
    add(new T.BoxGeometry(w,h,d).rotateX(rx).rotateY(ry).rotateZ(rz).translate(x,y,z),key);
  }
  function rod(key,a,b,r,n=6){
    const v=vec(b).sub(vec(a)),m=vec(a).lerp(vec(b),.5);
    const g=new T.CylinderGeometry(r,r,v.length(),n,1,true);
    add(g.applyQuaternion(new T.Quaternion().setFromUnitVectors(up,v.normalize()))
      .translate(m.x,m.y,m.z),key);
  }
  function line(key,p,r,n=6){
    for(let i=1;i<p.length;i++)rod(key,p[i-1],p[i],r,n);
  }
  const stations=(n,fn)=>Array.from({length:n+1},(_,i)=>fn(i/n));
  const axle=[-1.49,1.585];
  const mix=(x,y,t)=>x+(y-x)*t;
  // Curved shoulder and wheel housings share the same longitudinal cuts.
  const waist=z=>.987-.035*Math.max(0,Math.abs(z)-2)-.135*Math.max(0,Math.abs(z)-2.35)*3;
  const hood=z=>1.257-.067*Math.max(0,z-1.36)-.027*Math.max(0,-z-2.15);
  const section=z=>{
    const dist=Math.min(...axle.map(a=>Math.abs(z-a)));
    const h=dist<=.451?.405+Math.sqrt(Math.max(0,.451**2-dist**2)):.307;
    const w=waist(z),H=hood(z);
    return [[.68,h],[w-.038,h],[w,h+.025],[w+.006,mix(h,H,.39)],
      [w-.006,H-.183],[w-.013,H-.152],[w-.008,H-.14],[w-.029,H-.076],
      [w-.082,H-.017],[w-.184,H+.012],[0,H+.03]];
  };
  const cuts=[-2.625,-2.596,-2.52,-2.38,-2.17,-2.05,-.94,-.44,0,.54,.98,1.067,
    2.103,2.28,2.38,2.485,2.536,2.586,2.61];
  for(const a of axle)cuts.push(a-.455,...stations(24,t=>a-.451*Math.cos(t*pi)),a+.455);
  cuts.sort((a,b)=>a-b);
  for(const s of sides){
    for(let i=1;i<cuts.length;i++){
      const z=cuts[i-1],Z=cuts[i],A=section(z),B=section(Z);
      for(let j=1;j<A.length;j++){
        const at=([u,h],v)=>[u*s,h,v];
        quad(j===1?'dark':'paint',at(A[j-1],z),at(A[j],z),at(B[j],Z),at(B[j-1],Z),
          [s*(A[j][1]-A[j-1][1]),A[j-1][0]-A[j][0],0]);
      }
    }
  }
  for(const z of [cuts[0],cuts.at(-1)]){
    const q=section(z);
    for(let j=2;j<q.length;j++){
      const [w,y]=q[j-1],[W,Y]=q[j];
      if(!W)continue;
      quad('paint',[-w,y,z],[w,y,z],[W,Y,z],[-W,Y,z],[0,0,z]);
    }
  }
  box('dark',0,.562,0,1.418,.676,4.93);
  box('dark',0,.274,.045,1.857,.098,2.09);
  for(const s of sides){
    box('black',s*.93,.255,.045,.157,.071,2.135);
    box('chrome',s*1.009,.256,.045,.011,.024,2.1);
    for(const a of axle){
      const arch=stations(24,t=>[s*(waist(a-.448*Math.cos(pi*t))+.009),
        .405+.448*Math.sin(pi*t),a-.448*Math.cos(pi*t)]);
      line('paint',[[s*.982,.315,a-.45],...arch,[s*.982,.315,a+.45]],.017);
      // Tyre profile and polished lip, turned about the wheel axle.
      function lathe(k,p){
        const g=new T.LatheGeometry(p.map(([r,d])=>new T.Vector2(r,d)),48);
        add(g.rotateZ(-s*pi/2).translate(s*.868,.405,a),k);
      }
      add.wheels?.(true);
      lathe('rubber',[[.267,-.118],[.35,-.139],[.389,-.119],[.405,-.098],[.405,-.053],
        [.397,-.051],[.397,-.043],[.405,-.041],[.405,.041],[.397,.043],[.397,.051],
        [.405,.053],[.405,.098],[.389,.119],[.35,.139],[.311,.14],[.277,.125],[.267,-.118]]);
      lathe('chrome',[[.251,.112],[.266,.136],[.282,.136],[.287,.124],[.282,.108]]);
      lathe('dark',[[.247,-.085],[.247,.115],[.266,.119]]);
      const disc=(k,d,r,w,n=32)=>add(new T.CylinderGeometry(r,r,w,n)
        .rotateZ(pi/2).translate(s*(.868+d),.405,a),k);
      disc('brake',.064,.205,.023);
      disc('dark',.081,.096,.026);
      box('caliper',s*.952,.435,a-.162,.04,.179,.079);
      for(let i=0;i<8;i++){
        const A=i*pi/4;
        for(const t of sides){
          const p=(r,q,d)=>[s*(.868+d),.405+r*Math.cos(A+q),a+r*Math.sin(A+q)];
          const Q=[p(.05,t*.02,.128),p(.264,t*.132,.125),p(.264,t*.254,.125),p(.05,t*.376,.128)];
          quad('rim',...Q,[s,0,0]);
          rod('chrome',Q[0],Q[1],.005,5);
          rod('dark',Q[2],Q[3],.009,5);
        }
      }
      disc('alloy',.114,.073,.043);
      disc('black',.136,.035,.008);
      for(let i=0;i<6;i++)add(new T.CylinderGeometry(.009,.01,.01,6).rotateZ(pi/2)
        .translate(s*1.006,.405+.052*Math.cos(i*pi/3),a+.052*Math.sin(i*pi/3)),'chrome');
      add.wheels?.(false);
    }
  }

  // Tall greenhouse. A tapered section runs continuously from the back
  // screen, over the roof crown and down the raked windscreen.
  const roof=[[-2.59,1.215,.899],[-2.48,1.712,.822],[-2.382,1.807,.814],
    [-2.23,1.855,.803],[-1.38,1.868,.802],[-.24,1.862,.802],[.516,1.842,.79],
    [.672,1.793,.785],[1.274,1.308,.86],[1.394,1.239,.902]];
  for(const s of sides){
    for(let i=1;i<roof.length;i++){
      const [z,h,w]=roof[i-1],[Z,H,W]=roof[i];
      const glass=i===1||i===8;
      const cross=(t,w,h,z)=>[s*w*t,h+.035*(1-t*t),z];
      for(let k=0;k<8;k++){
        const t=k/8,u=(k+1)/8;
        quad(glass&&k<7?'glass':'paint',cross(t,w,h,z),cross(u,w,h,z),
          cross(u,W,H,Z),cross(t,W,H,Z),[0,1,z-Z?Math.sign(h-H):0]);
      }
      quad('paint',[s*.941,1.165,z],[s*w,h,z],[s*W,H,Z],[s*.941,1.165,Z],[s,0,0]);
    }
    // Separate glazed lights and gloss B/C pillars. Their outer edges
    // stand proud of the sheet metal by the thickness of the gasket.
    const window=(z,h)=>[s*(.967-(h-1.23)*.215),h,z];
    const lights=[
      [[-2.337,1.31],[-1.391,1.278],[-1.391,1.758],[-2.236,1.751]],
      [[-1.307,1.272],[-.27,1.253],[-.27,1.758],[-1.307,1.758]],
      [[-.172,1.251],[1.173,1.248],[.578,1.752],[-.172,1.758]]
    ];
    for(const corners of lights){
      const q=corners.map(a=>window(...a));
      quad('glass',...q,[s,0,0]);
      // A return on the gasket closes the gap to the sloping pillar
      // when the car is seen along its length or from a balcony.
      const back=p=>[p[0]-.083*s,p[1],p[2]];
      for(let k=0;k<4;k++){
        const a=q[k],b=q[(k+1)%4];
        quad('black',a,b,back(b),back(a),[0,a[2]-b[2],b[1]-a[1]]);
      }
      line('black',[...q,q[0]],.017);
    }
    for(const z of [-1.35,-.22])quad('black',window(z-.05,1.26),window(z+.05,1.26),
      window(z+.05,1.762),window(z-.05,1.762),[s,0,0]);
    line('chrome',[[-2.337,1.31],[-1.391,1.278],[-.27,1.253],[1.173,1.248],
      [.578,1.752],[-.172,1.758],[-2.236,1.751],[-2.337,1.31]].map(a=>window(...a)),.011);
    for(const z of [-1.358,-.215,1.04]){
      const lower=z< -1?.88:.326;
      line('black',[[s*.985,lower,z],[s*.995,.755+(lower>.5?.198:0),z],
        [s*.982,1.115,z],[s*.946,1.241,z]],.004);
    }
    for(const z of [-1.138,-.022]){
      box('black',s*.982,1.079,z,.025,.07,.231);
      box('chrome',s*1.002,1.088,z,.022,.033,.21);
    }
    box('black',s*.991,.936,1.221,.012,.212,.161);
    for(let k=0;k<3;k++)box('chrome',s*1.002,.883+k*.062,1.221,.011,.014,.162);
    // Folded mirrors and indicator repeaters.
    rod('dark',[s*.921,1.264,.93],[s*.978,1.344,.876],.029);
    add(new T.SphereGeometry(1,16,8).scale(.078,.075,.141).translate(s*.936,1.359,.854),'paint');
    box('lamp',s*1.009,1.353,.865,.012,.013,.11);
    line('alloy',[[s*.668,1.84,-2.288],[s*.668,1.905,-2.068],
      [s*.668,1.912,.275],[s*.668,1.845,.524]],.018,8);
    for(const z of [-2.032,-.879,.284])box('black',s*.668,1.852,z,.058,.05,.135);
    line('paint',[[s*.73,1.306,1.223],[s*.725,1.254,1.916],[s*.65,1.202,2.528]],.024);
  }

  // Double arch grille, woven diagonal bars and the split horizon badge.
  function badge(y,z,k){
    const p=(u,h)=>[u*k,y+h*k,z];
    line('chrome',stations(32,t=>p(.116*Math.cos(t*TAU),.059*Math.sin(t*TAU))),.009*k,8);
    for(const a of sides)line('chrome',[p(a*.079,-.042),p(0,.028),p(a*.05,-.051)],.009*k);
  }
  const flank=h=>.504+.046*(2*h-1)**2;
  const grille=(u,t,z)=>[u*flank(t),.599+.556*t+.018*(1-u*u),z];
  for(let j=0;j<12;j++){
    const l=j/12,h=(j+1)/12;
    quad('dark',grille(-1,l,2.626),grille(1,l,2.626),
      grille(1,h,2.626),grille(-1,h,2.626),[0,0,1]);
  }
  for(const s of sides){
    line('chrome',stations(14,t=>grille(s,t,2.636)),.025,8);
    line('chrome',stations(20,t=>grille(2*t-1,(s+1)/2,2.636)),.025,8);
    for(let k=-14;k<26;k++){
      const c=k/13;
      const t0=Math.max(0,(-1-c)/1.03),t1=Math.min(1,(1-c)/1.03);
      if(t1>t0)line('alloy',stations(5,q=>{
        const t=mix(t0,t1,q);return grille(s*(c+t*1.03),t,2.632);
      }),.0031,4);
    }
  }
  badge(.902,2.656,1);
  badge(1.054,-2.648,.654);
  box('dark',0,.452,2.618,1.053,.163,.047);
  for(let i=0;i<3;i++)box('black',0,.39+i*.052,2.648,1.01,.013,.016);
  box('chrome',0,.338,2.631,1.15,.029,.041);
  box('paint',0,.484,-2.622,1.63,.243,.086);
  box('dark',0,.316,-2.583,1.55,.097,.114);
  // The sill protector folds over the lip of the bumper.
  box('alloy',0,.604,-2.648,1.414,.01,.054);
  box('alloy',0,.586,-2.669,1.398,.032,.012);
  box('black',0,.825,-2.633,.625,.206,.026);
  box('plate',0,.826,-2.651,.431,.144,.012);
  plateCaps(add,.826,-2.657);
  // The wordmark lies on the bright garnish between the two rear lamps.
  // The smaller chrome model badge is on the passenger side of the lid.
  box('chrome',0,.958,-2.645,1.336,.053,.031);
  rearBadge(add,'INFINITI',0,.958,-2.6605,.47,.025,34,'caliper');
  rearBadge(add,'QX80',-.603,.708,-2.625,.171,.035);
  box('black',0,.921,-2.644,.193,.025,.03);
  for(const s of sides)box('lamp',s*.157,.923,-2.642,.074,.013,.02);
  box('black',0,1.795,-2.497,1.621,.048,.312);
  box('red',0,1.782,-2.656,.536,.025,.014);
  line('black',[[-.31,1.287,-2.597],[.054,1.326,-2.577],[.432,1.349,-2.573]],.013);
  for(const s of sides){
    // Lamp lenses wrap around both bumper corners.
    line('black',[[s*.64,.593,-2.626],[s*.748,.672,-2.626],
      [s*.748,.932,-2.626],[s*.748,1.142,-2.626],[s*.748,1.214,-2.592]],.004);
    const front=(u,h,d=0)=>[s*u,h,2.624-.016*(u-.55)-1.93*Math.max(0,u-.85)+d];
    const back=(u,h,d=0)=>[s*u,h,-2.637+.011*(u-.58)+2.1*Math.max(0,u-.842)-d];
    const light=(p,k,x0,x1,y0,y1,t,d,n)=>{
      const bend=p===front?.85:.842;
      const cuts=x0<bend&&bend<x1?[x0,bend,x1]:[x0,x1];
      const q=(u,h)=>p(u,h+t*(u-x0)/(x1-x0),d);
      for(let i=1;i<cuts.length;i++){
        const a=cuts[i-1],b=cuts[i];
        quad(k,q(a,y0),q(b,y0),q(b,y1),q(a,y1),[s*.35,0,n]);
      }
    };
    light(front,'black',.55,.944,.899,1.09,.029,0,1);
    light(front,'glass',.577,.931,.915,1.075,.029,.007,1);
    for(const u of [.64,.766]){
      const [X,Y,Z]=front(u,1,.014);
      add(new T.SphereGeometry(1,12,8).scale(.051,.039,.024).translate(X,Y,Z),'lamp');
    }
    line('lamp',[front(.58,1.072,.016),front(.85,1.096,.016),front(.917,1.102,.016),
      front(.892,1.052,.016),front(.843,1.047,.016)],.012);
    light(front,'amber',.9,.935,.962,1.034,0,.018,1);
    light(front,'dark',.602,.835,.413,.677,.015,0,1);
    light(front,'lamp',.645,.788,.535,.581,.003,.012,1);
    line('chrome',[front(.612,.667,.015),front(.612,.435,.015),front(.82,.452,.015)],.011);
    light(back,'red',.526,.942,.931,1.122,.044,0,-1);
    light(back,'lamp',.57,.885,.994,1.031,.01,.009,-1);
    line('red',[back(.548,.968,.011),back(.842,.995,.011),back(.91,.999,.011),
      back(.924,1.133,.011),back(.842,1.13,.011),back(.548,1.102,.011)],.012);
    box('red',s*.965,1.026,-2.371,.044,.132,.209);
    // The lens must sit proud of the bumper face at -2.665 m. Coplanar
    // faces otherwise cause fragments to blink as the rider turns.
    box('black',s*.665,.47,-2.667,.267,.066,.011);
    box('red',s*.664,.47,-2.674,.239,.043,.007);
    box('chrome',s*.609,.277,-2.561,.209,.097,.151);
    box('dark',s*.609,.276,-2.639,.177,.066,.01);
  }
  for(const [key,P] of panels){
    const g=new T.BufferGeometry();
    g.setAttribute('position',new T.Float32BufferAttribute(P,3));
    g.computeVertexNormals();
    if(key==='rim')add(g,'alloy',1);else add(g,key);
  }
}
