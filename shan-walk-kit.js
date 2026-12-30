import {MeshStandardMaterial} from './lib/three.module.min.js';
import {shanWalks} from './shan-site.js';
import {eastWalks} from './shan-east-plan.js';
import {westWalks} from './shan-west-plan.js';

// Drop the raised kerb across the fan, only on the side that carries
// the opening. The far path end may lie many buildings away.
const openings=shanWalks.map(w=>({
  x:w.kerb(w.z),z:w.z,half:w.width/2+(eastWalks[w.up]??westWalks[w.up]).flare
}));
export function walkOpening(x,z){
  return openings.some(w=>Math.abs(x-w.x)<.4&&Math.abs(z-w.z)<w.half);
}

const white='#edefeb',ink='#292b30',blue='#265597',steel='#a8a79c';

// One sheet per side of the road. Draw the reverse in the same orientation
// by inverting its horizontal axis as well as its winding.
export function ovals({cv,tx,mats},walks,mat){
  const keys=Object.keys(walks);
  if(!cv||!tx||mats[mat])return;
  const [canvas,g]=cv(448,224*keys.length);
  keys.forEach((k,i)=>{
    const {number,street}=walks[k];
    for(const [r,c] of [[1,'#34745a'],[.943,'#eef4ed']]){
      g.beginPath();g.ellipse(224,i*224+112,r*221,r*106,0,0,2*Math.PI);g.fillStyle=c;g.fill();
    }
    g.textAlign='center';g.textBaseline='middle';g.fillStyle='#255d48';
    g.font='bold 94px "Noto Serif CJK SC","Songti SC",serif';
    if(walks[k].bold){
      g.fillStyle=g.strokeStyle='#103f30';g.lineWidth=3.5;
      g.strokeText(number+'   街',224,i*224+86);
    }
    g.fillText(number+'   街',224,i*224+86);
    g.font='bold 36px Georgia,serif';g.fillStyle='#344d45';
    g.fillText(street,224,i*224+159);
  });
  mats[mat]=new MeshStandardMaterial({map:tx(canvas),alphaTest:.45,roughness:.66});
}

export function hanger({box,buf,lin,ground,walls,mats},key,walks,mat,x,z,turn=0){
  const keys=Object.keys(walks),i=keys.indexOf(key);
  const {side}=walks[key],y=ground(x,z),u=Math.sin(turn),v=Math.cos(turn);
  const pos=(a,b=0)=>[x+u*a+v*b,z+v*a-u*b];
  function piece(t,h,w,H,d,c,rx=0){
    const [X,Z]=pos(t);
    box('metal',X,h,Z,w,H,d,c,turn,rx);
  }
  for(const d of [.62,.74])piece(side*d,y-.14,.056,3.17,.056,white);
  walls.push([...pos(side*.54),...pos(side*.82)]);
  const point=t=>[-.89+1.78*t,y+2.74+.154*Math.sin(Math.PI*t)];
  for(let j=0;j<12;j++){
    const [a,h]=point(j/12),[b,H]=point((j+1)/12);
    piece((a+b)/2,(h+H)/2-.035,.067,.07,Math.hypot(H-h,b-a)+.009,white,-Math.atan2(H-h,b-a));
  }
  for(const d of [-1,1]){
    piece(d*.258,y+2.58,.024,.293,.018,steel);
    if(!mats[mat])continue;
    const p=(a,b)=>[x+u*d*a-v*.019*d,y+2.33+b,z+v*d*a+u*.019*d];
    const lo=1-(i+1)/keys.length,hi=1-i/keys.length;
    buf(mat,x,z).quad(p(-.58,-.29),p(.58,-.29),p(.58,.29),p(-.58,.29),
      [-v*d,0,u*d],[[0,lo],[1,lo],[1,hi],[0,hi]],lin('#ffffff'));
  }
}

