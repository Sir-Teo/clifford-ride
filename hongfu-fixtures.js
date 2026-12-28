// Photographs by Wang Feng, 7 April 2017. See docs/hongfu-tunnel.md.
// Positive d follows the heading. Keep all equipment inside the ledge.
import {liningOffset} from './hongfu-bays.js';
import {doorLabelUV} from './hongfu-lining.js';
import {MeshBasicMaterial,AdditiveBlending,DoubleSide} from './lib/three.module.min.js';
const uv=[[0,0],[0,1],[1,1],[1,0]],bright=[1.68,1.77,1.94];
function frame(W,q){
  const p=(o,h,d=0)=>[q.x-q.v*o+d*q.u,q.y+h,q.z+q.u*o+d*q.v];
  const box=(o,h,d,w,H,D,c,mat='hongfuInterior')=>{
    // Recessed wall brackets move with the lining. Keep lamps and
    // their halos aligned with the original rails.
    W.box(mat,...p(liningOffset(q,o),h,d),w,H,D,c,-q.h);
  };
  return {p,box};
}

// A restrained halo on the face of each lamp. Depth test against the
// fixtures, ceiling and lining. No real-time spotlights inside the bore.
function diffuser({mats,cv,tx}){
  const [c,g]=cv(64,64),light=g.createRadialGradient(32,32,1,32,32,32);
  for(const [t,a] of [[0,.53],[.16,.3],[.4,.094],[.76,.016],[1,0]])
    light.addColorStop(t,'rgba(222,234,255,'+a+')');
  g.fillStyle=light;g.fillRect(0,0,64,64);
  mats.hongfuHalo=new MeshBasicMaterial({map:tx(c),side:DoubleSide,
    depthWrite:false,transparent:true,blending:AdditiveBlending});
  mats.hongfuHalo.onBeforeRender=()=>{
    mats.hongfuHalo.opacity=.21+.79*mats.hongfuInterior.color.r;
  };
}

function workLights(W,q,i){
  const {p,box}=frame(W,q),B=W.buf('hongfuHalo',q.x,q.z);
  const halo=(x,h,w,H)=>{
    B.quad(p(x-w,h-H),p(x-w,h+H),p(x+w,h+H),p(x+w,h-H),[q.u,0,q.v],uv,[1,1,1]);
  };
  for(const j of [-1,1]){
    const x=j*2.15;
    // Bracket, housing and luminous face. The returning bracket reaches
    // the continuous ceiling rail, including at the grade changes.
    box(x,4.611,0,.081,.153,.157,'#454347');
    box(x,4.516,0,.382,.132,.501,'#28282b');
    box(x,4.481,0,.32,.036,.446,'#b8b9bf');
    box(x,4.438,0,.289,.051,.412,bright,'boreLight');
    halo(x,4.41,.829,.806);
    if(i%2===0){
      // Small green markers over the ledge with a dark metal lip.
      box(j*3.166,.559,0,.063,.144,.244,'#444f47');
      box(j*3.125,.574,0,.021,.111,.214,'#11755c');
      box(j*3.106,.603,0,.019,.052,.079,[.47,1.6,1.06]);
    }
  }
  // Ceiling hanger and upturned return underneath the cable tray.
  box(3.044,3.954,0,.322,.057,.051,'#49494c');
  box(2.91,3.996,0,.052,.64,.051,'#535457');
}

