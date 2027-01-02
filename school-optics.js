// The international program documents four laboratories, without a
// floor plan or inventory. This is one illustrative optics practical.
import {labTap} from './school-room-extras.js';
import {roomFittings,turned} from './school-details.js';
import {roomShell,ink,pearl,steel,trim,pi} from './school-fittings.js';
export const labViews=[
  [0,1.6,9.78,0,-8,62],
  [-.19,1.21,3.27,313,-13,51],
  [-3.81,1.42,5.47,58,-20,57],
  [3.87,1.57,2.7,232,-12,63],
  [-.39,1.6,1.38,177,-8,68],
  [.12,1.33,6.41,107,-21,47]
];
const slate='#126953',oak='#d2b586',teal='#338688',rim='#a6b3b2';
const spectrum=['#d6423b','#fa8c37','#f8cd4d','#55adb1','#4581bc','#9857aa'];
function illustrations(W){
  W.art('optics',1024,384,g=>{
    g.fillStyle='#184745';g.fillRect(0,0,1024,384);
    g.fillStyle='#ebe8ce';g.font='bold 36px sans-serif';
    g.fillText('LIGHT   /   OPTICS',42,66);
    const path=(color,...points)=>{
      g.beginPath();
      for(const [x,y] of points)g.lineTo(x,y);
      g.strokeStyle=color;g.lineWidth=4;g.stroke();
    };
    g.font='22px sans-serif';
    g.fillText('White light',55,182);
    g.fillText('Prism',283,341);
    g.fillText('Visible spectrum',710,82);
    path('#83ccce',[230,298],[331,118],[438,298],[230,298]);
    path(pearl,[43,230],[277,215],[383,205]);
    for(const [i,c] of spectrum.entries()){
      path(c,[383,205],[603,231+i*22]);
      g.fillStyle=c;g.fillRect(714,119+i*33,52,23);
      g.fillStyle=pearl;g.fillText(['red','orange','yellow','green','blue','violet'][i],786,140+i*33);
    }
  });
  W.art('lens',256,384,g=>{
    g.fillStyle=pearl;g.fillRect(0,0,256,384);
    g.fillStyle=teal;g.fillRect(14,14,228,45);
    g.fillStyle=pearl;g.font='bold 22px sans-serif';g.fillText('OBSERVATIONS',37,45);
    g.fillStyle=steel;
    for(let i=0;i<11;i++)g.fillRect(22,95+i*24,211,2);
    for(let i=0;i<4;i++)g.fillRect(22+i*70,95,2,241);
    g.fillStyle=ink;g.font='16px monospace';g.fillText('n     f/cm    d/cm',34,88);
    for(let i=0;i<5;i++)g.fillText((i+1)+'      '+(10+i*2)+'      '+(22+i*4),39,114+i*24);
  });
}
// The 00:57 close-up shows pale bent arms with a blue-grey stripe,
// black stages and tilted eyepieces. Only the near bench carries them.
function microscope(W,x,z){
  const dark='#202326',blue='#a4b8d1',base=.895;
  const block=(a,h,d,w,l,t,c=pearl)=>W.box('plain',x+a,base+h,z+d,w,l,t,c);
  const ring=(h,r,l,c,q=r,caps=0)=>W.cyl('plain',x,base+h,z,r,l,c,12,q,caps);
  const pin=(a,h,d,b,k,t,r,c)=>{
    const B=W.buf('plain'),col=W.lin(c),p=W.V(x+a,base+h,z+d),v=W.V(b,k,t);
    const n=v.clone().normalize(),u=W.V(0,0,1).cross(n);
    if(!u.lengthSq())u.set(1,0,0);
    u.normalize();
    const w=n.clone().cross(u),start=B.nv;
    for(let i=0;i<10;i++){
      const angle=i*pi/5,N=u.clone().multiplyScalar(Math.cos(angle)).addScaledVector(w,Math.sin(angle));
      const end=p.clone().addScaledVector(N,r);
      B.v(...end.toArray(),...N.toArray(),0,0,...col);
      end.add(v);
      B.v(...end.toArray(),...N.toArray(),0,0,...col);
      B.v(...end.toArray(),...n.toArray(),0,0,...col);
    }
    for(let i=0;i<10;i++){
      const A=start+i*3,C=start+(i+1)%10*3;
      B.tri(A,C,A+1,C,C+1,A+1);
      if(i>0&&i<9)B.tri(start+2,A+2,C+2);
    }
  };
  block(.025,0,0,.235,.015,.153,dark);
  block(.025,.014,0,.231,.042,.151);
  block(.11,.054,0,.048,.266,.058);
  block(.135,.055,0,.007,.265,.055,blue);
  block(.059,.282,0,.142,.038,.058);
  block(.079,.32,0,.116,.005,.055,blue);
  pin(.11,.136,.021,0,0,.047,.026,dark);
  pin(.11,.136,.068,0,0,.003,.013,steel);
  ring(.056,.024,.026,dark,.019,2);
  block(.009,.138,0,.162,.019,.131,dark);
  block(0,.157,0,.05,.003,.1,'#a4cec6');
  for(const s of [-1,1])block(.016*s,.16,0,.006,.004,.086,steel);
  // A narrow gold band separates the dark tip from the silver barrel.
  ring(.174,.014,.009,ink,.014,1);
  ring(.183,.014,.004,'#dfb951');
  ring(.187,.014,.044,steel);
  for(const s of [-1,1]){
    pin(.018*s,.244,0,.022*s,-.039,0,.013,steel);
    pin(.04*s,.205,0,.005*s,-.009,0,.012,dark);
  }
  ring(.23,.044,.021,dark,.038,3);
  ring(.25,.036,.04,pearl,.045);
  ring(.29,.049,.012,trim,.049,3);
  ring(.302,.047,.021,pearl,.042);
  ring(.323,.042,.017,pearl,.029);
  ring(.34,.029,.01,pearl,.011,2);
  pin(0,.316,0,-.112,.072,.04,.017,dark);
  pin(-.105,.383,.037,-.02,.013,.007,.019,ink);
}