export function wheelie({box,ground,walls},x,z,key,face,turn=0){
  const y=ground(x,z),c=key==='blue'?blue:ink,u=Math.sin(turn),v=Math.cos(turn);
  const pos=(a,b)=>[x+face*v*a+u*b,z-face*u*a+v*b];
  function piece(m,a,b,h,w,H,d,k){
    const [X,Z]=pos(a,b);
    box(m,X,y+h,Z,w,H,d,k,turn);
  }
  piece('plain',0,0,.072,.506,.826,.501,c);
  piece('plain',0,0,.898,.593,.097,.548,c);
  piece('metal',.292,0,.873,.058,.061,.286,ink);
  piece('white',.256,0,.606,.018,.106,.145,'#b9babc');
  for(const d of [-1,1])piece('metal',-.173,d*.235,-.023,.181,.173,.065,ink);
  walls.push([...pos(0,-.261),...pos(0,.261)]);
}

export function mouth(env,w,walks,mat){
  const {box,ground,walls}=env,{bins,side,binSide=side,offset=3.59,span=2.07}=walks[w.up];
  const east=w.x>w.kerb(w.z),face=east?-1:1;
  const x=east?w.kerb(w.z)+1.32:-1198.58;
  hanger(env,w.up,walks,mat,east?w.kerb(w.z)+3.49:-1199.26,w.z+side*offset);
  for(const [i,key] of bins.entries())wheelie(env,x,w.z+binSide*(offset-.06+i*.608),key,face);
  // A wider gap between the middles of the two groups leaves a line
  // through the photographed posts in either direction.
  for(const d of [-span,-1.25,1.25,span]){
    const z=w.z+d,y=ground(x,z);
    // The inner south post at 九街 leans into the opening in both
    // street views. Keep its base and the through line in place.
    if(w.up==='w8'&&d===1.25){
      box('metal',x,y+.114,z-.116,.083,.902,.083,'#c1c1ba',0,-.26);
      box('metal',x,y+.966,z-.229,.097,.052,.097,steel,0,-.26);
    }else{
      box('metal',x,y+.114,z,.083,.87,.083,'#c1c1ba',.266);
      box('metal',x,y+.969,z,.097,.052,.097,steel,.266);
    }
    walls.push([x-.055,z,x+.055,z]);
  }
}

export function lantern({box,ground,walls},x,z){
  const y=ground(x,z);
  box('metal',x,y-.083,z,.082,2.16,.082,ink);
  box('metal',x,y-.1,z,.21,.38,.21,ink);
  box('metal',x,y+1.85,z,.08,.065,.91,ink);
  for(const d of [-1,0,1]){
    const a=z+d*.411,h=y+1.86+(d?0:.155);
    box('metal',x,h,a,.176,.138,.176,ink);
    box('white',x,h+.13,a,.194,.324,.194,'#eddfba');
    for(const i of [-1,1])for(const j of [-1,1])
      box('metal',x+i*.101,h+.12,a+j*.101,.019,.35,.019,ink);
    for(const [i,width] of [.32,.243,.156,.083].entries())
      box('metal',x,h+.45+.074*i,a,width,.076,width,ink);
  }
  walls.push([x-.089,z,x+.089,z]);
}

