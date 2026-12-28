// Equipment and southern bank facing 山泉居. See docs/yuxiu-evidence.md.
import {athletics,forecourt} from './yuxiu-grade.js';
const uv=[[0,0],[0,1],[1,1],[1,0]],up=[0,1,0],pi=Math.PI;
const steel='#235049',edge='#ddded4',red='#b44129';

const landing=1.28,tread=.36;
const stepTop=i=>forecourt+.09+(athletics+.06-forecourt-.09)*i/6;
export function courtStepLift(x,z,ground){
  return stepTop(Math.max(0,Math.min(6,1+Math.floor((z-128-landing)/tread))))-ground(x,z);
}

export function courtSteps({box,walls}){
  // Leave an open landing behind the lodge, reached from the east.
  const low=athletics-.21;
  for(let i=0;i<=6;i++){
    const a=i?landing+(i-1)*tread:0;
    const d=i===0?landing:i===6?4-a:tread,y=stepTop(i);
    const z=128+a+d/2;
    box('pave',-1018,low,z,6,y-low,d,'#cdc6bb');
    if(i<6)box('white',-1018,y,z+d/2-.035,6,.01,.07,'#f4f2e8');
  }
  for(const x of [-1020.94,-1015.06]){
    for(const i of [0,3,6])box('metal',x,stepTop(i)-.12,129.11+tread*i,.056,1.03,.056,steel);
    box('metal',x,stepTop(3)+.85,130.19,.06,.063,2.4,steel,0,.375);
    walls.push([x,129.06,x,131.32]);
  }
}

function hoop({box,solid},x,y,z,d){
  // Offset arm and angled knee behind the rectangular backboard.
  const part=(u,h,t,w,H,l,c=steel,a=0)=>box('metal',x+u,y+h,z+d*t,w,H,l,c,0,d*a);
  part(0,-.08,0,.23,2.82,.26);
  part(0,2.32,.38,.23,1.19,.26,steel,.72);
  part(0,3.23,1.49,.24,.23,1.61);
  part(0,-.06,0,.42,.18,.47,'#606462');
  solid(x,z,.29,.33);
  // The board edge, pale shooter square and the view through the glass
  // are more legible from the street than an opaque white rectangle.
  const board=z+d*2.23;
  box('lobbyGlass',x,y+2.92,board,1.78,1.04,.062,'#779391');
  for(const s of [-1,1]){
    part(.9*s,2.9,2.23,.058,1.08,.09);
    part(0,3.41+s*.52,2.23,1.82,.052,.09);
    part(.3*s,3.05,2.269,.034,.45,.022,edge);
    part(0,3.26+s*.21,2.269,.62,.034,.022,edge);
  }
  part(0,3.01,2.36,.114,.052,.22,red);
  for(let i=0;i<12;i++){
    const a=pi*i/6;
    box('metal',x+.226*Math.cos(a),y+3.035,board+d*.402+.226*Math.sin(a),.036,.035,.13,red,-a);
  }
}

