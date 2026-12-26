// Things fixed to house walls: window surrounds, security grilles and air conditioners. Drawn only near the rider.
import * as T from './lib/three.module.min.js';
function build(){const P=[],N=[],C=[],I=[];
  const quad=(a,b,c,d,n,k)=>{const o=P.length/3;for(const q of[a,b,c,d]){P.push(...q);N.push(...n);C.push(k,k,k)}I.push(o,o+1,o+2,o,o+2,o+3)};
  const tint=(from,rgb)=>{for(let i=from;i<C.length;i+=3)for(let j=0;j<3;j++)C[i+j]*=rgb[j]};
  const box=(x0,x1,y0,y1,z0,z1,k=1,back=false)=>{const f=C.length;quad([x0,y0,z1],[x1,y0,z1],[x1,y1,z1],[x0,y1,z1],[0,0,1],k);quad([x0,y1,z1],[x1,y1,z1],[x1,y1,z0],[x0,y1,z0],[0,1,0],k);quad([x0,y0,z0],[x1,y0,z0],[x1,y0,z1],[x0,y0,z1],[0,-1,0],k*.8);quad([x0,y0,z0],[x0,y0,z1],[x0,y1,z1],[x0,y1,z0],[-1,0,0],k);quad([x1,y0,z1],[x1,y0,z0],[x1,y1,z0],[x1,y1,z1],[1,0,0],k);if(back)quad([x1,y0,z0],[x0,y0,z0],[x0,y1,z0],[x1,y1,z0],[0,0,-1],k);return f};
  const disc=(x,y,z,R,k,n=18)=>{const o=P.length/3,f=C.length;P.push(x,y,z);N.push(0,0,1);C.push(k,k,k);for(let i=0;i<=n;i++){const a=i/n*Math.PI*2;P.push(x+Math.cos(a)*R,y+Math.sin(a)*R,z);N.push(0,0,1);C.push(k,k,k);if(i)I.push(o,o+i,o+i+1)}return f};
  const done=()=>{const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setAttribute('normal',new T.Float32BufferAttribute(N,3));g.setAttribute('color',new T.Float32BufferAttribute(C,3));g.setIndex(I);return g};
  return{box,disc,tint,done}}
export function fittingModels(){
  // window surround: one unit wide and high, scaled to each window
  const w=build();w.box(-.58,.58,-.575,-.5,0,.17);w.box(-.56,.56,.5,.555,0,.12);w.box(-.55,-.5,-.5,.5,0,.065,.97);w.box(.5,.55,-.5,.5,0,.065,.97);
  const grille=pots=>{const b=build(),d=.42;for(let i=0;i<=10;i++){const x=-.52+i*.104;b.box(x-.005,x+.005,-.56,.5,d-.012,d,1,true)}for(const s of[-1,1])for(const z of[.02,.15,.28])b.box(s*.52-.005,s*.52+.005,-.56,.5,z,z+.012,1,true);
    for(const y of[-.56,-.2,.16,.5]){b.box(-.525,.525,y-.006,y+.006,d-.016,d+.004,1,true);for(const s of[-1,1])b.box(s*.52-.006,s*.52+.006,y-.006,y+.006,0,d,1,true)}b.box(-.525,.525,-.575,-.56,0,d,.8);
    if(pots)for(const[x,h]of[[-.3,.2],[.02,.13],[.27,.24]]){b.tint(b.box(x-.05,x+.05,-.56,-.44,.14,.3),[.75,.36,.22]);b.tint(b.box(x-.085,x+.085,-.44,-.44+h,.1,.34),[.16,.34,.1]);b.tint(b.box(x-.05,x+.05,-.44+h,-.4+h+.03,.15,.29),[.24,.44,.14])}return b.done()};
  const a=build();a.box(-.43,.43,-.29,.29,.06,.36,1,true);a.tint(a.disc(-.12,0,.363,.235,1),[.5,.52,.52]);a.tint(a.disc(-.12,0,.366,.215,1),[.13,.14,.14]);a.tint(a.disc(-.12,0,.369,.05,1),[.7,.72,.72]);for(let i=0;i<5;i++){a.tint(a.box(-.325,.085,-.17+i*.085-.004,-.17+i*.085+.004,.366,.374),[.62,.64,.64])}for(let i=0;i<6;i++)a.tint(a.box(.2,.37,-.2+i*.075,-.17+i*.075,.36,.364),[.6,.61,.61]);
  for(const x of[-.32,.32])a.tint(a.box(x-.02,x+.02,-.35,-.29,0,.36),[.35,.36,.36]);
  const wall=new T.MeshStandardMaterial({vertexColors:true,roughness:.8}),steel=new T.MeshStandardMaterial({vertexColors:true,roughness:.42,metalness:.35});
  return{win:[w.done(),wall],bare:[grille(false),steel],pots:[grille(true),steel],ac:[a.done(),new T.MeshStandardMaterial({vertexColors:true,roughness:.55})]}}
