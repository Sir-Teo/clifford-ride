import {gallery,schoolBase,nurseryBase} from './yuxian-site.js';
import {yuxianSchool} from './yuxian-school.js';
import {nurserySchool} from './yuxian-nursery.js';
import {yuxianSports} from './yuxian-sport.js';

const shell='#f2eee4',slate='#27383e',tint='#365353',brick='#a72a24';

function westWalk({box,solid,ground}){
  // The return nearest the school is open at ground level.
  for(const [x,z,w,d] of [[1088,271.06,15.1,10.02],[1115.83,261.47,56.55,9.49]]){
    box('white',x,schoolBase+4.75,z,w,.28,d,'#cfcec1');
    box('white',x,schoolBase+5,z,w,.39,d,shell);
    for(const side of [-1,1]){
      box('metal',x,schoolBase+5.4,z+side*(d/2-.1),w,.11,.24,'#d1d5d2');
      const count=Math.round(w/6);
      for(let i=0;i<=count;i++){
        const X=x+(i/count-.5)*(w-1.25),Z=z+side*(d/2-.56);
        const y=ground(X,Z);
        box('white',X,y-.2,Z,.39,schoolBase+5-y,.45,shell);
        box('plain',X,y,Z,.43,.63,.49,'#b4ae9f');
        solid(X,Z,.42,.48);
      }
    }
    for(let j=-w/2+.5;j<w/2;j+=2.35){
      box('metal',x+j,schoolBase+5.38,z,.073,.055,d-.33,'#bfc5c2');
      box('white',x+j,schoolBase+4.56,z,.18,.21,d-.5,shell);
    }
  }
}

// Flush dark lettering on a lightweight open frame, above a white
// entrance canopy. Only the small office occupies the full depth.
function eastGate({box,ground,solid,sign,walls,patch}){
  const y=schoolBase-.35;
  const wall=(x,h,z,w,H,d,c=shell,mat='white',a=0)=>box(mat,x,y+h,z,w,H,d,c,a);
  const front=(z,h,w,H,c,x=1155.75)=>wall(x,h,z,.054,H,w,c,'metal');
  patch(1143.6,255.8,1163.62,282.55,10,(g,w,d)=>{
    g.fillStyle='#b4ab9e';g.fillRect(0,0,w,d);
    for(let i=0;i<w;i+=1.2)for(let j=0;j<d;j+=.65){
      g.fillStyle=((Math.round(i*5+j*12)%7)<3?'#d7cfc0':'#d0cabb');
      g.fillRect(i,j,1.17,.617);
    }
    g.fillStyle='#9b8775';g.fillRect(10.6,0,.45,d);
  },.084);
  // Three thin rails carry the bilingual sign above the opening.
  for(const h of [5.67,6.49,7.6])front(272.16,h,19.26,.054,slate,1155.48);
  for(let i=0;i<12;i++)front(262.54+1.75*i,5.3,.055,2.39,slate,1155.45);
  sign('广州市番禺区毓贤学校',1155.57,y+7.12,270.93,Math.PI/2,16.4,1.26,
    {fg:brick,fill:.91,weight:800,glow:.17});
  sign('YUXIAN SCHOOL PANYU GUANGZHOU',1155.57,y+6.18,270.95,Math.PI/2,14.15,.56,
    {fg:'#862424',fill:.83,weight:700,glow:.15});
  sign('',1155.63,y+6.77,280.45,Math.PI/2,1.76,1.87,{draw(g,w,h){
    g.translate(w/2,h*.45);g.scale(w/2,h/2);
    g.beginPath();g.moveTo(-.8,-.69);g.quadraticCurveTo(0,-1.12,.8,-.69);
    g.quadraticCurveTo(.91,.64,0,1.02);g.quadraticCurveTo(-.91,.64,-.8,-.69);
    g.fillStyle='#21455f';g.fill();g.lineWidth=.065;g.strokeStyle='#e7e2d7';g.stroke();
    g.fillStyle='#a62f31';g.beginPath();g.moveTo(-.68,-.06);g.lineTo(.68,-.06);
    g.quadraticCurveTo(.52,.54,0,.87);g.quadraticCurveTo(-.52,.54,-.68,-.06);g.fill();
    g.fillStyle='#fff7ea';g.fillRect(-.32,-.44,.63,.081);g.fillRect(-.04,-.66,.08,.43);
  }});
  for(const z of [262.75,281.7]){
    wall(1150.79,4.85,z,9.8,.62,.46);
    wall(1155.05,-.4,z,.74,5.5,.7);
    solid(1155.05,z,.74,.7);
  }
  wall(1155.06,4.87,272.18,1.23,.6,19.58);
  wall(1146.1,4.86,272.18,.54,.61,19.62);
  wall(1145.08,4.94,261.62,3.12,.49,9.12);
  wall(1150.06,5,261.45,13.58,.42,.56,shell,'white',-.726);
  for(let j=0;j<6;j++)wall(1146.7+j*1.37,4.89,272.24,.29,.32,18.55);
  wall(1150.56,5.24,272.16,8.35,.08,18.22,'#aec4bd');
  for(const z of [263.28,275.4]){
    wall(1146.38,-.32,z,.68,5.45,.6);
    solid(1146.38,z,.68,.6);
  }
  // The guard room is to the left when looking in from Funing Road.
  wall(1151,-.4,278.64,9.12,5.41,6.05);
  solid(1151,278.64,9.12,6.05);
  front(278.58,1.04,4.02,2.16,slate,1155.59);
  for(let i=0;i<4;i++)front(277.08+i,1.12,.91,2,tint,1155.63);
  wall(1151.9,1.05,275.57,6,2,.13,slate);
  for(let i=0;i<5;i++)wall(1149.52+i*1.2,1.12,275.49,1.12,1.86,.058,tint);
  front(263.05,1.51,.64,.43,'#224d74');
  sign('2',1155.81,y+1.72,263.05,Math.PI/2,.52,.36,{fg:'#ffffff',weight:600});
  // Recessed sliding grille with alternating narrow and wide uprights.
  for(let j=0;j<=49;j++){
    const z=263.34+j*.25;
    wall(1147.9,-.24,z,.11,3.56,j%7?.042:.105,slate,'metal');
  }
  for(const h of [.21,.57,2.6,3.19])wall(1147.92,h,269.44,.12,.082,12.46,slate,'metal');
  walls.push([1147.93,263.1,1147.93,275.86]);
}

export function makeYuxian(env,areas){
  const {walls,tops}=env;
  const register=(kind,part,solid)=>{
    const {p}=part;
    if(solid)for(let i=0;i<p.length;i++)walls.push([...p[i],...p[(i+1)%p.length]]);
    tops.push({st:5,name:'',yuxian:kind,...part});
  };
  for(const s of yuxianSchool(env,schoolBase))register('school',s,true);
  for(const s of nurserySchool(env,nurseryBase))register('nursery',s,true);
  westWalk(env);
  eastGate(env);
  for(const s of gallery)register('gallery',{...s,lo:schoolBase-.35,top:schoolBase+s.height},false);
  yuxianSports(env,areas);
}
