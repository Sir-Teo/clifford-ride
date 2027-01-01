// BV1w4411K7jb 01:26–01:32. The parapet, the rectangular lightwell
// and the gym vault emerge in that order. The red deck is four strips
// around an actual opening in the mapped roof, never a cap over it.
import {courtPaths} from './school-court-path.js';
import {approachWidth} from './academy-site.js';
import {walkingJoints} from './academy-paving.js';
import {entranceX as axis,entranceZ as front} from './international-axis.js';

const plaster='#ebebe3',coping='#a7aaa4',returnWall='#dbdcd6',rust='#823834';
function condenser(W,x,y,z,side){
  // 01:27.28. The dark opening wraps onto the short end under a
  // pale cap. Grille strips sit just proud of the shaded backing.
  for(const d of [-.332,.332])W.box('metal',x,y,z+d,.41,.11,.149,'#777973');
  W.box('metal',x,y+.11,z,.374,.69,.93,plaster);
  const B=W.buf('metal',x,z),uv=[[0,0],[1,0],[1,1],[0,1]];
  function vent(u,v,w,c,end=false){
    const p=(k,h)=>end?[x+k,y+h,z+u]:[x+u*side,y+h,z+v-k*side];
    B.quad(p(-w,.176),p(w,.176),p(w,.743),p(-w,.743),
      end?[0,0,1]:[side,0,0],uv,W.lin(c),0,[.48,.48,1,1]);
  }
  vent(.19,.079,.337,'#333939');
  for(let j=-2;j<=2;j++)vent(.196,.079+j*.11,.008,'#878e8b');
  vent(.469,0,.139,'#353c3c',true);
}

export function finishInternational(W,t){
  const box=(x,y,z,w,h,d,c=plaster,m='plain')=>W.box(m,x,t.top+y,z,w,h,d,c);
  const deck=(x,z,X,Z)=>box((x+X)/2,-.04,(z+Z)/2,X-x,.103,Z-z,'#ad7367');
  deck(274.1,-341,334.5,-327.1);
  deck(274.1,-350.3,290.6,-341);
  deck(318.4,-350.3,334.5,-341);
  deck(290.6,-350.3,318.4,-349.4);
  const rim=(x,z,w,d,h)=>{
    box(x,.048,z,w,h,d,returnWall);
    box(x,h+.048,z,w+.076,.078,d+.076,coping);
    box(x,.057,z,w+.065,.16,d+.065,'#877e74');
  };
  for(const z of [-340.91,-349.49])rim(axis,z,28.1,.18,1.045);
  for(const x of [290.51,318.49])rim(x,-345.2,.18,8.4,1.045);
  rim(304.3,-327.15,60.5,.24,.897);
  box(304.3,-.14,-327,60.5,.196,.35,'#81817d');
  // Short service enclosure on the far side of the well.
  box(297.56,.062,-349.75,4.34,2.51,1.13,returnWall);
  box(297.56,2.56,-349.75,4.61,.135,1.44);
  box(299.11,.062,-349.16,.091,2.49,.08,coping,'metal');
  // East and west stair penthouses, overhanging slab and exposed conduit.
  for(const side of [-1,1]){
    const x=axis+side*20.64;
    box(x,.047,-332.18,9.38,3.43,9.71,returnWall);
    box(x,3.24,-332.18,9.64,.26,9.93,coping);
    box(x,3.46,-332.18,10.95,.286,11.28);
    box(x-side*4.716,.065,-329.43,.082,3.13,.083,'#517574','metal');
    box(x-side*4.716,3.089,-330.96,.082,.08,3.11,'#517574','metal');
    box(x-side*4.709,1.36,-328.21,.056,1.02,.54,'#53595c');
    for(const a of [-1,1])box(x-side*4.74,1.31,-328.21+a*.28,.078,1.1,.071);
    rim(axis+side*29.95,-338.75,.194,23,.77);
    // The outer edges of the penthouses are screened from the gym.
    for(let j=0;j<4;j++)condenser(W,axis+side*25.79,t.top+.063,-340-j*1.41,-side);
    for(const u of [1.47,7.35,7.97,11.23,11.93,14.52])
      condenser(W,axis+side*u,t.top+.063,-330.33,-side);
    for(const u of [8.17,8.82,11.86,12.49])
      condenser(W,axis+side*u,t.lo+4.7,front+1.32,-side);
    const pipe=axis+side*17.58;
    box(pipe,.37,-343.42,.112,.116,12.82,rust,'metal');
    for(let i=0;i<=4;i++)box(pipe,.064,-337.19-i*3,.175,.31,.16,coping);
    // The hall's exhibit sheet supplies the lettering at walking range.
    const strip=axis+side*3.297;
    W.box('plain',strip,t.lo+.791,front+.208,.238,1.61,.022,'#d8a360');
    W.box('plain',strip,t.lo+.803,front+.22,.218,1.586,.01,'#a02826');
    // Low slatted waiting benches behind the two outermost pots.
    const u=axis+side*13.98,z=front+1.14,y=W.ground(u,z)+.053;
    for(const k of [-1,1]){
      W.box('metal',u+k*.82,y,z,.08,.46,.41,'#585f5b');
      W.box('metal',u+k*.82,y+.41,z-.19,.054,.41,.05,'#585f5b');
    }
    for(let j=0;j<4;j++)W.box('metal',u,y+.445,z-.159+j*.106,1.99,.055,.085,coping);
    for(let j=0;j<3;j++)W.box('metal',u,y+.578+j*.106,z-.183,1.99,.082,.051,coping);
    W.solid(u,z,1.99,.53);
  }
  box(axis,.376,-339.05,35.26,.114,.11,rust,'metal');
  for(let i=-5;i<=5;i++)box(axis+i*3.2,.064,-339.05,.135,.312,.188,coping);
}

