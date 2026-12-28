// The garden between 6座 and 7座. The no-entry plate looks towards
// the 7座 end of the street. The opening behind the palms stays dark.
import {noEntry} from './garden-traffic.js';
import {wingDetail} from './horizon-seven.js';
import {courtPoint as p,paths,yaw,plazaY,meetingFace} from './horizon-meeting.js';
const up=[0,1,0],plain=[[0,0],[1,0],[1,1],[0,1]];
const leaf=[.313,.582,.108],lime=[.615,.85,.167],white='#edece9';
function service(W){
  const {ground,box,buf,walls}=W;
  const piece=(u,d,y,w,h,l,c,m='plain')=>{
    const [x,z]=p(u,d);
    box(m,x,y,z,w,h,l,c,yaw);
  };
  // Three broad, shallow vents below the two white screen stacks.
  for(const u of [14.442,21.521,24.28]){
    piece(u,11.156,18.484,2.43,.874,.083,'#524e48');
    for(let i=0;i<8;i++)piece(u,11.031,18.566+i*.091,2.386,.053,.174,'#bcb8a6');
    piece(u,11.143,19.354,2.509,.122,.249,'#d5d0c4');
  }
  piece(19.101,11.281,17.241,.148,47.891,.31,'#b8bab6');
  const base=ground(...p(17.296,11.28))+.05;
  piece(17.296,11.23,base-.058,1.723,2.247,.101,'#191a1e');
  piece(17.296,11.169,base+2.138,1.771,.087,.129,'#6c6a5e');
  walls.push([...p(16.402,11.145),...p(18.184,11.145)]);
  // The side walls increase in height as the ground descends.
  const batch=buf('plain',...p(17,8)),tone=[.766,.748,.711];
  for(const k of [-1,1]){
    const u=17.296+k*1.074;
    const at=(v,t,y)=>{
      const [x,z]=p(v,5.517+t*5.617);
      return [x,ground(x,z)+(y?.126+.812*t:-.118),z];
    };
    const rail=(side,t,h)=>at(u+side*.09,t,h);
    const face=(coords,n)=>batch.quad(...coords,n,plain,tone);
    const normal=([a,,b],[c,,d])=>{
      const len=Math.hypot(a-c,b-d);
      return [(b-d)/len,0,(c-a)/len];
    };
    for(let j=0;j<8;j++){
      const t=j/8,T=(j+1)/8;
      const a=rail(-1,t,1),A=rail(-1,T,1),b=rail(1,t,1),B=rail(1,T,1);
      face([a,b,B,A],up);
      face([rail(-1,T,0),rail(-1,t,0),a,A],normal(A,a));
      face([rail(1,t,0),rail(1,T,0),B,b],normal(b,B));
    }
    const a=rail(-1,0,1),b=rail(1,0,1);
    face([rail(-1,0,0),rail(1,0,0),b,a],normal(a,b));
    walls.push([...p(u,5.517),...p(u,11.134)]);
  }
}

