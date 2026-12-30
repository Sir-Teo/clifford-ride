// Blue mandatory-left disc, hanging oval and the three stone dishes on
// the inside of the southern bend. See docs/haiqing-sixth.md.
import {MeshStandardMaterial} from './lib/three.module.min.js';
import {frondBed} from './haiqing-fronds.js';
import {wheelie} from './shan-walk-kit.js';
import {sixthName} from './haiqing-sixth-plan.js';

const steel='#adaca4',salt='#c2a27a',tau=2*Math.PI;
const square=[[0,0],[1,0],[1,1],[0,1]];

// A pair of grey running strips between the grass-filled shoulders
// and median. Read the same cross sections as the actual road so
// the material follows the camber and the opening at the bend.
// The eastern row has the same paired strips running in the opposite
// direction. It has one wider stone margin and a single scooter flare.
export function sixthPaving({batch,first,stations,cols},{buf,mats,lin,ground},lane=460){
  const bend=lane===470,twin=lane===472,palm=lane===466,bridge=lane===464,east=lane!==460&&!twin&&!bend;
  const [X,Z]=bend?[-844,143]:twin?[-798,231]:palm?[-614,144]:bridge?[-611,226]:east?[-611,312]:[-795,305];
  const n=cols.length,rock=buf('pave',X,Z);
  const lawn=mats.haiqingLawn&&buf('haiqingLawn',X,Z);
  const row=(i,u)=>{
    // The overlay may append to this same buffer and grow its storage.
    const {P}=batch,a=(first+i*n)*3,b=a+(n-1)*3,t=.5+u/3;
    const x=P[a]+(P[b]-P[a])*t,z=P[a+2]+(P[b+2]-P[a+2])*t;
    const k=(n-1)*Math.max(0,Math.min(.999,t)),j=Math.floor(k);
    const q=a+3*j+1,y=P[q]+(k-j)*(P[q+3]-P[q]);
    return [x,Math.abs(u)>1.5?ground(x,z)+.106:y+.009,z];
  };
  const tint=lin('#c3c3bc'),tone=lin('#c9b9a2');
  const span=[-2.026,-1.455,-.395,.395,1.455,bridge?2.96:east?2.49:2.026];
  const entries=twin?[-811.89,-838.01,-864.13,-889.98]:[-806.13,-835.55,-863.98];
  const pads=bend?[]:twin?[[1,15,23]]:palm?[[1,18,27]]:bridge?[[-1,12,19]]:east?[[-1,21,27]]:[[1,11,20],[-1,17.3,19]];
  for(let i=1;i<stations.length;i++){
    const s=stations[i-1],e=stations[i];
    if(bend?e>stations.at(-1)-3.78:twin?s<3.99:east?s<(palm?16:9)||e>stations.at(-1)-4.7:s<5.8)continue;
    for(const [side,l,r] of pads){
      if(s<l||s>=r)continue;
      const a=(palm?2.49:2.026)*side,b=4.19*side;
      const q=[row(i-1,a),row(i,a),row(i,b),row(i-1,b)];
      rock.quad(...q,[0,1,0],[[0,s*.48],[0,e*.48],[1,e*.48],[1,s*.48]],tone);
      if(lawn)lawn.quad(...q,[0,1,0],[[.14,0],[.14,(e-s)/4.6],[.86,(e-s)/4.6],[.86,0]],[1.23,1.39,1.18]);
    }
    for(let j=1;j<span.length;j++){
      // The raised walks on the east row lap onto both margins.
      // On the west row keep private paths clear of the pavers.
      const a=span[j-1],b=span[j],gap=j===1;
      const A=row(i-1,a),B=row(i,a),C=row(i,b),D=row(i-1,b);
      if(!bend&&!east&&gap&&entries.some(x=>A[0]>x-1.37&&B[0]<x+1.37))continue;
      const grass=j%2===1&&(!east||j!==5),quad=[A,B,C,D],uv=[[a,s],[a,e],[b,e],[b,s]];
      rock.quad(...quad,[0,1,0],uv.map(([x,z])=>[x*.722,z*.722]),grass?tone:tint);
      if(grass&&lawn){
        const l=.5-(b-a)/5.1,r=1-l,h=Math.min(1,(e-s)/4.65);
        lawn.quad(...quad,[0,1,0],[[l,0],[l,h],[r,h],[r,0]],[1.21,1.32,1.11]);
      }
      if(j===1||j===5){
        const [l,r]=j===1?[A,B]:[C,D],dx=r[0]-l[0],dz=r[2]-l[2],d=Math.hypot(dx,dz);
        const foot=([x,y,z])=>[x,y-.28,z];
        rock.quad(l,foot(l),foot(r),r,[-dz/d,0,dx/d],square,tone);
      }
    }
  }
}

