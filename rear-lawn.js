// The lawn behind Elementary, looking west. See docs/school-lawn-photo.md.
import {studyWindows} from './school-windows.js';
import {face} from './academy-plaza.js';
import {rearLawnGallery} from './rear-lawn-gallery.js';
import {rearLawnTrees} from './academy-lawn-trees.js';
import {hydrant} from './lakeview-verges.js';
import {dormStone} from './dorm-walk.js';
import {wastePoint} from './school-front-fittings.js';
const uv=[[0,0],[1,0],[1,1],[0,1]];

// The two long walls repeat more than fifty banks of windows. Keep the
// projecting sills in 3D and draw the fine aluminium bars as flat strips.
function classroomFace(W,x,z,nx,nz,y){
  const {point,block}=face(W,x,z,nx,nz,y);
  const normal=[nx,0,nz],metal=W.lin('#a9b6be');
  function pane(u,h,v,w,H){
    const [a,,b]=point(u,h,v),bars=W.buf('metal',a,b);
    const strip=(B,l,b,d,width,height,c,shade)=>B.quad(
      point(l,b,d),point(l+width,b,d),point(l+width,b+height,d),point(l,b+height,d),
      normal,uv,c,undefined,shade);
    const light=.61+.12*Math.cos(u*1.6+h),m=light>.68?'academyPane':'academyQuiet';
    const l=u-w/2,n=Math.round(w/.8);
    strip(W.buf(W.mats?.[m]?m:'foyer',a,b),l,h,v,w,H,
      [light*.83,light*.94,light],h<3?[.82,.82,.48,.48]:[1,1,.71,.71]);
    for(let i=0;i<=n;i++)strip(bars,l+i*w/n-.024,h,v+.028,.048,H,metal);
    for(const t of [0,.43,.76,1])strip(bars,l,h+H*t-.024,v+.038,w,.048,metal);
    block(u,h-.136,v+.097,w+.22,.14,.31,'#bcbcb4');
  }
  return {pane,block};
}

// Photo 1. The raised middle frames stop below the upper sills.
// Keep all three rows on the surveyed wall, including its slight skew
// relative to the straight gallery beams.
function lawnWindows({block,pane},u,pitch,H,j){
  const w=pitch*.68;
  block(u,-.75,.044,pitch,2*H+.75,.11,'#c6d1d3');
  block(u,2*H,.154,pitch,H,.36,'#ccd6da');
  block(u,3*H-.08,.74,pitch,.27,1.63);
  block(u-pitch/2+.084,-.75,.24,.168,3*H+.67,.51);
  for(let f=0;f<3;f++){
    // The waste sorting board hangs on plain wall in the corner bay.
    if(!f&&j===9)continue;
    const v=f===2?.35:.125,h=f*H+(f===2?.61:.73),height=f===2?H-1.56:H-1.47;
    pane(u,h,v,w,height);
    // Coloured papers inside individual lights, below the glazing bars.
    if((f===1&&j%3)||(!f&&j%2)){
      const step=w/4;
      for(const k of [0,1]){
        const a=u+((j+k)%4-1.5)*step;
        block(a,h+.07,v+.013,step-.1,f?.28+.045*(j%3):.72,.02,
          f?(k?'#d2ab59':'#e2dfc6'):'#408d90');
      }
    }
  }
  for(const side of [-1,1])block(u+side*(w/2+.245),H-.22,.282,.39,H+.58,.48);
  block(u,2*H-.68,.282,w+.1,1.04,.48);
  block(u,H-.22,.282,w+.1,.78,.48);
}

function paving(W){
  const m=dormStone(W),tint=W.lin('#eee6dc');
  function strip(a,b,z,Z){
    const B=W.buf(m,a,z),p=(x,t)=>[x,W.ground(x,t)+.057,t];
    const corners=[p(a,z),p(a,Z),p(b,Z),p(b,z)];
    B.quad(...corners,[0,1,0],corners.map(([x,,t])=>[x/1.92,t/1.92]),tint,
      undefined,[.66,.66,.95,.95]);
  }
  // Follow the grade from the gap by Administration, then turn left
  // beneath the turquoise band towards the kindergarten entrance.
  for(let i=0;i<20;i++)strip(338,343.2,-128.6+i*2.28,-128.6+(i+1)*2.28);
  strip(338,343.2,-83,-78.7);
  strip(343.2,349,-83,-78.7);
}

export function rearLawn(W){
  const t=W.tops.find(t=>t.academy===767);
  if(!t)return [];
  const H=(t.top-t.lo-.85)/3;
  const L=Math.hypot(.3,46.8),wall=classroomFace(studyWindows(W,.2),337.85,-102.1,46.8/L,-.3/L,t.lo);
  for(let j=0;j<10;j++)lawnWindows(wall,(j-4.5)*L/10,L/10,H,j);

  // The adjoining wall faces north. Leave the bottom of the second
  // bay open all the way through to the blue court.
  const length=Math.hypot(.3,47.9);
  const {block,pane}=classroomFace(studyWindows(W,.4),385.9,-79,-.3/length,-47.9/length,t.lo);
  for(let j=0;j<9;j++){
    const u=385.9-(j<2?340.9+5.6*j:349.3+(j-1.5)*36.6/7);
    const pitch=j<2?5.6:36.6/7;
    for(let f=j===1?1:0;f<3;f++)pane(u,f*H+.74,.12,pitch-1.13,H-1.51);
    block(u,H-.67,.114,pitch-.41,1.34,.19,'#238b8c','metal');
    block(u-pitch/2+.13,-.61,.13,.26,H*3+.61,.32);
  }
  block(23.95,H*3-.08,.55,47.9,.27,1.21);
  paving(W);
  rearLawnGallery(W);
  hydrant(W,344,-111.5,0);
  return [...rearLawnTrees(W),...wastePoint(W)];
}
