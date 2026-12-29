import {roomShell,bookcase,bookSpine,workBoard,pi,ink,trim,pearl,steel,paint} from './school-fittings.js';
export const libraryViews=[
  [1.46,1.41,12.7,340,-6,57],[-1.96,1.25,8.54,279,8,61],
  [-1.06,1.38,4.97,334,-6,64],[3.44,1.19,6.63,206,-13,62]
];

// The reading rug uses the numbered railway motif and soft blue field.
// Wall art is an original school display with no names or portraits.
function displays({art,plane,panel}){
  art('carpet',768,512,(g,w,h)=>{
    g.fillStyle='#a3c6c8';g.fillRect(0,0,w,h);
    g.strokeStyle='#e1ebe0';g.lineWidth=3;
    for(let x=6;x<w;x+=19)g.strokeRect(x,0,10,h);
    for(let z=5;z<h;z+=20)g.strokeRect(0,z,w,12);
    g.strokeStyle='#99575c';g.lineWidth=7;g.strokeRect(6,6,w-12,h-12);
    g.textAlign='center';g.font='bold 49px sans-serif';
    for(let i=0;i<4;i++){
      const y=32+116*i;
      g.fillStyle='#b48168';g.fillRect(0,y+80,w,7);
      for(let k=0;k<36;k++)g.fillRect(3+k*22,y+78,6,21);
      for(let j=0;j<6;j++){
        const x=21+j*122,n=i*6+j;
        g.fillStyle=n%3===1?'#f0cf73':n%3?'#e39862':'#d77e6c';g.fillRect(x,y,107,69);
        g.strokeStyle='#a65852';g.lineWidth=3;g.strokeRect(x,y,107,69);
        g.fillStyle=ink;g.fillText(n+1,x+53,y+52);
        for(const dx of [17,87]){
          g.fillStyle='#825259';g.beginPath();g.arc(x+dx,y+72,12,0,2*pi);g.fill();
          g.fillStyle='#f7cc71';g.beginPath();g.arc(x+dx,y+72,6,0,2*pi);g.fill();
        }
      }
    }
  });
  plane('carpet',.43,.011,9.29,5.7,3.94);
  art('banner',768,320,(g,w,h)=>{
    g.fillStyle='#448d92';g.fillRect(0,0,w,h);
    for(let i=0;i<8;i++){
      g.save();g.translate((i+.5)*96,232+23*Math.sin(i));g.rotate(Math.sin(i*14)*.22);
      g.fillStyle=paint[i];g.fillRect(-32,-62,64,128);
      g.fillStyle=pearl;g.fillRect(-25,-41,50,7);g.fillRect(-25,-23,35,4);
      g.restore();
    }
    g.fillStyle='#fff7dc';g.font='bold 55px sans-serif';g.textAlign='center';g.fillText('知识就是力量',384,68);
    g.font='32px sans-serif';g.fillText('Knowledge is power.',384,117);
  });
  panel('banner',-5.902,2.07,8.52,3.53,1.46,pi/2);
  art('bookClub',768,128,(g,w,h)=>{
    g.fillStyle='#87b876';g.fillRect(0,0,w,h);
    g.strokeStyle='#b9ddab';g.lineWidth=13;
    for(let i=-1;i<23;i++){g.beginPath();g.moveTo(i*43,0);g.lineTo(i*43-67,h);g.stroke()}
    for(let i=0;i<9;i++){
      const x=i*85+41;
      g.fillStyle='#f4d472';g.beginPath();g.arc(x,57,19,0,pi*2);g.fill();
      g.fillStyle=paint[i%8];g.fillRect(x-26,71,52,31);
      g.fillStyle=pearl;g.fillRect(x-1,71,2,30);
    }
    for(let i=0;i<32;i++){g.fillStyle=paint[i%8];g.fillRect(i*24,0,24,9);g.fillRect(i*24,h-10,24,10)}
  });
  panel('bookClub',-5.829,1.024,8.52,5.96,1,pi/2);
}