function plates({cv,tx,mats}){
  if(!cv||!tx||mats.sixthOval)return;
  const [tile,g]=cv(272,104);
  for(const [r,c] of [[1,'#418581'],[.957,'#f6f7f2']]){
    g.beginPath();g.ellipse(84,52,81*r,49*r,0,0,tau);g.fillStyle=c;g.fill();
  }
  g.textAlign='center';g.textBaseline='middle';g.fillStyle='#336c5f';
  g.font='bold 33px "Songti SC","Noto Serif CJK SC",serif';
  g.fillText(sixthName,84,42);
  g.font='bold 14px Georgia,serif';g.fillText('6TH STREET',84,70);
  for(const [r,c] of [[50,'#eeefef'],[48,'#2456ba']]){
    g.beginPath();g.arc(220,52,r,0,tau);g.fillStyle=c;g.fill();
  }
  g.beginPath();g.moveTo(187,39);g.lineTo(207,15);g.lineTo(219,15);
  g.lineTo(204,33);g.lineTo(230,33);g.quadraticCurveTo(248,33,248,52);
  g.lineTo(248,82);g.lineTo(235,82);g.lineTo(235,53);g.quadraticCurveTo(235,45,229,45);
  g.lineTo(204,45);g.lineTo(219,63);g.lineTo(207,63);g.closePath();
  g.fillStyle='#eeeeec';g.fill();
  mats.sixthOval=new MeshStandardMaterial({map:tx(tile),alphaTest:.4,roughness:.61});
}

function streetSigns(env){
  const {cyl,box,buf,mats,ground,beam,V,walls}=env;
  plates(env);
  function face(x,y,z,a,d,w,h,l,r){
    if(!mats.sixthOval)return;
    const nx=Math.sin(a),nz=Math.cos(a);
    const p=(t,H)=>[x+nz*t+nx*d,y+H,z-nx*t+nz*d];
    buf('sixthOval',x,z).quad(p(-w,-h),p(w,-h),p(w,h),p(-w,h),[nx,0,nz],
      [[l,0],[r,0],[r,1],[l,1]],[1,1,1]);
  }
  const x=-794.13,z=306.9,g=ground(x,z),a=1.817;
  const pt=(u,h)=>[x+Math.cos(a)*u,g+h,z-Math.sin(a)*u];
  for(const t of [-.749,-.644])box('metal',...pt(t,-.18),.077,2.747,.076,steel,a);
  let prev;
  for(let i=0;i<=13;i++){
    const p=V(...pt(-.946+i*.126,2.253+.222*Math.sin(i*Math.PI/13)));
    if(i)beam('metal',prev,p,.082,.074,'#8c8c80');
    prev=p;
  }
  for(const t of [-.203,.203])box('metal',...pt(t,2.267),.021,.167,.025,steel,a);
  walls.push([...pt(-.804,0).filter((_,i)=>i!==1),...pt(-.59,0).filter((_,i)=>i!==1)]);
  for(const alpha of [a,a+Math.PI])face(x,g+2,z,alpha,.015,.493,.306,0,168/272);
  const X=-792.37,Z=307.939,y=ground(X,Z),angle=2.494;
  cyl('metal',X,y-.11,Z,.049,2.31,'#75b8ab',10);
  cyl('metal',X,y-.16,Z,.082,.341,'#99b5aa',10,.062);
  face(X,y+2.093,Z,angle,.067,.416,.416,168/272,1);
  const back=buf('metal',X,Z),nx=Math.sin(angle),nz=Math.cos(angle);
  const t=(i,r)=>[X+Math.cos(i*tau/24)*r*nz,y+2.093+Math.sin(i*tau/24)*r,Z-Math.cos(i*tau/24)*r*nx];
  for(let i=0;i<24;i++)
    back.quad(t(i,0),t(i+1,.401),t(i,.401),t(i,0),[-nx,0,-nz],square,[.43,.43,.4]);
  walls.push([X-.052,Z,X+.052,Z]);
}

