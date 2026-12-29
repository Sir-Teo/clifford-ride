// The cable towers, road markings, blue cloth and tiny workboats come
// from the school's model bridge photos. See docs/secondary-gallery.md.
import {cruiseProject} from './school-cruise-project.js';

export const projectEnds=[-14.58,-9.82],projection=1.42;
const steel='#879294',paper='#efeeec',sea='#16a8cd';
export function projects(W){
  const {box,plane,beam,V}=W;
  const X=-12.2,Z=-9.68;
  for(const z of [-5.76,Z]){
    box('plain',X,.736,z,4.35,.081,.913,'#ac7942');
    box('plain',X,.817,z,4.411,.014,.918,z===Z?sea:'#c8dcda');
    for(const end of [-1,1]){
      box('plain',X+end*2.166,.624,z,.025,.202,.916,sea);
      for(const side of [-1,1]){
        box('plain',X+1.956*end,0,z+side*.37,.058,.743,.066,'#372f31');
        box('plain',X,.675,z+side*.349,4.08,.063,.046,'#483e40');
      }
      box('plain',X+1.956*end,.195,z,.052,.047,.739,'#483e40');
    }
  }
  cruiseProject(W);
  const part=(x,y,z,w,h,d,c=paper)=>box('plain',X+x,y+.832,Z+z,w,h,d,c);
  const at=(x,y,z)=>V(X+x,y+.832,Z+z);
  const tie=(a,b,w,c)=>beam('plain',a,b,w,w,c,true);
  part(0,.277,0,3.747,.057,.267);
  part(0,.334,0,3.743,.014,.24,'#444d59');
  for(let i=-16;i<=16;i++)for(const s of [-1,1])
    plane('plain',X+i*.111,1.182,Z+s*.078,.068,.012);
  for(const s of [-1,1])part(0,.346,s*.123,3.745,.026,.017,steel);
  for(let i=-1;i<=1;i++){
    const x=i*1.17;
    part(x,.003,0,.147,.078,.413,steel);
    part(x,.736,0,.052,.044,.236);
    for(const s of [-1,1]){
      part(x,.08,s*.164,.084,.228,.104,steel);
      tie(at(x,.269,s*.165),at(x,.92,s*.084),.056,paper);
      for(const a of [-1,1]){
        for(let k=1;k<=5;k++){
          const u=k/5;
          tie(at(x,.675+.224*u,s*(.102-.018*u)),at(x+a*(.072+.482*u),.358,s*.12),.0078,'#ede9da');
        }
      }
    }
  }
  // Cardboard islands, two container blocks and a pair of little boats.
  for(const s of [-1,1]){
    const x=1.876*s;
    part(x,0,0,.47,.091,.82,'#70a543');
    part(x,.09,0,.308,.192,.286,steel);
    part(x,.28,0,.31,.07,.285,'#5c5b5b');
    part(x,.091,s*.277,.229,.157,.163,s<0?'#d7462d':'#2854a1');
    part(x,.249,s*.277,.255,.032,.187,'#fff5db');
    part(.61*s,0,-.311*s,.196,.035,.061,'#6c568b');
    part(.61*s,.035,-.311*s,.098,.038,.043,'#ffcf55');
  }
  reports(W);
}

// Both display boards and the small green return sign use one atlas.
function reports({art,compact,box,panel}){
  const scale=compact?.75:.8125;
  art('projects',768*scale,384*scale,g=>{
    g.scale(scale,scale);
    g.fillStyle='#fff6e3';g.fillRect(0,0,768,384);
    const colors=['#167a91','#315883','#247f71','#b74840'];
    for(const [index,caption] of ['港珠澳大桥   ·   Bridge design','邮轮模型   ·   Cruise ship'].entries()){
      g.save();g.translate(0,index*176);
      g.fillStyle=colors[index];g.fillRect(0,0,768,176);
      g.fillStyle='#ffedaf';g.font='bold 22px sans-serif';g.fillText(caption,22,29);
      g.font='bold 16px sans-serif';g.fillText('祈福英语实验学校     科技创新作品展',490,28);
      for(let i=0;i<4;i++){
        const c=colors[(i+index)%4];
        g.save();g.translate(16+186*i,41);
        g.fillStyle='#fff9e7';g.fillRect(0,0,177,125);
        g.fillStyle=c;g.font='bold 12px sans-serif';g.fillText(['构思  /  DESIGN','材料  /  MATERIALS','制作  /  BUILD','测试  /  TEST'][i],9,17);
        g.fillStyle='#c0e2ed';g.fillRect(9,24,159,55);
        g.fillStyle='#47b1c8';g.fillRect(9,67,159,12);
        g.fillStyle=c;
        if(!index){
          g.fillRect(13,57,151,4);g.lineWidth=1.5;g.strokeStyle=c;
          for(let j=0;j<3;j++){
            const x=35+52*j;
            g.fillRect(x-2,31,4,40);
            for(let k=-3;k<=3;k++){
              g.beginPath();g.moveTo(x,32);g.lineTo(x+k*7,57);g.stroke();
            }
          }
        }else{
          g.fillRect(25,57,128,13);
          for(let j=0;j<=2;j++){
            g.fillStyle='#fff';g.fillRect(39+12*j,49-j*9,102-20*j,8);
            g.fillStyle=c;
            for(let k=0;k<10-2*j;k++)g.fillRect(43+12*j+10*k,51-j*9,6,3);
          }
        }
        for(let j=0;j<5;j++){
          g.fillStyle=j?'#968e80':c;
          g.fillRect(9,86+j*6,145-(j*19+37*i)%41,2.5);
        }
        g.restore();
      }
      g.restore();
    }
    g.fillStyle='#0c703c';g.fillRect(0,352,176,32);
    g.fillStyle='#e6ffe3';g.font='bold 20px sans-serif';g.fillText('安全出口   EXIT  →',5,375,166);
  });
  for(const s of [-1,1]){
    const z=s>0?-10.167:-5.334,y=s>0?1.701:1.938,h=.934,a=s>0?0:Math.PI;
    box('plain',-12.2,y-.039,z,4.32,h+.079,.085,'#ad7953');
    const v=s>0?1:1-176/384,u=v-175/384;
    panel('projects',-12.2,y,z+s*.046,4.236,h,a,paper,[[0,u],[1,u],[1,v],[0,v]]);
  }
  for(const x of [-4.07,-21.42]){
    box('metal',x,.277,-10.189,.555,.158,.064,steel);
    panel('projects',x,.292,-10.154,.532,.129,0,paper,[[0,0],[.229,0],[.229,.083],[0,.083]]);
  }
}
