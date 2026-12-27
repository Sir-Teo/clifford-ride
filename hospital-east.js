// No. 2 north doors. The long front is ~0.26 degrees off east-west.
// Model the portal square to the façade, with the fountain on its own axis.
import {clinicEmblem} from './hospital-junction.js';
import {hospitalAxis as x} from './hospital-courts.js';
const z=-724.65,run=.43,steps=8,foot=11,head=foot-run*steps;
const marble='#d2c5b3',ivory='#eee6d8',sand='#cbb397',chalk='#faf6ed',stone='#a6967d',metal='#837869',ink='#253f46';
const uv=[[0,0],[1,0],[1,1],[0,1]];

const skew=Math.atan2(.30,66.9),C=Math.cos(skew),S=Math.sin(skew);
const local=(X,Z)=>[C*(X-x)-S*(Z-z),-S*(X-x)-C*(Z-z)];
const rise=(base,g)=>Math.max(.055,(base+.05-g(x,z-foot)-.071)/steps);
export function hospitalSteps(X,Z,g,base){
  if(Z< -736.2||Z> -724||X< -262||X> -222)return 0;
  const [u,d]=local(X,Z);
  if(d<0||d>11.21)return 0;
  if(Math.abs(u)<=7.55&&d<=foot)
    return Math.max(0,base+.05-rise(base,g)*Math.max(0,(d-head)/run)-g(X,Z));
  return Math.abs(u)<=19.3 ? .071 : 0;
}

