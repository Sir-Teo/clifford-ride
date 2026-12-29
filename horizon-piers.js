// The parking strip stops against a planted bank. Slotted white piers
// and metal railings are visible behind the yellow hatch and scooters.
import {parkPoint as pos,runs,shoulderFloor} from './horizon-shoulder.js';

const uv=[[0,0],[0,1],[1,1],[1,0]],up=[0,1,0];
function margins({buf,ground,walls},row){
  const bed=(s,t)=>shoulderFloor(ground,s,t)+.139;
  const pt=(s,t,h)=>{const [x,z]=pos(s,t);return [x,h,z]};
  // Carry the bed up to the surveyed hedge and close the faces across
  // the two grassy breaks. Preserve the low rolled kerb along the bays.
  const height=(s,t)=>Math.max(ground(...pos(s,t))+.047,bed(s,t)+.094);
  const green=[.097,.148,.056],earth=[.224,.223,.197];
  for(let i=1;i<row.length;i++){
    const a=row[i-1],b=row[i],n=Math.ceil((b-a)/.56);
    walls.push([...pos(a,5.131),...pos(b,5.131)]);
    const [x,z]=pos(a,5.15),[X,Z]=pos(b,5.15),len=Math.hypot(X-x,Z-z),N=[(Z-z)/len,0,(x-X)/len];
    const edge=buf('plain',x,z);
    for(let j=0;j<n;j++){
      const s=a+(b-a)*j/n,S=a+(b-a)*(j+1)/n;
      const knee=t=>pt(t,5.133,bed(t,5.133)-.041);
      const cap=t=>pt(t,5.186,height(t,5.186));
      const rim=t=>pt(t,5.445,height(t,5.445));
      edge.quad(knee(s),cap(s),cap(S),knee(S),N,uv,earth);
      edge.quad(cap(s),rim(s),rim(S),cap(S),up,uv,green);
    }
  }
  for(const side of [-1,1]){
    const s=side===-1?row[0]:row.at(-1);
    const [x,z]=pos(s,2.46),[X,Z]=pos(s,5.164),len=Math.hypot(X-x,Z-z);
    const N=[side*(z-Z)/len,0,side*(X-x)/len],edge=buf('plain',x,z);
    const foot=t=>pt(s,t,bed(s,t)-.051);
    const head=t=>pt(s,t,Math.max(bed(s,t)+.006,ground(...pos(s,t))+.061));
    for(let k=0;k<14;k++){
      const t=2.421+.194*k,T=t+.194,q=[foot(t),foot(T),head(T),head(t)];
      edge.quad(...(side>0?q:q.reverse()),N,uv,earth);
    }
    walls.push([...pos(s,3.28),...pos(s,5.139)]);
  }
}

const facing='#e0dcd0',lintel='#ede9da',shade='#484640';
const stations=[[276.58,281.048,285.516],[288.045,292.61,297.215,301.88,306.588,311.326,315.923]];
// The two panels behind the yellow hatch. Stand the brass clear
// of the upright bars and reuse their metal batch.
function crest(sheet,point,normal){
  const brass=[.83,.516,.108];
  function path(points){
    for(let i=1;i<points.length;i++){
      const [x,y]=points[i-1],[X,Y]=points[i],scale=.014/Math.hypot(X-x,Y-y);
      const a=(y-Y)*scale,b=(X-x)*scale;
      sheet.quad(point(x+a,y+b),point(X+a,Y+b),point(X-a,Y-b),point(x-a,y-b),normal,uv,brass);
    }
  }
  path([[0,.436],[.436,0],[0,-.436],[-.436,0],[0,.436]]);
  for(const d of [-1,1]){
    path([[0,.215],[d*.064,.151],[d*.098,.077],[d*.183,.125],[d*.267,.132],[d*.242,.046],
      [d*.335,.057],[d*.426,0]]);
    path([[d*.426,0],[d*.298,.012],[d*.199,-.03],[d*.07,-.129],[0,-.141]]);
  }
}
function railings({ground,buf,box},array){
  const base=s=>ground(...pos(s,5.72));
  const t=5.697,metal=[.039,.043,.041];
  for(let i=0;i<array.length;i++){
    const s=array[i],[x,z]=pos(s,t),[A,B]=pos(s+.1,t),yaw=Math.atan2(z-B,A-x);
    const y=base(s);
    // Narrow dark slots sit within the pale masonry piers.
    const block=(u,d,h,w,k,l,c)=>{
      const [x,z]=pos(u,d);
      box('plain',x,y+h,z,w,k,l,c,yaw);
    };
    for(const k of [-1,1])block(s+k*.201,t,-.163,.286,2.105,.282,facing);
    block(s,t-.063,-.047,.144,1.958,.124,shade);
    block(s,t,1.91,.703,.204,.304,lintel);
    block(s,t,2.108,.731,.037,.314,facing);
    if(i===0)continue;
    const a=array[i-1],u=a+.292,v=s-.292,L=v-u;
    const [X,Z]=pos(a,t),w=Math.hypot(x-X,z-Z),N=[(z-Z)/w,0,(X-x)/w];
    const sheet=buf('metal',x,z),foot=base(a);
    const p=(m,h)=>{
      const [x,z]=pos(m,t);
      return [x,foot+(y-foot)*(m-a)/(s-a)+h,z];
    };
    if(s===301.88||s===306.588)crest(sheet,(d,h)=>{
      const [x,y,z]=p((u+v)/2+d,1.07+h);
      return [x+.026*N[0],y,z+.026*N[2]];
    },N);
    const tape=(m,y,n,h,k)=>sheet.quad(p(m,y),p(m,y+k),p(n,h+k),p(n,h),N,uv,metal);
    for(const h of [.267,1.421,1.677])tape(u,h,v,h,.036);
    const n=2*Math.ceil(L/.375);
    for(let j=0;j<n;j++){
      const m=u+L*j/n,r=u+L*(j+1)/n;
      tape(m,.131,m+.021,.131,1.604);
      if(j%2===0){
        tape(m,1.425,r,1.662,.022);
        tape(r,1.662,r+L/n,1.425,.022);
      }
    }
  }
}
export function shoulderPiers(W,items){
  for(const row of runs)margins(W,row);
  for(const array of stations)railings(W,array);
  for(const s of [282.763,294.343,299.816,308.37,313.973]){
    const [x,z]=pos(s,5.416);
    items.push({x,z,k:0,s:.837+.079*Math.cos(s),azimuth:s});
  }
}
