// 3 May 2017, both ends of 绿怡十街. See docs/luyi-tenth-stop.md.
import {courtServices} from './cuiyi-south-details.js';
import {tenth} from './luyi-streets.js';

const uv=[[0,0],[1,0],[1,1],[0,1]];
// The squared cast-iron pattern is visible next to the hedge under the
// arrow and 20. Follow the fall of the concrete through the corner.
function cover({ground,buf,lin}){
  const x=93.17,z=-214.56,B=buf('metal',x,z);
  const p=(u,v,h)=>[x+u,ground(x+u,z+v)+h,z+v];
  for(const [r,h,c] of [[.389,.144,'#47453e'],[.364,.147,'#77746b'],[.341,.15,'#575550']]){
    const C=lin(c),k=B.v(...p(0,0,h),0,1,0,0,0,...C);
    for(let i=0;i<=28;i++){
      const a=i*Math.PI/14,b=B.v(...p(r*Math.cos(a),r*Math.sin(a),h),0,1,0,0,0,...C);
      if(i)B.tri(k,b,b-1);
    }
  }
  const C=lin('#79786d');
  for(const dir of [-1,1])for(let j=-5;j<=5;j++){
    const v=j*.056,r=Math.sqrt(.332**2-v*v);
    const q=(u,d)=>dir>0?p(u,v+d,.152):p(v+d,-u,.152);
    B.quad(q(-r,-.006),q(-r,.006),q(r,.006),q(r,-.006),[0,1,0],uv,C);
  }
}

