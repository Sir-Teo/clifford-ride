// Probable community rooms next to the fire station. The footprint is
// surveyed. The two-level elevation is an estimate (docs/service-hall.md).
import {wallSeed} from './architecture.js';

const outline=[-3987,8749,-3986,8954,-3608,8953,-3609,8748];
export function serviceHallModel(data){
  const b=data.buildings?.[39];
  if(data.serviceHall||b?.[0]!==1||b[1]!==6||b[2]!==1||b[3]!==''||
     b[5]!==0||b[4]?.length!==outline.length||outline.some((v,i)=>b[4][i]!==v))return data;
  return {...data,serviceHall:b};
}
export function atServiceHall({x,z,k}){
  // The footpath meets a break in the trees at the centre of the frontage.
  return k<=2&&x> -400&&x< -359&&z<875&&(z>859||z>854&&Math.abs(x+379.75)<5.6);
}

const ring=Array.from({length:4},(_,i)=>[outline[i*2]/10,outline[i*2+1]/10]);
const [x0,z0]=ring[3],[x1,z1]=ring[0],mx=(x0+x1)/2,mz=(z0+z1)/2;
const len=Math.hypot(x1-x0,z1-z0),U=(x1-x0)/len,V=(z1-z0)/len;
const landing=3.04,outer=15.9,run=outer-6.02,tread=.31,steps=7,end=landing+tread*steps;
function approach(ground){
  const height=(u,t)=>ground(mx+U*u-V*t,mz+V*u+U*t)+.072;
  const lo=Math.max(...ring.map(q=>ground(...q)))+.12;
  return {lo,rise:(lo-height(0,end))/(steps+1),ramp:height(-outer,1.37)-lo+.014};
}
export function serviceHallLift(x,z,ground){
  if(x< -399||x> -360||z<858||z>875)return 0;
  const u=(x-mx)*U+(z-mz)*V,t=(z-mz)*U-(x-mx)*V;
  if(t<0||t>16.02||Math.abs(u)>18.5)return 0;
  if(t>end)return .072;
  const {lo,rise,ramp}=approach(ground);
  const above=lo-ground(x,z);
  if(t<=landing&&Math.abs(u)<=6.02)return above;
  if(t>landing&&Math.abs(u)<=3.82)return above-rise*Math.ceil((t-landing)/tread);
  if(u>=-outer&&u<=-6.02&&Math.abs(t-1.37)<=1.135)return above+ramp*(-u-6.02)/run;
  return .072;
}

