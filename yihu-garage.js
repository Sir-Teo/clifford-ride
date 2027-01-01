// Open part of the garage descent south of the private drive.
// The reference does not show the layout beyond the first lintel.
import {garagePoint as at,rampHeight,rampHalf as w,rampYaw,rail,rampLength as L} from './yihu-garage-plan.js';

const uv=[[0,0],[1,0],[1,1],[0,1]];
const plaster=[.734,.717,.679],cap=[.228,.189,.128],shadow=[.238,.215,.177];
const S=Math.sin(rampYaw),C=Math.cos(rampYaw),front=[-S,0,-C];
const point=(u,s,y)=>{
  const [x,z]=at(u,s);
  return [x,y,z];
};

export function yihuGarage({ground,buf,box,walls},items,compact){
  const paint=buf('plain',...at(0,L/2)),lane=buf('lane',...at(0,L/2));
  const floor=(u,s)=>rampHeight(u,s,ground);
  const bottom=floor(0,L),top=bottom+4.167;
  const part=(u,s,y,a,d,h,c,m='plain')=>box(m,...point(u,s,y),a,h,d,c,rampYaw);
  // The two downhill walls start at different levels on the crossfall.
  // Keep the caps above the rising verge and level at the lintel.
  const knee=9;
  const panel=(p,n,c,flip=false)=>paint.quad(...(flip?p.reverse():p),n,uv,c);
  function deck(u,v,s,t,h,c,batch=paint){
    const corners=[[u,s],[u,t],[v,t],[v,s]];
    const p=corners.map(([a,b])=>point(a,b,floor(a,b)+h));
    const a=(p[0][1]-p[3][1])/(v-u),b=(p[0][1]-p[1][1])/(t-s);
    const k=1/Math.hypot(a,1,b);
    batch.quad(...p,[(a*C+b*S)*k,k,(b*C-a*S)*k],corners.map(([x,z])=>[x*.49,z*.49]),c);
  }
  // Transverse grooves on the incline and the slotted threshold drain.
  // Keep both materials on the same eased slope as the bicycle wheels.
  for(let i=0;i<46;i++){
    const s=i*.6,shade=.389-.195*(s/L)**4;
    deck(-w-.033,w+.033,s,s+.6,0,[shade,shade*.961,shade*.913],lane);
  }
  for(let s=.684;s<L-.22;s+=compact?.228:.166)
    deck(-w,w,s,s+.027,.008,[.123,.117,.107]);
  // The oblique view shows breaks between grate panels. A single run
  // of bars passes beneath the spine separating the two rows of slots.
  const iron=[.139,.128,.112],joint=[.224,.203,.178];
  deck(-w,w,.062,.401,.012,[.036,.034,.031]);
  for(const s of [.062,.222,.383])deck(-w,w,s,s+.018,.025,iron);
  for(let i=0;i<=66;i++){
    const u=w*(i/33-1),r=i%6?.009:.018;
    deck(Math.max(-w,u-r),Math.min(w,u+r),.08,.383,.019,i%6?iron:joint);
  }
  for(const dir of [-1,1]){
    const u=dir*w,ext=dir*(w+.348),inner=[-dir*C,0,dir*S],outer=[dir*C,0,-dir*S];
    const A=(s,h)=>point(u,s,h),B=(s,h)=>point(ext,s,h);
    const start=floor(u,0),rise=start+.826-top;
    const head=s=>top+rise*Math.min(1,(L-s)/(L-knee));
    const foot=(s,y)=>Math.min(y,ground(...at(ext,s)))-.267;
    walls.push([...at(rail*dir,0),...at(rail*dir,L+.165)]);
    const end=foot(0,start);
    let s0=0,y0=start,f0=end;
    for(let i=1;i<=23;i++){
      const t=i===8?knee:i*1.2,Y=floor(u,t),f=foot(t,Y),a=head(s0),b=head(t);
      const face=(base,end,high,highEnd,col)=>
        panel([A(s0,base),A(t,end),A(t,highEnd),A(s0,high)],inner,col,dir<0);
      face(f0,f,y0+.129,Y+.129,shadow);
      face(y0+.129,Y+.129,y0+.222,Y+.222,[.493,.451,.391]);
      face(y0+.222,Y+.222,a,b,plaster);
      panel([B(s0,f0),B(t,f),B(t,b),B(s0,a)],outer,plaster,dir>0);
      s0=t;y0=Y;f0=f;
    }
    // The coping projects over both faces. Only its change of grade needs a join.
    const I=(s,y)=>point(u-dir*.045,s,y),O=(s,y)=>point(ext+dir*.045,s,y);
    for(const [s,t] of [[0,knee],[knee,L]]){
      const a=head(s),b=head(t),k=(a-b)/(t-s),g=1/Math.hypot(1,k);
      panel([I(s,a),I(t,b),I(t,b+.115),I(s,a+.115)],inner,cap,dir<0);
      panel([O(s,a),O(t,b),O(t,b+.115),O(s,a+.115)],outer,cap,dir>0);
      panel([I(s,a+.115),I(t,b+.115),O(t,b+.115),O(s,a+.115)],[k*S*g,g,k*C*g],cap,dir<0);
      panel([I(s,a),I(t,b),O(t,b),O(s,a)],[-k*S*g,-g,-k*C*g],shadow,dir>0);
    }
    const y=head(0);
    panel([A(0,end),A(0,y),B(0,y),B(0,end)],front,plaster,dir<0);
    panel([I(0,y),I(0,y+.115),O(0,y+.115),O(0,y)],front,cap,dir<0);
    // Different proportions of the blue notices on the two walls.
    const d=dir>0?.684:.331,s=dir>0?4.691:8.852;
    part(u-dir*.019,s,floor(u,s)+.601,.046,d,.486,'#1c3e74');
    for(let i=0;i<4;i++)part(u-dir*.047,s,floor(u,s)+.708+i*.081,.011,d*.749,.018,'#aec5d8');
  }
  // Tile-sided louvred shaft and the low blue notice facing the ramp.
  const h=ground(...at(3.99,1.48));
  part(3.942,1.514,h-.418,1.036,1.357,2.652,'#d9d3bd');
  part(3.942,1.514,h+2.213,1.193,1.473,.122,'#756957');
  part(3.942,.819,h+.392,.783,.062,1.669,'#2e3029','metal');
  for(let i=0;i<15;i++)part(3.942,.756,h+.456+i*.109,.772,.109,.042,'#5b584a','metal');
  walls.push([...at(w+.17,.213),...at(4.423,.824)],[...at(4.423,.824),...at(4.423,2.19)],
    [...at(4.423,2.19),...at(w+.17,2.19)]);
  for(const u of [3.565,4.26])part(u,.192,h-.114,.041,.054,1.406,'#544635','metal');
  // The white rule sits inside a narrow blue rim. Keep the two
  // rows as flat, separated strokes rather than guessing the wording.
  part(3.914,.178,h+.871,.899,.066,.578,'#143a6f');
  function mark(x,y,width,height){
    const a=x-width/2,b=x+width/2,s=.139;
    panel([point(a,s,h+y),point(a,s,h+y+height),point(b,s,h+y+height),point(b,s,h+y)],front,[.521,.617,.701]);
  }
  for(const y of [.887,1.416])mark(3.914,y,.867,.017);
  for(const x of [3.489,4.339])mark(x,.904,.017,.512);
  for(const y of [1.004,1.226])for(let i=0;i<7;i++){
    const x=3.575+i*.113;
    const k=i+(y>1.1?3:0);
    mark(x-.032,y+.014,.013,.075);
    mark(x+.013,y+.075,.057,.013);
    mark(x+.013,y+.045,k%2?.04:.061,.012);
    mark(x+.013,y+.013,k%3?.057:.033,.012);
    mark(x+(k%2?.032:.01),y+.025,.012,.02);
  }
  // The hedges in the street views follow the outer lips. Replace
  // the short generated rows that would otherwise cross the floor.
  for(const [u,s] of [[-5.67,5.268],[-5.63,12.981],[-5.75,23.904],[5.642,7.43],
    [5.684,18.68],[5.646,25.631]]){
    const [x,z]=at(u,s);
    items.push({x,z,k:0,s:1.283,crown:0,stretch:1.116,azimuth:s});
  }
  for(const dir of [-1,1])for(let i=0;i<15;i++){
    const s=dir>0?2.95+i*1.2:i*1.213;
    const [x,z]=at(dir*(4.788+.124*Math.sin(i)),s);
    items.push({x,z,k:2,s:1.39+.136*Math.cos(i),c:[.687,.925,.552]});
  }
  // Stop at the shadow line under the lintel. The five red rings and
  // yellow rectangle are legible in outline only at this distance.
  walls.push([...at(-rail,L),...at(rail,L)]);
  part(0,L+.221,bottom-.205,2*(w+.349),.451,top-bottom+.205,'#dedbcc');
  part(0,L+.221,top,2*(w+.349),.456,.115,'#796849');
  part(0,L-.037,bottom-.031,2*w,.081,2.414,'#101014');
  part(0,L-.099,bottom+2.326,2*w,.164,.062,'#bcb49e');
  for(const u of [-3.047,3.047])part(u,L-.08,bottom,.075,.146,2.335,'#77735f');
  for(let i=0;i<5;i++){
    const x=2.129-i*.839,y=bottom+2.662;
    const p=(r,k)=>point(x+r*Math.cos(k*Math.PI/10),L-.035,y+r*Math.sin(k*Math.PI/10));
    for(let k=0;k<20;k++)panel([p(.194,k),p(.194,k+1),p(.259,k+1),p(.259,k)],front,[.416,.028,.017]);
  }
  part(-2.024,L-.039,bottom+2.401,.713,.071,.553,'#daa725');
  for(const y of [2.502,2.629,2.756])part(-2.024,L-.091,bottom+y,.552,.034,.032,'#735521');
}
