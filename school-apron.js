// Recreation Center below the sports hall. See docs/school-sports.md
// for the entrance photograph and limits of the ramp fit.
import {walkingJoints} from './academy-paving.js';
const west=282.62,flat=294.49,east=297.98,front=-324.45,rear=-326.21;
const ivory='#eeeae0',shadow='#aeaba0';
const low=g=>g(west,front)+.052;
export function rampLevel(x,z,g,base){
  if(base==null||x<west||x>east||z<(x<flat?rear:-326.72)||z>front)return;
  const y=low(g);
  return y+(base+1.13-y)*Math.min(1,(x-west)/(flat-west));
}

function westRamp(W,base){
  const start=low(W.ground),top=base+1.13;
  const run=(a,b,y,Y)=>{
    const span=b-a,rise=Y-y,angle=Math.atan2(rise,span),L=Math.hypot(rise,span);
    const middle=(a+b)/2,m=(y+Y)/2;
    // A closed deck meets the landing exactly at the slope break.
    const B=W.buf('plain',middle,front),u=[[0,0],[0,1],[4,1],[4,0]];
    const q=(a,b,c,d,n,col)=>B.quad(a,b,c,d,n,u,W.lin(col));
    q([a,y,rear],[a,y,front],[b,Y,front],[b,Y,rear],[-rise/L,span/L,0],'#cec8bc');
    q([a,y,rear],[a,start-.38,rear],[a,start-.38,front],[a,y,front],[-1,0,0],shadow);
    for(const s of [-1,1]){
      if(s<0&&a===flat)continue;
      const z=s===1?front:rear;
      q([a,y,z],[a,start-.38,z],[b,start-.38,z],[b,Y,z],[0,0,s],shadow);
      W.box('plain',middle,m-.037,z,L,.674,.18,ivory,0,0,angle);
      W.box('metal',middle,m+.947,z,L,.058,.059,'#c5c7c4',0,0,angle);
      for(let i=0;i<Math.ceil(L/1.45);i++){
        const f=i/Math.ceil(L/1.45);
        W.cyl('metal',a+f*span,y+f*rise+.56,z,.027,.425,'#bec2bd',6);
      }
      W.solid(middle,z,span,.18);
    }
  };
  run(west,flat,start,top);
  run(flat,east,top,top);
  W.box('plain',(flat+east)/2,top-.66,-326.491,east-flat,.66,.56,'#cec8bc');
  W.box('plain',east-.092,top-.44,(front+rear)/2,.164,1.07,front-rear,ivory);
  W.solid(east-.092,(front+rear)/2,.164,front-rear);
  W.box('metal',east,top+.947,(front+rear)/2,.059,.058,front-rear,'#c5c7c4');
  for(const z of [front,rear])W.cyl('metal',east,top+.56,z,.028,.425,'#bec2bd',6);
}

// The Open Day map puts 小广场 on this axis between the two blocks.
// Continue the driveway over the grass gap, easing down to the plaza.
export function gateWalkLift(x,z){
  if(x>=267&&x<=281&&z>=-310.55&&z<=-306.45)return .045+.103*(281-x)/14;
}

export function gateWalk(W){
  const mesh=W.buf('pave',274,-308);
  function stone(x,z,X,Z,c){
    const p=(u,v)=>[u,W.ground(u,v)+gateWalkLift(u,v),v];
    mesh.quad(p(x,z),p(x,Z),p(X,Z),p(X,z),[0,1,0],
      [[x,z],[x,Z],[X,Z],[X,z]].map(([u,v])=>[u*.37,v*.37]),W.lin(c));
  }
  for(let i=0;i<14;i++){
    const x=267+i;
    for(const [a,b] of [[-310.55,-310.28],[-310.28,-309],[-309,-307.81],[-307.81,-306.72],[-306.72,-306.45]])
      stone(x,a,x+1,b,b-a<.3||i===3||i===12?'#b98d7a':'#e0dbcf');
  }
  // Temporary open-day wayfinding, drawn for the game. East is ahead.
  const x=286.9,z=-304.43,y=W.ground(x,z);
  for(const k of [-1,1]){
    W.box('metal',x,y-.125,z+.83*k,.088,2.249,.089,'#627070');
    W.box('plain',x,y-.067,z+.83*k,.388,.226,.256,'#a8a49b');
  }
  W.box('plain',x,y+.682,z,.106,1.443,1.964,'#153c55');
  W.box('metal',x,y+2.123,z,.206,.043,2.035,'#687980');
  W.sign('',x-.056,y+1.4,z,-Math.PI/2,1.895,1.376,{bg:'#fff8eb',glow:.25,pixelsPerMetre:236,
    draw(g,w,h){
      g.scale(w/500,h/360);
      g.fillStyle='#153c55';g.fillRect(0,0,500,74);
      g.fillStyle='#fff9e9';g.font='bold 35px sans-serif';g.textAlign='center';
      g.fillText('小广场   ·   OPEN DAY',250,38);
      for(const [i,[arrow,title,en]] of [
        ['↑','国际楼','International'],['←','体艺楼','Recreation'],['→','中学楼','Secondary']
      ].entries()){
        const v=122+91*i;
        g.fillStyle=i?'#207769':'#b64934';g.font='bold 61px sans-serif';g.fillText(arrow,54,v);
        g.fillStyle='#143c53';g.font='bold 34px sans-serif';g.fillText(title,164,v);
        g.font='bold 29px sans-serif';g.fillText(en,356,v,234);
        if(i<2){g.fillStyle='#c1c9c0';g.fillRect(18,v+43,464,2)}
      }
    }});
  W.solid(x,z,.384,1.976);
}

