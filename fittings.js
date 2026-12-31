// Things fixed to house walls. Only drawn near the rider. +Z faces the street.
import * as T from './lib/three.module.min.js';
import {dropUploadedArray} from './static-storage.js';

function build(){
  const P=[],N=[],C=[],I=[];
  const quad=(a,b,c,d,n,rgb)=>{
    const o=P.length/3;
    for(const q of [a,b,c,d]){P.push(...q);N.push(...n);C.push(...rgb)}
    I.push(o,o+1,o+2,o,o+2,o+3);
  };
  const white=[1,1,1];
  const box=(x0,x1,y0,y1,z0,z1,color=white,back=false,caps=true)=>{
    quad([x0,y0,z1],[x1,y0,z1],[x1,y1,z1],[x0,y1,z1],[0,0,1],color);
    if(caps){
      quad([x0,y1,z1],[x1,y1,z1],[x1,y1,z0],[x0,y1,z0],[0,1,0],color);
      quad([x0,y0,z0],[x1,y0,z0],[x1,y0,z1],[x0,y0,z1],[0,-1,0],color.map(c=>c*.8));
    }
    quad([x0,y0,z0],[x0,y0,z1],[x0,y1,z1],[x0,y1,z0],[-1,0,0],color);
    quad([x1,y0,z1],[x1,y0,z0],[x1,y1,z0],[x1,y1,z1],[1,0,0],color);
    if(back)quad([x1,y0,z0],[x0,y0,z0],[x0,y1,z0],[x1,y1,z0],[0,0,-1],color);
  };
  const disc=(x,y,z,R,color,n)=>{
    const o=P.length/3;
    for(let i=-1;i<n;i++){
      const a=i/n*Math.PI*2,r=i<0?0:R;
      P.push(x+Math.cos(a)*r,y+Math.sin(a)*r,z);N.push(0,0,1);C.push(...color);
      if(i>=0)I.push(o,o+i+1,o+(i+1)%n+1);
    }
  };
  const done=()=>{
    const g=new T.BufferGeometry();
    for(const [name,values] of [['position',P],['normal',N],['color',C]])
      g.setAttribute(name,new T.Float32BufferAttribute(values,3).onUpload(dropUploadedArray));
    g.setIndex(I);
    g.computeBoundingBox();
    g.computeBoundingSphere();
    g.index.onUpload(dropUploadedArray);
    return g;
  };
  return {box,quad,disc,done};
}

// The cage is scaled in the wall plane. Depth stays in metres so the
// planters can sit on the exposed part of the shelf, beyond the stone sill.
function planter(b,x,rise,height,clay,flowers){
  const y=-.56+rise,z=.28;
  const rim=(i,r,h)=>[x+Math.sin(i*Math.PI/3)*r,h,z+Math.cos(i*Math.PI/3)*r];
  for(let i=0;i<6;i++){
    const t=(i+.5)*Math.PI/3,n=[Math.sin(t),0,Math.cos(t)];
    b.quad(rim(i,.058,-.56),rim(i+1,.058,-.56),rim(i+1,.083,y-.025),rim(i,.083,y-.025),
      new T.Vector3(n[0],-.025*Math.cos(Math.PI/6)/(rise-.025),n[2]).normalize().toArray(),clay);
    b.quad(rim(i,.083,y-.025),rim(i+1,.083,y-.025),rim(i+1,.083,y),rim(i,.083,y),n,clay.map(c=>c*1.35));
  }
  for(const i of [1,3])b.quad(rim(0,.083,y),rim(i,.083,y),rim(i+1,.083,y),rim(i+2,.083,y),[0,1,0],[.09,.05,.03]);
  // Overlap narrow lower leaves with broader, brighter tips.
  for(let i=0;i<9;i++){
    const dx=Math.sin(i*2.4+x)*.145,dy=height*(.45+.55*i/8),d=z+Math.cos(i*2.4+x)*.078;
    const tip=[x+dx,y+dy,d],w=.038,len=Math.hypot(z-d,dy);
    b.quad([x,y,z],[x+dx*.64+w,y+dy*.54,z+(d-z)*.54],tip,[x+dx*.64-w,y+dy*.54,z+(d-z)*.54],
      [0,(z-d)/len,dy/len],[.06+i*.017,.22+i*.046,.042+i*.008]);
    if(flowers&&i>=7){
      const [u,v]=tip;
      b.quad([u,v-.033,d+.012],[u+.054,v+.007,d+.012],[u+.018,v+.031,d+.012],[u-.014,v,d+.012],[0,0,1],[1,.055,.28]);
      b.quad([u,v-.033,d+.016],[u+.003,v+.029,d+.016],[u-.035,v+.052,d+.016],[u-.041,v,d+.016],[0,0,1],[.83,.017,.15]);
    }
  }
}