// Guangzhou passenger cars. Every fictional serial deliberately includes
// I or O. Keep 4 × 16 cells and top-down rows in sync with assets.js.
export function plateSheet(){
  const c=document.createElement('canvas');
  c.width=c.height=1024;
  const g=c.getContext('2d');
  let seed=9;
  const random=()=> (seed=seed*16807%2147483647)/2147483647;
  const pick=chars=>chars[Math.floor(random()*chars.length)];
  const digit=()=>pick('0123456789');
  const disc=(x,y,r,color)=>{
    g.fillStyle=color;
    g.beginPath();
    g.arc(x,y,r,0,Math.PI*2);
    g.fill();
  };
  // The 256 × 64 tiles wrap onto narrower panels. Fit the actual ink bounds
  // to fixed slots so the province glyph, letters and digits share a baseline.
  const glyph=(ch,x,width,color)=>{
    g.font=ch==='粤'?'bold 44px "Noto Sans SC","PingFang SC","Microsoft YaHei",sans-serif':
      ch==='I'?'bold 48px monospace':'bold 48px Arial,sans-serif';
    const m=g.measureText(ch);
    const w=m.actualBoundingBoxRight+m.actualBoundingBoxLeft,h=m.actualBoundingBoxAscent+m.actualBoundingBoxDescent;
    if(!(w>0&&h>0))return;
    g.save();
    g.translate(x,32);
    const narrow=ch==='I'||ch==='1';
    g.scale(width*(narrow?.8:1)/w,39/h);
    g.fillStyle=color;
    g.fillText(ch,(m.actualBoundingBoxLeft-m.actualBoundingBoxRight)/2,
      (m.actualBoundingBoxAscent-m.actualBoundingBoxDescent)/2);
    g.restore();
  };
  for(let row=0;row<16;row++)for(let col=0;col<4;col++){
    g.save();
    g.translate(col*256,row*64);
    const green=col===3,marker=pick('IO');
    const bg=g.createLinearGradient(0,0,0,64);
    bg.addColorStop(0,green?'#f4faf5':'#1453bf');
    bg.addColorStop(1,green?'#56de72':'#053ba6');
    g.fillStyle=bg;
    g.fillRect(0,0,256,64);
    const ink=green?'#11211c':'#fff';
    g.strokeStyle=ink;
    g.lineWidth=2.5;
    g.beginPath();
    g.roundRect(5,3.5,246,57,5);
    g.stroke();
    glyph('粤',green?25:29,green?28:33,ink);
    glyph('A',green?55:62,green?22:26,ink);
    let serial;
    if(green){
      // A simple leaf identifies the colour family on the game artwork.
      disc(77,32,8,'#128351');
      g.fillStyle='#efffee';
      g.beginPath();
      g.ellipse(77,32,5.8,2.8,-.73,0,Math.PI*2);
      g.fill();
      serial=['DFPH'[row%4],marker,digit(),digit(),digit(),digit()];
    }else{
      disc(86,32,4,ink);
      serial=[digit(),pick('0123456789ABCDEFGHJKLMNPQRSTUVWXYZ'),digit(),digit()];
      serial.splice(1+Math.floor(random()*3),0,marker);
    }
    serial.forEach((ch,i)=>glyph(ch,green?100+i*26.5:108+i*31,green?20:24,ink));
    // Four shallow fasteners outside the lettering.
    for(const x of [52,204])for(const y of [8,56]){
      disc(x,y,3.5,green?'#609779':'#072979');
      disc(x,y-.45,2.7,green?'#b2d9bf':'#457ac6');
      disc(x-.65,y-1.3,1,green?'#ecf9ee':'#a2bfea');
    }
    g.restore();
  }
  const t=new T.CanvasTexture(c);
  t.colorSpace=T.SRGBColorSpace;
  t.flipY=false;
  t.anisotropy=4;
  return t;
}

// Zone E's shallow arches are a local motif. The exact bays and planted sills
// are artistic choices. Only use exposed end walls next to the school road.
export function facesSchoolRoad(a,b,road){
  if(!road || Math.abs(a[0]-b[0])>.1 || Math.abs(a[1]-b[1])<7)return false;
  const x=(a[0]+b[0])/2,z=(a[1]+b[1])/2;
  for(let j=1;j<road.p.length;j++){
    const p=road.p[j-1],q=road.p[j];
    if(q[1]===p[1] || (z-p[1])*(z-q[1])>0)continue;
    const centre=p[0]+(q[0]-p[0])*(z-p[1])/(q[1]-p[1]);
    const setback=(centre-x)*Math.sign(a[1]-b[1])-road.w/2;
    if(setback>=1.5 && setback<=4)return true;
  }
  return false;
}

