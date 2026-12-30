// The ends of the rear walk are different. Pink woven brick and grey
// edges by the sign, a short stone walk and open blocks at the far end.
import {eastWalks} from './shan-east-plan.js';
import {hanger,wheelie} from './shan-walk-kit.js';
import {thirdPath,centre,half,eastKerb,westKerb} from './shan-third-plan.js';

function paving({buf,mats,ground,lin}){
  const start=thirdPath[0][0],end=thirdPath.at(-1)[0];
  function section(x){
    const apron=x< -1305,h=apron?2.76:half(x),c=centre(x);
    return [-h,-h+.235,h-.235,h].map(d=>{
      const z=c+d,X=x===start?eastKerb(z):x===end?westKerb(z):x;
      return [X,ground(X,z)+(apron?.113:.16),z];
    });
  }
  function face(p,mat,c,n,uv=p.map(([x,,z])=>[x*.48,z*.48])){
    buf(mat,p[0][0],p[0][2]).quad(...p,n,uv,lin(c));
  }
  function skirt(a,b,n){
    const base=([x,y,z])=>[x,y-.31,z];
    face([a,b,base(b),base(a)],'plain','#978f83',n);
  }
  function strip(a,b,band=false,apron=false){
    const A=section(a),B=section(b);
    if(apron&&mats.shanPaver){
      for(let i=0;i<2;i++){
        for(let j=0;j<2;j++)for(let k=0;k<5;k++){
          const at=(u,v)=>{
            const z=60.42-.21*u+2.76*(i+v-1),x=-1305+u*(westKerb(z)+1305);
            return [x,ground(x,z)+.113,z];
          };
          const u=k/5,v=j/2;
          const p=[at(u,v),at(u+.2,v),at(u+.2,v+.5),at(u,v+.5)];
          face(p,'shanPaver','#e0ddcf',[0,1,0],[[v,u],[v,u+.2],[v+.5,u+.2],[v+.5,u]]);
        }
      }
      skirt(B[0],A[0],[0,0,-1]);
      skirt(A[3],B[3],[0,0,1]);
      skirt(B[3],B[0],[-1,0,0]);
      return;
    }
    for(let j=0;j<3;j++){
      const p=[A[j],B[j],B[j+1],A[j+1]];
      const u=(p[1][1]-p[0][1])/(b-a),v=(p[3][1]-p[0][1])/(p[3][2]-p[0][2]);
      const l=Math.hypot(u,v,1),n=[-u/l,1/l,-v/l];
      const brick=!band&&j===1&&b> -1298;
      face(p,brick&&mats.shanWeave?'shanWeave':'plain',brick?'#d4aa9a':j===1?'#beb4a6':'#b4b3ab',n);
    }
    skirt(B[0],A[0],[0,0,-1]);
    skirt(A[3],B[3],[0,0,1]);
    if(a===start)skirt(A[0],A[3],[1,0,0]);
    if(b===-1305||b===end)skirt(B[3],B[0],[-1,0,0]);
  }
  const pitch=(start+1293)/18;
  for(let i=0;i<18;i++){
    const x=start-i*pitch,d=(pitch-.224)/4;
    strip(x,x-.224,true);
    for(let j=0;j<4;j++)strip(x-.224-j*d,x-.224-(j+1)*d);
  }
  for(let x=-1293;x> -1305;x--)strip(x,x-1);
  strip(-1305,end,true,true);
}

