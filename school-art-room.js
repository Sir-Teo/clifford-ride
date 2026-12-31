// Studio details from the international graduation film, 01:37–41,
// 03:03, 09:10 and 13:35–14:34. See docs/school-studios.md.
import {pi,pearl,ink,steel,paint} from './school-fittings.js';

const silver='#bcc3c4',ash='#9f713f',wood='#cea168',steelBlue='#8f9da4',porcelain='#f6f5e9';
const uv=(x,y,w,h)=>[[x,y+h],[x+w,y+h],[x+w,y],[x,y]].map(([a,b])=>[a/768,1-b/768]);
const sea=uv(386,2,380,316),sunset=uv(2,2,380,316),sketch=uv(2,324,208,288);
const stains=i=>uv(218+184*i,324,180,154);

// Front of the studio, 01:37–41. The framed works, projected thumbnails
// and painted ceiling tiles share the same sheet as the easel paintings.
export function teachingDisplay(W){
  const b=(...p)=>W.box('plain',...p),board='#384040';
  b(0,1.171,.158,2.48,1.338,.052,board);
  W.panel('studioArt',0,1.225,.186,2.361,1.225,0,pearl,uv(218,612,301,152));
  for(const s of [-1,1]){
    b(s*2.424,2.563,.115,.256,.351,.215,'#242931');
    W.panel('studioArt',s*1.946,1.195,.135,1.276,1.277,0,pearl,uv(s<0?524:646,615,118,143));
  }
  for(let i=0;i<3;i++){
    const x=.46+i*.551;
    b(x,2.546,.107,.536,.35,.05,board);
    W.panel('studioArt',x,2.566,.134,.491,.309,0,pearl,i%2?sunset:sea);
    const z=4.136+1.77*i;
    W.buf('studioArt').quad([-.88,3.487,z],[-.32,3.487,z],[-.32,3.487,z+.551],[-.88,3.487,z+.551],
      [0,-1,0],i%2?sea:sunset,W.lin(pearl));
  }
}