function grille(pots){
  const b=build(),d=.42;
  // Both ends of each upright terminate inside the frame or stonework.
  for(let i=0;i<=10;i++){
    const x=-.52+i*.104;
    b.box(x-.005,x+.005,-.56,.5,d-.012,d,undefined,true,false);
  }
  for(const s of [-1,1])for(const z of [.02,.15,.28])
    b.box(s*.52-.005,s*.52+.005,z<.16 ? -.5 : -.56,.5,z,z+.012,undefined,true,false);
  for(const y of [-.56,-.2,.16,.5]){
    b.box(-.525,.525,y-.006,y+.006,d-.016,d+.004,undefined,true);
    for(const s of [-1,1])b.box(s*.52-.006,s*.52+.006,y-.006,y+.006,y<-.5 ? .155 : 0,d,undefined,true);
  }
  b.box(-.525,.525,-.575,-.56,.155,d,[.8,.8,.8]);
  if(pots){
    planter(b,-.3,.14,.25,[.7,.21,.1],true);
    planter(b,.02,.105,.16,[.15,.39,.37],false);
    planter(b,.27,.155,.31,[.82,.37,.17],true);
  }
  return b.done();
}

function condenser(){
  const b=build(),seam=[.23,.25,.26],steel=[.46,.49,.5];
  const panel=(x,X,y,Y,z,c)=>b.quad([x,y,z],[X,y,z],[X,Y,z],[x,Y,z],[0,0,1],c);
  // 845 x 595 x 300 mm including the lip of the lid. The rear rails
  // meet the wall 10 mm behind the placement origin used in world.js.
  b.box(-.417,.417,-.2975,.274,.065,.355,[.91,.9,.84],true);
  b.box(-.4225,.4225,.274,.2975,.06,.36,undefined,true);
  for(const x of [-.3,.3]){
    b.box(x-.024,x+.024,-.35,.218,-.01,.018,steel);
    b.box(x-.021,x+.021,-.344,-.2975,.018,.36,steel);
  }
  // Static propeller behind the wire grid. Space the layers in depth to
  // keep them distinct when viewed obliquely from the street.
  const cx=-.13;
  b.disc(cx,0,.357,.244,steel,20);
  b.disc(cx,0,.36,.225,[.045,.052,.06],20);
  for(let i=0;i<3;i++){
    const at=(r,a)=>[cx+r*Math.cos(i*2*Math.PI/3+a),r*Math.sin(i*2*Math.PI/3+a),.363];
    b.quad(at(.025,-.45),at(.155,-.04),at(.15,.82),at(.035,.68),[0,0,1],[.17,.19,.2]);
    b.quad(at(.155,-.04),at(.215,.2),at(.213,.83),at(.15,.82),[0,0,1],[.21,.23,.24]);
  }
  for(let i=-5;i<=5;i++){
    const y=i*.042,w=Math.sqrt(.23**2-y*y);
    panel(cx-w,cx+w,y-.004,y+.004,.366,[.65,.68,.68]);
  }
  for(let i=-2;i<=2;i++){
    const x=i*.09,h=Math.sqrt(.23**2-x*x);
    panel(cx+x-.004,cx+x+.004,-h,h,.369,[.74,.76,.76]);
  }
  b.disc(cx,0,.373,.047,[.82,.83,.8],10);
  panel(.143,.148,-.296,.273,.358,seam);
  panel(.195,.372,.122,.177,.358,[.12,.35,.41]);
  for(let i=0;i<6;i++){
    const y=-.206+i*.041;
    panel(.21,.36,y,y+.014,.358,steel);
    b.quad([-.419,y,.088],[-.419,y,.319],[-.419,y+.031,.319],[-.419,y+.031,.088],[-1,0,0],seam);
  }
  return b.done();
}

export function fittingModels(){
  // Window surround scaled to each opening.
  const w=build(),jamb=[.97,.97,.97];
  w.box(-.58,.58,-.575,-.5,0,.17);
  w.box(-.56,.56,.5,.555,0,.12);
  w.box(-.55,-.5,-.5,.5,0,.065,jamb);
  w.box(.5,.55,-.5,.5,0,.065,jamb);
  const material=(roughness,metalness=0)=>new T.MeshStandardMaterial({vertexColors:true,roughness,metalness});
  const steel=material(.42,.35);
  return {win:[w.done(),material(.8)],bare:[grille(false),steel],pots:[grille(true),steel],ac:[condenser(),material(.55)]};
}

// Guangzhou passenger cars. Every fictional serial deliberately includes
// I or O. Keep 4 × 16 cells and top-down rows in sync with assets.js.
export function plateSheet(compact=false){
  const c=document.createElement('canvas');
  c.width=c.height=compact?640:1024;
  const g=c.getContext('2d');
  // Keep 160 × 40 texels per compact plate with the same 4 × 16 UV grid.
  if(compact)g.scale(.625,.625);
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
