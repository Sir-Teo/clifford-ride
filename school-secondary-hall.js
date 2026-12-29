// Looking south from the upper landing, +x is west. The school films
// show the finishes. The room order is a fit inside the east wing.
import {projectEnds,projection,projects} from './school-bridge-project.js';
import {broadleaf} from './school-high-foyer.js';
import {threshold} from './school-threshold.js';
export const south=-10.54,north=-4.96,far=-26.46;
export const studyDoors=[
  {id:'secondary',x:-6.32,z:south,h:0,half:.83},
  {id:'science',x:-6.67,z:north,h:Math.PI,half:.85},
  {id:'lab',x:-17.1,z:north,h:Math.PI,half:.83},
  {id:'dining',x:-18.82,z:south,h:0,half:.88}
];
const plaster='#f5f1e8',trim='#bda78e',metal='#acb4af';
export function studyHall(W){
  const {box,plane}=W;
  const b=(...args)=>box('plain',...args);
  const cx=(far-2.34)/2,cz=(north+south)/2,w=-2.34-far,d=north-south;
  b(cx,-.123,cz,w,.123,d,'#e4dcca');
  b(cx,3.273,cz,w,.113,d,plaster);
  for(let i=-39;i<=-4;i++)plane('plain',i*.665,.001,cz,.009,d,'#a89e8e');
  for(let i=-16;i<=-8;i++)plane('plain',cx,.002,i*.65-.125,w,.009,'#a89e8e');
  const wall=(x,z,w,d)=>{
    b(x,0,z,w,3.33,d,plaster);
    b(x,0,z,w+.02,.144,d+.02,trim);
  };
  for(const side of [1,-1]){
    const edge=side>0?south:north;
    let last=far;
    for(const door of studyDoors.filter(r=>r.z===edge).reverse()){
      const {x,half}=door;
      wall((last+x-half)/2,edge+side*.267,x-half-last,.118);
      threshold(W,door);
      last=x+half;
    }
    wall((last-2.34)/2,edge+side*.267,-2.34-last,.118);
  }
  wall(far,cz,.135,d);
  // Keep the back of the entrance wall even when the corridor is
  // visible only at the edge of the frame and the lobby is culled.
  for(const [a,c] of [[south,-7.788],[-6.032,north]])
    wall(-2.442,(a+c)/2,.086,c-a);
  b(-2.442,2.478,-6.91,.086,.86,1.756,plaster);
  for(const x of projectEnds){
    b(x,3.018,cz,.305,.28,d-.44,plaster);
    for(const s of [-1,1])wall(x,cz+s*(d/2-(projection+.264)/2),.305,projection-.264);
  }
  projects(W);
  endBay(W,cz);
  // The crossing is slightly recessed below the beam, as in the CA
  // landing at 00:17. Narrow paired lights in the 01:23 reverse view.
  for(let i=0;i<7;i++){
    const x=-3.23-3.61*i-(i===5?1.08:0);
    if(i===0||i===5){
      b(x,3.018,cz,.36,.28,d-.44,plaster);
      for(const s of [-1,1])wall(x,cz+s*(d/2-.401),.36,.315);
    }
    const u=-4.69-3.61*i;
    b(u,3.181,cz,1.36,.095,.264,metal);
    for(const s of [-1,1])box('glow',u,3.156,cz+s*.059,1.26,.032,.047,'#fffce8');
  }
}

// The window grid and aluminium rails follow the CA film and the
// submitted stairwell photo. The view to the east is an interpretation.
function endBay(W,z){
  const {art,box,panel,compact}=W;
  const x=far+.102;
  const w=compact?336:448,h=compact?144:192;
  art('daylight',w,h,g=>{
    g.scale(w/448,h/192);
    const sky=g.createLinearGradient(0,0,0,192);
    sky.addColorStop(0,'#a6cdf1');sky.addColorStop(.7,'#fff9e3');sky.addColorStop(1,'#719a61');
    g.fillStyle=sky;g.fillRect(0,0,448,192);
    for(const [u,v] of [[43,54],[95,23],[312,49],[344,38]]){
      g.fillStyle='#dfe5e4';g.fillRect(u,v,42,138);
      g.fillStyle='#c9d5d8';g.fillRect(u-3,v-2,48,5);
      g.fillStyle='#9db1bc';
      for(let i=0;i<5;i++)for(let j=0;j<16;j++)g.fillRect(u+3+i*8,v+8*j+5,4,5);
    }
    let n=197;
    const rand=()=>((n=Math.imul(n,1664525)+1013904223>>>0)/4294967296);
    for(let j=0;j<15;j++){
      const a=j*33+rand()*17,b=148-90*Math.pow(Math.abs(j-7)/7,1.7)-rand()*29;
      g.fillStyle='#7866549a';g.fillRect(a-5,b+13,7,174);
      for(let i=0;i<35;i++){
        g.fillStyle=['#3f664a72','#738d577f','#b3c66985','#5f936948'][i%4];
        g.beginPath();g.arc(a+rand()*61-33,b+rand()*57,rand()*14+4,0,2*Math.PI);g.fill();
      }
    }
    g.fillStyle='#d5ecec6a';g.fillRect(0,0,448,192);
    g.fillStyle='#f1f6f49c';
    g.beginPath();g.moveTo(275,0);g.lineTo(333,0);g.lineTo(195,192);g.lineTo(150,192);g.fill();
  },true);
  panel('daylight',x,.863,z,4.514,1.971,Math.PI/2);
  const bar=(u,y,v,a,b,c,color='#a0aaa8')=>box('plain',x+u,y,z+v,a,b,c,color);
  for(const y of [.819,1.478,2.145,2.823])bar(.048,y,0,.097,.055,4.621);
  for(let j=-3;j<=3;j++)bar(.053,.822,j*.76,.107,2.048,.054);
  bar(.118,.736,0,.339,.089,4.74,'#cab9a4');
  bar(.182,.993,0,.052,.046,4.65,metal);
  for(const a of [-2.26,0,2.26])bar(.091,.885,a,.223,.119,.031,metal);
  // Potted broadleaf in the reverse corridor shot, and
  // a slatted seat tucked outside the clear path to the window.
  broadleaf(W,far+.83,z-1.949);
  for(let i=0;i<5;i++)bar(.927+i*.102,.436,.154,.091,.054,2.723,i%2?'#b98046':'#c98c54');
  for(const s of [-1,1]){
    bar(1.14,.375,.154+s*1.107,.509,.065,.057,'#4a5354');
    for(const a of [.96,1.32])bar(a,0,.154+s*1.107,.061,.379,.054,'#4a5354');
  }
}
