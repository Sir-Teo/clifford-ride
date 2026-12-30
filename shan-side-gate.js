// The closed return on the inside of 山泉居. See docs/shan-side-gate.md.
import {drape} from './shan-ninth-verge.js';
import {left,right,paving,apronY} from './shan-side-plan.js';

const ink='#25282a',brass='#c39f55',cream='#ebe5d8',white='#f7f5e8',stone='#cfc8b9';
const dx=right[0]-left[0],dz=right[1]-left[1],length=Math.hypot(dx,dz);
const tilt=-Math.atan2(dz,dx),c=dx/length,s=dz/length;
const pt=(u,v=0)=>[left[0]+u*c-v*s,left[1]+u*s+v*c];

function ironwork({ground,box,wall}){
  const y=apronY(...left,ground);
  function piece(u,h,w,b,d,col,v=0,a=0){
    const [x,z]=pt(u,v);
    box('metal',x,y+h-b/2,z,w,b,d,col,tilt,0,a);
  }
  function pier([x,z],angle,t){
    const base=apronY(x,z,ground);
    for(const [v,w,h,col] of [[-.66,.636,1.68,stone],[1.02,.579,t-1.02,cream],
      [1.01,.65,.067,white],[t-.42,.72,.096,stone],[t-.34,.68,.07,white],[t-.046,.77,.122,white]])
      box('plain',x,base+v,z,w,h,w,col,angle);
    wall([x-.31,z],[x+.31,z]);
    wall([x,z-.31],[x,z+.31]);
  }
  pier(left,tilt,2.93);
  pier(right,tilt,2.93);
  wall(left,right);
  const w=(length-.71)/6;
  for(const side of [-1,1]){
    const start=length/2+side*.028;
    for(const h of [.155,.29,1.01,1.63,2.19,2.37])
      piece(start+side*1.5*w,h,3*w,.041,.061,ink);
    for(let i=0;i<=21;i++){
      const a=start+side*w*i/7;
      if(i%7===0){
        piece(a,1.255,.049,2.268,.082,ink);
        for(let j=0;j<16;j++)piece(a,.202+.14*j,.109,.023,.058,ink);
      }else{
        piece(a,.582,.027,.856,.053,ink);
        piece(a,2.017,.027,.798,.053,ink);
      }
    }
    for(let i=0;i<3;i++){
      const u=start+side*w*(i+.5);
      piece(u,1.32,w,.039,.046,ink);
      for(const j of [-1,1])for(const k of [-1,1]){
        for(const off of [.17,.30,.417])
          piece(u+j*off,1.32+k*.153,.439,.03,.048,ink,0,-j*k*.777);
        piece(u+j*.157,1.32+k*.157,.459,.036,.087,brass,.024,-j*k*.785);
      }
      for(let j=0;j<6;j++){
        const a=(j-3)*Math.PI/3,b=a+Math.PI/3;
        const A=-.09*Math.sin(a),B=-.09*Math.sin(b);
        piece(u+.065*(j-2.5),1.32+(A+B)/2,Math.hypot(.065,B-A)+.014,.036,.064,brass,.054,Math.atan2(B-A,.065));
      }
    }
  }
  // The end railing steps down to the west. A taller return rises by
  // the booth, just short of the inside edge of the curved brick path.
  const end=pt(length+1.8);
  pier(end,tilt,3.54);
  for(const [a,b] of [[left,[-1193.07,left[1]]],[[-1193.07,left[1]],[-1197.26,left[1]]],[right,end]]){
    const w=Math.hypot(a[0]-b[0],a[1]-b[1]),n=Math.ceil(w/.133),yaw=a===right?tilt:0;
    const at=t=>[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t];
    if(a!==right)pier(b,yaw,2.55);
    for(let j=0;j<=n;j++){
      const [x,z]=at(j/n);
      box('metal',x,apronY(x,z,ground)-.09,z,.032,2.04,.039,ink,yaw);
    }
    const [x,z]=at(.5),A=apronY(...a,ground),B=apronY(...b,ground);
    for(const h of [.21,1.56,1.76])
      box('metal',x,(A+B)/2+h,z,w,.045,.05,ink,yaw,0,Math.atan((B-A)/w));
    wall(a,b);
  }
}

