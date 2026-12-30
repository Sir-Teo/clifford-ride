import {MeshStandardMaterial,DoubleSide} from './lib/three.module.min.js';
import {funingVerge} from './funing-verge.js';
import {gallery,schoolBase,nurseryBase} from './yuxian-site.js';
import {yuxianSchool} from './yuxian-school.js';
import {nurserySchool} from './yuxian-nursery.js';
import {yuxianYard} from './yuxian-yard.js';
import {yuxianSports} from './yuxian-sport.js';

const shell='#f2eee4',slate='#27383e',tint='#354742';

function walkway({patch},x,z,X,Z,h){
  patch(x,z,X,Z,22,(g,w,d)=>{
    g.fillStyle='#8e8a81';g.fillRect(0,0,w,d);
    const width=w/Math.round(w/1.2),depth=d/Math.round(d/.65);
    for(let i=0;i<w-.01;i+=width)for(let j=0;j<d-.01;j+=depth){
      const n=Math.round(i*5+j*12)%7;
      g.fillStyle=['#d7cfc0','#c8c4bc','#c6beb2','#d1c9b9'][n%4];
      g.fillRect(i+.018,j+.018,width-.036,depth-.036);
    }
    for(const t of [.46,d-.74]){
      g.fillStyle='#a09282';g.fillRect(0,t,w,.27);
      g.fillStyle='#786957';g.fillRect(0,t+.109,w,.045);
    }
  },h);
}

function galleryLamps({box,ground,canopyLamps},x,y,z){
  box('metal',x,y,z,.23,.108,1.27,'#676e70');
  box('yuxianTube',x,y-.051,z,.154,.056,1.18,'#f5f3ea');
  canopyLamps?.push({x,z,h:y-.051-ground(x,z)});
}

function westWalk(env){
  const {box,solid,ground}=env;
  walkway(env,1087.6,256.72,1143.6,266.22,.08);
  walkway(env,1080.45,266.22,1095.5,276.07,.08);
  // The return nearest the school is open at ground level.
  for(const [x,z,w,d] of [[1088,271.06,15.1,10.02],[1115.83,261.47,56.55,9.49]]){
    box('white',x,schoolBase+4.75,z,w,.28,d,'#cfcec1');
    box('white',x,schoolBase+5,z,w,.39,d,shell);
    for(const side of [-1,1]){
      box('metal',x,schoolBase+5.4,z+side*(d/2-.1),w,.11,.24,'#d1d5d2');
      const count=Math.round(w/6);
      for(let i=0;i<=count;i++){
        // Carry the inside corners on the adjoining return and gate
        // beams, leaving both openings under the gallery clear.
        if(w>50&&side===1&&(i===0||i===count))continue;
        const X=x+(i/count-.5)*(w-1.25),Z=z+side*(d/2-.56);
        const y=ground(X,Z);
        box('white',X,y-.2,Z,.39,schoolBase+5-y,.45,shell);
        box('plain',X,y,Z,.43,.63,.49,'#b4ae9f');
        solid(X,Z,.42,.48);
      }
    }
    for(let j=0;j<Math.floor(w/7);j++)
      galleryLamps(env,x-w/2+3.83+j*7.05,schoolBase+4.44,z);
    for(let j=-w/2+.5;j<w/2;j+=2.35){
      box('metal',x+j,schoolBase+5.38,z,.073,.055,d-.33,'#bfc5c2');
      box('white',x+j,schoolBase+4.56,z,.18,.21,d-.5,shell);
    }
  }
}

