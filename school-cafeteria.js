// The dining room has two different seat profiles, central steel uprights,
// a broad serving counter and freestanding air conditioners between windows.
import {roomShell,steel,pi,ink,trim,pearl} from './school-fittings.js';
export const cafeViews=[
  [-3.94,1.51,9.24,33,-12,61],[3.7,1.14,8.37,302,-6,64],
  [-3.93,1.43,3.09,211,-14,59],[4.95,1.58,2.04,227,-9,66]
];
export function makeCafeteria(W){
  const {box,panel,cyl,art,beam,V}=W;
  const {block:b,shadow}=roomShell(W,11.8,10.44,3.84);
  const enamel='#f0e8d6',seat='#513f39',pewter='#bfc3bf';
  const metal=(...a)=>box('metal',...a);
  for(const z of [2.19,4.013,5.836,7.659]){
    shadow(.699,z,7.706,.689);
    b(.699,.737,z,7.82,.052,.669,enamel);
    metal(.699,.709,z,7.78,.028,.64,steel);
    for(let k=0;k<10;k++){
      const x=-2.796+k*.777;
      if(k%2===1){
        b(x,0,z,.083,.729,.084,ink);
        b(x,.129,z,.079,.082,1.212,ink);
        shadow(x,z,.146,1.171);
        const u=x-.376;
        cyl('metal',u,.791,z,.055,.135,pewter,12,.061);
        cyl('plain',u,.926,z,.055,.003,ink);
        for(let i=0;i<5;i++){
          const v=.014*(i-2);
          beam('plain',V(u+v,.924,z),V(u+v*1.46,1.027+(i%2)*.022,z+.02*Math.sin(i)),.008,.008,'#dcc599');
        }
      }
      for(const s of [-1,1]){
        const v=z+s*.56;
        if(k%2===0)b(x+.387,.173,v,.812,.078,.062,ink);
        shadow(x,v,.387,.287,.273);
        b(x,.224,v,.073,.213,.074,ink);
        if(s<0){
          cyl('plain',x,.418,v,.195,.064,seat,18,.216);
        }else{
          b(x,.421,v,.394,.041,.338,seat);
          for(const a of [-1,1])b(x,.435,v+a*.162,.384,.04,.062,seat,0,a*-.27);
        }
      }
    }
  }
  art('notice',212,281,(g,w,h)=>{
    g.fillStyle='#fffefa';g.fillRect(0,0,w,h);
    g.fillStyle='#4e5252';g.font='bold 19px sans-serif';g.fillText('每周食谱',64,29);
    for(let i=0;i<6;i++)for(let j=0;j<7;j++){
      const x=11+i*32,y=46+j*32;
      g.strokeStyle='#909899';g.strokeRect(x,y,32,32);
      for(let n=0;n<3;n++)g.fillRect(x+4,y+7+n*7,8+(i*5+j*3+n*13)%16,2);
    }
  });
  for(let i=0;i<3;i++){
    const z=3.29+2.1*i,x=-4.93;
    shadow(x,z,1.13,2.08);
    for(const s of [-1,1])for(const t of [-1,1])metal(x+s*.472,0,z+t*.956,.055,.86,.065,steel);
    metal(x,.822,z,1.122,.074,2.089,pewter);
    metal(x-.359,.891,z,.413,.415,2.056,steel);
    metal(x-.331,1.303,z,.55,.034,2.09,pewter);
    metal(x-.037,.88,z,.071,.43,2.027,pewter,0,0,-.36);
    for(const t of [-1,0,1]){
      const Z=z+t*.623;
      metal(x-.334,1.341,Z,.391,.015,.571,ink);
      metal(x-.336,1.358,Z,.36,.016,.542,pewter);
      metal(x-.334,1.375,Z,.044,.048,.119,steel);
    }
    if(i===1)panel('notice',x+.094,.92,z,.338,.373,pi/2);
  }
  for(const z of [2.825,7.615]){
    const x=5.455;
    shadow(x,z,.637,.555);
    b(x,0,z,.451,2.23,.664,'#e8d9ad');
    b(x-.241,1.53,z,.048,.521,.588,ink);
    for(let i=0;i<8;i++)b(x-.27,1.553+i*.062,z,.075,.016,.579,steel);
    for(let j=0;j<3;j++)b(x-.231,.2+j*.084,z,.05,.043,.54,'#b3a990');
    b(x,2.855,z,.381,.484,.527,trim);
    for(let j=0;j<5;j++)b(x-.203,2.906+j*.074,z,.04,.035,.476,steel);
  }
  // Grid glazing at the far end and a pair of glass doors on the aisle.
  for(const x of [-2.603,.1,2.803]){
    panel('daylight',x,.843,.053,2.451,2.392);
    for(const t of [-1,0,1])b(x+t*1.204,.8,.114,.076,2.485,.091,trim);
    for(const y of [.81,1.701,2.652,3.21])b(x,y,.132,2.478,.075,.118,trim);
    b(x,.778,.12,2.556,.069,.307,pearl);
  }
  for(const s of [-1,1]){
    const x=-3.876+s*.521;
    b(x,.01,10.37,1.047,2.508,.129,steel);
    panel('daylight',x,.154,10.291,.943,2.245,pi);
    metal(x-s*.34,.923,10.216,.041,.519,.055,steel);
  }
}