function paving({buf,ground}){
  const batch=buf('plain',...p(17,2)),at=(u,d)=>{
    const [x,z]=p(u,d);return [x,ground(x,z)+.067,z];
  };
  for(const [l,r,a,b]of paths){
    const m=Math.ceil((r-l)/.657),n=Math.ceil((b-a)/.739);
    for(let i=0;i<m;i++)for(let j=0;j<n;j++){
      const u=l+i*(r-l)/m,d=a+j*(b-a)/n,U=u+(r-l)/m,D=d+(b-a)/n;
      const q=[at(u,d),at(U,d),at(U,D),at(u,D)];
      const t=.493+.077*Math.sin(27*i+45*j);
      batch.quad(...q,up,q.map(([x,,z])=>[x*.517,z*.517]),[t,t*.897,t*.744]);
    }
  }
}
function island({ground,box,walls},items){
  const y=ground(...p(19.923,1.14))+.497;
  const put=(u,d,h,w,k,l,c)=>{const [x,z]=p(u,d);box('plain',x,h,z,w,k,l,c,yaw)};
  put(19.933,2.842,y-.872,2.804,.811,3.887,'#64533d');
  for(const side of [-1,1]){
    for(const along of [true,false]){
      const u=19.933+(along?side*1.478:0),d=2.842+(along?0:side*2.001);
      const w=along?.177:2.96,l=along?3.982:.17;
      put(u,d,y-1.155,w,1.118,l,'#858077');
      put(u,d,y-.037,w+.08,.073,l+.08,'#beb6a6');
      const a=along?0:w/2,b=along?l/2:0;
      walls.push([...p(u-a,d-b),...p(u+a,d+b)]);
    }
  }
  // Keep the existing tree at (1356.7,420). A shorter palm and an
  // irregular light stone share the bed by the front edge.
  const [x,z]=p(20.336,2.047);
  items.push({x,z,y:y-.11,k:1,s:.465});
  for(const [u,d] of [[18.986,1.412],[19.121,2.245],[18.978,3.279],[20.766,3.916],[20.622,1.361]]){
    const [x,z]=p(u,d);
    items.push({x,z,k:2,y:y-.073,s:.615,c:d>2?leaf:lime});
  }
  put(19.484,1.296,y-.083,.483,.212,.41,'#a49178');
  put(19.547,1.336,y+.098,.345,.164,.304,'#b39f84');
}
function garden(W,items){
  const {ground,cyl,solid,box,beam,V}=W;
  const place=(u,d,k,s,c)=>{
    const [x,z]=p(u,d);
    items.push({x,z,k,s,c,azimuth:u-d});
  };
  for(let i=0;i<10;i++){
    place(15.689,.431+i*.908,2,.747,i<5?lime:leaf);
    place(23.817,2.204+i*.717,2,.825,i<6?lime:leaf);
  }
  for(let i=0;i<6;i++){
    place(12.28+.525*i,2.108,2,.69,leaf);
    place(13.163+.417*i,5.119,2,.656,lime);
    place(23.82+.457*i,2.026,2,.605,leaf);
    place(23.86+.457*i,8.56,2,.684,lime);
  }
  for(const u of [18.986,20.94])for(let i=0;i<8;i++)place(u,5.397+i*.625,2,.718,leaf);
  const [x,z]=p(12.094,6.86),h=ground(x,z);
  solid(x,z,.128,.128);
  cyl('metal',x,h-.078,z,.055,1.145,'#ae3735',8);
  box('metal',x,h+.937,z,.307,.091,.098,'#ae3735',yaw);
  const [X,Z]=p(12.183,-3.533),g=ground(X,Z),[U,T]=p(12.183,-2.962);
  solid(X,Z,.175,.14);
  cyl('plain',X,g-.095,Z,.156,.258,'#aaa699',8);
  cyl('metal',X,g+.099,Z,.039,2.719,white,8);
  const point=t=>V(X+(U-X)*t,g+2.805+.074*Math.sin(Math.PI*t),Z+(T-Z)*t);
  for(let i=0;i<6;i++)beam('metal',point(i/6),point((i+1)/6),.046,.046,white);
  noEntry(W,U,g+2.39,T,yaw+Math.PI*.5);

  // The nearest opening behind the ironwork is infilled. The next bay
  // has a green window behind its stone pier, visible from the 6座 end.
  const backing=(u,d,y,h,l,c,m='plain')=>{
    const [x,z]=p(u,d);
    box(m,x,plazaY+y,z,.094,h,l,c,yaw);
  };
  backing(27.832,2.24,.264,5.225,2.694,'#dfd4b9');
  backing(27.278,5.49,1.778,1.889,2.206,'#a1bdb6','foyer');
  backing(27.179,5.49,2.955,.053,2.206,'#445451');
  backing(27.187,5.612,1.778,1.889,.049,'#445451');
  // A fixed two-panel guard with crossed diagonals and roundels.
  const iron='#383835',bar=(a,b,r=.036)=>beam('metal',V(...a),V(...b),r,r,iron);
  const R=(d,h)=>{
    const [x,z]=p(26.915,d);
    return [x,plazaY+.269+h,z];
  };
  for(const h of [.057,.926])bar(R(.98,h),R(3.508,h),.049);
  for(const d of [.98,2.244,3.508])bar(R(d,0),R(d,.943));
  for(const d of [1.612,2.876]){
    for(const k of [-1,1])bar(R(d-.62,.487+k*.421),R(d+.62,.487-k*.421),.021);
    const arc=j=>R(d+.386*Math.cos(j*Math.PI/8),.49+.386*Math.sin(j*Math.PI/8));
    for(let j=0;j<16;j++)bar(arc(j),arc(j+1),.022);
  }
  // The dark bike has a light rear frame and a red box above it.
  const [A,B]=p(24.616,.321),y=ground(A,B)+.067;
  items.push({x:A,z:B,k:5,s:yaw+Math.PI/2,y,c:[.049,.057,.057]});
  const [a,b]=p(23.957,.321);
  box('plain',a,y+.82,b,.432,.281,.374,'#93372d',yaw);
  box('metal',a,y+1.098,b,.438,.039,.383,'#702820',yaw);
}
export function sideCourt(W,items){
  const pair=[1151,1152].map(i=>W.pts(W.D.buildings[i][4]));
  const [six,seven]=pair;
  if(!meetingFace('6座',six,10)||!meetingFace('7座',seven,5))return;
  for(const k of [0,1]){
    wingDetail(W,pair[k],k?5:10,plazaY,7,k===1);
    wingDetail(W,pair[k],k?4:11,plazaY,8,k===1);
  }
  service(W);
  paving(W);
  island(W,items);
  garden(W,items);
}