// One sheet for the painted canvas, pencil drawing, tablet preview,
// stained palettes, counter and cork. All compositions are original.
export function artwork(W){
  const n=W.compact?512:768;
  W.art('studioArt',n,n,g=>{
    g.scale(n/768,n/768);
    let seed=3127;
    const rnd=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
    const rect=(x,y,w,h,c)=>{g.fillStyle=c;g.fillRect(x,y,w,h)};
    const stroke=(x,y,a,b,w,c)=>{
      g.strokeStyle=c;g.lineWidth=w;g.beginPath();g.moveTo(x,y);g.lineTo(a,b);g.stroke();
    };
    function spot(x,y,r,c){
      g.fillStyle=c;g.beginPath();g.arc(x,y,r,0,pi*2);g.fill();
    }
    function clip(x,y,w,h){
      g.save();g.translate(x,y);g.beginPath();g.rect(0,0,w,h);g.clip();
    }
    for(let i=0;i<2;i++){
      clip(i*384,0,384,320);
      const ramp=g.createLinearGradient(0,0,0,320);
      const palette=i?['#3380af','#89d5db','#5b9fbe','#205581']:['#202f74','#da3650','#fc9051','#3c3d78'];
      palette.forEach((c,j)=>ramp.addColorStop(j/3,c));
      rect(0,0,384,320,ramp);
      spot(i?281:124,i?71:139,i?24:36,'#ffddaf');
      for(let j=0;j<2;j++){
        for(let u=0;u<385;u++){
          const v=161+26*j+16*Math.sin(.022*u+5*i+2*j)+8*Math.cos(.041*u+j)+rnd()*4;
          rect(u,v,1,216-v,(i?['#58a7a5','#316b76']:['#654881','#342949'])[j]);
        }
      }
      rect(0,211,384,109,i?'#2778aa':'#504372');
      for(let j=0;j<1850;j++){
        const x=rnd()*420-33,y=rnd()*324,h=1+4*rnd(),w=rnd()*61;
        const c=y<211?palette[Math.floor(y/107)+(rnd()>.69?1:0)]:i?'#93deed':'#969ce6';
        stroke(x,y,x+w,y+5*rnd()-2,h,(j%7?c:pearl)+(y>211?'5e':'30'));
        if(Math.abs(x-(i?256:100))<y*.122&&y>213)
          stroke(x,y,x+w*.82,y+1,h,'#ffd69390');
      }
      // Little sail and an ink-dark hull over the painted ripples.
      const x=i?147:253,c=i?'#e85333':'#ffedca';
      stroke(x,194,x,259,3,ink);
      for(let j=0;j<27;j++)stroke(x+1+j,203+j*1.6,x+1+j,247,2,c);
      stroke(x-14,255,x+35,255,7,'#282844');
      g.restore();
    }
    // Light graphite construction lines and cross-hatching.
    clip(0,322,212,292);rect(0,0,212,292,porcelain);
    for(let k=0;k<4;k++){
      g.strokeStyle='#6367718f';g.lineWidth=.6;
      g.beginPath();g.ellipse(99+rnd()*2,131+rnd()*3,55,73,-.17,0,2*pi);g.stroke();
      g.beginPath();g.ellipse(97,199+rnd()*4,78,12,.02,0,2*pi);g.stroke();
      stroke(32,92+k,178,69,.5,'#84909777');
      stroke(73,30,121,229,.7,'#6971756a');
      stroke(85,63,97,36,.9,ink);
    }
    for(let i=0;i<72;i++){
      const a=i*.034;stroke(99+53*Math.cos(a),125+67*Math.sin(a),
        99+31*Math.cos(a),125+50*Math.sin(a),rnd(),ink+'aa');
    }
    g.restore();
    for(let i=0;i<3;i++){
      clip(216+184*i,322,184,158);rect(0,0,184,158,'#edebdc');
      for(let j=0;j<62;j++){
        const x=rnd()*184,y=rnd()*158,c=['#0a8e84','#465279','#669c89','#253d58','#b28840','#c04c52'][(i+j)%6];
        for(let k=0;k<14;k++)spot(x+22*rnd(),y+15*rnd(),rnd()*6,c+(k%2?'7e':'b8'));
      }
      // On the nearest upright lid at 13:41, green gathers in the upper
      // corner and darker paint is dragged sideways near the fold.
      if(i===1)for(let j=0;j<24;j++){
        const t=j*2.4;
        spot(34+j*Math.cos(t),32+j*Math.sin(t),8,'#09806588');
        stroke(35+j,103+j*.83,104+18*Math.sin(t),104+j*.91,2,'#212c3e9c');
      }
      g.restore();
    }
    clip(216,482,552,125);rect(0,0,552,125,'#b38152');
    for(let j=0;j<3500;j++)rect(552*rnd(),125*rnd(),1+2*rnd(),2*rnd(),j%2?'#eec69042':'#64371940');
    for(let j=0;j<47;j++)spot(552*rnd(),125*rnd(),rnd()*1.5,'#65381d90');
    g.restore();
    rect(216,610,305,157,'#f0fffe');rect(216,614,305,9,'#c6d0ce');
    rect(221,626,67,3,'#37879f');
    for(let i=0;i<27;i++){
      const x=224+i%9*32,y=634+Math.floor(i/9)*43;
      rect(x,y,28,31,'#294351');
      spot(x+6+15*rnd(),y+8,4,paint[i%8]);
      for(let j=0;j<28;j++)rect(x+j,y+31,1,-8-6*Math.sin(i+j*.18),paint[(i+4)%8]);
      rect(x,y+33,19,2,steel);
    }
    for(const x of [522,644]){
      rect(x,610,124,157,x===522?'#cdedaa':'#eae3ad');
      rect(x+13,633,81,5,ink);rect(x+11,647,50,3,steelBlue);
      for(let j=0;j<5;j++)rect(x+13,662+j*6,55+43*rnd(),2,steelBlue);
      for(let i=0;i<3;i++){
        const u=x+10+i*36;rect(u,708,32,32,porcelain);
        spot(u+16,724,11,paint[(x+i)%8]);spot(u+11,718,4,'#ffffff77');
      }
    }
    clip(0,616,112,152);rect(0,0,112,152,'#77858b');
    for(let i=0;i<303;i++)rect(112*rnd(),152*rnd(),.5,152*rnd(),i%2?'#f3ebdd42':'#071b3929');
    for(let i=0;i<28;i++)spot(112*rnd(),152*rnd(),.7+1.2*rnd(),paint[i%8]+'aa');
    g.restore();
    clip(114,616,98,152);rect(0,0,98,152,porcelain);
    for(const s of [-1,1]){
      stroke(49+14*s,29,49+31*s,119,1,ink);
      for(const [cy,r] of [[29,14],[119,31]]){
        g.strokeStyle='#666c72';g.lineWidth=.7;
        g.beginPath();g.ellipse(49,cy,r,r/4,0,0,pi*2);g.stroke();
      }
    }
    for(let i=0;i<14;i++)stroke(64+1.1*i,38+5*i,58+1.1*i,46+5*i,1,ink+'92');
    g.restore();
  });
}