export function makeHospitalEast(W,t){
  const base=t.lo,step=(t.top-base-1)/t.floors;
  const P=(u,y,d)=>[x+C*u-S*d,base+y,z-S*u-C*d];
  const box=(u,y,d,w,h,b,c,m='plain',tilt=0)=>W.box(m,...P(u,y,d),w,h,b,c,skew,tilt);
  const solid=(u,d,w,b)=>{const [X,,Z]=P(u,0,d);W.solid(X,Z,w,b,skew)};
  const sign=(txt,y,d,w,h,props,u=0)=>W.sign(txt,...P(u,y,d),Math.PI+skew,w,h,props);
  const glow=(u,y,d,w,h,b)=>box(u,y,d,w,h,b,'#ffe7b0','clinicLight');
  const pot=W.mats?.clinicStone?'clinicStone':'plain';
  const foliage=W.mats?.clinicTopiary?'clinicTopiary':'hedge';
  const transom=W.mats?.clinicTransom?'clinicTransom':'foyer';
  const glass=W.mats?.clinicNorth?'clinicNorth':W.mats?.clinicDoors?'clinicDoors':W.mats?.lobbyGlass?'lobbyGlass':'foyer';
  const quad=(a,b,c,d,colour,material='plain',coords=uv)=>W.buf(material,x,z).quad(
    a,b,c,d,[-S,0,-C],coords,Array.isArray(colour)?colour:W.lin(colour));
  const arc=u=>15.9+Math.sqrt(24**2-u*u)-24;
  const arch=(l,r,y,Y,d,c)=>quad(P(l,arc(l)+y,d),P(r,arc(r)+y,d),
    P(r,arc(r)+Y,d),P(l,arc(l)+Y,d),c);
  // Paired full-height stone pylons, shallow projecting crowns and the
  // faceted square emblems visible to either side of the lettering.
  box(0,15.9,1.25,25.6,5.98,1.72,ivory);
  for(const s of [-1,1]){
    const u=s*12.45;
    box(u,-1.9,1.6,5.72,24.6,2.78,ivory);
    solid(u,1.6,5.72,2.78);
    box(u,21.82,1.68,6.16,.49,3.14,sand);
    box(u,22.31,1.68,6.54,.47,3.51,ivory);
    box(u,22.78,1.68,6.81,.24,3.8,chalk);
    box(u,18.26,3.01,1.92,1.92,.14,sand);
    const corners=[[-.9,-.9],[.9,-.9],[.9,.9],[-.9,.9]];
    const b=W.buf('plain',x,z);
    for(let j=0;j<4;j++){
      const k=b.nv;
      for(const [v,h,d] of [[...corners[j],3.09],[...corners[(j+1)%4],3.09],[0,0,3.45]]){
        b.v(...P(u+v,19.22+h,d),0,0,-1,v,h,...W.lin([ivory,chalk,stone,sand][j]));
      }
      b.tri(k,k+1,k+2);
    }
    box(s*8.93,-.16,1.28,1.88,16.18,1.91,ivory);
    box(s*8.46,.18,2.23,.3,14.33,.32,chalk);
    box(s*8.16,.18,2.23,.16,14.24,.2,sand);
  }
  for(const [h,d,w,b,c] of [[21.08,2.12,.13,.21,sand],[21.21,2.2,.47,.28,chalk],[21.68,2.19,.33,.41,ivory]])
    box(0,h,d,19.24,w,b,c);
  // A single continuous reflection across the fanlight, with the
  // masonry infill following the curve instead of masking the arch.
  const reflect=(a,b,y,Y,Z=Y)=>[[a,y],[b,y],[b,Y],[a,Z]].map(([u,v])=>[(u+8)/16,(v-5.48)/10.42]);
  for(let i=0;i<16;i++){
    const l=i-8,r=l+1;
    for(let j=0;j<5;j++){
      const y=5.48+j*1.79,Y=y+1.79,d=1.32;
      quad(P(l,y,d),P(r,y,d),P(r,Y,d),P(l,Y,d),[.53,1.21,1.26],transom,reflect(l,r,y,Y));
    }
    quad(P(l,14.42,1.326),P(r,14.42,1.326),P(r,arc(r),1.326),P(l,arc(l),1.326),
      [.53,1.21,1.26],transom,reflect(l,r,14.42,arc(r),arc(l)));
    for(let j=0;j<3;j++){
      const u=l+j/3,v=u+1/3;
      quad(P(u,arc(u)+1.31,2.125),P(v,arc(v)+1.31,2.125),P(v,17.32,2.125),P(u,17.32,2.125),ivory);
      arch(u,v,0,.25,2.22,sand);
      arch(u,v,.25,.95,2.32,chalk);
      arch(u,v,.95,1.14,2.39,'#2a636e');
      arch(u,v,1.14,1.36,2.28,sand);
      quad(P(u,arc(u),1.30),P(v,arc(v),1.30),P(v,arc(v),2.24),P(u,arc(u),2.24),stone);
    }
    box(l,5.46,1.4,.083,arc(l)-5.46,.12,ink);
  }
  for(let j=0;j<=5;j++)box(0,5.46+j*1.79,1.393,16,.10,.15,ink);
  for(const [side,zh,en] of [[1,'祈 福','CLIFFORD'],[-1,'医 院','HOSPITAL']]){
    sign(zh,19.6,2.15,4.5,1.95,{fg:'#25343b',fill:.92,weight:800,glow:.72},side*4.26);
    sign(en,18.25,2.16,6.35,1.02,{fg:'#26363b',fill:.88,glow:.68},side*4.92);
  }
  sign('',18.96,2.23,2.65,2.65,{glow:.87,draw:clinicEmblem});
  for(let i=0;i<10;i++){
    const a=i*1.6-8;
    quad(P(a,.03,1.17),P(a+1.6,.03,1.17),P(a+1.6,5.49,1.17),P(a,5.49,1.17),
      i===4||i===5?[1.1,1.16,1.12]:[.63,1.02,1.04],glass,
      uv.map(([u,v])=>[glass==='clinicDoors'||glass==='clinicNorth'?1-(i+u)/10:(i%2+u)/2,v]));
    box(a,.04,1.22,.1,5.45,.16,metal,'metal');
    if(i===4||i===5)box((i===4?-1:1)*.103,.82,1.4,.046,1.24,.06,sand,'metal');
  }
  for(const h of [1.08,1.17])box(0,h,1.321,15.92,.037,.024,'#d8e8dc');
  // The automatic leaves close below a brass header. Recessed light
  // slots pick out the header and the threshold in the evening view.
  box(0,.055,1.32,15.96,.12,.23,metal,'metal');
  box(0,3.02,1.41,6.82,.24,.26,'#775d43','metal');
  for(const s of [-1,1])glow(1.63*s,3.14,1.55,2.7,.066,.045);
  solid(0,1.11,16.46,.18);
  glow(0,4.92,1.35,15.9,.085,.14);
  box(0,2.87,1.28,16,.21,.22,sand,'metal');
  box(0,4.15,1.23,16,.14,.21,metal);
  // Framed translucent canopy and a shallow soffit of warm strips.
  box(0,5.32,5.7,22.9,.19,9.75,'#adc4c0');
  // Recessed square lights sit between the lengthwise strips. Hold
  // the lenses clear of the ceiling and its cross-members.
  for(let i=-5;i<=4;i++)for(let j=0;j<6;j+=2){
    const u=i*2.18+1.09,d=2.115+j*1.47;
    box(u,5.254,d,.52,.071,.48,'#b09062','metal');
    glow(u,5.244,d,.36,.041,.33);
  }
  for(let i=-10;i<=10;i++){
    box(i*1.09,5.45,5.85,.094,.28,9.96,chalk);
    if(i%2===0)glow(i*1.09,5.26,5.37,.101,.066,8.37);
  }
  for(let j=0;j<7;j++){
    const d=1.38+j*1.47;
    box(0,5.14,d,22.91,.21,.14,chalk);
    if(j%2===1)glow(0,5.126,d,19.45,.046,.148);
  }
  box(0,5.03,10.49,23.21,.36,.35,ivory);
  glow(0,5.016,10.66,22.9,.044,.058);
  const riser=rise(base,W.ground);
  box(0,-1.9,head/2,15.11,1.95,head,'#c5b8a6');
  for(let i=0;i<steps;i++){
    const d=head+(i+.5)*run,h=.05-riser*i;
    box(0,-2.07,d,12.75,h+2.07,run,ivory);
    box(0,h-.048,d+.012,12.83,.048,run+.038,marble);
    glow(0,h-.093,d+run/2+.01,12.6,.038,.038);
  }
  for(const s of [-1,1]){
    const u=s*7.24;
    for(const d of [3.11,9.02]){
      box(u,-1.81,d,.79,6.99,.72,ivory);
      box(u,4.87,d,.98,.27,.92,sand);
      solid(u,d,.79,.72);
    }
    // Projecting stone cheeks with short returns at the head and foot.
    // The inner ends stay behind the original rail line.
    box(s*6.51,-2.1,9.33,.46,2.18,3.41,sand);
    box(s*6.51,.08,9.33,.51,.097,3.47,marble);
    for(const i of [0,steps]){
      const d=head+run*i+(i?.15:-.15),y=.9-i*riser;
      box(s*6.13,y,d,.085,.082,.34,metal,'metal');
      box(s*6.13,y-.18,d+(i?.13:-.13),.085,.18,.085,metal,'metal');
    }
    solid(s*6.51,9.33,.46,3.41);
    for(let i=0;i<=4;i++)box(s*6.13,-i*riser*2.0,head+run*2*i,.066,.94,.066,metal,'metal');
    box(s*6.13,.9-steps*riser/2,(head+foot)/2,.085,.082,Math.hypot(run,riser)*steps+.22,metal,'metal',-Math.atan2(riser,run));
    const a=s*12.83;
    box(a,-2.16,7.31,10.27,2.12,6.47,sand);
    box(a,-.04,7.31,10.42,.21,6.66,ivory);
    box(a,.17,7.31,10.08,.68,6.31,'#426137',foliage);
    solid(a,7.31,10.42,6.66);
    box(a,-.16,10.58,10.25,.085,.098,'#8c7659');
    for(let j=-3;j<=3;j++){
      const b=a+j*1.4;
      box(b,-.55,10.57,.49,.33,.09,'#74644f','metal');
      glow(b,-.48,10.63,.33,.19,.06);
    }
    // Small points of light at the hedge line sit on the cap, clear
    // of the planting. The hedge and pots share the same reflected wash.
    for(let i=-2;i<=2;i++){
      const b=a+i*1.98;
      W.cyl('metal',...P(b,.17,10.55),.076,.29,metal,8);
      W.ball('clinicLight',...P(b,.5,10.55),.098,'#ffeaaf');
    }
    for(const d of [7.4,10.88]){
      W.cyl(pot,...P(s*6.9,-1.86,d),.41,2.73,stone,12,.53);
      W.cyl(pot,...P(s*6.9,.815,d),.58,.13,marble,14);
      W.ball(foliage,...P(s*6.9,1.24,d),.61,'#476334',.95);
    }
  }
  // The upper band behind the crest has a row of tall, narrow windows.
  for(let i=-4;i<=4;i++){
    const u=3.46*i;
    box(u,step*22.9,.73,2.28,4.28,.15,ink);
    for(const v of [-.64,0,.64])box(u+v,step*22.9,.81,.072,4.28,.09,ivory);
    box(u,step*22.9+2.84,.81,2.3,.095,.09,ivory);
  }
}