// The photo on the bend shows a stainless two-compartment cabinet.
// One opened door folds back along the wall, exposing the hose reel.
// Elsewhere the doors are closed. Use the same local ordinate for all
// parts so fine joints do not drift apart on the curve.
function cabinet(W,q,open){
  const {p,box}=frame(W,q),B=W.buf('hongfuInterior',q.x,q.z);
  const steel='#a8a29e',dark='#4d4746',red='#b22b23';
  box(3.157,.347,0,.151,1.898,.846,dark);
  box(3.075,.387,0,.024,1.847,.798,open?'#561d14':'#a6a5a2');
  for(const d of [-.412,.412])box(3.087,.347,d,.086,1.898,.047,steel);
  for(const h of [.347,.864,2.01,2.212])box(3.081,h,0,.084,.043,.813,'#cdcac3');
  box(3.054,.389,0,.029,.471,.785,'#aba7a3');
  box(3.048,2.052,0,.028,.162,.785,'#bdb8b7');
  for(const d of [-.274,0,.274]){
    box(3.019,2.073,d,.039,.11,.131,d===0?'#70312d':red);
    box(2.994,2.13,d,.015,.017,.067,'#e6c6a3');
  }
  box(3.017,.538,.298,.028,.163,.033,dark);
  W.buf('boreWall',q.x,q.z).quad(p(3.033,.547,.219),p(3.033,.689,.219),
    p(3.033,.689,-.264),p(3.033,.547,-.264),[q.v,0,-q.u],doorLabelUV,[1,1,1]);
  if(!open){
    box(3.049,.894,0,.037,1.085,.76,'#bebbb9');
    box(3.025,1.238,.305,.02,.174,.031,dark);
    box(3.025,1.63,0,.018,.122,.395,red);
    for(const d of [-.123,0,.123])box(3.008,1.656,d,.018,.065,.05,'#f7e7de');
    return;
  }
  box(3.052,.876,-.82,.038,1.18,.767,'#878483');
  for(const d of [-1.196,-.453])box(3.031,.876,d,.04,1.18,.037,'#c9c5be');
  for(const h of [.876,2.019])box(3.031,h,-.82,.04,.037,.767,'#e1deda');
  function ring(h,d,r,R,x,X,col,scale=1){
    const at=(j,a,o)=>p(o,h+scale*a*Math.sin(j*Math.PI/10),d+a*Math.cos(j*Math.PI/10));
    for(let j=0;j<20;j++){
      const f=.89+.23*Math.sin((j+.5)*Math.PI/10);
      B.quad(at(j,r,x),at(j+1,r,x),at(j+1,R,X),at(j,R,X),
        [q.v,0,-q.u],uv,W.lin(col).map(v=>v*f));
    }
  }
  // Hinges, inlet elbow, lower brass valve and the coiled canvas hose.
  for(const h of [1.029,1.774])box(3.014,h,-.423,.037,.122,.057,'#e2ded8');
  box(3.012,.94,.321,.066,.568,.055,'#9b2926');
  box(3.011,.942,.276,.085,.105,.138,'#727473');
  box(3.013,1.261,.184,.08,.077,.272,'#84201d');
  box(3.013,1.073,.215,.089,.151,.093,'#886645');
  box(3.016,1.101,.12,.084,.07,.217,'#826544');
  for(let i=0;i<8;i++){
    const a=i*.162;
    const at=(t,r)=>p(2.956,1.201+.433*Math.cos(t),-.011-r*Math.sin(t));
    B.quad(at(a,.29),at(a,.33),at(a+.162,.33),at(a+.162,.29),
      [q.v,0,-q.u],uv,W.lin('#93211d'));
  }
  ring(1.06,-.11,.242,0,3.018,3.018,'#cbb998',.65);
  ring(1.71,0,.293,.272,3.055,2.934,'#801719');
  ring(1.71,0,.272,.25,2.934,2.926,'#cf3b30');
  ring(1.71,0,.25,.053,2.939,2.934,'#a8201e');
  ring(1.71,0,.055,0,2.934,2.907,'#ab8460');
  box(2.917,1.695,0,.028,.027,.314,'#bf6353');
  ring(1.302,.06,.092,.055,3.035,2.944,'#b5ae9a');
  ring(1.302,.06,.055,0,2.944,2.96,'#242525');
  for(let i=0;i<6;i++)ring(1.059,-.11,.237-i*.039,.197-i*.039,
    2.965-i*.001,2.957-i*.001,i%2?'#dfcfaf':'#bfb298',.65);
}