const ivory='#f4efdf',stone='#d5cbb7',slate='#555956',iron='#364043',grey='#91938b';
const room=[[.002,.002],[.248,.002],[.248,.248],[.002,.248]];
const uv=(u,v)=>[[0,0],[u,0],[u,v],[0,v]];
export function serviceHall({box,buf,lin,ground,solid},p){
  const heights=p.map(q=>ground(...q)),{lo,rise,ramp}=approach(ground);
  const foot=Math.min(...heights)-lo-.55,roof=8.05;
  const deck=p.map(([x,z])=>[x,lo+roof,z]);
  buf('plain',...p[0]).quad(...deck,[0,1,0],uv(6,11),lin('#77766d'));
  for(let i=0;i<4;i++){
    const [a,b]=p[i],[c,d]=p[(i+1)%4],L=Math.hypot(c-a,d-b),dx=(c-a)/L,dz=(d-b)/L;
    const nx=-dz,nz=dx,n=[nx,0,nz],angle=Math.atan2(nx,nz);
    const at=(u,y,t)=>[(a+c)/2+dx*u+nx*t,lo+y,(b+d)/2+dz*u+nz*t];
    const slab=(u,y,t,w,h,l,col,m='plain')=>box(m,...at(u,y,t),w,h,l,col,angle);
    const face=(u,y,t,w,h,col,m='plain',seed)=>{
      const q=u-w/2,r=u+w/2;
      buf(m,a,b).quad(at(q,y,t),at(r,y,t),at(r,y+h,t),at(q,y+h,t),n,
        seed===undefined?uv(w/3,h/3):room,lin(col),seed);
    };
    const front=i===3,long=i%2===1;
    face(0,foot,0,L,.49-foot,slate);
    face(0,.49,0,L,roof-.49,stone);
    slab(0,3.91,.09,L+.12,.19,.24,ivory);
    slab(0,7.84,.16,L+.58,.2,.4,ivory);
    slab(0,roof,-.105,L-(long?0:.42),.77,.21,stone);
    slab(0,roof+.77,-.105,L+(long?.1:-.52),.09,.31,ivory);

    // Tall casements in deep masonry bays, with smaller service windows
    // and paired louvres at each end. No projecting domestic balconies.
    const count=long?9:5,pitch=L/count;
    for(let j=0;j<count;j++){
      const u=(j-(count-1)/2)*pitch;
      if(front&&Math.abs(u)<5)continue;
      for(let k=0;k<2;k++){
        const sill=k?4.91:.86,wide=long?3.25:2.46,H=k?2.41:2.52;
        if(!long&&j===2){
          face(u,sill,.03,1.7,H,iron);
          for(let row=0;row<16;row++)face(u,sill+.06+row*.145,.055,1.7,.06,grey);
          continue;
        }
        const id=wallSeed(39,i,j*2+k);
        face(u,sill-.08,.025,wide+.16,H+.16,iron);
        face(u,sill,.044,wide,H,['#467070','#527472','#55757c'][id%3],'dquPane',id);
        for(const side of [-1,1])face(u+side*wide/6,sill,.068,.06,H,iron);
        face(u,sill+H-.58,.07,wide,.067,iron);
        slab(u,sill-.17,.13,wide+.34,.105,.31,ivory);
        slab(u,sill+H+.09,.19,wide+.45,.135,.45,ivory);
      }
      if(j<count-1&&!(front&&j===2))slab(u+pitch/2,.43,.11,.27,7.41,.27,ivory);
    }
    if(!front){
      for(const sign of [-1,1]){
        const u=sign*(L/2-.42);
        slab(u,.1,.117,.108,7.72,.114,grey,'metal');
        for(const y of [.58,3.41,7.03])slab(u,y,.123,.158,.066,.154,slate,'metal');
      }
      continue;
    }

    // North vestibule. Recessed glazed doors, fixed sidelights,
    // an upper reading-room window and a flat canopy with a dark drip.
    for(let k=-4;k<=4;k++){
      const u=1.31*k;
      face(u,4.33,.044,1.31,3.24,iron);
      face(u,4.41,.06,1.239,3.08,'#507576','dquPane',wallSeed(39,3,40+k));
      face(u,6.79,.085,1.31,.074,iron);
      face(u,.02,.055,1.31,3.43,iron);
      face(u,.105,.079,1.235,3.29,'#466161','foyer');
      face(u,2.38,.11,1.31,.081,iron);
      if(Math.abs(k)>1)face(u,.89,.115,1.31,.17,'#c4d9ce');
    }
    slab(0,.01,.134,.072,2.4,.087,iron,'metal');
    for(const side of [-1,1]){
      slab(side*.21,.79,.204,.047,.72,.08,'#caa66b','metal');
      slab(side*6.12,.01,.17,.39,7.83,.37,ivory);
      slab(side*5.25,0,2.47,.43,3.45,.43,stone);
      slab(side*5.25,0,2.47,.52,.39,.52,slate);
      const [x,,z]=at(side*5.25,0,2.47);
      solid(x,z,.52,.52,angle);
    }
    slab(0,3.45,1.64,12.44,.29,3.29,ivory);
    slab(0,3.74,1.65,12.53,.105,3.35,slate,'metal');
    for(let k=-3;k<=3;k++)slab(k*1.5,3.411,2.58,.39,.04,.28,'#fff3c9','white');

    // Forecourt on the street grade. The landing sits above the full
    // sloping foundation. Each nosing shares an edge with the next tread.
    const grade=(u,t)=>{
      const [x,,z]=at(u,0,t);
      return [x,ground(x,z)+.072,z];
    };
    const apron=buf('pave',a,b);
    for(let j=0;j<10;j++)for(let k=0;k<9;k++){
      const u=(j-5)*3.7,t=1.78*k;
      apron.quad(grade(u,t),grade(u+3.7,t),grade(u+3.7,t+1.78),grade(u,t+1.78),
        [0,1,0],uv(1.85,.89),lin('#cfc7b8'));
    }
    slab(0,foot,landing/2,12.04,-foot,landing,'#aca390');
    for(let k=1;k<=steps;k++){
      slab(0,foot,landing+(k-.5)*tread,7.64,-foot-rise*k,tread,stone,'pave');
      slab(0,-rise*k-.025,landing+k*tread,7.66,.026,.065,ivory);
    }
    // Steel handrails turn out at the top landing, leaving space to
    // pass behind the two posts supporting the canopy.
    for(const side of [-1,1]){
      const u=side*3.68,span=end-landing;
      const fall=steps*rise,angleX=Math.atan2(fall,span);
      for(const k of [0,3,steps]){
        slab(u,-rise*k-.04,landing+k*tread,.066,.96,.066,iron,'metal');
      }
      for(const y of [.48,.92]){
        box('metal',...at(u,y-fall/2-.03,(landing+end)/2),.062,.06,
          Math.hypot(span,fall),iron,angle,angleX);
        slab(side*4.8,y-.06,landing,2.24,.06,.065,iron,'metal');
      }
      slab(side*5.92,0,landing,.073,.92,.073,iron,'metal');
    }
    // Side ramp, level at the landing and meeting the court to the east.
    const y=ramp;
    const slope=Math.atan2(-y,run),length=Math.hypot(run,y),mid=-(outer+6.02)/2;
    const bar=(h,t,w,c)=>box('metal',...at(mid,y/2+h-w/2,t),length,w,w,c,angle,0,slope);
    const rampFace=(u,h)=>at(u,h,.235),back=(u,h)=>at(u,h,2.505);
    apron.quad(rampFace(-outer,y),rampFace(-6.02,0),back(-6.02,0),back(-outer,y),
      [-dx*Math.sin(slope),Math.cos(slope),-dz*Math.sin(slope)],uv(run/2,1),lin(stone));
    for(const [f,s] of [[rampFace,-1],[back,1]])
      apron.quad(f(-outer,foot),f(-6.02,foot),f(-6.02,0),f(-outer,y),
        [nx*s,0,nz*s],uv(run/2,1),lin(grey));
    apron.quad(rampFace(-outer,foot),back(-outer,foot),back(-outer,y),rampFace(-outer,y),
      [-dx,0,-dz],uv(1,1),lin(grey));
    for(const t of [.34,2.4]){
      for(const h of [.56,.94])bar(h,t,.055,iron);
      for(let k=0;k<=6;k++)slab(-outer+run*k/6,y*(1-k/6)-.02,t,.059,.96,.059,iron,'metal');
    }
  }
  return {lo,top:lo+roof+.86,floors:2};
}