// Open plastic trays with perforated sides. Real gaps allow the pens
// and scissors to remain visible through the tinted plastic lattice.
function tray(W,x,y,z,c,w=.27,d=.39){
  const box=(...p)=>W.box('plain',...p);
  // The solid floor meets the first perforation row. Sink the open
  // crossbar ends into the two long rails.
  box(x,y,z,w+.006,.01,d+.006,c);
  for(const s of [-1,1]){
    for(let i=1;i<5;i++){
      const t=y+.022*i,h=i===4?.012:.005;
      box(x+s*w/2,t,z,h,h,d+.01,c);
      box(x,t,z+s*d/2,h,h,w,c,pi/2,0,0,true);
    }
    for(const [n,a,b] of [[12,w,0],[18,d,1]]){
      for(let i=0;i<n;i++){
        const u=((i+.5)/n-.5)*a;
        const X=x+(b?s*w/2:u),Z=z+(b?u:s*d/2);
        W.beam('plain',W.V(X,y+.005,Z),W.V(X,y+.091,Z),.006,.006,c,true);
      }
    }
  }
}

function basket(W,x,y,z,c){
  tray(W,x,y,z,c);
  for(let i=0;i<17;i++){
    const u=x+.09*Math.sin(i*5.23),v=z+.061*Math.cos(i*2.46);
    const color=paint[(i*5)%8],a=.5*Math.sin(i*3.47),h=y+.02+i*.003;
    W.box('plain',u,h,v,.014,.013,.182,color,a);
    W.box('plain',u+.089*Math.sin(a),h,v+.089*Math.cos(a),.016,.015,.031,i%3?ink:pearl,a);
  }
}

function tap(W,z){
  const x=4.866,h=1.134,r=.126,metal='#b9c8ca';
  for(const [y,d,t] of [[.832,.03,.144],[.974,.019,.09],[1.052,.013,.09]])
    W.cyl('metal',x,y,z,d,t,metal,12,d,2);
  // Sweep a slim circular tube around an arch, shading its inside bend.
  const mesh=W.buf('metal'),base=mesh.nv,col=W.lin(metal);
  for(let i=0;i<=18;i++)for(let j=0;j<8;j++){
    const a=i*pi/18,b=j*pi/4,q=Math.cos(b),u=Math.cos(a),v=Math.sin(a),l=r+.012*q;
    mesh.v(x-r+l*u,h+l*v,z+.012*Math.sin(b),u*q,v*q,Math.sin(b),0,0,...col);
    if(i){
      const k=base+i*8+j,t=base+i*8+(j+1)%8;
      mesh.tri(k-8,k,t,t,t-8,k-8);
    }
  }
  W.cyl('metal',x-2*r,1.112,z,.016,.025,steelBlue,12);
  W.cyl('metal',x-2*r,1.107,z,.013,.006,ink,12);
  W.box('metal',x,1.01,z-.041,.022,.026,.071,steelBlue);
  W.box('metal',x-.029,1.018,z-.078,.095,.014,.019,metal);
  W.box('plain',x-.056,1.032,z-.078,.019,.004,.009,'#348fc9');
}