function booth({ground,box,wall}){
  const x=-1182.36,z=-41.58,y=apronY(x,z,ground),a=-.64,C=Math.cos(a),S=Math.sin(a);
  const p=(u,v)=>[x+u*C+v*S,z-u*S+v*C];
  function block(u,v,b,w,h,d,col){
    const [X,Z]=p(u,v);
    box('metal',X,y+b,Z,w,h,d,col,a);
  }
  block(0,0,-.215,1.52,.301,1.44,'#494948');
  block(0,0,.075,1.45,2.155,1.39,cream);
  block(0,0,2.212,1.72,.092,1.63,stone);
  block(0,0,2.304,1.52,.074,1.43,white);
  block(-.53,.41,2.377,.115,.042,.117,ink);
  block(-.53,.41,2.419,.099,.125,.096,'#ae3228');
  for(const i of [-1,1]){
    wall(p(.73*i,-.7),p(.73*i,.7));
    wall(p(-.73,.7*i),p(.73,.7*i));
    for(const j of [-1,1])block(.7*i,.67*j,.084,.086,2.151,.075,white);
    for(const front of [true,false]){
      const panel=(u,v,b,w,h,d,col)=>front?block(u,i*v,b,w,h,d,col):block(i*(v+.03),u,b,d,h,w,col);
      panel(0,.701,.881,.948,1.121,.037,'#5f6661');
      for(const j of [-1,1]){
        panel(j*.209,.728,.94,.392,1.006,.034,j===i?'#426161':'#283e43');
        panel(j*.476,.733,.873,.045,1.125,.066,white);
        panel(j*.496,.705,.194,.036,.517,.043,stone);
      }
      panel(0,.748,.907,.049,1.075,.052,white);
      for(const h of [.173,.684,.853,1.981])panel(0,.724,h,1.022,.056,.055,white);
      panel(0,.737,.817,1.081,.045,.109,stone);
    }
  }
  block(-.731,-.564,1.09,.068,.145,.03,ink);
  block(.609,.723,1.994,.183,.178,.036,'#9a733d');
}

// A vented maroon canopy with a faded patch on each face. A narrow
// scalloped hem hangs below each of the six supporting ribs.
function shade({ground,wall,box,buf,lin}){
  const x=-1185.5,z=-42.31,y=apronY(x,z,ground),red='#703332';
  box('plain',x,y-.057,z,.644,.117,.61,'#6e665b',-.19);
  box('metal',x,y+.041,z,.054,2.831,.054,white);
  wall([x-.236,z],[x+.236,z]);
  const mesh=buf('plain',x,z),uv=[[0,0],[0,1],[1,1],[1,0]];
  function cloth(q,col){
    const [p,a,,b]=q,[u,v,w]=a.map((t,i)=>t-p[i]),[r,s,t]=b.map((t,i)=>t-p[i]);
    const n=[v*t-w*s,w*r-u*t,u*s-v*r],l=Math.hypot(...n);
    // Shared plaster material already draws the underside.
    mesh.quad(...q,n.map(a=>a/l),uv,lin(col));
  }
  for(let i=0;i<6;i++){
    const a=i*Math.PI/3+.24,b=a+Math.PI/3;
    function point(u,r,h){
      return [x+r*((1-u)*Math.sin(a)+u*Math.sin(b)),y+h,z+r*((1-u)*Math.cos(a)+u*Math.cos(b))];
    }
    for(let j=0;j<12;j++){
      const u=j/12,v=u+1/12,dip=t=>.041*Math.sin(t*Math.PI);
      const hem=t=>point(t,1.45,2.391-dip(t));
      const low=t=>point(t,1.45,2.235-dip(t)+.028*Math.cos(t*8*Math.PI));
      const edge=t=>point(t,1.45,2.209-dip(t)+.028*Math.cos(t*8*Math.PI));
      const middle=t=>point(t,.854,2.557-dip(t)*.64);
      const top=t=>point(t,.078,2.781);
      cloth([hem(u),hem(v),middle(v),middle(u)],j>2&&j<9?'#8e5540':red);
      cloth([middle(u),middle(v),top(v),top(u)],j>1&&j<10?'#af8441':red);
      cloth([hem(u),low(u),low(v),hem(v)],red);
      cloth([low(u),edge(u),edge(v),low(v)],'#d6b181');
    }
    cloth([point(0,.47,2.754),point(1,.47,2.754),point(1,.032,2.878),point(0,.032,2.878)],'#592f29');
  }
}

export function makeSideGate(env){
  paving(env);
  ironwork(env);
  booth(env);
  shade(env);
  const covered={x:-1190.54,z:-45.14,k:5,s:.09,c:[.046,.062,.16]};
  drape({...env,ground:(x,z)=>apronY(x,z,env.ground)},covered,'#4c5486');
  const items=[covered,{x:-1191.64,z:-45.14,k:5,s:-.082,c:[.07,.36,.18]},
    {x:-1193.71,z:-42.76,s:-Math.PI/2+.023,k:4,parkModel:1,c:[.92,.91,.869]}];
  for(const [x,z] of [[-1181.76,-36.014],[-1180.59,-36.08]]){
    const y=env.ground(x,z);
    env.box('metal',x,y,z,.081,2.213,.078,cream);
    env.box('metal',x,y+2.17,z,.102,.102,.113,stone);
    env.box('metal',x-.084,y+2.237,z,.324,.104,.09,white);
    env.wall([x-.072,z],[x+.072,z]);
  }
  for(const [x,z,r] of [[-1180.63,-40.06,.56],[-1180.03,-40.8,.51],[-1180.23,-41.52,.55],
    [-1180.01,-42.26,.5],[-1180.44,-39.54,.39],[-1178.69,-36.4,.37],[-1178.08,-36.87,.45],
    [-1177.54,-37.45,.46],[-1177.01,-38.02,.39]])
    items.push({x,z,s:r,k:2,azimuth:x,c:[.75,1.26,.65]});
  for(const [x,z,s] of [[-1180.21,-41.81,.81],[-1177.87,-36.67,.74],[-1195.34,-45.81,1.07]]){
    items.push({x,z,k:0,s,stretch:s*1.12,azimuth:z});
  }
  return items;
}