// The second turn in the film shows the same rose checks all the way
// up to SECONDARY. Align the courses on every part of the apron.
const tile=.125;
function checks(g,w,d){
  g.fillStyle='#cfc6b8';g.fillRect(0,0,w+1,d+1);
  g.fillStyle='#b47d78';
  for(let z=-.1875;z<d;z+=3)g.fillRect(0,z,w,.375);
  for(let x=1.25;x<w;x+=2.5)g.fillRect(x,0,.375,d);
}
// A flat stone edging closes the cut tiles against the two lawns. The
// film shows the curve, but the grass hides the edging, so it is inferred.
export function lawnEdging(W){
  const B=W.buf?.('plain',306.75,-296);
  if(!B)return;
  const run=[];
  for(let i=0;i<=8;i++)run.push(-284-9*i/8);
  for(let i=1;i<=22;i++)run.push(-293-13.2*i/22);
  for(const s of [-1,1]){
    const line=run.map(z=>{
      // Square to the curve, and never past the lawn on the far side.
      const t=Math.max(0,-z-293),slope=-.236*t,l=Math.hypot(1,slope);
      return {x:306.75+s*approachWidth(Math.max(-308.9,z)),z,n:[s/l,-slope/l]};
    });
    const at=(q,o,h)=>{
      const x=q.x+o*q.n[0],z=q.z+o*q.n[1];
      return [x,W.ground(x,z)+h,z];
    };
    for(let i=0;i<line.length-1;i++){
      const a=line[i],b=line[i+1],shade=W.lin(i%2?'#c9c3b4':'#d2ccbd');
      const strip=(u,hu,v,hv,n,tone=1)=>{
        const q=[at(a,u,hu),at(b,u,hu),at(b,v,hv),at(a,v,hv)];
        if(s>0)q.reverse();
        B.quad(...q,n,[[0,0],[1,0],[1,.2],[0,.2]],shade.map(c=>c*tone));
      };
      strip(-.13,.072,.13,.072,[0,1,0]);
      strip(.13,.072,.13,-.12,[a.n[0],0,a.n[1]],.72);
      strip(-.13,.03,-.13,.072,[-a.n[0],0,-a.n[1]],.8);
    }
  }
}
export function southPaving(W){
  const apron=W.patch(281,-309,331,-284,20,(g,w,d)=>{
    checks(g,w,d);
    for(let j=0;j<125;j++){
      const z=j/5,r=approachWidth(z-309)-.07;
      g.clearRect(0,z,25.75-r,.24);
      g.clearRect(25.75+r,z,Math.max(0,24.25-r),.24);
    }
    for(let j=0;j<6;j++){
      g.fillStyle='#453e3417';
      g.fillRect(22.07,24.7-.33*j,7.36,.3+.33*j);
    }
  },.045);
  walkingJoints(apron,50,25,tile,tile,false,{whole:true,cut:true});
  lawnEdging(W);
  const east=W.patch(331,-309,338.5,-289.5,20,checks,.045);
  walkingJoints(east,7.5,19.5,tile,tile,false,{whole:true,cut:true});
}
export function plazaPaving(W){
  courtPaths(W);
  if(!W.patch)return;
  // Rose checks and a continuous dark channel across the moving shot
  // at 02:00–02:03. Distances are inferred from the window bays.
  const apron=W.patch(281,-327,338.5,-309,20,(g,w,d)=>{
    checks(g,w,d);
    g.fillStyle='#635e57';g.fillRect(0,6.53,w,.384);
    g.fillStyle='#262c30';g.fillRect(0,6.58,w,.284);
    g.fillStyle='#666865';
    for(let x=0;x<w;x+=.151)g.fillRect(x,6.58,.052,.284);
  },.045,.9,true,undefined,true);
  walkingJoints(apron,57.5,18,tile,tile,false,{whole:true,cut:true,drain:[6.5,6.944]});
}