export function makeLab(W){
  const {block:b,shadow}=roomShell(W,9.6,11,3.76,{doorway:{z:3.46,width:1.66,height:2.46}});
  roomFittings(W,9.6,11,3.76,{z:3.46,width:1.66});
  illustrations(W);
  b(0,1.06,.065,5.34,2.08,.115,trim);
  W.panel('optics',0,1.13,.132,5.12,1.92);
  b(0,1.05,.18,5.45,.067,.204,rim);
  for(let i=0;i<5;i++)b(.56+i*.221,1.12,.218,.134,.023,.032,spectrum[i]);
  for(let j=0;j<7;j++){
    const x=(j-3)*1.28;
    b(x,0,10.66,1.262,2.21,.59,'#aec0bf');
    for(const s of [-1,1]){
      b(x+s*.311,.116,10.342,.605,2.045,.06,'#dce3df');
      b(x+s*.311,1.031,10.303,.543,1.067,.033,'#728b8c');
      for(const y of [1.06,1.56]){
        b(x+s*.311,y,10.237,.547,.028,.179,steel);
        for(let k=-1;k<=1;k++){
          const X=x+s*.311+k*.158,h=.131+.046*((k+j+3)%4);
          W.cyl('plain',X,y+.028,10.208,.058,h,'#aac8c8',8,.051,0);
          W.cyl('plain',X,y+.028+h,10.208,.052,.034,teal,8,.052,2);
          W.panel('plain',X,y+.078,10.149,.077,.061,pi,pearl);
        }
      }
      b(x+s*.062,.721,10.28,.025,.194,.078,ink);
    }
  }
  for(const x of [-2.23,2.23])for(let j=0;j<3;j++){
    const z=j?2.23+j*2.86:2.05;
    shadow(x,z,3.44,1.34);
    b(x,0,z,2.78,.084,.819,'#325051');
    b(x,.08,z,2.91,.738,.91,'#387d80');
    b(x,.811,z,3.17,.084,1.031,slate);
    for(let i=-1;i<=1;i++){
      const X=x+i*.949;
      b(X,.129,z+.466,.931,.628,.047,'#b4d4ca');
      b(X,.594,z+.491,.912,.159,.029,'#8dbeb1');
      b(X,.653,z+.517,.195,.024,.049,steel);
      const Z=z+.892;
      shadow(X,Z,.61,.61);
      for(const a of [-1,1])for(const d of [-1,1])b(X+a*.15,.262,Z+d*.15,.031,.031,.556,steel,0,pi/2,0,true);
      turned(W,'plain',X,.535,Z,[[.226,0],[.232,.051]],oak,18);turned(W,'plain',X,.586,Z,[[.232,0],[0,.005]],oak,18);
      b(X,.167,Z+.151,.32,.033,.036,rim);
    }
    if(!j&&x<0){
      for(let i=-1;i<=1;i++){
        const X=x+i*.954;
        microscope(W,X,z+.089);
        W.plane('lens',X+.307,.896,z+.11,.23,.339);
        b(X+.453,.897,z+.116,.012,.012,.187,spectrum[i+2]);
      }
      continue;
    }
    labTap(W,x+1.42,.896,z-.12);
    // A ruled optical rail with light box, lens carrier and a screen.
    b(x,.897,z-.104,2.47,.061,.119,steel);
    for(const d of [-1,1])b(x+d,.893,z-.104,.155,.041,.253,ink);
    for(let i=0;i<61;i++)W.plane('plain',x+(i-30)*.04,.96,z-.089,.004,i%5?.031:.078,pearl);
    const lens=x-.21+j*.142;
    for(const X of [x-1,lens,x+1.03]){
      b(X,.943,z-.104,.158,.065,.146,ink);
      // Stop the middle post inside the lower rim, clear of the aperture.
      W.cyl('metal',X,1,z-.104,.016,X===lens?.139:.244,rim,8,.016,0);
      b(X+.06,.964,z-.012,.023,.023,.063,teal);
    }
    b(x-1,1.112,z-.104,.326,.221,.235,'#557885');
    for(let i=0;i<6;i++)W.panel('plain',x-1.11+i*.039,1.201,z+.016,.017,.088,0,ink);
    b(x-.828,1.162,z-.104,.045,.117,.109,pearl);
    b(x+1.03,1.069,z-.104,.034,.35,.418,pearl);
    for(let i=0;i<16;i++){
      const a=i*pi/8;
      W.box('plain',lens,1.221+Math.sin(a)*.105,z-.104+Math.cos(a)*.105,.038,.047,.014,ink,0,-a);
    }
    W.plane('lens',x+.63,.897,z+.223,.228,.327);
    b(x+.79,.899,z+.226,.013,.014,.202,spectrum[j]);
  }
  for(let i=0;i<5;i++){
    const z=i?3.78+i*1.24:1.536;
    b(-4.746,1.042,z,.096,1.49,1.157,teal);
    W.panel('lens',-4.692,1.151,z,.834,1.251,pi/2);
  }
}

export function labExit(x,z){
  // Come out from between the stools, then cross in the open strip
  // between benches. The front cross aisle leads straight to the door.
  const a=Math.abs(x);
  if(z>=3.46&&z<3.94)return;
  if(z>=3.94&&z<4.34)return [x,3.72];
  if(z<.84)return x< -4.35?[-4.21,z]:[x,1.08];
  if(a>1&&a<3.5&&z>1.23&&z<1.43)return [x,1.08];
  if(a>1&&a<3.5&&z>7.1&&z<7.3)return [x,6.76];
  if(z<1.25||z>9.37||z>6.49&&z<7.13){
    if(x< -4.36)return [-4.2,z];
    if(a>.2&&a<4.09)return [0,z];
  }
  if(a>1.1&&a<3.33)return [x,z<3.46?3.67:z<7.13?6.72:9.56];
  const lane=a<2?0:x<0?-4.195:4.165;
  return Math.abs(x-lane)>.083?[lane,z]:[x,3.72];
}
