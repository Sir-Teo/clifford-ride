// 祈福交通中心. Commercial hall A and galleries 6-3 / 6-4 in the
// 21 November 2024 plan, fitted to the six mapped corners. Metres.
import {isCliffordHotel} from './hotel.js';
import {isTerminal} from './transport-site.js';

const hash=a=>a?.reduce((h,n)=>Math.imul(31,h)+n|0,0);
const faceLength=Math.hypot(86.3,33.4),ux=86.3/faceLength,uz=33.4/faceLength;
const origin=[785.8+ux*18.5,-892.8+uz*18.5];
// 3.55 m from the north-west corner of 7-1. The two walls are
// skew to one another. A perpendicular would clip the nearest lamp.
const X=792.44-origin[0],Z=-853.69-origin[1],length=Math.hypot(X,Z);
const south={a:origin,dx:X/length,dz:Z/length,length,width:5.9};
const west={a:[742.81,-935.65],dx:1,dz:0,length:22.36,width:4.85};
const cream='#e9e5d8',lead='#696f6e',silver='#bebdb5',chalk='#f7f4e8';
const ink='#24303b',steel='#4f5b67',soffit=37.55;

// Apply only to generated scenery. Cars, lights and low vegetation
// under the clear spans stay in place.
export function transportBlocked({x,z,k}){
  // A single generated tree grows into the north entrance canopy.
  if(k===0&&Math.abs(x-827.2)<.06&&Math.abs(z+942.3)<.06)return true;
  if(x<741||x>811||z< -945||z> -848||k!==0&&k!==2)return false;
  for(const {a,dx,dz,length,width} of [west,south]){
    const u=(x-a[0])*dx+(z-a[1])*dz,v=(z-a[1])*dx-(x-a[0])*dz;
    if(k===0&&u> -1&&u<length+2.5&&Math.abs(v)<width/2+2.34)return true;
    if(k===2&&a===origin&&Math.abs(u-25)<1.6&&Math.abs(Math.abs(v)-2.45)<1.2)return true;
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
  function part(u,v,w,d,h,H,c,m='plain'){
    box(m,...pos(u,h,v),w,H,d,c,ry);
  }
  const us=Array.from({length:21},(_,i)=>.87+i*6.682);
  const vs=[1,12.15,18.8,24.32,29.77,35.7,41.1,46.75];
  const panelColours=['#656865','#817e76','#787976','#5b6261','#737571','#696c68'];
  let panels=0;
  for(let i=1;i<us.length;i++){
    const u=us[i-1],U=us[i],finish=back(U);
    for(let j=0;j<vs.length;j++){
      // Six broad double-height fields in the eastern half of the
      // roof, between the northern plant and the southern stair.
      const v=vs[j],broad=i>=13&&i<=18&&v<29.77;
      if(broad&&v===18.8)continue;
      const V=broad&&v===12.15?24.32:vs[j+1]??finish;
      const a=Math.max(end(V),u)+.22,b=U-.22;
      if(a>b-.5)continue;
      const key=(i*23+j*31+Math.floor(i/4))%panelColours.length;
      deck.quad(pos(a,-.876,v+.14),pos(a,-.876,V-.14),pos(b,-.876,V-.14),
        pos(b,-.876,v+.14),[0,1,0],uv,lin(broad?'#85857e':panelColours[key]));
      panels++;
      // Alternating dark fields and lighter rows of standing seams.
      if(i<19&&!broad&&b-a>4){
        for(let k=1;k<=5;k++)part(a+(b-a)*k/6,(v+V)/2,.087,V-v-.35,-.875,.095,'#9d9b91','metal');
      }
    }
  }
  // Longitudinal beams with non-continuous secondary members. Cross
  // beams break around plant pads. Their supporting piers sit inboard.
  for(const [i,u] of us.entries()){
    const v=.92,V=Math.min(back(u),8.97+(u-.81)*2.48);
    const heavy=i%2===0,w=heavy?.49:.29;
    part(u,(v+V)/2,w,V-v,-.225,.407,cream);
    part(u,(v+V)/2,w+.11,V-v,.182,.072,chalk);
    for(const k of [v,12.15,24.32,35.7,46.75,V]){
      if(k>V)continue;
      part(u,k,w+.1,.53,-.91,.692,silver);
    }
  }
  for(const v of vs){
    const first=end(v)+.02,last=v===1||v===29.77||v===41.1?134.51:121.13;
    const wide=v===12.15||v===35.7;
    const segments=v===18.8?[[first,us[12]]]:
      v===29.77?[[first,51],[56,last]]:[[first,last]];
    for(const [a,b] of segments){
      part((a+b)/2,v,b-a,wide?.58:.315,-.614,.382,cream);
      part((a+b)/2,v,b-a,wide?.64:.395,-.232,.063,chalk);
    }
  }
  // The large west stair branches twice. The long south head turns back
  // behind the bus entry. The linked covers and upstands stand proud of
  // the longitudinal steel. The eastern return stays at one roof level.
  for(const [u,v,w,d,h] of [[127.86,21,10.7,14.2,1.03],[118.9,8,4.15,8,1.47],
    [20.9,15.5,14.6,6.84,1.73],[21,10,4.96,4.4,1.45],[28.7,20.48,2.1,6.05,.73],
    [23.4,28.8,13,10.8,1.91],[39.35,26,19.4,5.2,1.16],[48.4,20.73,1.65,5.6,.75],
    [57.7,15.5,17.72,6.96,1.69],[81.9,49.06,22.47,7.72,1.87],[91.28,42.57,14.84,5.75,1.55],
    [36.56,10.05,3.6,4.44,1.13],[55.34,43.5,3.55,3.98,1.28]]){
    part(u,v,w,d,-.91,h+.91,silver);
    part(u,v,w+.3,d+.3,h,.134,cream);
    for(const side of [-1,1]){
      part(u,v+side*d*.5,w+.3,.12,h+.134,.142,chalk);
      part(u+side*w*.5,v,.124,d-.13,h+.134,.142,chalk);
    }
    if(w>10){
      part(u,v+d/2+.02,w*.67,.063,h*.32,.46,steel,'metal');
      for(const dh of [.38,.54,.70])part(u,v+d/2+.076,w*.67,.113,h*dh,.046,silver,'metal');
    }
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

// Original vinyl graphic for the hotel crossing. The October 2025
// photograph shows a large beak, angled leaves and coloured lettering.
function foliage(g,w,h){
  g.save();
  g.scale(w/800,h/200);
  function oval(x,y,a,b,col,angle=0){
    g.fillStyle=col;
    g.beginPath();g.ellipse(x,y,a,b,angle,0,2*Math.PI);g.fill();
  }
  function fan(x,y,angle,r){
    g.save();g.translate(x,y);g.rotate(angle);
    for(let j=-5;j<=5;j++){
      const l=r*(.93+.08*Math.cos(j*2)-.015*j*j),d=l*.094;
      g.rotate(.138);
      g.fillStyle=['#143d44','#135856','#1c7769','#4a8b63'][Math.abs(j)%4];
      g.beginPath();g.moveTo(0,0);g.quadraticCurveTo(l*.61,-1.9*d,l,d);
      g.quadraticCurveTo(l*.77,2.21*d,0,0);g.fill();
      g.lineWidth=1.24;g.strokeStyle='#6da365';
      g.beginPath();g.moveTo(0,0);g.quadraticCurveTo(l*.57,-d*.28,l*.88,d*.64);g.stroke();
    }
    g.restore();
  }
  // Narrow colour trails under the upper glass section.
  for(const [x,u,y,c] of [[135,224,60,'#704b74'],[247,294,53,'#b99136'],
    [350,379,46,'#338699'],[470,449,38,'#a4597e'],[698,590,59,'#cc9044']]){
    g.strokeStyle=c;g.lineWidth=2.8;
    g.beginPath();g.moveTo(x,0);g.lineTo(u,y);g.stroke();
  }
  fan(4,197,-2,127);fan(744,202,-3.1,151);fan(806,45,1.81,114);
  fan(606,-5,1.02,88);fan(161,210,-1.52,116);fan(649,201,-3.4,88);
  oval(132,137,31,58,ink,-.55);
  oval(142,143,14,33,'#264359',-.55);
  oval(152,147,6,26,'#34736f',-.56);
  oval(110,112,23,34,'#faf1cc',.14);
  oval(115,78,32,32,ink);
  oval(112,72,9,9,'#f6e7bf');
  oval(111,72,4,4,ink);
  g.fillStyle='#f6bd35';
  g.beginPath();g.moveTo(102,67);g.quadraticCurveTo(10,34,21,108);
  g.quadraticCurveTo(36,87,98,91);g.fill();
  oval(66,69,30,4,'#ffe59b',.02);
  oval(26,87,7,19,'#db6939',.27);
  for(const [x,y] of [[686,143],[722,125],[188,23],[219,31],[277,13]]){
    oval(x,y,11,5,'#ec8543',.64);oval(x+9,y,11,5,'#e3c147',-.64);
  }
  g.restore();
}

// Screen around the first upper shop bay at the north-west corner of
// 7-1. The fins project west under the existing folded roof edge.
function landing({box}){
  const L=Math.hypot(5,14),dx=5/L,dz=-14/L,ry=-Math.atan2(dz,dx);
  function part(u,v,y,w,d,h,c){
    box('white',784.1+dx*u+dz*v,y,-840.9+dz*u-dx*v,w,h,d,c,ry);
  }
  const hues=['#bf383c','#e25639','#ef7636','#e2a543','#f6c956','#9ac356',
    '#409462','#1c997a','#339faf','#3f81b7','#655ca3','#9a478c'];
  for(const u of [.68,L-.68]){
    part(u,1.56,37.43,1.36,1.09,6.1,'#b53827');
    part(u,.672,37.78,1.23,.93,5.96,'#902e28');
  }
  for(const y of [37.56,40.2,43.02]){
    part(L/2,1.1,y,L-2.7,.16,.121,steel);
    for(const u of [2.3,L/2,L-2.3])part(u,.604,y+.011,.123,.887,.094,steel);
  }
  const stride=(L-2.72)/32;
  for(let i=0;i<32;i++){
    const u=1.36+(i+.5)*stride,c=hues[Math.floor((31-i)*.78)%hues.length];
    part(u,1.57,37.66,.098,.84,5.63,c);
    part(u,1.48,43.29,.098,.67,.259,c);
    part(u,1.32,43.549,.098,.35,.17,c);
  }
}

// 6-3 is enclosed. At 6-4, sky shows through between two separate
// bands of mirrors. The upper band hides the roof, the lower wraps the
// floor and continues up to pedestrian handrail height.
function gallery({box,solid,ground,buf,lin,sign,mats},span){
  const {a,dx,dz,length:L,width:w}=span;
  const open=span===south,half=w/2,ry=-Math.atan2(dz,dx);
  const pos=(u,h,v)=>[a[0]+dx*u-dz*v,soffit+h,a[1]+dz*u+dx*v];
  const piece=(u,h,v,l,H,d,c,m='metal')=>box(m,...pos(u,h,v),l,H,d,c,ry);
  // A 22 cm lap at each end accommodates the slight skew of the walls.
  const run=(h,v,H,d,c,m)=>piece(L/2,h,v,L+.44,H,d,c,m);
  const n=Math.round(L/1.31),step=L/n;
  run(.14,0,.73,w-.14,ink);
  run(.87,0,.08,w-.18,'#c7c6bf','plain');
  run(4.24,0,1.5,w-.14,ink);
  run(5.74,0,.09,w-.21,'#bfc1bb','plain');
  for(const side of [-1,1]){
    const v=side*(half-.043);
    run(5.717,side*half,.183,.178,ink);
    run(5.88,side*half,.038,.167,silver);
    run(.055,side*half,.132,.172,steel);
    for(const h of [2.06,4.015])run(h,v,.107,.165,ink);
    // Matching gasket lines in the upper and lower sections. Tuck the
    // faces into the jambs, which read darker towards the abutments.
    const glass=buf('stationGlass',...a);
    const normal=[-dz*side,0,dx*side];
    for(const [h,H] of open?[[.158,2.08],[4.058,5.75]]:[[.158,5.75]]){
      for(let i=0;i<n;i++){
        // Along the gallery from its origin in metres. A negative second
        // coordinate supplies the span length to stationGlass so the
        // abutment reflections move correctly on either side.
        const u=i*step,U=u+step;
        const uv=[[u,-L],[U,-L],[U,-L],[u,-L]];
        const edge=Math.min(i,n-1-i);
        const tint=edge===0?'#5a798e':!open?'#7899ad':edge<3?'#87abbe':
          ['#b4d2e3','#bfd9e8','#bdcfda','#b4cfdb'][i%4];
        glass.quad(pos(u,h,v),pos(U,h,v),pos(U,H,v),pos(u,H,v),normal,uv,lin(tint));
        if(i)piece(u,h,v,.052,H-h,.069,ink);
      }
      for(const u of [.075,L-.075])piece(u,h,v,.234,H-h,.247,ink);
    }
    if(open){
      run(2.156,v,.053,.173,silver);
      // Dark underside of the canopy and the low interior sill.
      run(.95,side*(half-.148),.115,.163,steel);
      for(const u of [.36,L-1.46])piece(u,.93,side*(half-.31),.42,3.35,.45,ink);
    }
  }
  // Louvered soffits. A recessed diffuser replaces every sixth slat in
  // the upper band, every twelfth below. Keep both carriageways open.
  for(const h of [0,4.10]){
    for(let i=0;i<n*4;i++){
      const u=(i+.5)*step/4;
      const lit=i%(h?6:12)===2;
      piece(u,h+(lit?.022:0),0,lit?.17:.133,.148,w-.34,lit?chalk:h?steel:'#756b62',
        lit?(mats?.courtGlow?'courtGlow':'white'):'metal');
    }
  }
  for(let i=1;i<n;i++)piece(i*step,5.82,0,.063,.045,w-.21,silver);
  if(!open){
    sign?.('WELCOME',...pos(L/2,2.965,-half-.09),Math.PI,L-.57,5.32,
      {fill:.338,weight:900,fg:['#172b59','#299394','#325377','#7b438c',
        '#36774a','#213969','#278791'],day:.16,glow:.84,draw:foliage});
    return;
  }
  // Two bearings outside the southern road on a narrow planted strip.
  for(const side of [-1,1]){
    const v=side*2.45,[x,,z]=pos(25,0,v),g=ground(x,z);
    box('plain',x,g-.16,z,.52,soffit-g+.16,.49,steel,ry);
    box('plain',x,g-.15,z,.72,.633,.708,lead,ry);
    piece(25,-.415,v,.85,.415,.597,ink);
    solid(x,z,.72,.708,ry);
  }
}

export function makeTransportRoof(W){
  const data=W.D,b=data?.buildings?.[38];
  if(!isTerminal(b))return;
  const tower=W.tops.find(t=>t.name===b[3]&&t.floors===4&&t.p.length===6);
  if(!tower||!tower.p.every(([x,z],i)=>Math.round(x*10)===b[4][2*i]&&
    Math.round(z*10)===b[4][2*i+1]))return;
  const panels=roof(W,tower),spans=[];
  const current=(i,h)=>hash(data.roads?.[i]?.[5])===h;
  if(isCliffordHotel(data.buildings[922])&&current(439,216613085))spans.push(west);
  if(current(722,254652348)&&current(724,-1332698807))spans.push(south);
  for(const span of spans)gallery(W,span);
  if(spans.includes(south)&&data.mingwang)landing(W);
  return {panels,spans};
}
