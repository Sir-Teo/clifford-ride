// The international program documents four laboratories, without a
// floor plan or inventory. This is one illustrative optics practical.
import {roomShell,ink,pearl,steel,trim,pi} from './school-fittings.js';
export const labViews=[
  [0,1.6,9.78,0,-8,62],
  [-.19,1.21,3.27,313,-13,51],
  [-3.81,1.42,5.47,58,-20,57],
  [3.87,1.57,2.7,232,-12,63],
  [-.39,1.6,1.38,177,-8,68],
  [.12,1.33,6.41,107,-21,47]
];
const slate='#374750',oak='#d2b586',teal='#338688',rim='#a6b3b2';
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
export function makeLab(W){
  const {block:b,shadow}=roomShell(W,10,11,3.76);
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
        b(x+s*.311,y,10.282,.547,.028,.076,steel);
        for(let k=-1;k<=1;k++){
          const X=x+s*.311+k*.158,h=.131+.046*((k+j+3)%4);
          W.cyl('plain',X,y+.028,10.208,.058,h,'#aac8c8',8);
          W.cyl('plain',X,y+.028+h,10.208,.046,.034,teal,8);
          b(X,y+.078,10.152,.077,.061,.013,pearl);
        }
      }
      b(x+s*.062,.721,10.28,.025,.194,.078,ink);
    }
  }
  for(const x of [-2.23,2.23])for(let j=0;j<3;j++){
    const z=2.23+j*2.86;
    shadow(x,z,3.44,1.34);
    b(x,.08,z,2.91,.738,.91,'#387d80');
    b(x,.811,z,3.17,.084,1.031,slate);
    for(let i=-1;i<=1;i++){
      const X=x+i*.949;
      b(X,.129,z+.466,.931,.628,.047,'#b4d4ca');
      b(X,.594,z+.491,.912,.159,.029,'#8dbeb1');
      b(X,.653,z+.517,.195,.024,.049,steel);
      const Z=z+.892;
      shadow(X,Z,.61,.61);
      for(const a of [-1,1])for(const d of [-1,1])b(X+a*.15,.008,Z+d*.15,.031,.54,.031,steel);
      W.cyl('plain',X,.535,Z,.232,.056,oak,16);
      b(X,.167,Z+.151,.32,.033,.036,rim);
    }
    // A ruled optical rail with light box, lens carrier and a screen.
    b(x,.897,z-.104,2.47,.061,.119,steel);
    for(const d of [-1,1])b(x+d,.893,z-.104,.155,.041,.253,ink);
    for(let i=0;i<61;i++)b(x+(i-30)*.04,.959,z-.076,.004,.003,i%5?.031:.078,pearl);
    for(const X of [x-1,x-.21+j*.142,x+1.03]){
      b(X,.943,z-.104,.158,.065,.146,ink);
      W.cyl('metal',X,1.008,z-.104,.018,.236,rim,8);
      b(X+.06,.964,z-.012,.023,.023,.063,teal);
    }
    b(x-1,1.112,z-.104,.326,.221,.235,'#557885');
    for(let i=0;i<6;i++)b(x-1.11+i*.039,1.201,z+.016,.017,.088,.012,ink);
    b(x-.828,1.162,z-.104,.045,.117,.109,pearl);
    b(x+1.03,1.069,z-.104,.034,.35,.418,pearl);
    const X=x-.21+j*.142;
    for(let i=0;i<16;i++){
      const a=i*pi/8;
      W.box('plain',X,1.221+Math.sin(a)*.105,z-.104+Math.cos(a)*.105,.038,.047,.014,ink,0,-a);
    }
    W.plane('lens',x+.63,.897,z+.223,.228,.327);
    b(x+.79,.899,z+.226,.013,.014,.202,spectrum[j]);
  }
  for(let i=0;i<5;i++){
    const z=3.18+i*1.44;
    b(-4.946,1.042,z,.096,1.49,1.33,teal);
    W.panel('lens',-4.892,1.151,z,.834,1.251,pi/2);
  }
}