// Match the same hillside as the bicycle. Only the first few metres fan
// out, meeting the existing kerb at its real heading. The woven paving
// reuses the material from 七街 and falls back to the existing stone.
export function paving({ground,lin,buf,mats},w,width,style={}){
  const start=w.kerb(w.z),dir=Math.sign(w.x-start),run=Math.abs(start-w.x);
  const at=(d,u)=>{
    const Z=w.z+u,x=w.kerb(Z)*(1-d/run)+w.x*d/run;
    return [x,ground(x,Z)+.16,Z];
  };
  const widths=d=>{
    const a=width(w,start+dir*d);
    if(w.up==='w1')return [-width(w,start+dir*d,w.z-1),-w.width/2,-w.width/2+.216,a-.216,a];
    return [-a,-a+.216,a-.216,a];
  };
  function rect(a,b,j,cross,lo,hi){
    // Ninth has a grey spine through the first two paved panels.
    // Divide the surface itself so the seams meet on the same slope.
    if(w.up==='e7'&&j===1&&!cross&&lo==null&&hi==null&&a<run*2/runs){
      rect(a,b,j,false,null,-.18);
      rect(a,b,j,true,-.18,.18);
      rect(a,b,j,false,.18,null);
      return;
    }
    const L=widths(a),R=widths(b),k=j+(L.length===5?1:0);
    // Both fine grids have a 1.5 m pitch. Where the walk meets the
    // steeper hillside, span each terrain row separately across the brick.
    if(j===1&&lo==null&&((w.up==='w6'&&start-a< -1281)||(w.up==='w8'&&start-a< -1239))){
      rect(a,b,j,cross,L[k],-1);
      rect(a,b,j,cross,-1,.5);
      rect(a,b,j,cross,.5,L[k+1]);
      return;
    }
    if(lo!=null)L[k]=R[k]=lo;
    if(hi!=null)L[k+1]=R[k+1]=hi;
    const A=at(a,L[k]),B=at(b,R[k]),C=at(b,R[k+1]),D=at(a,L[k+1]);
    const sy=(B[1]-A[1])/(B[0]-A[0]),sz=(D[1]-A[1])/(D[2]-A[2]);
    const n=Math.hypot(1,sy,sz),p=dir>0?[D,C,B,A]:[A,B,C,D],inside=j===1&&!cross;
    const sheet=style.check?'shanSquares':'shanWeave';
    const mat=inside&&mats[sheet]?sheet:'plain';
    const c=inside?(style.tint??'#c5bab0'):(style.edge??'#bbb8ac');
    if(j<0){
      const y0=Math.floor((a+b)*runs/(2*run));
      const uv=(d,t)=>[.08-(t+w.width/2)*.28,d*runs/run-y0];
      buf('shanPaver',A[0],A[2]).quad(...p,[-sy/n,1/n,-sz/n],
        [uv(a,L[0]),uv(b,R[0]),uv(b,R[1]),uv(a,L[1])],[.82,.88,.76]);
    }else buf(mat,A[0],A[2]).quad(...p,[-sy/n,1/n,-sz/n],p.map(([x,,z])=>[x*.46,z*.46]),lin(c));
    const close=(p,q,n)=>{
      if(dir>0)[p,q]=[q,p];
      const foot=([x,y,z])=>[x,y-.37,z];
      buf('plain',A[0],A[2]).quad(p,q,foot(q),foot(p),n,
        [[0,0],[1,0],[1,1],[0,1]],lin('#a59e91'));
    };
    if(!k||j===0&&L[0]===L[1])close(B,A,[0,0,-1]);
    if(j===2)close(D,C,[0,0,1]);
    if(a===0)close(A,D,[-dir,0,0]);
    if(b===run)close(C,B,[dir,0,0]);
  }
  // Keep the existing transverse bands, trading regular subdivisions
  // for the grid breaks nearest the landings on Eighth and Ninth.
  const cuts=w.up==='w6'?[-1210,-1222,-1283.5,-1285,-1286.5,-1303]:
    w.up==='w8'?[-1240,-1243]:w.up==='e7'?[-1174]:[];
  const runs=Math.round(run/6);
  for(let i=0;i<runs;i++){
    const d=run*i/runs,end=run*(i+1)/runs;
    const straight=w.up==='w8'&&i>2&&i<runs-2;
    const N=i<2?6:straight?1:cuts.length||w.up==='w1'?2:3;
    for(let j=w.up==='w1'&&i<3?-1:0;j<3;j++){
      rect(d,d+.247,j,true);
      const step=(end-d-.247)/N;
      let a=d+.247;
      for(let k=1;k<=N;k++){
        const b=k===N?end:d+.247+k*step;
        for(const x of cuts){
          const t=dir*(x-start);
          if(t>a+.01&&t<b-.01){rect(a,t,j,false);a=t}
        }
        rect(a,b,j,false);a=b;
      }
    }
  }
}
