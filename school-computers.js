// Bilingual elementary computer room. Inward-facing LCDs on individual
// pale desks, vents in the side units and headsets on the tables.
import {roomShell,pearl,steel,ink,pi,trim} from './school-fittings.js';

export const computerViews=[
  [-4.29,1.61,1.29,122,-13,63],[.23,1.38,7.93,22,-12,61],
  [1.47,1.01,4.26,348,-8,51],[4.31,1.48,6.99,307,-10,58]
];
export function makeComputers(W){
  const {box,art,beam,V,cyl,panel,plane}=W;
  const {block:b,shadow}=roomShell(W,9.6,8.7,3.48,{shades:true});
  const pc='#272e33',desk='#dde2dc',edge='#a4b3ab';
  art('screen',384,224,(g,w,h)=>{
    const sky=g.createLinearGradient(0,0,w,h);sky.addColorStop(0,'#1d485e');sky.addColorStop(1,'#298583');
    g.fillStyle=sky;g.fillRect(0,0,w,h);
    g.fillStyle='#f1f3ec';g.fillRect(44,22,311,177);
    g.fillStyle='#bcdfdb';g.fillRect(44,22,311,18);
    g.fillStyle='#d5e5e3';g.fillRect(44,40,51,159);
    g.font='bold 14px sans-serif';g.fillStyle='#274152';g.fillText('Clifford School',109,64);
    for(let i=0;i<5;i++){
      g.fillStyle=['#5684af','#d09259','#609775','#b3554c','#7c627e'][i];
      g.fillRect(113+i*43,163-i*16,24,i*16+11);g.fillRect(9,9+28*i,17,19);
    }
    g.fillStyle='#323b43';g.fillRect(0,h-13,w,13);
    for(let i=0;i<6;i++){g.fillStyle='#88b7bb';g.fillRect(8+i*21,214,14,7)}
  },true);
  art('keys',320,112,(g,w,h)=>{
    g.fillStyle=pc;g.fillRect(0,0,w,h);
    g.fillStyle='#61646b';
    for(let i=0;i<15;i++)for(let j=0;j<5;j++){
      if(j===4&&i>3&&i<10)continue;
      g.fillRect(i*21+5,6+j*21,j===4&&i===3?142:17,16);
    }
  });
  for(const row of [0,1,2,3]){
    const z=1.94+row*1.52;
    for(const s of [-1,1])for(let j=0;j<4;j++){
      const x=s*(.956+.847*j);
      shadow(x,z,.811,.606);
      b(x,.687,z,.834,.046,.664,desk);
      b(x,.657,z+.313,.82,.04,.035,edge);
      b(x,.175,z-.263,.759,.494,.061,desk);
      b(x-.372,.014,z,.066,.684,.577,desk);
      b(x+.306,.012,z,.204,.682,.577,desk);
      b(x+.308,.125,z+.294,.161,.415,.028,'#394149');
      b(x+.308,.472,z+.312,.105,.019,.016,steel);
      for(let k=0;k<5;k++)b(x+.414,.27+k*.043,z,.017,.019,.323,edge);
      // A tapered pedestal, foot, separate monitor lip and asset label.
      const Z=z-.122;
      b(x,.736,Z,.247,.019,.17,pc);
      b(x,.748,Z-.047,.069,.263,.061,pc);
      b(x,.869,Z,.472,.305,.044,pc);
      b(x,.917,Z-.036,.293,.195,.045,ink);
      b(x,.993,Z-.063,.113,.041,.012,trim);
      panel('screen',x,.893,Z+.024,.433,.258);
      box('glow',x+.202,.879,Z+.026,.012,.007,.003,'#71ddba');
      b(x-.03,.734,z+.105,.351,.018,.121,pc);
      plane('keys',x-.03,.754,z+.105,.343,.118);
      b(x+.251,.734,z+.142,.154,.006,.19,'#5b6b76');
      b(x+.25,.74,z+.139,.051,.034,.092,pc);
      beam('plain',V(x+.25,.757,z+.101),V(x+.271,.753,z-.035),.006,.006,ink);
      // Loose headsets rest on the return. Empty seats stay anonymous.
      if((j+row)%3!==1){
        const X=x-.295;
        for(let k=0;k<8;k++){
          const p=i=>V(X+.072*Math.cos(i*pi/8),.749,z-.087*Math.sin(i*pi/8));
          beam('plain',p(k),p(k+1),.013,.018,pc);
        }
        for(const a of [-1,1])cyl('plain',X+a*.067,.736,z,.032,.043,pc,8);
      }
      const v=z+.661+.047*Math.sin(j*7+row);
      shadow(x,v,.409,.401);
      b(x,.399,v,.416,.05,.402,edge);
      b(x,.598,v+.174,.421,.236,.052,desk);
      for(const a of [-1,1]){
        b(x+a*.156,.009,v-.162,.034,.401,.035,steel);
        b(x+a*.156,.009,v+.167,.034,.706,.035,steel);
      }
    }
  }
  b(0,1.04,.072,5.218,1.407,.108,steel);
  b(0,1.08,.132,5.135,1.323,.035,'#e1ebe9');
  b(0,1.03,.181,5.15,.054,.125,edge);
  b(0,1.38,8.63,5.282,1.112,.097,steel);
  b(0,1.416,8.547,5.201,1.034,.084,'#dfeae8');
  b(-3.56,0,8.321,1.019,2.235,.605,trim);
  for(const s of [-1,1]){
    b(-3.56+s*.244,1.131,8.012,.456,1.071,.037,'#9faeaa');
    b(-3.56+s*.244,.06,8.012,.457,1.026,.037,pearl);
    b(-3.56+s*.06,.871,7.962,.022,.143,.063,ink);
  }
}