function rinseTray(W,x,y,z,i){
  const col=porcelain,w=.175,d=.253;
  const b=(...p)=>W.box('plain',...p);
  b(x,y,z,w,.014,d,col);
  W.plane('studioArt',x,y+.015,z,w,d,pearl,stains(i));
  for(const s of [-1,1]){
    b(x+s*w/2,y,z,.009,.058,d,col,0,0,-s*.14);
    b(x,y,z+s*d/2,w,.058,.009,col,0,s*.145);
    b(x+s*.094,y+.055,z,.011,.008,d+.02,col);
    b(x,y+.055,z+s*.133,w+.02,.008,.011,col);
  }
  // Wrap a strip of the same residue flush against the tilted tray wall.
  const side=(s,t)=>[x-.09-.006*t,y+.009+.043*t,z+s*.123];
  W.buf('studioArt').quad(side(-1,0),side(1,0),side(1,1),side(-1,1),
    [-.99,-.14,0],uv(218+184*i,378,180,32),W.lin(pearl));
  if(i===2)return;
  // The stained lid is propped open behind the shallow mixing tray.
  const u=x+.051,v=y+.047;
  b(u+.013,v,z,.012,.152,.222,col,0,0,-.125);
  W.buf('studioArt').quad([u-.004,v+.003,z-.107],[u-.004,v+.003,z+.107],
    [u+.013,v+.145,z+.107],[u+.013,v+.145,z-.107],[-.993,.119,0],stains(i+1),W.lin(pearl));
  for(let j=0;j<2;j++){
    const a=t=>W.V(x-.039+.045*t,y+.017+t*(.166+j*.055),z-.076+t*(.114-j*.048));
    W.beam('plain',a(0),a(.82),.007,.007,wood);
    W.beam('metal',a(.82),a(.94),.009,.009,steel);
    W.beam('plain',a(.94),a(1),.009,.009,paint[j+2]);
  }
}

export function washCounter(W){
  const x=4.733;
  const m=(...p)=>W.box('metal',...p);
  // Separate counter spans leave real openings into both steel troughs.
  for(const [a,b] of [[1.532,2.41],[3.723,7.572],[9.268,10.142]]){
    m(x,.769,(a+b)/2,.683,.067,b-a,'#b0b9b8');
  }
  for(const [a,b,count] of [[2.41,3.723,2],[7.572,9.268,3]]){
    const z=(a+b)/2,d=b-a;
    for(const [u,w] of [[4.433,.083],[4.966,.217]])
      m(u,.769,z,w,.067,d,silver);
    // Tapered flanks, turned-over rim and perforated drain cover.
    const center=4.666;
    m(center,.547,z,.353,.017,d-.052,steelBlue);
    W.plane('studioArt',center,.565,z,.351,d-.051,pearl,uv(2,618,108,148));
    for(const k of [-1,1]){
      m(center+k*.181,.554,z,.016,.274,d,'#99a8b0',0,0,-k*.09);
      m(center,.554,z+k*(d/2-.015),.365,.274,.016,'#84959e',0,k*.07);
      m(center+k*.195,.82,z,.018,.02,d,'#d5dada');
      m(center,.82,z+k*(d/2-.008),.389,.02,.017,'#d5dada');
    }
    W.cyl('metal',center,.565,z+.128,.044,.009,'#c6cbcf',18,.044,2);
    for(let i=0;i<8;i++)W.cyl('plain',center+.024*Math.cos(i*pi/4),.574,z+.128+.024*Math.sin(i*pi/4),.005,.002,ink,6,.005,2);
    for(let i=0;i<count;i++)tap(W,a+(i+.5)*d/count);
    for(let i=0;i<17;i++){
      const u=a+.071+(d-.136)*((i*17)%37)/37;
      W.plane('plain',4.43+.029*Math.cos(i),.837,u,.003+i%4*.002,.008,paint[i%3+1]);
    }
    // Narrow ledge for the mixing cups, mounted behind the curved taps.
    for(let i=0;i<2;i++){
      const u=a+.424+i*.486;
      m(4.741,.842,u,.255,.017,.305,steelBlue);
      for(const s of [-1,1])m(4.852,.805,u+s*.132,.031,.041,.017,steel);
      rinseTray(W,4.711,.86,u,i);
    }
    rinseTray(W,4.687,.836,b+.161,2);
    W.box('plain',center,.566,z-.243,.23,.014,.251,porcelain);
    W.plane('studioArt',center,.581,z-.243,.219,.241,pearl,stains(0));
    for(let i=0;i<2;i++){
      W.box('plain',4.677,.582+i*.009,z-.217,.008,.008,.245,i?ink:paint[0],.57-i);
      W.box('metal',4.677+.111*Math.sin(.57-i),.582+i*.009,z-.217+.111*Math.cos(.57-i),.009,.009,.038,steel,.57-i);
    }
  }
  basket(W,4.595,.836,9.661,'#83d2b3');
}

