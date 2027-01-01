// CA film 00:18–00:24. The camera follows an outward-opening leaf from
// the gallery, passing the jamb with the blue stool already in sight.
import {makeCA,caViews} from './school-ca.js';
import {makeFoyer} from './school-entries.js';

// Rotate the filmed classroom, putting its door at the east corridor
// wall and the windows on the opposite side. The bay is an estimate.
const x=7.30,z=-5.47;
export const wingViews=caViews.map(([u,y,v,a,...rest])=>[x-u,y,z-v,a-180,...rest]);
wingViews.push(
  [1.836,1.223,-6.812,46.7,-16.8,35.5,{turn:6,widen:.15}],
  [.16,1.38,-6.35,76,-10,57,{widen:.22}]
);

export function secondaryWing(W){
  makeCA(W);
  W.turn(x,z);
  makeFoyer(W,'high');
  const {box,cyl,panel}=W;
  const jamb='#802f32',metal='#a9a89c';
  for(const s of [-1,1]){
    box('plain',2.39,0,-6.91+s*.578,.286,2.419,.077,jamb);
    box('plain',2.502,.009,-6.91+s*.554,.081,2.33,.033,'#eee9da');
  }
  for(const y of [.31,1.998])box('metal',2.248,y,-7.49,.035,.117,.043,metal);
  box('plain',2.389,2.34,-6.91,.288,.081,1.19,jamb);
  box('plain',2.419,-.061,-6.91,.186,.064,1.12,'#d5c4ac');
  box('metal',2.407,.003,-6.91,.025,.006,1.07,metal);
  // Hang the leaf beyond 90 degrees against the side of the bay. The
  // pale narrow inset, worn paint, silver plate and round knob face out.
  const a=-.27,c=Math.cos(a),s=Math.sin(a);
  const X=u=>2.304-c*u,Z=u=>-7.441+s*u;
  function leaf(u,y,v,w,h,d,col,m='plain'){
    box(m,X(u)+v*s,y,Z(u)+v*c,w,h,d,col,a);
  }
  leaf(.535,.015,0,1.067,2.307,.063,'#167e89');
  leaf(.535,.019,0,1.052,.188,.069,metal,'metal');
  leaf(.751,1.289,0,.231,.704,.073,'#cebe9b');
  leaf(.751,1.302,0,.21,.678,.08,'#a7bab4');
  for(const side of [-1,1]){
    for(const [v,r,h] of [[.039,.037,.074],[.076,.019,.031],[.108,.026,.072],[.108,.036,.044]]){
      const u=.971;
      cyl('metal',X(u)+side*v*s,.978-h/2,Z(u)+side*v*c,r,h,'#c9b792',9);
    }
  }
  for(let i=0;i<14;i++){
    const u=.858+.114*Math.sin(i*17),y=1.0+.14*Math.cos(i*12.9);
    panel('plain',X(u)+.034*s,y,Z(u)+.034*c,.004+.011*Math.abs(Math.cos(i)),.004,a,i%3?'#3f949b':'#8fb3ae');
  }
  // 00:19.87–20.68. The open leaf rests against a black stop beside
  // the tiled return. Its entire projection stays behind the door.
  box('plain',1.813,0,-7.902,.976,3.27,.105,'#f2eade');
  box('plain',1.803,.002,-7.894,.992,.134,.14,'#cabdad');
  box('plain',2.269,.002,-6.097,.035,.134,.402,'#cabdad');
  const stopX=X(1.037)-s*.063,stopZ=Z(1.037)-c*.063;
  cyl('plain',stopX,0,stopZ,.033,.051,'#382f2d',9,.025);
  cyl('metal',stopX,.051,stopZ,.009,.002,metal,6);
  // The five openings in the light plate face the passage. Scuffs
  // cluster around the bottom third of a metre of the latch jamb.
  const left=-Math.PI/2;
  box('plain',2.292,.264,-6.017,.019,.111,.108,'#fbf8ee');
  for(const [u,h] of [[0,.319],[-.014,.339],[.014,.339],[-.013,.294],[.013,.294]])
    panel('plain',2.281,h,-6.017+u,.008,.012,left,'#473c35');
  for(let i=0;i<22;i++){
    const z=-6.335+.027*Math.sin(i*17),h=.06+.29*(i/22)**2;
    panel('plain',2.245,h,z,.004+i%4*.002,.005+i%3*.004,left,i%3?'#a06c62':'#925048');
  }
}