// Glazed lunettes above the paired bays beside No. 2. The spring line,
// radius and wall plane come directly from the bay that they finish.
export function hospitalFanlight(W,point,s,y,r,x,z,normal){
  if(!W.mats?.clinicHall)return false;
  const glass=W.buf('clinicHall',x,z),trim=W.buf('plain',x,z);
  const P=(u,h,d)=>point(s+u,y+h,d);
  const pane=(u,h)=>P(u,h,.446);
  const coords=(u,h)=>[.5+u/(2*r),.45+.54*h/r];
  const rim=(t,a)=>P((r+a)*Math.cos(t),(r+a)*Math.sin(t),.504);
  const surround=W.lin('#d8d1c5'),frame=W.lin('#30444a');
  for(let i=0;i<16;i++){
    const a=Math.PI*(1-i/16),b=Math.PI*(1-(i+1)/16);
    const l=r*Math.cos(a),L=r*Math.sin(a),u=r*Math.cos(b),U=r*Math.sin(b);
    glass.quad(pane(l,0),pane(u,0),pane(u,U),pane(l,L),normal,
      [coords(l,0),coords(u,0),coords(u,U),coords(l,L)],[.61,.84,.91]);
    trim.quad(rim(a,-.052),rim(b,-.052),rim(b,.081),rim(a,.081),normal,uv,surround);
  }
  const bar=(l,h,u,H)=>trim.quad(P(l,h,.516),P(u,h,.516),P(u,H,.516),P(l,H,.516),normal,uv,frame);
  bar(-r,-.04,r,.054);
  for(const f of [-.35,.35]){
    const u=f*r;
    bar(u-.044,0,u+.044,Math.sqrt(r*r-u*u));
  }
  return true;
}