// Painted paper masks with open eyes, folded brows, a raised nose and
// chin. The dark ties hang independently below the curved cheek edges.
function mask(W,z,i){
  const b=W.buf('plain'),x=-5.004,y=2.681+.033*Math.sin(i*1.3);
  const accents=['#dfa83c','#d56556','#daab59','#4c818b','#dac7b3','#bd6545','#eebd57'];
  const base=['#592b40','#ebe4d7','#234152','#e8dac2','#4c3a50','#303951','#307066'];
  function p(u,v){
    const radius=[.038,.074,.099,.118,.134,.143,.139,.117,.074][v];
    const nose=!u?[.002,.005,.009,.047,.031,.018,.026,.02,0][v]:0;
    const brow=v===8&&i%3===1?.07*(u/5)**2:0;
    return [x+.035+.073*(1-(u/5)**2)+nose,y+.042*v+.013*(u/5)**2+brow,z-u*(.18+i%3*.017)*radius];
  }
  for(let j=0;j<8;j++)for(let k=-5;k<5;k++){
    const m=Math.abs(k+.5);
    if(j===4&&m>1&&m<3)continue;
    const q=[p(k,j),p(k+1,j),p(k+1,j+1),p(k,j+1)];
    const n=W.V(...q[1]).sub(W.V(...q[0])).cross(W.V(...q[3]).sub(W.V(...q[0]))).normalize();
    const c=j===1&&m<1?'#702931':j===5||j===7||j===2&&m>3||j===3&&m<1?accents[i]:base[i];
    b.quad(...q,n.toArray(),[[0,0],[1,0],[1,1],[0,1]],W.lin(c));
  }
  W.beam('plain',W.V(x-.094,y+.346,z),W.V(...p(0,8)),.01,.01,steel);
  for(const s of [-1,1]){
    const tie=t=>W.V(x+.032+.017*Math.cos(t*pi),y+.183-t*(i===3?1.031:.354+.094*Math.sin(i+s)),
      z+s*(.108+.022*Math.sin(4*t+i)+.026*t));
    for(let j=0;j<6;j++)W.beam('plain',tie(j/6),tie((j+1)/6),.009,.004,ink);
  }
}

