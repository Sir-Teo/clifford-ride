// Two stepped basins at 青怡路 and 蝶舞七街. The masonry screens
// stand behind the water in the view from the junction. Aerial outline,
// ornament placement and sources in docs/diewu-butterflies.md.
import * as T from './lib/three.module.min.js';

const cream='#e4d8be',stone='#c6b699',shade='#978672',dark='#272729';
const gold=[.715,.46,.137];
const colours=[[.91,.314,.358],[.913,.641,.167],[.094,.487,.698]];

export const basinCentres=[[-321.45,-1],[-303.17,1]];
export function rim(x,side){
  const p=[[-3.05,385.54],[3.02,385.54],[3.02,389.18],[1.63,389.18],
    [1.63,392.01],[.24,392.01],[.24,394.97],[1.89,394.97],[1.89,395.95]];
  for(let i=1;i<=8;i++){
    const a=i*Math.PI/8;
    p.push([-.58+2.47*Math.cos(a),395.95+2.47*Math.sin(a)]);
  }
  const line=p.map(([u,z])=>[x+side*u,z]);
  return side>0?line:line.reverse();
}

// The two panels have sinuous, almost vertical dark bars with gold
// butterflies. Reuse one pair of indexed wire patterns at both screens.
function grille(compact){
  const ribs=[],wings=[];
  const line=(points,group,radius)=>{
    const path=new T.CatmullRomCurve3(points.map(p=>new T.Vector3(...p)));
    group.push(new T.TubeGeometry(path,compact?7:13,radius,compact?3:6,false));
  };
  for(let i=-5;i<=5;i++){
    const u=i*.149,t=i/5;
    line([[u,0,0],[u-.23+.21*t*t,.56,0],[u-.27+.25*t*t,1.1,0],
      [u+.015,1.83,0],[u+.18-.164*t*t,2.32,0],[u,2.76,0]],ribs,.017);
  }
  for(const s of [-1,1]){
    const stroke=a=>line(a.map(([u,v])=>[u*s,1.583+v,.031]),wings,.013);
    stroke([[0,0],[.271,.37],[.635,.442],[.532,.117],[.31,-.014],[0,0]]);
    stroke([[0,0],[.415,-.051],[.46,-.297],[.251,-.384],[0,0]]);
    stroke([[0,.01],[.247,.164],[.492,.223],[.31,.025],[0,-.03]]);
    stroke([[0,.051],[.107,.311],[.163,.313]]);
    line([[0,0,.027],[.14*s,.21,.027],[.371*s,.32,.027],[.338*s,.196,.027],
      [.532*s,.189,.027],[.746*s,.605,.027]],wings,.016);
  }
  return {ribs,wings};
}

function screen({ground,box,put,at,solid},grille,x){
  const z=384.52,y=ground(x,z)+.055;
  for(const u of [-2.335,0,2.335]){
    const a=x+u;
    box('plain',a,y-.256,z,.838,.595,.801,stone);
    box('plain',a,y+.331,z,.737,.107,.747,cream);
    box('plain',a,y+.433,z,.598,2.522,.631,cream);
    for(const s of [-1,1]){
      box('plain',a,y+.542,z+.322*s,.371,2.284,.022,shade);
      box('plain',a,y+.596,z+.341*s,.297,2.153,.027,stone);
    }
    box('plain',a,y+2.918,z,.687,.133,.724,stone);
    box('plain',a,y+3.038,z,.614,.507,.622,cream);
    box('plain',a,y+3.54,z,.739,.091,.723,cream);
    box('plain',a,y+3.116,z+.319,.44,.341,.041,shade);
    box('plain',a,y+3.166,z+.338,.332,.244,.029,stone);
  }
  for(const u of [-1.1675,1.1675]){
    const a=x+u;
    box('plain',a,y+.036,z,1.77,.238,.326,shade);
    box('plain',a,y+3.006,z,1.795,.539,.515,stone);
    box('plain',a,y+3.537,z,1.713,.083,.618,cream);
    box('plain',a,y+3.08,z+.27,1.503,.367,.043,shade);
    box('plain',a,y+3.13,z+.299,1.391,.251,.042,stone);
    for(let i=-4;i<=4;i++)box('plain',a+i*.148,y+3.182,z+.335,.085,.085,.045,shade,0,0,Math.PI/4);
    for(const g of grille.ribs)put('metal',g,at(a,y+.256,z),dark);
    for(const g of grille.wings)put('metal',g,at(a,y+.256,z),gold);
    box('metal',a,y+1.613,z+.054,.038,.417,.036,gold);
  }
  solid(x,z,5.52,.84);
}