function beds({buf,ground,rng}){
  const r=rng(64913),foliage=buf('dquFoliage',-792,310);
  const fronds=frondBed(foliage,ground,r);
  for(let i=0;i<27;i++){
    const a=i*tau/27,u=2.398*Math.cos(a),v=1.618*Math.sin(a);
    fronds(-792.46+.595*u+.804*v,310.16+.804*u-.595*v,
      i<14?.447+.144*r():.75+.214*r(),.479);
  }
  // The photo shows a dense cycad bed between the service frontage
  // and the line of scooters, as well as leaves behind the stone pots.
  for(let i=0;i<7;i++)fronds(-799.28-i*.633,300.16+.425*i,1.53+.85*r(),1.328);
  for(let i=0;i<5;i++)fronds(-794.915+.31*i,310.15+.637*i,1.25+.71*r(),1.11);
}

function bowls({buf,lin,box,cyl,ground,walls}){
  const x=-792.46,z=310.16,theta=.637,c=Math.cos(theta),s=Math.sin(theta);
  const at=(u,v)=>[x+u*s+v*c,z+u*c-v*s];
  const ring=buf('plain',x,z);
  const vertex=(i,r,h)=>{
    const [X,Z]=at(r*2.16*Math.cos(i*tau/36),r*1.38*Math.sin(i*tau/36));
    return [X,ground(X,Z)+h,Z];
  };
  for(let i=0;i<36;i++){
    const a=vertex(i,1,.197),b=vertex(i+1,1,.197);
    const dx=b[0]-a[0],dz=b[2]-a[2],d=Math.hypot(dx,dz);
    ring.quad(a,b,vertex(i+1,.926,.197),vertex(i,.926,.197),[0,1,0],square,lin('#d8c8ae'));
    ring.quad(vertex(i,1,-.21),vertex(i+1,1,-.21),b,a,[-dz/d,0,dx/d],square,lin('#a89a83'));
    const A=vertex(i,.929,.154),B=vertex(i+1,.929,.154);
    ring.quad(A,B,vertex(i+1,.07,.154),vertex(i,.07,.154),[0,1,0],square,lin('#777463'));
    walls.push([a[0],a[2],b[0],b[2]]);
  }
  for(const [u,h] of [[-1.24,.734],[0,1.146],[1.24,.784]]){
    const [a,b]=at(u,0),y=ground(a,b)+.232;
    box('plain',a,y-.216,b,1.06,.273,1.08,'#353638',theta);
    box('plain',a,y+.054,b,.957,.078,.955,'#515054',theta);
    for(const i of [-.294,.294])for(const j of [-.294,.294]){
      const [X,Z]=at(u+i,j);
      // Square stone feet and a thin projecting ring below each neck.
      box('plain',X,y+.132,Z,.292,.049,.292,'#a28d71',theta);
      box('plain',X,y+.181,Z,.251,.038,.251,'#c2ac8d',theta);
      cyl('plain',X,y+.219,Z,.1,h-.219,'#c4a77e',12);
      cyl('plain',X,y+h-.087,Z,.111,.024,'#dfc69f',12);
    }
    cyl('plain',a,y+h,b,.451,.131,'#a88b6a',20,.57);
    cyl('plain',a,y+h+.13,b,.579,.054,salt,20);
    cyl('plain',a,y+h+.185,b,.502,.017,'#a49673',20);
    for(let i=0;i<24;i++){
      const r=.476*Math.sqrt((i+.5)/24);
      cyl('plain',a+r*Math.cos(i*2.4),y+h+.201,b+r*Math.sin(i*2.4),.063,.019+.013*(i%3),
        ['#b8a784','#cab597','#dac2a0'][i%3],5,.043);
    }
  }
}

export function sixthMouth(env){
  if(!env.D.haiqingSixth)return [];
  const {ground,cyl,walls}=env;
  streetSigns(env);
  bowls(env);
  beds(env);
  wheelie(env,-794.99,301.64,'blue',1,-.04);
  wheelie(env,-795.03,300.972,'black',1,-.04);
  for(const u of [-2.155,-1.273,1.273,2.155]){
    const x=-793.76+.249*u,z=304.35+u,y=ground(x,z)+.1;
    cyl('metal',x,y-.174,z,.048,1.042,steel,10);
    cyl('metal',x,y+.841,z,.049,.043,'#818077',10,.023);
    walls.push([x-.048,z,x+.048,z]);
  }
  // The central strip stays completely open. Scooters cluster on
  // the north apron, with one on the other side before the garden.
  const dark=[.076,.07,.059],pale=[.537,.539,.488];
  return [[-796.98,301.65,.913,pale],[-798.25,301.87,.791,dark],
    [-799.51,302.327,.814,dark],[-800.73,302.945,.99,[.375,.042,.037]],
    [-801.41,310.45,.902,pale]].map(([x,z,s,c])=>({k:5,x,z,s,c}));
}
