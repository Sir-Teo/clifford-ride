// 祈福交通中心. All distances are in metres. The original walls, wall
// signs and striped sphere remain in world.js and landmarks.js.
import {isCliffordHotel} from './hotel.js';

const hash=a=>a?.reduce((h,n)=>Math.imul(31,h)+n|0,0);
const faceLength=Math.hypot(86.3,33.4),ux=86.3/faceLength,uz=33.4/faceLength;
const origin=[785.8+ux*16,-892.8+uz*16];
const south={a:origin,dx:-uz,dz:ux,length:26.6,width:5.65};
const west={a:[742.81,-935.65],dx:1,dz:0,length:22.36,width:4.85};
const cream='#e9e5d8',lead='#696f6e',silver='#bebdb5',chalk='#f7f4e8';

// Apply only to generated scenery. Cars, lights and low vegetation
// under the clear spans stay in place.
export function transportBlocked({x,z,k}){
  if(x<741||x>805||z< -945||z> -855||k!==0&&k!==2)return false;
  for(const {a,dx,dz,length,width} of [west,south]){
    const u=(x-a[0])*dx+(z-a[1])*dz,v=(z-a[1])*dx-(x-a[0])*dz;
    if(k===0&&u> -1&&u<length+2.5&&Math.abs(v)<width/2+2.34)return true;
    if(k===2&&a===origin&&Math.abs(u-25)<1.6&&Math.abs(v)<2.8)return true;
  }
  return false;
}

// Trace distance along the long northern edge and perpendicular to it.
// The west end is clipped diagonally and the two long sides converge.
function roof({box,cyl,buf,lin},t){
  const L=Math.hypot(124.8,53.7),dx=124.8/L,dz=53.7/L,ry=-Math.atan2(dz,dx);
  const pos=(u,h,v)=>[769.1+u*dx-v*dz,t.top+h,-963.3+u*dz+v*dx];
  const end=v=>Math.max(.89,20.6+(v-58.2)*.402);
  const back=u=>Math.min(57.23,57.22-(u-43.2)*.0371);
  const deck=buf('plain',825,-912),uv=[[0,0],[1,0],[1,1],[0,1]];
  const ring=t.p.map(([x,z])=>[x,t.top-.903,z]);
  for(let i=1;i<ring.length-1;i++){
    const j=deck.nv;
    for(const p of [ring[0],ring[i],ring[i+1]])deck.v(...p,0,1,0,0,0,...lin('#494c49'));
    deck.tri(j,j+1,j+2);
  }
  const sx=(806-769.1)*dx+63.3*dz,sz=63.3*dx-(806-769.1)*dz;
  function part(u,v,w,d,h,H,c,m='plain'){
    // The old striped sphere stands on a drum Ø6 m. Leave room for
    // the actual support on both axes as well as the wider ball above.
    if(h+H> -1&&Math.hypot(Math.max(0,Math.abs(sx-u)-w/2),
      Math.max(0,Math.abs(sz-v)-d/2))<3.15)return;
    box(m,...pos(u,h,v),w,H,d,c,ry);
  }
  const us=Array.from({length:21},(_,i)=>.87+i*6.682);
  const vs=[1,12.15,18.8,24.32,29.77,35.7,41.1,46.75];
  const panelColours=['#656865','#817e76','#787976','#5b6261','#737571','#696c68'];
  let panels=0;
  for(let i=1;i<us.length;i++){
    const u=us[i-1],U=us[i],finish=back(U);
    for(let j=0;j<vs.length;j++){
      const v=vs[j],V=vs[j+1]??finish;
      const a=Math.max(end(V),u)+.22,b=U-.22;
      if(a>b-.5)continue;
      const key=(i*23+j*31+Math.floor(i/4))%panelColours.length;
      deck.quad(pos(a,-.876,v+.14),pos(a,-.876,V-.14),pos(b,-.876,V-.14),
        pos(b,-.876,v+.14),[0,1,0],uv,lin(panelColours[key]));
      panels++;
      // Alternating dark fields and lighter rows of standing seams.
      if(i<19&&((i*3+j)%5<3||j===0)&&b-a>4){
        for(let k=1;k<=6;k++)part(a+(b-a)*k/7,(v+V)/2,.087,V-v-.35,-.875,.095,'#9d9b91','metal');
      }
    }
  }
  // Longitudinal beams with non-continuous secondary members. Cross
  // beams break around plant pads. Their supporting piers sit inboard.
  for(const [i,u] of us.entries()){
    const v=.92,V=Math.min(back(u),8.97+(u-.81)*2.48);
    const heavy=i%2===0,w=heavy?.49:.29;
    const cut=Math.abs(u-sx)<3.5?[[v,sz-3.42],[sz+3.42,V]]:[[v,V]];
    for(const [a,b] of cut){
      part(u,(a+b)/2,w,b-a,-.225,.407,cream);
      part(u,(a+b)/2,w+.11,b-a,.182,.072,chalk);
    }
    for(const k of [v,12.15,24.32,35.7,46.75,V]){
      if(k>V)continue;
      part(u,k,w+.1,.53,-.91,.692,silver);
    }
  }
  for(const v of vs){
    const first=end(v)+.02,last=v===1||v===29.77||v===41.1?134.51:121.13;
    const wide=v===12.15||v===35.7;
    const segments=Math.abs(v-sz)<3.5?[[first,sx-3.61],[sx+3.61,last]]:
      v===18.8?[[first,70],[83,last]]:v===29.77?[[first,51],[56,last]]:[[first,last]];
    for(const [a,b] of segments){
      part((a+b)/2,v,b-a,wide?.58:.315,-.614,.382,cream);
      part((a+b)/2,v,b-a,wide?.64:.395,-.232,.063,chalk);
    }
  }
  // Opaque east service bay and raised covers beside the smaller areas
  // of visible plant. Dimensions are fitted to the bright roof patches.
  for(const [u,v,w,d] of [[127.86,21,10.7,14.2],[47.5,14.5,3.65,4.2],
    [16.9,31.8,6.07,3.14],[77.8,43.7,5.18,4.13],[111.2,6.22,3.3,8.84]]){
    part(u,v,w,d,-.91,1.71,silver);
    part(u,v,w+.3,d+.3,.8,.134,cream);
    for(let k=1;k<w;k++)part(u-w/2+k,v,.056,d+.13,.934,.062,chalk,'metal');
  }
  // The paired dark circular openings on the north strip.
  for(const i of [11,12,13,14]){
    const u=(us[i]+us[i+1])/2;
    part(u,6.52,5.42,9.43,-.91,1.52,lead);
    part(u,6.52,5.63,9.6,.61,.147,silver);
    for(const v of [4.24,8.81]){
      cyl('metal',...pos(u,.757,v),2.04,.252,cream,24);
      cyl('metal',...pos(u,1.009,v),1.862,.091,'#373d3e',24);
      cyl('metal',...pos(u,1.1,v),.33,.165,lead,12);
      for(let k=-5;k<=5;k++)part(u,v+k*.31,2*Math.sqrt(3.44-(k*.31)**2),
        .046,1.161,.055,'#979890','metal');
    }
  }
  return panels;
}

