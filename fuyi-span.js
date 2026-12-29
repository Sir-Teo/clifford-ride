// 海晴居 eastbound exit. The freestanding sign faces southbound cars
// across the opening in the divider. The kiosk faces the one-way drive.
import {trafficDisc} from './garden-traffic.js';
import {markers,stopBoard} from './fuyi-wayfinding.js';

export function parkingNotice(g,w,h){
  g.fillStyle='#18386d';g.fillRect(0,0,w,h);
  g.fillStyle=g.strokeStyle='#edefe8';g.textAlign='center';g.textBaseline='middle';
  g.font='bold '+h*.189+'px sans-serif';
  g.fillText('交通要道',w*.62,h*.195,w*.665);
  g.fillText('禁止停车',w*.62,h*.431,w*.665);
  g.font='bold '+h*.097+'px sans-serif';
  g.fillText('NO PARKING',w*.61,h*.795,w*.59);
  g.beginPath();g.lineWidth=.016*h;
  const x=w*.16,y=h*.28,r=h*.157;
  g.arc(x,y,r,0,Math.PI*2);
  for(const s of [-1,1]){
    g.moveTo(x-r*.68,y+s*r*.68);g.lineTo(x+r*.68,y-s*r*.68);
  }
  g.stroke();
}

// Off-white ribs, two sliding panes on each of the visible sides,
// a shallow overhang, and a small red lens on one corner of the roof.
function kiosk({box,cyl,ground,solid}){
  const x=-502.85,z=349.04,y=ground(x,z)+.297;
  const ivory='#ece5d4',grey='#b5b1a4';
  const panel=(a,h,b,w,H,d,c=ivory,key='white')=>box(key,x+a,y+h,z+b,w,H,d,c);
  panel(0,-.471,0,1.85,.471,1.76,'#b3ab9f','plain');
  panel(0,0,0,1.42,.981,1.36);
  panel(0,1.01,0,1.39,1.175,1.34,'#394445','metal');
  for(const s of [-1,1]){
    for(const t of [-1,1])panel(.693*s,.015,.67*t,.094,2.255,.096);
    // The two tall panes have inset tracks and a white lip at the sill.
    for(const u of [-.534,.534]){
      panel(u,1.015,.678*s,.035,1.129,.042,grey);
      panel(.704*s,1.015,u,.049,1.114,.032,grey);
    }
    panel(0,1.99,.674*s,1.319,.136,.021,'#576166','metal');
    panel(.701*s,1.99,0,.021,.136,1.326,'#63706f','metal');
    panel(0,.986,.678*s,.067,1.262,.078);
    panel(.704*s,.986,0,.071,1.262,.063);
    for(const h of [.133,.73,.948,2.147]){
      const c=h<.9?grey:ivory;
      panel(0,h,.692*s,1.37,.061,.073,c);
      panel(.716*s,h,0,.068,.061,1.33,c);
    }
  }
  panel(0,2.195,0,1.493,.135,1.459);
  panel(0,2.33,0,1.827,.084,1.738,grey);
  panel(0,2.414,0,1.784,.087,1.702);
  panel(.706,2.21,0,.074,.089,.475,'#703438');
  cyl('metal',x+.592,y+2.506,z+.568,.07,.106,'#9e3026',8);
  solid(x,z,1.85,1.76);
}

// Each stripe follows the grade. On the southbound lay-by a horizontal
// box would cut into the uphill end of the paving.
export function marking({buf,ground,lin},x,z,w,d,a,colour){
  const c=Math.cos(a),s=Math.sin(a);
  const corner=(u,v)=>{
    const X=x+u*c*w/2+v*s*d/2,Z=z-u*s*w/2+v*c*d/2;
    return [X,ground(X,Z)+.167,Z];
  };
  buf('plain',x,z).quad(corner(-1,1),corner(1,1),corner(1,-1),corner(-1,-1),
    [0,1,0],[[0,0],[1,0],[1,1],[0,1]],lin(colour));
}

export function exitFurniture(W){
  const {box,solid,ground,sign,cyl}=W;
  kiosk(W);
  const X=-502.31,Z=359.86,H=ground(X,Z);
  cyl('metal',X,H-.07,Z,.051,2.6,'#356948',9);
  solid(X,Z,.138,.138);
  const at=trafficDisc(W,X+.076,H+2.45,Z,Math.PI/2,.364,'#b72d27');
  box('white',...at(0,-.071,.021),.506,.142,.009,'#f0eee3',Math.PI/2);

  // Hooded bin and grey camera arm on the opposite return.
  const p=-500.73,q=359.61,h=ground(p,q)+.253;
  cyl('metal',p,h,q,.266,.705,'#333d39',10);
  cyl('metal',p,h+.705,q,.33,.205,'#293133',10,.126);
  box('plain',p+.238,h+.443,q,.041,.153,.209,'#202021');
  solid(p,q,.59,.59);
  const a=-505.02,b=359.41,Y=ground(a,b),grey='#969b96';
  cyl('metal',a,Y-.113,b,.052,3.826,grey,9);
  box('metal',a,Y+3.457,b-.55,.056,.053,1.18,grey);
  box('metal',a,Y+2.246,b+.11,.226,.408,.217,grey);
  box('metal',a,Y+3.516,b-1.06,.316,.123,.113,'#dddbca');
  box('metal',a-.164,Y+3.525,b-1.06,.019,.095,.076,'#252c2b');
  solid(a,b,.195,.25);

  marking(W,-501.48,354.24,1.612,.242,.102,'#e1ded5');
  for(const s of [-1,1])marking(W,-500.82,354.169+s*.205,.782,.212,.102+s*.654,'#e1ded5');

  const x=-485.53,z=350.24,y=ground(x,z)+.151;
  for(const s of [-1,1]){
    const foot=ground(x,z+s*.562)+.14;
    box('white',x,foot,z+s*.562,.594,.073,.063,'#c9c7b9');
    box('white',x,foot+.03,z+s*.562,.045,y-foot+.88,.063,'#d9d7ce');
  }
  box('metal',x,y+.554,z,.051,.665,1.071,'#204974');
  sign('',x-.031,y+.893,z,-1.572,1.074,.671,{draw:parkingNotice,streetPlate:true,pixelsPerMetre:198,glow:.044});
  solid(x,z,.582,1.172);
  const post=markers(W);
  for(const u of [-487.28,-483.6,-482.37,-481.12])post(u,350.26);
  stopBoard(W,-501.33,372.64);
  for(const v of [367.02,370.35,373.68,377.01])post(-497.7,v);
  for(let j=0;j<10;j++)
    marking(W,-497.39,367.4+j*1.019,1.674,.089,-.672,'#d09d42');
}