function easel(W,z,drawing){
  const x=-4.07,slope=.133,y=.624;
  const p=(u,v,d=0)=>W.V(x-slope*v+d,v,z-u);
  const stick=(a,b,w,c)=>W.beam('plain',a,b,w,w,c);
  for(const s of [-1,1])stick(p(s*.423,.014),p(s*.044,1.865),.046,ash);
  stick(p(0,.013,-.666),p(0,1.854),.054,ash);
  stick(p(0,.342),p(0,2.018),.054,wood);
  for(const h of [.244,.597])stick(p(-.359,h),p(.359,h),.051,wood);
  for(const s of [-1,1])W.box('metal',x-.011,.227,z+s*.331,.008,.017,.017,steel);
  W.box('plain',x-slope*y+.052,y-.043,z,.175,.043,1.094,wood);
  // Keep the painted face, the linen edges and tape at one inclination.
  function panel(u,h,w,t,d,col,tex){
    const corners=[p(u-w/2,h,d),p(u+w/2,h,d),p(u+w/2,h+t,d),p(u-w/2,h+t,d)];
    const n=W.V(1,slope,0).normalize();
    W.buf(tex?'studioArt':'plain').quad(...corners.map(a=>a.toArray()),n.toArray(),
      tex??[[0,0],[1,0],[1,1],[0,1]],W.lin(col));
  }
  const w=drawing?.804:1.067,h=drawing?1.114:.888;
  // Edge strips and two broad faces model the thickness without a
  // solid axis-aligned shadow through the middle of the slanted sheet.
  const ground=drawing?'#e9c391':porcelain;
  for(const s of [-1,1])stick(p(s*(w/2-.031),y,.064),p(s*(w/2-.031),y+h,.064),.062,ground);
  for(const t of [y+.031,y+h-.031])stick(p(-w/2,t,.064),p(w/2,t,.064),.062,ground);
  W.buf('plain').quad(p(-w/2,y,.033).toArray(),p(w/2,y,.033).toArray(),
    p(w/2,y+h,.033).toArray(),p(-w/2,y+h,.033).toArray(),[-.99,-.132,0],
    [[0,0],[1,0],[1,1],[0,1]],W.lin(ground));
  if(drawing){
    panel(0,y,w,h,.098,ground);
    panel(0,y+.198,.526,.723,.1,pearl,sketch);
    for(const s of [-1,1])for(const v of [y+.175,y+.885])
      panel(s*.246,v,.033,.074,.106,'#ffefd0');
  }else{
    panel(0,y,w,h,.1,pearl,sunset);
    // 09:09.65. One corner catches on the ledge, with a dark
    // triangular fold just below the angled top edge.
    W.box('plain',x+.048,.368,z-.262,.008,.204,.106,porcelain,0,-.43);
    const tag=W.buf('plain'),k=tag.nv;
    for(const [v,h] of [[-.278,.567],[-.332,.512],[-.346,.537]])
      tag.v(x+.054,h,z+v,1,0,0,0,0,...W.lin(ink));
    tag.tri(k,k+1,k+2);
  }
  const clamp=drawing?1.755:1.837;
  W.box('plain',x-slope*clamp+.058,clamp,z,.174,.054,.117,wood);
  W.box('metal',x-slope*clamp+.149,clamp+.011,z,.026,.033,.034,ink);
  for(let i=0;i<18;i++)W.panel('plain',x-slope*y+.142,y-.021,z+.509*Math.sin(i*6.72),.022,.008,pi/2,paint[i%8]);
}

export function easelWall(W,pin){
  const b=(...p)=>W.box('plain',...p);
  b(-5.029,.967,6.436,.073,1.551,7.8,'#896947');
  for(let i=0;i<3;i++)
    W.panel('studioArt',-4.986,1.012,3.856+2.58*i,2.581,1.472,pi/2,pearl,uv(217,484,549,121));
  for(const y of [.971,2.481])W.box('metal',-4.974,y,6.436,.052,.043,7.83,'#676562');
  for(const u of [2.553,10.331])W.box('metal',-4.974,.975,u,.052,1.539,.039,steelBlue);
  for(const j of [0,1,8])pin(-4.944,1.273,3.08+j*.832,j%8,.712,pi/2);
  // The wide view at 01:40 puts the masks directly below a row of spots.
  b(-4.683,3.21,6.449,.829,.286,8.076,pearl);
  for(let i=0;i<7;i++){
    const z=3.24+i*1.045;
    mask(W,z,i);
    W.cyl('metal',-4.484,3.19,z,.087,.022,steel,16,.087,1);
    W.cyl('glow',-4.484,3.187,z,.066,.008,'#fff3c6',16,.066,1);
  }
  easel(W,5.958,false);easel(W,7.508,true);
  // Spare drawing boards rest against the wall on either side.
  for(const z of [4.725,8.481]){
    const x=z<6?-4.987:-4.864;
    for(let j=0;j<3;j++)b(x+j*.031,0,z-.027*j,.026,1.017-.054*j,.766,'#d7ae78',0,0,.15);
    if(z<6){
      for(let i=0;i<11;i++)b(x+.045+.009*i,.745-.056*i,z+.266*Math.sin(4.8*i),.011,.021,.075,paint[i%8],i);
    }else{
      W.buf('studioArt').quad([-4.746,.193,z+.177],[-4.746,.193,z-.177],
        [-4.819,.677,z-.177],[-4.819,.677,z+.177],[.989,.15,0],uv(116,618,94,148),W.lin(pearl));
    }
  }
}