// The sweeper was moving past two bins at the western mouth. Park it
// beside the first white car so a rider never has to pass a moving brush.
function sweeper({buf,box,cyl,ground,solid,lin}){
  const x=-116.12,z=tenth.axis(x)+3.62,y=ground(x,z)+.13;
  const a=Math.atan(1.9/7),c=Math.cos(a),s=Math.sin(a);
  const p=(u,h,v)=>[x+u*c+v*s,y+h,z-u*s+v*c];
  const yellow='#e8a524',shade='#b77714',black='#202325',tyre='#272521',rim='#4d514c';
  const part=(u,h,v,w,H,d,t,tilt=0)=>box('metal',...p(u,h,v),w,H,d,t,a,0,tilt);
  const B=buf('metal',x,z);
  // Side-facing hubs use the same local frame as the body.
  function hub(u,h,d,r,t){
    const C=lin(t),sign=Math.sign(d);
    const k=B.v(...p(u,h,d),sign*s,0,sign*c,0,0,...C);
    for(let i=0;i<=12;i++){
      const a=i*Math.PI/6,b=B.v(...p(u+r*Math.cos(a),h+r*Math.sin(a),d),sign*s,0,sign*c,0,0,...C);
      if(i)B.tri(k,sign>0?b-1:b,sign>0?b:b-1);
    }
  }
  function wheel(u,side){
    const [X,,Z]=p(u,0,.455*side),h=.18+ground(X,Z)+.13-y;
    for(let i=0;i<12;i++){
      const face=(j,d)=>p(u+.181*Math.cos(j*Math.PI/6),h+.181*Math.sin(j*Math.PI/6),d);
      const a=(i+.5)*Math.PI/6;
      const d=side<0?-.522:.354;
      B.quad(face(i,d),face(i+1,d),face(i+1,d+.168),face(i,d+.168),
        [c*Math.cos(a),Math.sin(a),-s*Math.cos(a)],uv,lin(tyre));
    }
    hub(u,h,.523*side,.181,tyre);
    hub(u,h,.35*side,.181,tyre);
    hub(u,h,.531*side,.104,rim);
    hub(u,h,.539*side,.052,black);
  }
  // Hopper, low step, cowl, empty seat and flat sun roof.
  part(-.015,.14,0,1.962,.186,1.028,black);
  part(-.571,.307,0,.902,.615,1.014,yellow);
  part(-.592,.907,0,.746,.128,.913,shade);
  part(-.543,1.02,0,.618,.055,.865,yellow);
  part(-.592,1.07,0,.419,.033,.422,rim);
  part(.212,.319,0,.766,.082,.967,shade);
  part(.641,.308,0,.62,.438,1.014,yellow);
  part(.652,.697,0,.651,.127,1.04,yellow,-.243);
  part(.02,.419,0,.36,.258,.432,rim);
  part(.023,.676,0,.41,.094,.479,black);
  part(-.148,.728,0,.094,.46,.477,black,.13);
  part(.456,.783,0,.04,.279,.048,black,.37);
  part(.402,1.034,0,.079,.042,.371,tyre);
  // Both views show the canopy extending over the hopper. The two
  // crossbars are clearest from behind at the avenue junction.
  part(.018,1.678,0,1.85,.063,1.097,yellow);
  part(.018,1.736,0,1.74,.027,.965,'#efb641');
  for(const h of [1.302,1.541])part(-.642,h,0,.026,.032,.356,'#a7a598');
  part(-1.047,.228,0,.082,.104,.975,tyre);
  part(-1.036,.407,0,.021,.144,.289,rim);
  part(.963,.346,0,.083,.061,.978,shade);
  for(const side of [-1,1]){
    part(-.642,1.103,.178*side,.032,.575,.032,rim);
    part(.018,1.763,.356*side,1.696,.014,.023,yellow);
    part(-.276,.969,.459*side,.036,.723,.036,black);
    part(.783,.731,.491*side,.033,.962,.033,black,.154);
    part(-.622,.477,.514*side,.521,.332,.021,black);
    for(const u of [-.29,-.199])part(u,.526,.519*side,.032,.222,.013,'#aa4018',-.23);
    part(-1.031,.528,.376*side,.026,.19,.082,'#b13c2f');
    part(.959,.419,.364*side,.021,.088,.145,'#dacad0');
    for(const u of [-.653,.615])wheel(u,side);
    part(-1.033,.774,.212*side,.022,.062,.424,'#b14227');
    part(-1.049,.774,.11*side,.014,.062,.18,'#eddfcc');
    // Paired rotary brushes on outboard arms.
    const [X,,Z]=p(1.087,0,.433*side),Y=ground(X,Z)+.13;
    part(.998,.166,.415*side,.317,.046,.068,rim);
    cyl('metal',X,Y,Z,.218,.114,tyre,12,.158);
    cyl('metal',X,Y+.113,Z,.159,.031,rim,12);
    cyl('metal',X,Y+.139,Z,.05,.124,black,8);
  }
  solid(x+.12*c,z-.12*s,2.28,1.164,a);
}

export function tenthApproaches(W){
  if(!tenth.fitted(W.roads[593]))return;
  // A small concrete stand at the edge of the tree bed for both bins.
  for(const x of [-118.75,-118.01]){
    const z=tenth.axis(x)-3.31;
    W.box('plain',x,W.ground(x,z)-.06,z,.756,.194,1.037,'#bdbab2',.265);
  }
  courtServices(W,tenth,[],[-118.75,-118.01]);
  sweeper(W);
  cover(W);
  // Low planting fills the nose behind the west posts. The east hedge
  // rises almost to the bottom of the speed-limit disc.
  for(const [x,z,a] of [[-120.51,-210.63,-.52],[-119.88,-210.35,-.44],
    [-119.25,-210.04,-.41],[-118.61,-209.82,-.32],[-117.94,-209.71,-.08]])
    W.box('hedge',x,W.ground(x,z)-.1,z,.76,.56,.85,'#55753d',a);
  for(let j=0;j<6;j++){
    const x=90.16+.543*j,z=tenth.axis(x)-3.58;
    const y=W.ground(x,z);
    W.box('hedge',x,y-.099,z,.667,.891,.828,j%2?'#548044':'#4b7136',-.442);
    W.box('hedge',x-.039,y+.43,z,.636,.524,.741,j%2?'#4b7136':'#4c763e',-.442);
  }
}
