// Wire fences beside the eastern and western shoulders of 祈福天湖一街.
// The angled supports turn back towards the road.
import {westPoint} from './horizon-parking.js';
import {eastPoint} from './horizon-east-bays.js';

function covers({buf,ground}){
  const top=[0,1,0],uv=[[0,0],[1,0],[1,1],[0,1]];
  for(const [s,t] of [[147.69,3.57],[149.13,3.57]]){
    const material=buf('metal',...westPoint(s,t));
    const pt=(u,v,h)=>{
      const [x,z]=westPoint(s+u,t+v);
      return [x,ground(x,z)+h,z];
    };
    const plate=(u,v,w,l,y,c)=>material.quad(
      pt(u,v,y),pt(u,v+l,y),pt(u+w,v+l,y),pt(u+w,v,y),top,uv,c);
    plate(-.598,-.686,1.196,1.372,.152,[.096,.102,.11]);
    for(let i=0;i<6;i++)plate(-.565+i*.19,-.652,.183,1.304,.159,[.213,.223,.219]);
    for(const u of [-.49,.49])plate(u-.027,-.156,.054,.312,.165,[.042,.047,.049]);
  }
}
function wireRun({box,ground,buf,solid,beam,V},point,start,end,t,n,post='#7f8175',arm='#979587'){
  const pos=(d,t,h)=>{
    const [x,z]=point(d,t);
    return [x,ground(x,z)+h,z];
  };
  const line=(p,q,w,c)=>beam('metal',V(...p),V(...q),w,w,c);
  // Keep the angle brackets distinct from the long wire runs. Each
  // wire is one double-sided strip to avoid many tiny cylinders.
  for(let i=0;i<=n;i++){
    const s=start+(end-start)*i/n,[x,y,z]=pos(s,t,-.14);
    box('metal',x,y,z,.052,1.896,.052,post);
    line(pos(s,t,1.733),pos(s,t-.246,2.109),.043,arm);
    if(i===n)break;
    const d=start+(end-start)*(i+1)/n,[X,,Z]=pos(d,t,0);
    const length=Math.hypot(X-x,Z-z),a=Math.atan2(z-Z,X-x);
    const N=[-Math.sin(a),0,-Math.cos(a)],material=buf('metal',x,z);
    solid((x+X)/2,(z+Z)/2,length,.072,a);
    const wire=(p,q,r,h)=>material.quad(p,q,r,h,N,[[0,0],[0,1],[1,1],[1,0]],[.046,.051,.047]);
    for(const h of [.39,.75,1.11,1.47,1.739,1.939,2.109]){
      const u=h>1.739?t-.246*(h-1.739)/.37:t;
      wire(pos(s,u,h),pos(s,u,h+.012),pos(d,u,h+.012),pos(d,u,h));
    }
    for(let j=1;j<8;j++){
      const u=s+(d-s)*j/8;
      wire(pos(u,t,.24),pos(u,t,1.731),pos(u+.011,t,1.731),pos(u+.011,t,.24));
    }
  }
}
export function eastFence(W){
  wireRun(W,eastPoint,411.25,484.65,5.676,23,'#30433d','#414c44');
}
export function westFence(W,items){
  covers(W);
  wireRun(W,westPoint,94.23,186.44,5.77,36);
  for(let s=77;s<191;s+=.751){
    if(Math.abs(s-157.47)<1.1||Math.abs(s-175.16)<1.36||Math.abs(s-119.05)<.67)continue;
    const [x,z]=westPoint(s,5.489);
    items.push({x,z,k:2,s:.753+.103*Math.sin(3*s),c:[.332,.617,.278]});
  }
}
