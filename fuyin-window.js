import {fuyinRing} from './fuyin-mart-plan.js';

// Two May 2017 angles show the oval light beside the tiled pier and
// two paper notices on the far side of the window. Fine print unknown.
function neon(g,w,h){
  g.save();
  g.scale(w/180,h/90);
  g.fillStyle='#151818';g.fillRect(0,0,180,90);
  g.beginPath();g.ellipse(90,45,81,36,-.055,0,2*Math.PI);
  g.shadowBlur=h*.085;
  g.shadowColor='#17fd67';g.strokeStyle='#60ff8a';g.lineWidth=4;g.stroke();
  g.shadowColor='#ff172c';g.fillStyle='#ff4d48';
  g.font='italic bold 40px sans-serif';g.fillText('OPEN',90,47,124);
  g.restore();
}

// Keep the paper unlit. Its small heading and prices cannot be read.
function menu(g,w,h){
  g.save();g.scale(w/100,h/144);
  const line=(x,y,d,t,c)=>{g.fillStyle=c;g.fillRect(x,y,d,t)};
  for(const [i,d] of [58,44,67,73].entries())
    line(50-d/2,11+i*8,d,i<2?5:2,i<2?'#394437':'#ad6945');
  g.save();g.translate(49,79);g.rotate(-.26);
  const bun=(y,c,r)=>{g.fillStyle=c;g.beginPath();g.ellipse(0,y,41,r,0,0,7);g.fill()};
  bun(7,'#954921',11);bun(3,'#e0a841',10);bun(0,'#773d28',10);
  for(let k=-3;k<=3;k++){
    line(11*k-6,-6+(k%2)*4,13,12,'#708135');
    line(11*k-4,-6,9,7,'#b73728');
  }
  bun(-9,'#cc7628',12);bun(-12,'#eab761',9);
  for(let i=-3;i<=3;i++)line(i*9,-16+(i%2)*2,2,5,'#f9dfa9');
  g.restore();
  line(8,109,84,16,'#33523e');
  for(let i=0;i<4;i++)line(13+19*i,115,15,3,'#f6db97');
  line(18,131,64,3,'#607873');g.restore();
}

export function fuyinWindow({ground,box,sign,compact,buf,lin}){
  const x=fuyinRing[1][0],y=ground(x,55)+.49;
  const frame='#302c27';
  box('metal',x-.056,y+.897,50.08,.069,.043,4.43,frame);
  for(const z of [51.39,51.91])box('metal',x-.116,y+1.84,z,.014,.175,.014,frame);
  box('metal',x-.103,y+1.425,51.65,.052,.438,.89,frame);
  sign('',x-.073,y+1.644,51.65,Math.PI/2,.872,.434,
    {bg:'#151818',draw:neon,pixelsPerMetre:compact?134:205,day:.54,glow:1.55});

  // Flat print and tape share the trim batch. Above the rail the two
  // green rows are visible in both views, but the wording is unclear.
  const paper=buf('white',x,50);
  function strip(d,h,z,w,H,c){
    const p=(u,v)=>[x-d,y+h+v,z-u];
    paper.quad(p(0,0),p(w,0),p(w,H),p(0,H),[1,0,0],[[0,0],[1,0],[1,1],[0,1]],lin(c));
  }
  strip(.061,2.04,51.04,.88,.272,'#16574e');
  strip(.057,2.04,51.04,.34,.272,'#397332');
  for(const h of [2.09,2.218])for(const [u,w] of [[.03,.12],[.17,.13],[.38,.116],[.52,.18],[.72,.125]])
    strip(.052,h,51.04-u,w,.047,'#dadfc0');
  for(const z of [49.56,48.52]){
    strip(.106,1.025,z+.305,.61,.879,'#efece1');
    for(const d of [-.2,.2])strip(.095,1.875,z+d+.0425,.085,.054,'#c3bb9c');
  }
  sign('',x-.101,y+1.4645,48.52,Math.PI/2,.606,.872,
    {bg:'#efece1',draw:menu,pixelsPerMetre:compact?104:151,day:0,glow:.16});
}