// Flush dark lettering on a lightweight open frame, above a white
// entrance canopy. Only the small office occupies the full depth.
function eastGate(env){
  const {box,solid,sign}=env;
  const y=schoolBase-.35;
  const wall=(x,h,z,w,H,d,c=shell,mat='white',a=0)=>box(mat,x,y+h,z,w,H,d,c,a);
  const front=(z,h,w,H,c,x=1155.75)=>wall(x,h,z,.054,H,w,c,'metal');
  walkway(env,1143.6,255.8,1163.62,282.55,.084);
  // Three thin rails carry the bilingual sign above the opening.
  for(const h of [5.67,6.49,7.6])front(272.16,h,19.26,.054,slate,1155.48);
  for(let i=0;i<12;i++)front(262.54+1.75*i,5.3,.055,2.39,slate,1155.45);
  // Individually spaced raised characters with a shaded return. At
  // this oblique angle the supporting rails show through the gaps.
  function letters(text,h,w,H,zh){
    sign('',1155.59,y+h,270.95,Math.PI/2,w,H,{glow:.22,draw(g,W,D){
      g.font=(zh?'900 ':'700 ')+D*(zh?.88:.83)+'px '+
        (zh?'"STKaiti","KaiTi","Songti SC","Noto Serif CJK SC",serif':'Georgia,serif');
      const gap=W/text.length;
      for(const [d,c] of [[.046,'#491f26'],[-.018,'#d28d8a'],[0,'#76112a']]){
        g.fillStyle=c;
        [...text].forEach((t,i)=>g.fillText(t,gap*(i+.5)+D*d,D*(.518+d),gap*.98));
      }
    }});
  }
  letters('广州市番禺区毓贤学校',7.12,16.55,1.35,true);
  letters('YUXIAN SCHOOL PANYU GUANGZHOU',6.09,13.62,.57,false);
  sign('',1155.63,y+6.77,280.45,Math.PI/2,1.76,1.87,{draw(g,w,h){
    g.translate(w/2,h*.45);g.scale(w/2,h/2);
    g.beginPath();g.moveTo(-.8,-.69);g.quadraticCurveTo(0,-1.12,.8,-.69);
    g.quadraticCurveTo(.91,.64,0,1.02);g.quadraticCurveTo(-.91,.64,-.8,-.69);
    g.fillStyle='#21455f';g.fill();g.lineWidth=.065;g.strokeStyle='#e7e2d7';g.stroke();
    g.fillStyle='#a62f31';g.beginPath();g.moveTo(-.68,-.06);g.lineTo(.68,-.06);
    g.quadraticCurveTo(.52,.54,0,.87);g.quadraticCurveTo(-.52,.54,-.68,-.06);g.fill();
    g.fillStyle='#fff7ea';g.fillRect(-.32,-.44,.63,.081);g.fillRect(-.04,-.66,.08,.43);
    g.strokeStyle='#eee4d1';g.lineWidth=.038;g.beginPath();g.arc(0,-.29,.35,Math.PI,2*Math.PI);g.stroke();
    for(let i=-2;i<=2;i++)g.fillRect(i*.144,.12+.024*i*i,.073,.067);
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
  // Five clear roof bays sit between white beams. Lit tubes hang
  // below the second and fifth beams, clear of the sliding grille.
  for(let j=0;j<6;j++){
    const x=1146.72+j*1.53;
    wall(x,4.88,272.24,.265,.39,18.55);
    if(j===1||j===4)galleryLamps(env,x,y+4.757,269.51);
  }
  for(let j=0;j<3;j++)wall(1150.55,5.27,266+j*5.9,8.08,.072,.069,'#787f7c','metal');
  wall(1150.55,5.36,272.16,8.35,.027,18.22,'#d3ebed','yuxianRoof');
  // Small dark security lens below the left corner of the fascia.
  wall(1155.19,4.68,281.08,.18,.21,.17,'#b7bbb7');
  wall(1155.23,4.57,281.08,.156,.115,.16,slate,'metal');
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
  for(const z of [276.58,277.58,278.58,279.58,280.58])
    front(z,1.02,.063,2.2,'#1b262a',1155.695);
  for(const h of [1.035,3.16]){
    front(278.58,h,4.33,.085,slate,1155.689);
    wall(1151.9,h,275.416,6.15,.093,.075,slate,'metal');
  }
  // Grey-blue strip reflections, a sliding sash and a projecting sill.
  front(278.58,.964,4.44,.076,'#a19e96',1155.731);
  for(const z of [277.08,278.08,279.08,280.08]){
    wall(1155.663,2.44,z,.022,.637,.88,'#678589','yuxianPane');
    front(z,2.413,.95,.049,'#232d32',1155.708);
  }
  for(let i=0;i<5;i++)wall(1149.52+i*1.2,2.48,275.444,1.12,.455,.024,'#66827d','yuxianPane');
  front(263.05,1.51,.64,.43,'#224d74');
  sign('2',1155.81,y+1.72,263.05,Math.PI/2,.52,.36,{fg:'#ffffff',weight:600});
  // Two leaves stack on the guard-room side for the game. The
  // photographed gate is shut. Match the wall to the parked leaves.
  for(const x of [1147.78,1148.12]){
    for(let j=0;j<=24;j++)
      wall(x,-.24,269.52+j*.25,.11,3.56,j%6?.042:.105,slate,'metal');
    for(const z of [269.52,272.52,275.52]){
      wall(x,-.42,z,.164,3.74,.115,slate,'metal');
      wall(x+.08,-.232,z,.12,.16,.27,'#191c20','metal');
    }
    for(const h of [.21,.57,2.6,3.19])wall(x,h,272.52,.12,.082,6.04,slate,'metal');
  }
  wall(1147.97,-.36,269.44,.28,.085,12.55,'#565c5c','metal');
  solid(1147.95,272.52,.51,6.13);
}

export function makeYuxian(env,areas){
  const {walls,tops,mats,night}=env;
  mats.yuxianRoof=new MeshStandardMaterial({color:0xc9e5ec,transparent:true,depthWrite:false,
    opacity:.235,roughness:.19,side:DoubleSide});
  mats.yuxianPane=new MeshStandardMaterial({vertexColors:true,roughness:.26,
    emissive:0xb68d55,emissiveIntensity:0});
  mats.yuxianTube=new MeshStandardMaterial({color:0xfff9e5,emissive:0xffedda,emissiveIntensity:0});
  night.push([mats.yuxianTube,2.3],[mats.yuxianPane,.46]);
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
  return funingVerge(env).concat(yuxianYard(env));
}