// Art tools from 03:03, 14:00 and 14:25. No recorded screen contents.
export function drawingTable(W,x,z){
  const {box,beam,V,plane,cyl}=W;
  const b=(u,y,v,...p)=>box('plain',x+u,y,z+v,...p);
  const rod=(a,c,w,t,open)=>beam('plain',V(x+a[0],a[1],z+a[2]),V(x+c[0],c[1],z+c[2]),w,w,t,open);
  const black='#252935';
  // Laptop and stylus tablet, with the cord resting between them.
  b(-.543,.802,-.256,.385,.013,.25,ink);
  b(-.543,.815,-.256,.352,.002,.227,black);
  rod([-.675,.824,-.219],[-.461,.824,-.305],.013,ink);
  rod([-.461,.824,-.305],[-.445,.824,-.312],.007,steel);
  b(-.512,.802,.155,.409,.021,.318,steelBlue);
  b(-.512,.823,.155,.388,.004,.302,ink);
  for(let j=0;j<5;j++)for(let i=0;i<12;i++)
    plane('plain',x-.687+i*.031,.829,z+.118+j*.029,.027,.025,(i+j)%5?black:steelBlue);
  b(-.512,.827,.055,.111,.002,.061,steelBlue);
  b(-.512,.812,.334,.411,.241,.014,ink,0,.155);
  W.buf('studioArt').quad([x-.706,.823,z+.305],[x-.318,.823,z+.305],
    [x-.318,1.043,z+.34],[x-.706,1.043,z+.34],[0,.156,-.988],sea,W.lin(pearl));
  // At 03:03 the slack crosses itself on the way past the blue jar.
  const cable=t=>[-.353+.041*t+.298*Math.sin(t*pi),.805+(t>.79&&t<.89?.005:0),
    -.256+.411*t+.152*Math.sin(2*pi*t)];
  for(let i=0;i<24;i++)rod(cable(i/24),cable((i+1)/24),.005,black,true);
  // Water bottle and pots, a box of pencils, plus a partly painted panel.
  for(const [y,r,h,col,caps] of [[.802,.045,.196,'#34aa88',1],[.977,.048,.027,'#177662',3],[1.004,.041,.028,'#7ed0a3',2]])
    cyl('plain',x-.024,y,z+.249,r,h,col,14,r,caps);
  for(const s of [-1,1]){
    cyl('plain',x+.036,.803,z-.293+s*.052,.041,.061,s>0?'#3874a9':pearl,12,.041,1);
    cyl('plain',x+.036,.864,z-.293+s*.052,.044,.016,s>0?ink:steel,12);
  }
  W.panel('plain',x-.006,.811,z-.241,.032,.046,-pi/2,pearl);
  b(.331,.802,.117,.521,.021,.421,porcelain);
  plane('studioArt',x+.331,.824,z+.117,.521,.421,pearl,sea);
  b(.317,.802,-.317,.231,.023,.282,porcelain);
  plane('studioArt',x+.317,.826,z-.317,.224,.275,pearl,stains(1));
  for(let i=0;i<4;i++){
    b(.229+i*.05,.829,-.309,.009,.009,.219,wood,.2);
    b(.249+i*.05,.829,-.213,.012,.012,.039,paint[i],.2);
  }
  basket(W,x+.682,.802,z-.304,'#f1a9a4');
  tray(W,x+.793,.802,z+.148,'#ebdb83');
  // At 14:30–14:32 the orange and mint grips lie at different
  // angles in the yellow tray. Leave the joined loop segments uncapped.
  for(const [i,col] of ['#eb7329','#3eb99d',paint[3],ink].entries()){
    const h=.816+i*.008,a=[.36,-.14,.63,-.42][i]+(i<2?0:pi);
    const c=Math.cos(a),s=Math.sin(a);
    const point=(u,v)=>[.793+.065*(i%2-.5)+c*u+s*v,h,.148-s*u+c*v];
    for(const k of [-1,1]){
      const p=t=>point(k*.013+.012*Math.sin(t),.062+.019*Math.cos(t));
      for(let j=0;j<10;j++)rod(p(j*pi/5),p((j+1)*pi/5),.006,col,true);
      rod(point(k*.013,.048),point(-k*.012,-.046),.008,steel);
    }
  }
}
