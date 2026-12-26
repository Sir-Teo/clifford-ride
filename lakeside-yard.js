import {lakesideMap,angle,gatePoint,plunge,campusFloor} from './lakeside-site.js';

const red='#9c493e',cream='#eee9dd',iron='#222d30',white='#fffdf1',blue='#175695',yellow='#f7bc22';
const floor=campusFloor-.06;
function paving(W){
  W.patch(683,689,731,743,22,(g,w,h)=>{
    g.translate(-683,-689);
    function fill(p,c){
      g.beginPath();
      p.forEach(([x,z])=>g.lineTo(x,z));
      g.closePath();g.fillStyle=c;g.fill();
    }
    fill(lakesideMap.decks[1],'#ceb9a5');
    g.save();
    fill(lakesideMap.decks[0],'#589cd2');g.clip();
    g.fillStyle='#89cae1';
    g.beginPath();g.moveTo(692,693);
    g.bezierCurveTo(716,704,698,709,715,715);
    g.bezierCurveTo(730,721,699,726,720,744);
    g.lineTo(732,744);g.lineTo(732,689);g.lineTo(692,689);g.fill();
    g.strokeStyle='rgba(245,255,232,.65)';g.lineWidth=.055;
    for(const r of [1.91,2.15,4.86]){
      g.beginPath();g.arc(703,715,r,0,2*Math.PI);g.stroke();
    }
    for(let i=0;i<9;i++){
      g.fillStyle=i%2?'#efbe65':'#f5eecf';
      g.beginPath();g.arc(713.6-.31*i,714+.81*i,.19,0,2*Math.PI);g.fill();
    }
    g.restore();
    for(const p of lakesideMap.beds)fill(p,'#608447');
  },.102,.85);
  for(const [[x,z],,[X,Z]] of lakesideMap.beds){
    W.box('plain',(x+X)/2,floor-.12,(z+Z)/2,X-x,.17,Z-z,'#779858');
    W.box('hedge',(x+X)/2,floor,(z+Z)/2,X-x-.26,.51,Z-z-.4,[.46,.58,.26]);
    W.solid((x+X)/2,(z+Z)/2,X-x,Z-z);
  }
}
// The stroke of the lintel, open roof beams and guard window follow the
// school's entry photograph. Leave a rideable gap in the folding gates.
function entrance(W){
  const [x,z]=gatePoint(0,0),base=W.ground(x,z)+.088;
  const box=(u,y,d,w,h,b,c,m='plain')=>{
    const [a,v]=gatePoint(u,d);
    W.box(m,a,base+y,v,w,h,b,c,angle);
  };
  const solid=(u,d,w,b)=>W.solid(...gatePoint(u,d),w,b,angle);
  const label=(u,y,d,w,h,txt,c)=>{
    const [a,v]=gatePoint(u,d);
    W.sign(txt,a,base+y,v,angle,w,h,{fg:c,weight:750,glow:.38});
  };
  box(-4.98,-.93,-.71,3.49,2.03,3.1,red);
  box(-4.98,1.1,-.71,3.38,1.44,3,'#426670');
  box(-4.98,2.54,-.71,3.51,.62,3.12,red);
  for(const h of [1,2.5,3.12])box(-4.98,h,-.71,3.71,.119,3.26,cream);
  for(let i=0;i<=4;i++)box(-6.63+i*.825,1.09,.806,.068,1.43,.081,white);
  for(const u of [-6.61,-3.35])box(u,1.08,-1.03,.08,1.42,.11,white);
  solid(-4.98,-.71,3.49,3.1);
  for(const side of [-1,1]){
    box(side*3.94,-.94,-.83,.45,4.14,2.11,cream);
    solid(side*3.94,-.83,.46,2.11);
    // The sliders park behind the piers, with a short visible end panel.
    const u=2.69*side;
    box(u,-.41,-.13,.15,3.24,.15,iron,'metal');
    for(let i=1;i<10;i++)box(u+side*i*.142,.098,-.13,.038,2.55,.043,iron,'metal');
    for(const y of [.086,.25,.94,1.58,2.48,2.65])box(u+side*.67,y,-.13,1.48,.063,.077,iron,'metal');
    solid(u+side*.65,-.13,1.46,.135);
    for(let k=0;k<7;k++){
      const s=side*(7.18+k*.36),[a,b]=gatePoint(s,-1.17),y=W.ground(a,b)-base;
      box(s,y-.17,-1.17,.056,2.05,.055,iron,'metal');
      box(s,y+1.64,-1.17,.372,.076,.076,iron,'metal');
    }
  }
  for(let k=0;k<5;k++){
    const u=4.22+k*.604;
    box(u,-.49,-.33,.282,4.85,.95,red);
    box(u,3.98,-.33,.61,.38,.95,red);
  }
  box(5.47,-.9,-.33,2.95,1.79,1,red);
  solid(5.47,-.33,2.95,1);
  for(const d of [-1.72,.32])box(.39,3.16,d,9.46,d>0?1.21:.49,.347,cream);
  for(let k=0;k<8;k++)box(-3.68+k*1.09,3.28,-.7,.233,.34,1.9,cream);
  label(.06,3.94,.498,6.74,.71,'祈福倚湖湾幼儿园',blue);
  label(.09,3.41,.527,6.95,.352,'CLIFFORD INTERNATIONAL KINDERGARTEN',blue);
  for(const s of [-1,1]){
    const a=gatePoint(s*6.96,-1.17),b=gatePoint(s*9.43,-1.17);
    W.walls.push([...a,...b]);
  }
}
function play(W){
  // Low colour-block climbing frame and bowed slide beside the blue court.
  const x=705.6,z=706.4;
  for(const a of [-1,1])for(const c of [-1,1])W.cyl('metal',x+a*.83,floor,z+c*.87,.074,2.68,yellow,9);
  W.box('plain',x,floor+1.12,z,1.84,.14,1.92,blue);
  W.cyl('plain',x,floor+2.65,z,1.52,.87,'#cc3f29',8,.15);
  W.cyl('plain',x,floor+3.44,z,.19,.22,yellow,9);
  for(let k=0;k<9;k++){
    const a=x+.2*k-.8;
    W.cyl('metal',a,floor+1.2,z+.87,.036,.93,blue,7);
    W.box('plain',x-.92-k*.212,floor+1.146-k*.141,z,.32,.134,1.13,yellow);
  }
  W.box('metal',x,floor+2.12,z+.87,1.7,.076,.078,blue);
  W.solid(x-.88,z,3.68,1.93);
  const curve=t=>[x+.87+t*3.31,floor+.14+1.1*(1-t*t*(3-2*t))];
  for(let j=0;j<12;j++){
    const [a,h]=curve(j/12),[b,H]=curve((j+1)/12),slope=Math.atan2(H-h,b-a);
    for(const s of [-1,0,1]){
      const rise=s?.22:.076;
      W.box('plain',(a+b)*.5,(h+H)*.5-.04,z+s*.576,Math.hypot(b-a,H-h)+.027,
        rise,s?.087:1.13,s?blue:'#49afd8',0,0,slope);
    }
  }
  W.solid(x+2.5,z,3.29,1.26);
  // A tiled splash pool with a white picket fence below the north windows.
  const [[a,b],,[A,B]]=plunge,u=(a+A)/2,v=(b+B)/2;
  W.box('plain',u,floor-.11,v,A-a+.6,.21,B-b+.62,white);
  W.box('plain',u,floor+.105,v,A-a,.042,B-b,'#47b9cf');
  for(let i=0;i<3;i++)W.box('plain',a+.19+i*.34,floor+.14-i*.025,v,.346,.082,1.52,'#9ed9da');
  for(const side of [-1,1]){
    for(let i=0;i<=54;i++)W.box('plain',a+(A-a)*i/54,floor+.11,v+side*2.24,.079,.91,.062,white);
    W.box('plain',u,floor+.84,v+side*2.24,A-a,.074,.084,white);
    W.box('plain',u+side*6.5,floor+.84,v,.084,.074,B-b,white);
  }
  W.solid(u,v,A-a+.54,B-b+.54);
}
export function makeSchoolGrounds(W){
  paving(W);entrance(W);play(W);
  const lower=[[753,743],[756,743],[756,668],[723,668],[695,668],[691,676],[691,690],gatePoint(-9.43,-1.17)];
  const upper=[[774,649],[772,654],[772,728],[785,728]];
  W.fence(lower,1.86,4);
  W.fence(upper,1.52,4.2);
  W.fence([gatePoint(9.43,-1.17),[710.3,737.2],[717.1,744.7],[728,744.7],[728,743]],1.63,4);
}
