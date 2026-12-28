// Private gardens seen from 绿怡十七街. Camera matches in
// docs/cuiyi-seventeen-north.md. Keep the road and raised paths intact.
import {northFront} from './cuiyi-seventeen-north.js';
import {diamondRail} from './cuiyi-casements.js';
import {sheetGlass} from './cuiyi-sixteen-west.js';

const uv=[[0,0],[1,0],[1,1],[0,1]];
const up=[0,1,0],front=[0,0,1];
function terrace(W,l,r,y,a,b){
  const {box,buf}=W;
  const M=buf('white',l,a),tile=[.696,.609,.495],alt=[.641,.561,.43];
  box('plain',(l+r)/2,y-1.34,(a+b)/2,r-l,1.337,b-a,'#a18c74');
  const nx=Math.ceil((r-l)/.49),nz=Math.ceil((b-a)/.493);
  const pt=(i,j)=>[l+(r-l)*i/nx,y,a+(b-a)*j/nz];
  for(let i=0;i<nx;i++)for(let j=0;j<nz;j++)M.quad(
    pt(i,j),pt(i,j+.98),pt(i+.983,j+.98),pt(i+.983,j),up,uv,(i+j)%4?tile:alt);
}

function pot({buf,cyl},x,y,z,k){
  const Q=buf('white',x,z),r=.098+.014*(k%3);
  cyl('plain',x,y,z,r*.69,.175,k%3?'#a76441':'#897d62',7,r);
  cyl('plain',x,y+.148,z,r+.012,.044,k%3?'#bd7a55':'#b4aea3',7);
  for(let j=0;j<9;j++){
    const a=j*2.4,c=Math.cos(a),s=Math.sin(a),h=.293+((k+3*j)%5)*.054;
    const p=(u,h,v)=>[x+u*s+v*c,y+h,z-u*c+v*s];
    Q.quad(p(0,.18,0),p(.047,h*.791,.1),p(0,h,.171),p(-.047,h*.791,.1),
      [-c*.8,.6,-s*.8],uv,j%2?[.083,.222,.053]:[.185,.328,.093]);
  }
}

function western(W,{walkup:e,lo},owner){
  const {box,buf}=W;
  const shelf=owner===41,l=shelf?-29.13:-57.53,r=shelf?-19.595:-50.64;
  const a=e.z+.006,b=e.z+1.381,base=lo-.052,H=lo+2.711,m=(l+r)/2;
  const tint='#938e7c',steps=Math.ceil((r-l)/.966);
  terrace(W,l,r,base,a,b);
  sheetGlass(W.mats);
  const Q=buf('sixteenSheet',m,b);
  const edge=i=>l+(r-l)*i/steps;
  for(const X of [l+.058,m,r-.056])
    box('metal',X,base,b-.073,.038,H-base-.04,.04,tint);
  for(let i=0;i<=steps;i++){
    const X=edge(i);
    box('metal',X,H-.042,(a+b)/2,.044,.051,b-a,tint);
    if(i<steps)Q.quad([X,H,a],[X,H,b],[edge(i+1),H,b],[edge(i+1),H,a],up,uv,[.592,.604,.537]);
  }
  box('metal',m,H-.05,b-.018,r-l+.04,.075,.062,tint);
  if(!shelf)return;
  // A three-level shelf stands under the clear roof, beside a bare
  // strip of patio. Potted plants stand along the side of the opening.
  for(const X of [-22.68,-21.59])for(const z of [a+.619,a+1.011])
    box('metal',X,base,z,.029,1.489,.029,'#969789');
  for(let i=0;i<3;i++){
    const y=base+.066+i*.472;
    box('metal',-22.135,y,a+.815,1.131,.044,.421,'#868276');
    for(let j=0;j<3;j++)pot(W,-22.48+.339*j,y+.044,a+.815,i+j);
  }
  for(let i=0;i<4;i++)pot(W,-21.228+i*.388,base,a+1.023,4+i);

  const l2=-9.864,r2=-6.67;
  for(const X of [l2,r2])box('metal',X,W.ground(X,b)-.073,b-.091,.045,lo+2.666-W.ground(X,b),.045,'#69553e');
  for(let j=0;j<5;j++){
    const z=a+.174+j*.277;
    box('metal',(l2+r2)/2,lo+2.531,z,r2-l2+.077,.054,.046,'#69553e');
  }
  for(let i=0;i<6;i++)
    box('metal',l2+i*(r2-l2)/5,lo+2.497,a+.727,.038,.041,1.244,'#69553e');
  for(let j=0;j<3;j++)
    box('hedge',l2+.61+j*1.031,lo+2.554,a+.764,1.18,.124+.047*(j%2),1.118,[.42,.486,.285]);
}

