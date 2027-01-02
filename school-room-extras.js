// Small fixtures shared by several rooms. Sources and limits are listed in
// docs/school-inside-rooms.md.
import {ink,pearl,steel,pi} from './school-fittings.js';

// Bench tap from the 2021 science photograph: a tall white swan neck with two
// side outlets, green lever handles, a black cup sink and a clear splash plate.
export function labTap(W,x,y,z){
  const white='#e9ebe6',green='#1f8f55',black='#15181b';
  const rod=(a,b,w,c)=>W.beam('metal',W.V(...a),W.V(...b),w,w,c,true);
  W.box('plain',x,y,z+.14,.25,.01,.34,black);
  W.box('plain',x,y+.0102,z+.14,.19,.001,.28,'#050607');
  for(const k of [-1,1]){W.box('plain',x+k*.12,y,z+.14,.02,.02,.36,'#2b2f33');W.box('plain',x,y,z+.14+k*.17,.25,.02,.02,'#2b2f33')}
  W.cyl('metal',x,y+.0115,z+.14,.024,.004,steel,12);
  W.cyl('metal',x,y,z-.09,.034,.02,white,14);
  W.cyl('metal',x,y+.02,z-.09,.016,.38,white,12);
  // The neck turns over in eight short lengths and ends in a ribbed outlet.
  const arc=t=>[x,y+.4+.085*Math.sin(t),z-.005-.085*Math.cos(t)];
  for(let i=0;i<8;i++)rod(arc(i*pi/8-.02),arc((i+1)*pi/8+.02),.026,white);
  W.cyl('metal',x,y+.35,z+.08,.01,.055,white,10,.014);
  W.cyl('metal',x,y+.33,z+.08,.006,.022,'#c8ccc8',8,.009);
  for(const k of [-1,1]){
    rod([x,y+.16,z-.09],[x+k*.085,y+.16,z-.02],.024,white);
    W.cyl('metal',x+k*.085,y+.1,z-.02,.008,.075,white,9,.013);
    rod([x+k*.03,y+.17,z-.066],[x+k*.05,y+.225,z-.085],.018,white);
    W.box('plain',x+k*.055,y+.222,z-.09,.07,.018,.03,green,k*.35,0,k*.22);
  }
  // The plate stands on two clips between the tap and the next pupil.
  for(const k of [-1,1])W.box('metal',x-.155,y,z+k*.16+.03,.02,.035,.03,steel);
  for(const k of [-1,1])W.box('plain',x-.155,y+.012,z+.03+k*.23,.005,.42,.006,'#b8d4d0');
  W.box('plain',x-.155,y+.43,z+.03,.005,.005,.46,'#c6dedb');
}

// Wall-hung bottle filler and fountain. The October 2024 fair guide puts
// drinking water beside the north stairwell on every floor of the sports
// building. The make, height and exact wall are inferred.
export function drinkingStation(W,x,y,z,yaw){
  const c=Math.cos(yaw),s=Math.sin(yaw);
  const p=(m,u,h,d,w,t,l,col,rx=0)=>W.box(m,x+c*u+s*d,y+h,z-s*u+c*d,w,t,l,col,yaw,rx);
  p('metal',0,.52,.15,.46,.34,.3,'#aeb7ba');p('metal',0,.86,.155,.48,.03,.32,'#cdd3d4');
  p('plain',0,.8905,.16,.36,.002,.22,'#77828a');p('metal',0,.893,.16,.07,.004,.07,steel);
  p('metal',0,.89,.03,.46,.52,.06,'#b9c1c3');
  p('plain',0,.99,.062,.2,.3,.006,'#3c464c');p('metal',0,1.25,.085,.07,.04,.06,steel);
  p('plain',0,1.335,.062,.34,.045,.005,'#2a6db0');
  for(const k of [-1,1]){p('glow',k*.14,1.348,.066,.02,.02,.004,k>0?'#58d27a':'#e7574a');p('metal',k*.17,.9,.2,.018,.075,.018,steel);p('metal',k*.17,.965,.18,.018,.016,.05,steel)}
  for(let i=0;i<5;i++)p('plain',0,.57+i*.026,.3015,.3,.01,.003,'#6d777c');
  p('metal',0,.12,.05,.05,.4,.05,'#a4abad');
  p('plain',.33,0,.16,.26,.5,.26,'#3b7f65');p('plain',.33,.5,.16,.28,.03,.28,'#2c6650');
}