export function makeLibrary(W){
  const {box,cyl,beam,V}=W;
  const {block:b,shadow}=roomShell(W,12,14,5.36,{planks:true});
  displays(W);
  for(const x of [-3.54,0,3.54]){
    workBoard(W,x,1.27,13.962,3.1,1.56,pi);
    b(x,.088,13.699,3.116,.531,.46,trim);
    b(x,.619,13.699,3.146,.055,.48,'#b69270');
    shadow(x,13.66,3.1,.57);
    workBoard(W,x,1.83,.029,3.14,1.48);
  }
  for(const z of [1.6,5.26,11.7,13.65]){
    for(const x of [-5.71,5.71])b(x,0,z,.536,5.36,.41,pearl);
    b(0,4.891,z,12,.459,.41,pearl);
  }
  for(const x of [2.22,-2.22]){
    for(const z of [4.2,11.61]){
      cyl('plain',x,0,z,.202,5.36,pearl,20);
      cyl('plain',x,0,z,.221,.19,steel,20);
      shadow(x,z,.46,.47);
    }
  }
  // Compact shelving aisles. Use full-depth paired runs with shared
  // end panels. Only the visible spines carry labels and dividers.
  for(const x of [-4.41,-2.86,-.31,1.36,3.61]){
    shadow(x,2.74,.724,3.46);
    for(const s of [-1,1]){
      const side={...W,spine:(u,y,v,w,h,d,n)=>bookSpine(W,x+s*(.174+v),y,2.72+u,w,h,d,n,s*pi/2),
        box:(m,u,y,v,w,h,d,c)=>{
        box(m,x+s*(.174+v),y,2.72+u,d,h,w,c);
      }};
      bookcase(side,0,0,3.35,1.72,5,6);
    }
    b(x,0,4.414,.73,1.76,.056,'#ccc6b7');
    b(x,1.04,4.459,.35,.37,.039,'#cda781');
    b(x,1.09,4.493,.291,.278,.034,paint[Math.round(x+4.41)%8]);
    for(const v of [1.142,1.226,1.301])b(x,v,4.516,.168,.022,.018,pearl);
  }
  for(let i=0;i<7;i++){
    const z=5.953+i*.856;
    b(-5.72,0,z,.52,.65,.849,trim);
    b(-5.72,.647,z,.57,.048,.854,pearl);
    b(-5.72,.985,z,.53,.047,.855,trim);
    b(-5.72,.69,z-.421,.53,.295,.031,trim);
    b(-5.441,.524,z,.037,.046,.146,steel);
    if(i%2)for(let j=0;j<4;j++)b(-5.745,.704+.045*j,z,.272,.04,.341,paint[(i+j)%8]);
  }
  shadow(-5.72,8.51,.67,6.08);
  b(-5.21,0,5.83,.813,2.14,.575,'#bcbdb1');
  for(const h of [0,1.07]){
    b(-5.21,h+.026,6.132,.767,1.017,.04,trim);
    b(-4.932,h+.417,6.165,.039,.182,.036,steel);
    for(let i=0;i<4;i++)b(-5.324,h+.79+i*.04,6.158,.28,.014,.017,steel);
  }
  for(const [x,z] of [[-3.312,6.14],[.684,6.11],[3.934,12.21]]){
    shadow(x,z,1.55,1.31);
    cyl('metal',x,.024,z,.29,.057,ink,16);
    cyl('metal',x,.065,z,.078,.57,ink);
    cyl('plain',x,.628,z,.72,.065,'#baa583',32);
    cyl('plain',x,.684,z,.722,.014,pearl,32);
    for(let i=0;i<4;i++){
      const a=i*pi/2+.361,c=Math.cos(a),s=Math.sin(a);
      const u=x+.921*s,v=z+.921*c;
      const p=(t,h,d)=>V(u+c*t+s*d,h,v-s*t+c*d);
      shadow(u,v,.41,.421);
      for(const t of [-.15,.15]){
        for(const d of [-1,1])beam('metal',p(t,.021,d*.202),p(t,.37,d*.148),.023,.023,steel);
        beam('metal',p(t,.37,.141),p(t,.737,.21),.023,.024,steel);
      }
      const tone=i%2?'#c9b99f':'#415781';
      box('plain',u,.359,v,.403,.053,.404,tone,a);
      box('plain',u+s*.207,.541,v+c*.207,.401,.213,.036,tone,a);
      if(i<3)box('plain',x+s*.431,.7,z+c*.431,.166,.029,.253,paint[i*2],a);
    }
  }
}