export function schoolCourts(env){
  const {ground,patch,buf,lin}=env;
  const w=73/4;
  // Only the fill uses a small ground mask. The line widths stay the
  // same in both profiles, including the arcs and each centre circle.
  patch(-1095,132,-1022,160,2,(g,W,D)=>{
    g.fillStyle='#ae7165';g.fillRect(0,0,W,D);
    for(let i=0;i<4;i++){
      g.fillStyle='#6a9185';g.fillRect(w*i+1.5,1.5,w-3,D-3);
      for(const z of [1.5,21]){
        g.fillStyle='#b07e71';g.fillRect(w*(i+.5)-2.5,z,5,5.5);
      }
    }
  },.06,.9,false);
  for(let i=0;i<4;i++){
    const x=-1095+w*(i+.5),y=ground(x,146)+.06,ink=buf('white',x,146);
    const stroke=lin('#e3dfd4');
    function line(a,b,c,d){
      const k=.044/Math.hypot(c-a,d-b),u=k*(c-a),v=k*(d-b);
      const p=(l,t,s)=>[x+l-s*v,y+.01,146+t+s*u];
      ink.quad(p(a,b,-1),p(a,b,1),p(c,d,1),p(c,d,-1),up,uv,stroke);
    }
    function arc(z,r,sign,n){
      const p=i=>[r*Math.cos(i*pi/18),z+r*sign*Math.sin(i*pi/18)];
      for(let i=0;i<n;i++)line(...p(i),...p(i+1));
    }
    line(-7.625,0,7.625,0);
    arc(0,1.73,1,36);
    for(const s of [-1,1]){
      hoop(env,x,y,146+s*13.57,-s);
      line(-7.625,12.5*s,7.625,12.5*s);
      line(7.625*s,-12.5,7.625*s,12.5);
      line(-2.5,7*s,2.5,7*s);
      arc(7*s,1.78,-s,18);
      arc(10.95*s,6.36,-s,18);
      for(const a of [-1,1]){
        line(a*6.36,12.5*s,a*6.36,10.95*s);
        line(a*2.5,12.5*s,a*2.5,7*s);
      }
    }
  }
}

// Short practice goals stand along both touchlines inside the lanes.
// Keep the large goals on their original axis and the oval unobstructed.
export function practiceFrames({box,ground}){
  for(const side of [-1,1])for(const x of [-1065,-1045]){
    const z=188+side*16.21,y=ground(x,z)+.088;
    box('white',x,y+1.01,z,2.04,.058,.06,edge);
    box('white',x,y,z+.67*side,2.04,.058,.06,edge);
    for(const d of [-1,1]){
      box('white',x+d,y,z,.056,1.02,.06,edge);
      box('white',x+d,y-.09,z+.335*side,.049,1.21,.05,edge,0,-side*.58);
    }
  }
}

export function southBank({buf,ground,lin,walls,box}){
  // A single 1.5 m row of steep triangles carries the masonry. Follow
  // both height profiles to taper it into the verge and the hall ramp.
  const z=214.94,stone=buf('plain',-1047,z),face=[0,0,-1];
  const colours=['#6e6761','#938980','#827d74','#756b60','#5f6465','#a19a90'].map(c=>lin(c));
  const point=(x,t,b=0)=>{
    const y=ground(x,215)-.09,Y=ground(x,216.5)+.14;
    return [x,y+(Y-y)*t,z+b];
  };
  walls.push([-1107,z,-986,z]);
  for(let x=-1106.5;x< -985;x+=1.5){
    const X=x+1.5,a=point(x,1),b=point(X,1),c=point(X,1,1.5),d=point(x,1,1.5);
    stone.quad(point(x,0),a,b,point(X,0),face,uv,lin('#4d4a45'));
    stone.quad(a,d,c,b,up,uv,lin('#a59e92'));
    stone.quad(d,point(x,.63,1.5),point(X,.63,1.5),c,[0,0,1],uv,lin('#877f76'));
    // Stagger the rubble courses. Reuse the existing plaster texture.
    const n=Math.max(1,Math.round((a[1]-point(x,0)[1])/.34));
    for(let j=0;j<n;j++){
      const split=.67+.29*Math.sin(54*j+x*37);
      for(const [k,l]of [[.014,split],[split+.029,1.489]]){
        const u=x+k,v=x+l,bias=.063*Math.cos(x+19*j);
        const p=(i,t)=>point(i,(j+t)/n,-.034);
        const tint=colours[Math.floor(Math.abs(x*37+k*23+j*51))%colours.length];
        stone.quad(p(u,.09),p(u+.018,.91),p(v-.024,.89+bias),p(v,.084+bias),face,uv,tint);
      }
    }
    if(x>=-1100&&x<=-994){
      const y=ground(x+.75,217.12);
      box('hedge',x+.75,y-.38,217.12,1.55,.76+.19*Math.sin(x*.48),1.06,[.77,.82,.61]);
    }
  }
}