// The two pale transverse roofs in the aerial. Model just an overhead
// cover. Neither span needs a pier in the road or an accessible upper deck.
function cover(W,t,span){
  const {box,solid,ground}=W,{a,dx,dz,length:L,width:w}=span;
  const ry=-Math.atan2(dz,dx),y=t.lo+6.25;
  const pos=(u,h,v)=>[a[0]+dx*u-dz*v,y+h,a[1]+dz*u+dx*v];
  const piece=(u,h,v,l,H,d,c,m='metal')=>box(m,...pos(u,h,v),l,H,d,c,ry);
  const n=Math.ceil(L/2.45),step=L/n;
  piece(L/2,.31,0,L,.224,w,cream,'plain');
  for(let i=1;i<n;i++){
    const u=i*step;
    piece(u,.535,0,.074,.066,w-.122,silver);
    piece(u,.122,0,.153,.188,w-.394,cream);
  }
  for(const side of [-1,1]){
    const v=side*(w/2-.184);
    piece(L/2,0,v,L,.357,.236,silver);
    piece(L/2,.036,v,L,.097,.331,cream);
    piece(L/2,.28,side*(w/2-.021),L,.328,.08,chalk);
    piece(L/2,.164,side*.87,L,.151,.081,lead);
    for(let i=0;i<n;i++){
      const u=(i+.5)*step;
      piece(u,.223,v*.56,1.14,.083,.2,lead);
      piece(u,.204,v*.56,1.008,.02,.143,'#fff6d3','white');
    }
  }
  // Bearings at each wall, plus slim seam covers between the
  // purlins. The wall ends sit between the existing bands of signs.
  for(const u of span===south?[.25]:[.25,L-.25]){
    piece(u,.019,0,.376,.306,w-.11,silver);
    for(const side of [-1,1])piece(u,.006,side*(w/2-.26),.47,.106,.47,lead);
  }
  for(const k of [-1,0,1])
    piece(L/2,.534,k*w*.29,L,.038,.052,silver);
  if(span!==south)return;
  for(const side of [-1,1]){
    const v=side*2.346,[x,,z]=pos(25,0,v),g=ground(x,z);
    box('plain',x,g-.16,z,.52,y-g+.16,.49,cream,ry);
    box('plain',x,g-.15,z,.72,.633,.708,lead,ry);
    piece(25,-.415,v,.85,.415,.597,silver);
    solid(x,z,.72,.708,ry);
  }
}

export function makeTransportRoof(W){
  const data=W.D,b=data?.buildings?.[38];
  if(b?.[0]!==9||b[1]!==4||b[3]!=='祈福交通中心'||hash(b[4])!==-147372513)return;
  const tower=W.tops.find(t=>t.name===b[3]&&t.floors===4&&t.p.length===6);
  if(!tower||!tower.p.every(([x,z],i)=>Math.round(x*10)===b[4][2*i]&&
    Math.round(z*10)===b[4][2*i+1]))return;
  const panels=roof(W,tower),spans=[];
  const current=(i,h)=>hash(data.roads?.[i]?.[5])===h;
  if(isCliffordHotel(data.buildings[922])&&current(439,216613085))spans.push(west);
  if(current(722,254652348)&&current(724,-1332698807))spans.push(south);
  for(const span of spans)cover(W,tower,span);
  return {panels,spans};
}