// The grey, black and white cubist wall of the art room. This is a new
// composition in the same broken planes and not a copy of the painted wall.
export function artMural(W,x,y,z,w,h,yaw){
  const k=W.compact?.5:.75;
  W.art('mural',768*k,512*k,g=>{
    g.scale(k,k);
    const tone=i=>['#17191b','#2c2f32','#4a4e51','#6c7073','#8f9394','#b6b9b8','#dad9d4'][i%7];
    const shape=(c,...p)=>{g.fillStyle=c;g.beginPath();for(let i=0;i<p.length;i+=2)g.lineTo(p[i],p[i+1]);g.fill()};
    const oval=(c,a,b,u,v,t=0)=>{g.fillStyle=c;g.beginPath();g.ellipse(a,b,u,v,t,0,2*pi);g.fill()};
    let seed=23;const r=()=>(seed=seed*16807%2147483647)/2147483647;
    g.fillStyle=tone(2);g.fillRect(0,0,768,512);
    for(const [i,q] of [[1,[0,0,190,0,90,210,0,260]],[4,[190,0,360,0,250,180,90,210]],[0,[360,0,560,0,470,150,250,180]],[3,[560,0,768,0,768,190,610,230,470,150]],
      [5,[0,260,90,210,160,400,0,512]],[2,[90,210,250,180,330,360,160,400]],[6,[250,180,470,150,420,310,330,360]],[1,[470,150,610,230,560,420,420,310]],
      [4,[610,230,768,190,768,430,560,420]],[0,[0,512,160,400,330,360,300,512]],[3,[300,512,330,360,420,310,560,420,520,512]],[1,[520,512,560,420,768,430,768,512]]])shape(tone(i),...q);
    // A lamp, two profiles and a bull's curve, all in flat planes.
    shape(tone(6),340,60,400,40,430,110,350,130);shape(tone(0),366,132,410,122,404,176,376,180);
    for(let i=0;i<9;i++){const a=i*.7;shape(tone(5),384+52*Math.cos(a),88+52*Math.sin(a),384+86*Math.cos(a-.09),88+86*Math.sin(a-.09),384+86*Math.cos(a+.09),88+86*Math.sin(a+.09))}
    shape(tone(6),110,300,190,250,226,310,196,330,214,362,170,390,120,370);oval(tone(0),172,300,12,7,.3);oval(tone(6),174,299,4,4);
    shape(tone(0),196,330,214,362,186,352);
    shape(tone(5),520,250,600,214,660,270,640,350,560,352);shape(tone(0),560,252,600,232,612,262,572,278);oval(tone(6),590,256,8,6);shape(tone(2),600,300,660,290,640,330);
    g.lineCap='round';
    for(const [c,lw,a] of [[6,15,0],[0,7,6]]){g.strokeStyle=tone(c);g.lineWidth=lw;g.beginPath();g.moveTo(610,214+a);g.bezierCurveTo(620,120,700,110,728,40+a);g.stroke();g.beginPath();g.moveTo(520,250+a);g.bezierCurveTo(480,190,450,200,440,140+a);g.stroke()}
    for(let i=0;i<8;i++){g.strokeStyle=tone(i%2?6:0);g.lineWidth=6;g.beginPath();g.moveTo(300+i*15,508);g.lineTo(326+i*10,430-i%3*14);g.stroke()}
    shape(tone(6),40,420,110,390,140,470,60,490);for(let i=0;i<5;i++){g.strokeStyle=tone(1);g.lineWidth=3;g.beginPath();g.moveTo(56+i*16,478-i*3);g.lineTo(62+i*14,420-i*5);g.stroke()}
    // Dry brush, overlaps and a few runs at the lower edge.
    for(let i=0;i<1500;i++){g.globalAlpha=.05+.11*r();g.fillStyle=r()>.5?'#fff':'#000';g.save();g.translate(768*r(),512*r());g.rotate(r()*3);g.fillRect(0,0,16+40*r(),1+2*r());g.restore()}
    g.globalAlpha=.5;for(let i=0;i<14;i++){g.fillStyle=tone(Math.floor(7*r()));g.fillRect(768*r(),420+50*r(),2,20+50*r())}
    g.globalAlpha=1;
  });
  W.panel('mural',x,y,z,w,h,yaw,pearl);
}
// Props hang over the pinned pictures on plain hooks.
export function hatRow(W,list){
  for(const [x,y,z,yaw,colour,kind] of list){
    const s=Math.sin(yaw),c=Math.cos(yaw),b=W.buf('plain'),col=W.lin(colour),band=W.lin(ink),n=18;
    const ring=(r,d)=>Array.from({length:n},(_,i)=>{const a=2*pi*i/n,u=r*Math.cos(a),v=r*(kind?.82:.9)*Math.sin(a);return [x+c*u+s*d,y+v,z-s*u+c*d]});
    const skin=(p,q,f,colour)=>{for(let i=0;i<n;i++){const j=(i+1)%n,a=2*pi*(i+.5)/n,t=f?0:1,nn=[s*(1-t*.7)+c*Math.cos(a)*t*.7,Math.sin(a)*t*.7,c*(1-t*.7)-s*Math.cos(a)*t*.7];b.quad(p[i],p[j],q[j],q[i],nn,undefined,colour)}};
    const brim=ring(.19,.02),root=ring(.105,.035),tie=ring(.1,.06),top=ring(kind?.06:.085,.13),tip=ring(.001,.14);
    skin(brim,root,true,col);skin(root,tie,false,band);skin(tie,top,false,col);skin(top,tip,true,col);
    W.box('metal',x+s*.01,y+.17,z+c*.01,.018,.03,.02,steel,yaw);
  }
}