// White tile at the yellow car, open metalwork where the walk
// narrows behind the end apartment. Heights follow the higher footing.
function returns({walls,ground,box,buf,lin}){
  for(const [x,z,end,rail,side] of [[-1202.37,69.12,75.86,false,-1],[-1303.23,65.34,73.8,true,1]]){
    const cap=Math.max(ground(x,z),ground(x,end))+2.13;
    const base=Math.min(ground(x,z),ground(x,end))-.46;
    const span=end-z,m=(z+end)/2,h=rail?cap-.94:cap;
    box('plain',x,base,m,.23,h-base,span,'#e5e2da');
    box('plain',x,h,m,.31,.104,span+.084,'#9e9b8c');
    box('plain',x,base,z,.36,h+.28-base,.36,'#ebe9e2');
    box('plain',x,h+.278,z,.44,.105,.44,'#c2bcae');
    walls.push([x,z,x,end]);
    const X=x+side*4.56,u=(x+X)/2;
    box('plain',u,base,z,4.56,h-base-.12,.176,'#dcd9ce');
    box('metal',u,cap+.02,z,4.65,.063,.074,'#454943');
    walls.push([x,z,X,z]);
    if(rail){
      box('metal',x,cap+.02,m,.085,.06,span,'#464840');
      for(let j=0;j<2;j++){
        const n=j?25:44;
        for(let i=0;i<=n;i++){
          const y=cap-.88;
          box('metal',j?x+(X-x)*i/n:x,y,j?z:z+span*i/n,.03,.94,.03,'#50514c');
        }
      }
    }else{
      // Two pale bundles sit in front of the wash line. Their contents
      // are unclear from the drive. Keep the wraps and stacked profile.
      for(const Z of [z+3.42,z+4.22]){
        for(let i=0;i<3;i++)
          box('plain',x-.06,h+.104+i*.145,Z,.345,.145,.52+i*.022,i===1?'#d9c9af':'#ede7dd',i*.037);
        box('plain',x-.06,h+.104,Z,.377,.445,.022,'#a99984');
      }
      const X=x-.51,H=h+.83;
      box('metal',X,H,m,.027,.03,span,'#aaa69e');
      for(const Z of [z,end])box('metal',X,base,Z,.036,H-base+.03,.036,'#777770');
      const cloth=buf('cloth',X,m);
      for(const [i,c] of ['#315176','#91b3bb','#43525f','#d6d2bf','#688372','#c79781'].entries()){
        const Z=z+2.86-i*.458,t=[0,0,1,2,2,3][i]/4;
        const p=(u,v)=>[X-.064*v,H+.055-v*(i===2?.87:.72),Z+.236-.472*u];
        cloth.quad(p(0,1),p(1,1),p(1,0),p(0,0),[1,0,0],
          [[t,0],[t+.25,0],[t+.25,1],[t,1]],lin(c));
      }
    }
  }
}

function shade(){
  const row=[[-1196.07,64.71],[-1201.93,58.62],[-1208.44,64.94],
    [-1214.81,58.1],[-1221.9,64.8],[-1228.54,58.55],[-1238.24,64.79],
    [-1244.4,58.83],[-1251.18,64.6],[-1258.7,58.72],[-1265.04,64.43],
    [-1271.72,58.81],[-1279.11,64.63],[-1285.79,58.45],[-1295.62,58.14]];
  const plants=row.map(([x,z],i)=>({x,z,k:0,s:.97+.044*(i%4),stretch:1.25+.071*(i%3),
    azimuth:i*2.64,c:[.77+.032*(i%4),1.06,.85]}));
  for(const [x,z,n,d] of [[-1198.83,64.34,13,-.024],[-1198.22,59.1,14,.03],
    [-1297.83,57.94,8,-.246],[-1294.78,64.27,5,-.058]]){
    for(let j=0;j<n;j++)plants.push({x:x-.82*j,z:z+d*j+.114*Math.sin(1.7*j),
      k:2,s:.79+.084*(j%3),azimuth:2.38*j,c:[.94,1.18,.76]});
  }
  return plants;
}

export function makeThird(env){
  const {box,walls,ground}=env;
  paving(env);
  hanger(env,'e2',eastWalks,'shanEast',-1193.23,65.02);
  for(const [i,c] of ['blue','ink'].entries())wheelie(env,-1193.14-i*.63,64.13,c,1);
  for(const z of [60.45,62.95]){
    const x=-1194.65,y=ground(x,z);
    box('metal',x,y+.096,z,.085,.92,.085,'#9d9b8e',.21);
    box('metal',x,y+.98,z,.094,.056,.094,'#bdbcb4',.21);
    walls.push([x-.05,z,x+.05,z]);
  }
  const x=-1198.39,z=66.4,y=ground(x,z);
  for(const [d,w,h] of [[-.03,.15,1.52],[1.33,.25,.068],[1.48,.282,.063]])
    box('metal',x,y+d,z,w,h,w,'#af352d');
  walls.push([x-.07,z,x+.07,z]);
  returns(env);
  return shade();
}