// The flared white bowl, moulded foot and rim rise from the pool
// floor. A dry lip is visible, no jets or water effects are assumed.
function dish({put,at,box},x,y,compact){
  const z=387.63,n=compact?14:32;
  const mould=[[.515,-.247],[.515,.212],[.478,.245],[.478,.326],[.392,.369],
    [.274,.43],[.226,.535],[.332,.707],[.654,.951],[.709,.976],[.709,1.065],
    [.607,1.065],[.573,.982],[.288,.837],[0,.81]];
  const g=new T.LatheGeometry(mould.map(p=>new T.Vector2(...p)),n);
  put('plain',g,at(x,y,z),cream);
  // Four arched reliefs on the neck. The farther faces repeat
  // the visible one. The square raised keys straddle the bowl lip.
  const arc=new T.TorusGeometry(.127,.028,compact?4:6,compact?8:14,Math.PI);
  for(let j=0;j<4;j++){
    const a=j*Math.PI/2;
    put('plain',arc,at(x+.322*Math.sin(a),y+.412,z+.322*Math.cos(a),a,-.50),stone);
  }
  for(let j=0;j<8;j++){
    const a=j*Math.PI/4;
    box('plain',x+.656*Math.sin(a),y+1.034,z+.656*Math.cos(a),.152,.067,.136,stone,a);
  }
}

export function diewuPools(env,compact=false){
  const {ground,pond,box,cyl,put,at,solid}=env;
  const globe=new T.SphereGeometry(1,compact?10:20,compact?6:12);
  const detail=new T.SphereGeometry(1,compact?8:12,compact?5:7);
  const pattern=grille(compact);
  const ball=(x,y,z,s,c,ry=0,rz=0)=>put('plain',s[0]>.4?globe:detail,at(x,y,z,ry,0,rz,s),c);
  function butterfly(x,y,z,a,c){
    const u=Math.cos(a),v=Math.sin(a);
    box('plain',x,y-.32,z,1.14,.588,1.135,stone);
    box('plain',x,y+.228,z,1.18,.075,1.172,cream);
    box('plain',x,y+.303,z,.952,.072,.97,stone);
    box('plain',x,y+.375,z,.736,.108,.752,cream);
    cyl('plain',x,y+.483,z,.284,.075,stone,compact?10:18,.221);
    ball(x,y+.927,z,[.408,.408,.408],cream);
    for(const s of [-1,1]){
      const wing=(d,h,w,b,tint,rotation,f)=>{
        ball(x+u*s*d+v*f,y+h,z-v*s*d+u*f,[w,b,.039],tint,a,s*rotation);
      };
      wing(.252,1.458,.355,.15,gold,.748,.157);
      wing(.252,1.458,.328,.132,c,.748,.181);
      wing(.18,1.162,.208,.123,gold,-.61,.233);
      wing(.18,1.162,.187,.098,c,-.61,.26);
      wing(.325,1.527,.058,.035,cream,.748,.213);
    }
    ball(x+v*.286,y+1.302,z+u*.286,[.042,.177,.043],'#584147',a);
    solid(x,z,1.14,1.135);
  }
  for(const [x,s] of basinCentres){
    const line=rim(x,s),y=Math.max(...line.map(([x,z])=>ground(x,z)))+.12;
    pond(line,{sharp:1,c:stone,y});
    // Follow the same stepped profile as the water and low collision rim.
    for(const [j,[l,a]] of line.entries()){
      const [r,b]=line[(j+1)%line.length];
      box('plain',(l+r)/2,y+.193,(a+b)/2,Math.hypot(l-r,b-a)+.214,.07,.744,cream,Math.atan2(a-b,r-l));
    }
    for(const [i,[u,z]] of [[2.861,389.12],[1.54,391.907],[.184,394.983]].entries())
      butterfly(x+s*u,y,z,-s*.71,colours[i]);
    dish(env,x,y,compact);
    screen(env,pattern,x);
  }
}
