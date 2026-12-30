// Probable community rooms next to the fire station. The footprint is
// surveyed. The four-level elevation follows the 2017 street views (docs/service-hall.md).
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
export function serviceHall({box,buf,lin,ground},p){
  const heights=p.map(q=>ground(...q)),{lo,rise,ramp}=approach(ground);
  const foot=Math.min(...heights)-lo-.55,roof=14.25;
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
    const light='#f2f0ec',tile='#555660',frame='#292d36';
    face(0,foot,0,L,-foot,slate);
    face(0,0,0,L,roof+.55,light);
    slab(0,roof+.55,-.08,L+.05,.09,.21,light);
    // The lower wall stands back from the charcoal upper grid.
    slab(0,3.22,.34,L+1.36,.35,.68,tile);
    const count=long?5:3,pitch=(L-8)/count;
    for(let j=0;j<count;j++){
      const u=(j-(count-1)/2)*pitch;
      face(u,.03,.03,3.24,2.69,frame);
      face(u,.08,.06,3.07,2.53,'#37474f','foyer');
      face(u,.08,.075,.062,2.53,frame);
      face(u,2.23,.081,3.08,.066,frame);
      if(front){
        face(u-pitch*.4,1.28,.05,.73,.97,'#bcbabc');
        face(u-pitch*.4,1.32,.06,.67,.89,light);
        face(u-pitch*.4,1.97,.07,.21,.105,'#a04236');
      }
      for(let k=0;k<3;k++){
        const y=3.57+k*3.46,id=wallSeed(39,i,3*j+k);
        // Window, paired screens and flush white infills alternate on
        // the middle tier. Thin faces keep the slats in the wall batch.
        const win=(a,w)=>{
          face(a,y+.88,.071,w,2.23,frame);
          face(a,y+.98,.09,w-.17,2.04,'#404b59','dquPane',id);
          face(a,y+2.69,.121,w,.065,frame);
          face(a,y+.9,.125,.057,1.83,frame);
        };
        if(!front){
          win(u,2.73);
          face(u,y+.07,.055,2.91,.77,light);
          continue;
        }
        const third=pitch/3;
        for(let l=-1;l<=1;l++){
          const a=u+l*third;
          if(k===1?l!==0:l===0)win(a,third-.09);
          else if(k!==1||j%2){
            face(a,y,.048,third,3.28,frame);
            face(a,y+.08,.08,third-.14,3.06,'#72747d');
            for(let r=0;r<10;r++)face(a,y+.16+r*.302,.109,third,.15,frame);
            face(a,y,.135,.068,3.19,frame);
          }
          if(l<1)face(a+third/2,y,.155,.12,3.25,tile);
        }
      }
    }
    for(let k=0;k<4;k++){
      const y=3.37+k*3.46;
      slab(0,y,.205,L-7.84,k===3?.4:.25,.51,tile);
    }
    for(let j=0;j<=count;j++)slab((j-count/2)*pitch,3.55,.25,.33,10.5,.56,tile);
    for(const s of [-1,1]){
      const u=s*(L/2-2);
      for(let k=0;k<3;k++){
        const y=3.99+3.46*k;
        face(u,y,.035,3.77,.56,frame);
        face(u,y+.05,.055,3.68,.43,'#56606b','dquPane',wallSeed(39,i,60+3*s+k));
        for(const post of [-1,0,1])face(u+post*.91,y,.076,.065,.55,frame);
      }
    }
    if(!front)continue;
    // Two adjacent blue plaques at the western door. Lettering unresolved.
    for(const u of [14.23,14.89])face(u,1.88,.041,.61,.42,'#244c88');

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
    // Steel handrails turn out at the top landing.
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
  return {lo,top:lo+roof+.64,floors:4};
}