function eastRail(W,t,owner){
  const {walls,ground,box,buf}=W;
  const {walkup:e,lo,p}=t,x=e.x,b=owner===40?-562.116:-562.204;
  const min=p[13][0]+.217,max=p[2][0]-.217;
  for(const s of [-1,1]){
    const first=x+1.683*s,last=s<0?min:max;
    const step=(last-first)/4;
    let a=first,y=ground(first,b);
    for(let i=0;i<=4;i++){
      const X=first+step*i,Y=ground(X,b),h=i?1.416:1.76,w=i?.259:.348;
      box('plain',X,Y-.171,b,w,h+.171,w,'#e0d9ca');
      box('plain',X,Y+h,b,w+.11,.082,w+.108,'#eee6d5');
      if(i){
        const M=(a+X)/2;
        box('plain',M,Math.min(y,Y)-.179,b,Math.abs(step),.501,.172,'#c6bfb0');
        diamondRail(W,a,y,X,Y,b,1);
        walls.push([a,b,X,b]);
      }
      if(owner===915&&s===-1&&i===2){
        box('metal',X,Y+h+.082,b,.098,.142,.098,'#454135');
        box('lobbyGlass',X,Y+h+.224,b,.142,.194,.142,'#ffe2aa');
        box('metal',X,Y+h+.418,b,.192,.051,.192,'#454135');
        box('metal',X,Y+h+.469,b,.092,.057,.092,'#575349');
      }
      a=X;y=Y;
    }
    if(owner===40||owner===913||s<0){
      // Small clipped shrubs below the bows, behind the fence. Leave
      // the bare cream terrace beside the lantern post unobstructed.
      const Z=b-.421;
      for(let j=0;j<3;j++){
        const X=x+s*(2.38+1.188*j),y=ground(X,Z);
        const tall=owner===40&&j===1;
        box('hedge',X,y-.072,Z,1.211,tall?1.563:.871+.134*(j%2),.527,[.472,.562,.347]);
        if(tall){
          box('hedge',X,y+1.384,Z,.891,.432,.411,[.511,.654,.423]);
          const Q=buf('white',X,Z);
          for(let j=0;j<14;j++){
            const u=X+.406*Math.sin(j*2.14),h=y+1.271+.55*Math.sin(j*1.113)**2;
            const art=(k,v)=>[u+.061*k,h+.053*v,Z+.282];
            Q.quad(art(-1,0),art(0,-1),art(1,0),art(0,1),front,uv,j%2?[.871,.78,.75]:[.579,.166,.321]);
          }
        }
      }
    }
    const wall=p[s<0?13:2][1],L=s<0?min:p[1][0]+.058,R=s<0?p[14][0]-.058:max;
    terrace(W,L,R,lo-.051,wall+.003,b-.12);
    // End returns stop at the existing recess. Leave the passage
    // between the two adjoining stair blocks completely open.
    box('plain',last,lo-.533,(b+wall)/2,.144,.754,b-wall,'#d2ccbf');
    walls.push([last,b,last,wall]);
    if(owner===913||owner===40||s<0)for(let j=0;j<4;j++){
      const pos=L+(j+.53)*(R-L)/4;
      pot(W,pos,lo-.05,b-.533,j);
    }
  }

  if(owner===913){
    // One red hanging lantern and two smaller red ornaments beneath
    // the east balcony. The attached lettering is not recoverable.
    const Q=buf('white',x,b),red=[.534,.019,.012],gold=[.68,.401,.088];
    const X=x+4.04,Z=e.z+.764,Y=lo+2.188;
    box('metal',X,Y+.168,Z,.017,.557,.017,'#7f4d2e');
    box('plain',X,Y-.478,Z,.055,.348,.053,'#9d2713');
    for(let j=0;j<12;j++){
      const pt=(a,r)=>[X+r*Math.cos(a*Math.PI/6),Y+r*Math.sin(a*Math.PI/6),Z];
      Q.quad(pt(j,.05),pt(j,.204),pt(j+1,.204),pt(j+1,.05),front,uv,j%2?red:[.42,.009,.007]);
    }
    box('plain',X,Y-.054,Z,.108,.108,.035,'#e8af47');
    for(const d of [-.692,.692]){
      const p=(u,h)=>[X+d+u,Y-.71+h,e.z+.076];
      Q.quad(p(-.19,0),p(0,-.19),p(.19,0),p(0,.19),front,uv,red);
      Q.quad(p(-.075,0),p(0,-.075),p(.075,0),p(0,.075),front,uv,gold);
    }
  }
}

export function northPatios(W,rows){
  for(const t of rows){
    const f=northFront(t.p,t.cuiyi,t.walkup);
    if(!f)continue;
    if(f.project)eastRail(W,t,f.owner);
    else if(f.owner===41||f.owner===910)western(W,t,f.owner);
  }
}