// Local coordinates run along the balcony, up from the slab and out from
// its front. Append to the existing plaster batch, including the flower boxes.
export function terraceArch(batch,x,y,z,ux,uz,width,height,trim,seed,painted=false){
  const n=[-uz,0,ux],up=[0,1,0],down=[0,-1,0],left=[-ux,0,-uz],right=[ux,0,uz];
  const at=(s,h,d)=>[x+ux*s-uz*d,y+h,z+uz*s+ux*d];
  const uv=[[0,0],[.5,0],[.5,.2],[0,.2]];
  const face=(a,b,c,d,normal,color)=>batch.quad(a,b,c,d,normal,uv,color);
  const shade=trim.map(c=>c*.65),ceramic=[.11,.22,.21];
  const slab=(a,b,h,H,d,D,c)=>{
    const A=at(a,h,D),B=at(b,h,D),C=at(b,H,D),E=at(a,H,D);
    face(A,B,C,E,n,c);
    face(E,C,at(b,H,d),at(a,H,d),up,c);
    face(A,B,at(b,h,d),at(a,h,d),down,c);
    face(A,E,at(a,H,d),at(a,h,d),left,c);
    face(B,C,at(b,H,d),at(b,h,d),right,c);
  };
  const post=.17,sill=1.05,crown=height-.14,rise=painted?98/256*3.1:.65,spring=crown-rise;
  slab(-.04,width+.04,sill-.06,sill+.035,-.17,.055,ceramic);
  if(!painted)slab(0,width,.1,.16,0,.035,shade);
  for(const a of [0,width-post]){
    slab(a,a+post,sill+.035,spring,-.13,.04,trim);
    slab(a-.035,a+post+.035,spring-.08,spring,-.165,.075,shade);
  }
  // Cut the opening out of the spandrel. Give the intrados depth so the
  // arch still reads from the saddle, where the underside dominates.
  const point=t=>[width/2-(width/2-post)*Math.cos(t),spring+rise*Math.sin(t)];
  for(let j=0;j<10;j++){
    const [a,h]=point(j*Math.PI/10),[b,H]=point((j+1)*Math.PI/10);
    const A=at(a,h,.04),B=at(b,H,.04),l=Math.hypot(H-h,b-a);
    face(A,B,at(b,height,.04),at(a,height,.04),n,trim);
    face(A,B,at(b,H,-.13),at(a,h,-.13),[ux*(H-h)/l,(a-b)/l,uz*(H-h)/l],shade);
  }
  for(const a of [0,width-post])slab(a,a+post,spring,height,-.13,.04,trim);
  slab(-.045,width+.045,height-.07,height,-.15,.095,trim);

  if(painted){
    // A low metal guard in the recessed opening, above the tiled sill.
    const steel=[.21,.25,.24];
    slab(post,width-post,1.45,1.49,-.08,-.03,steel);
    for(let q=1;q<9;q++){
      const u=post+q*(width-2*post)/9;
      face(at(u-.014,1.08,-.06),at(u+.014,1.08,-.06),at(u+.014,1.45,-.06),at(u-.014,1.45,-.06),n,steel);
    }
  }
  if(seed%5>(painted?2:1))return;
  const s=width*(seed%2?.33:.67),clay=[.55,.19,.095],lip=[.73,.32,.16];
  slab(s-.41,s+.41,sill+.035,sill+.23,-.15,.09,clay);
  slab(s-.435,s+.435,sill+.23,sill+.28,-.17,.11,lip);
  // Folded, overlapping leaf sprays with a few bougainvillea bracts.
  for(let j=0;j<9;j++){
    const x=s-.38+j*.095,t=(seed+j*13)%17/17,h=1.37+t*.23;
    const a=at(x-.11,1.29,-.03),b=at(x+.1,1.29,-.03),tip=at(x+.04,h,.09);
    face(a,b,tip,at(x-.12,h-.085,.06),n,[.07+t*.09,.19+t*.18,.055]);
    face(a,b,at(x+.06,1.19-.32*t,.17),at(x-.08,1.23-.25*t,.16),n,[.05,.12+t*.18,.04]);
    if(t>.4)face(at(x-.06,h,.1),at(x,h-.065,.14),at(x+.07,h,.1),at(x,h+.09,.12),n,[.84,.06,.23]);
  }
}