// Twin emergency head and a short lead returning to the backplate.
function emergency(W,q,j){
  const {box}=frame(W,q);
  box(j*3.16,2.47,0,.085,.171,.365,'#93918e');
  box(j*3.104,2.491,0,.033,.131,.326,'#cfcfc7');
  for(const d of [-.088,.088]){
    box(j*3.142,2.615,d,.038,.092,.037,'#706e66');
    box(j*3.115,2.677,d,.093,.118,.138,'#92928f');
    box(j*3.061,2.699,d,.027,.08,.106,'#f4f4e8');
  }
  box(j*3.163,2.358,.186,.027,.196,.018,'#756f68');
  box(j*3.15,2.322,.186,.065,.062,.075,'#aeaaa4');
}

export function tunnelFixtures(W,route){
  const {sample,entry,exit}=route;
  diffuser(W);
  const cabinets=[entry+2.53];
  for(let s=entry+41;s<exit-18;s+=51)cabinets.push(s);
  for(const s of cabinets)cabinet(W,sample(s),s===entry+92);
  for(let i=0;entry+2+8*i<exit;i++){
    const s=entry+2+8*i,q=sample(s);
    workLights(W,q,i);
    if(i%3===0)emergency(W,q,(i%6===0||s<entry+145)?1:-1);
    if(i%4===0){
      // Narrow metal expansion joint and the return up to the cable rail.
      for(const j of [-1,1]){
        const {box}=frame(W,sample(s+2.1));
        box(j*3.176,.34,0,.044,4.04,.071,'#767370');
        box(j*3.153,.34,0,.012,4.04,.026,'#c4c2bb');
      }
    }
  }
  // Chevrons and narrow metal frames stop at both doors of the open
  // cabinet. The markings and borders sit on the same tangent plane.
  for(let s=entry+78;s<entry+145;s+=1.25){
    if(cabinets.some(c=>s>c-(c===entry+92?1.74:.96)&&s<c+.96))continue;
    const q=sample(s),{p}=frame(W,q),B=W.buf('hongfuInterior',q.x,q.z);
    function face(l,r,h,H,t,col,o){
      B.quad(p(o,h,l),p(o,H,l+t),p(o,H,r+t),p(o,h,r),[q.v,0,-q.u],uv,W.lin(col));
    }
    face(-.465,.465,1.436,2.056,0,'#8f9299',3.118);
    face(-.448,.448,1.452,2.04,0,'#173b95',3.112);
    for(const d of [-.41,.021]){
      face(d,d+.185,1.485,1.746,.18,'#eeeef2',3.104);
      face(d+.18,d+.365,1.746,2.007,-.18,'#eeeef2',3.104);
    }
  }
  // Two rectangular wall-mounted work lamps on the open western ramp
  // and the small side cupboard next to the first emergency door.
  for(const s of [entry-22,entry-6])for(const j of [-1,1]){
    const {box}=frame(W,sample(s));
    box(j*3.132,2.015,0,.163,.082,.069,'#494747','metal');
    box(j*3.032,1.956,0,.078,.199,.324,'#343333','metal');
    box(j*2.984,1.987,0,.022,.125,.26,'#e1dfd1','white');
  }
  // Around the two pairs of jet fans the photos also show smaller
  // downward-facing lamps hanging from the glazed wall panels.
  for(const s of [entry+46,entry+57,entry+70,entry+214,entry+227])
    for(const j of [-1,1]){
      const {box}=frame(W,sample(s));
      box(j*3.177,3.212,0,.049,1.173,.027,'#67686a');
      box(j*3.092,3.166,0,.19,.123,.247,'#55565b');
      box(j*3.045,3.125,0,.102,.051,.21,bright);
    }
  const {box}=frame(W,sample(entry+.87));
  box(3.12,1.532,0,.166,.489,.341,'#999798');
  box(3.027,1.551,0,.033,.455,.316,'#dddad3');
  box(3.013,1.684,.115,.022,.087,.022,'#625e55');
}