export function recreationApron(W,base){
  const paving=W.patch(281,-326,331,-309,8,(g,w,d)=>{
    g.fillStyle='#aaa59b';g.fillRect(0,0,w,d);
    g.fillStyle='#8d8985';g.fillRect(0,9.02,w,d-9);
    for(let i=0;i<1400;i++){
      g.fillStyle=i%2?'#ebe8d416':'#493c351b';
      g.fillRect(i*3.162%w,i*5.048%d,.24,.16);
    }
    g.fillStyle='#514a4623';
    for(let i=0;i<w;i+=2.4)g.fillRect(i,0,.037,9);
    for(let j=0;j<9;j+=1.8)g.fillRect(0,j,w,.047);
    for(let j=0;j<5;j++){
      g.fillStyle='#44301e19';
      g.fillRect(16.68-j*.13,0,13.2+j*.26,3.66+j*.131);
      g.fillRect(32.19-j*.08,1,17.62+j*.11,1.92+j*.141);
    }
  },.045);
  walkingJoints(paving,50,17,1.2,.9);
  // Thin stripes remain legible at the lower paving resolution.
  const strip=(a,b,c,d,col)=>{
    const p=(x,z)=>[x,W.ground(x,z)+.067,z];
    const pen=W.buf('white',a,b);
    const n=Math.ceil(Math.max(c-a,d-b));
    for(let i=0;i<n;i++){
      const l=i/n,h=(i+1)/n,dx=c-a,dz=d-b;
      const [x,X,z,Z]=dx>dz?[a+l*dx,a+h*dx,b,d]:[a,c,b+l*dz,b+h*dz];
      pen.quad(p(x,z),p(x,Z),p(X,Z),p(X,z),[0,1,0],[[0,0],[0,1],[1,1],[1,0]],W.lin(col));
    }
  };
  strip(281.72,-317,330.32,-316.89,'#d6b453');
  for(let i=0;i<19;i++){
    const x=282.14+i*2.627;
    strip(x,-316.82,x+.083,-311.92,'#dedbd1');
  }
  for(const x of [283.18,288.94,294.7,306.22,317.74]){
    const z=-321.4,g=W.ground(x,z);
    W.cyl('metal',x,g+.021,z,.279,.043,'#574e48',12);
    W.cyl('metal',x,g+.06,z,.241,.013,'#68625a',12);
    for(let j=-2;j<3;j++)W.box('metal',x,g+.072,z+j*.065,.355,.009,.019,'#484440');
  }
  for(const x of [315.83,320.27,324.46,328.62]){
    const z=-323.79,g=W.ground(x,z);
    W.box('hedge',x,g-.1,z,4.39,.97,1.39,'#688153');
  }
  W.solid(322.24,-323.79,17.05,1.4);
  // Two bins on one plinth beside the east cheek.
  for(const x of [311.93,312.44]){
    const z=-323.29,y=W.ground(x,z)+.05;
    W.box('metal',x,y,z,.5,.87,.431,'#463d32');
    for(let j=-2;j<3;j++)W.box('plain',x+j*.087,y+.09,z+.226,.068,.55,.022,'#925839');
    W.box('metal',x,y+.666,z+.221,.302,.128,.021,'#271e1c');
    W.box('metal',x,y+.869,z,.523,.047,.479,'#514539');
  }
  W.solid(312.185,-323.29,1.037,.5);
  westRamp(W,base);
}
