// Rolled shelters along 祈福大道. See docs/luyi-stops.md and docs/cuiyi-stop.md.
import {avenueStops} from './luyi-crossings.js';
import {cuiyiHydrant,clippedRows} from './cuiyi-east.js';

const steel='#b4babc',trim='#757f83',uv=[[0,0],[1,0],[1,1],[0,1]];

export function rolledRoof({box,lin,buf},x,y,z,radius,end,rise,ribs,colour){
  // Thin rolled roof with a dark underside, silver ribs and open edges.
  const skin=buf('metal',x,z),light=lin(colour),dark=lin('#3a5750'),rib=lin(steel);
  const p=(u,v,h=0)=>[x+u*radius,y+rise*(1-u*u)+h,z+v];
  for(let j=0;j<10;j++){
    const a=-1+j*.2,b=a+.2,s=rise*(a+b)/radius,n=Math.hypot(1,s);
    const normal=[s/n,1/n,0];
    skin.quad(p(a,-end+.02),p(a,end-.02),p(b,end-.02),p(b,-end+.02),normal,uv,light);
    skin.quad(p(a,-end+.02,-.034),p(b,-end+.02,-.034),p(b,end-.02,-.034),p(a,end-.02,-.034),
      [-s/n,-1/n,0],uv,dark);
    for(const v of ribs)
      skin.quad(p(a,v-.025,.013),p(a,v+.025,.013),p(b,v+.025,.013),p(b,v-.025,.013),normal,uv,rib);
    for(const d of [-1,1]){
      const v=end*d;
      skin.quad(p(a,v,-.08),p(b,v,-.08),p(b,v,.01),p(a,v,.01),[0,0,d],uv,rib);
    }
  }
  for(const d of [-1,1]){
    box('metal',x+d*(radius-.01),y-.07,z,.065,.092,2*end,steel);
  }
}

// Both faces share one sheet. Adjacent strips keep the colour blocks
// legible at a distance without overlapping decals or invented text.
function endPanel({buf,lin},x,y,z,north,near){
  const face=buf('white',x,z),red='#913f3d',green='#548063',paper='#e6e1cd';
  const field=north?(near?red:'#7da9ac'):'#b3bc90';
  const strip=(h,H,c,a=-.57,b=.57)=>face.quad([x+a,y+h,z],[x+b,y+h,z],
    [x+b,y+H,z],[x+a,y+H,z],[0,0,1],uv,lin(c));
  const a=north?-.31:-.42,b=north?.17:.38,ink=north?'#c98e6a':green;
  strip(1.18,1.23,trim);
  strip(1.23,1.35,field);
  strip(1.35,1.82,field,-.57,a);
  strip(1.35,1.82,field,b,.57);
  strip(1.35,1.45,paper,a,b);
  strip(1.45,1.48,ink,a,b);
  strip(1.48,1.55,paper,a,b);
  strip(1.55,1.58,ink,a,b);
  strip(1.58,1.74,paper,a,b);
  strip(1.74,1.82,ink,a,b);
  strip(1.82,1.91,field);
  strip(1.91,2,steel);
  strip(2,2.22,near?green:red);
  strip(2.22,2.27,trim);
}

function shelter(W,x,z,north){
  const {ground,box,solid,cyl}=W;
  const y=ground(x,z)+.278;
  rolledRoof(W,x,y+2.38,z,1,1.94,.24,[-1.93,0,1.93],'#758b83');
  for(const d of [-1,1]){
    for(const k of [-1,1]){
      const X=x+d*.605,Z=z+k*1.67;
      cyl('metal',X,y-.18,Z,.04,2.69,steel,7);
      cyl('metal',X,y-.06,Z,.082,.16,trim,7);
    }
    const Z=z+d*1.67;
    box('metal',x,y+2.322,Z,1.95,.063,.067,steel);
    box('metal',x,y+1.16,Z,1.23,.047,.046,steel);
    endPanel(W,x,y,Z,north,d<0);
    solid(x,Z,1.29,.09);
  }
  // Rear slatted bench under the canopy.
  for(const k of [-1,1])box('metal',x+.37,y-.09,z+k*.97,.08,.55,.085,trim);
  for(const d of [.21,.35,.49])box('metal',x+d,y+.44,z,.127,.061,2.63,steel);
  solid(x+.35,z,.42,2.63);

  // A separate glazed notice case just beyond the southern frame. Only
  // paper shapes and colours are discernible at this distance.
  const X=x-.45,Z=z+2.86,Y=ground(X,Z)+.28;
  for(const d of [-1,1])cyl('metal',X,Y-.12,Z+d*.72,.046,2.12,steel,7);
  box('metal',X,Y+.77,Z,.108,1.18,1.52,steel);
  // West-facing case. A continuous silver lip shades the papers.
  const face=W.buf('white',X,Z);
  const sheet=(dx,u,v,w,h,c)=>{
    const p=(t,k)=>[X-dx,Y+v+k,Z+u+t];
    face.quad(p(-w/2,0),p(w/2,0),p(w/2,h),p(-w/2,h),[-1,0,0],uv,W.lin(c));
  };
  sheet(.06,0,.85,1.34,1.02,'#847461');
  if(north){
    sheet(.068,.23,1.51,.82,.29,'#afbdc9');
    sheet(.068,.48,1.08,.27,.41,'#c4cacc');
    sheet(.068,-.42,1.16,.32,.62,'#a4b282');
    for(let i=0;i<3;i++)sheet(.074,-.42,1.29+i*.118,.19,.052,'#476344');
  }else{
    sheet(.068,0,1.52,1.29,.25,'#d5d7cb');
    sheet(.068,-.47,.99,.29,.51,'#8d9f78');
    sheet(.074,-.47,1.31,.215,.07,'#466649');
  }
  box('metal',X-.047,Y+1.936,Z,.18,.037,1.58,steel);
  solid(X,Z,.118,1.52);
}

// Cream prefabricated booth beside Sixth Street. A corner faces the
// camera. The windowed door opens toward the garden on the south side.
function booth({box,ground,solid,buf,lin}){
  const x=-121.2,z=-87.52,y=ground(x,z)+.08,a=.53;
  const shell='#dfddc6',frame='#e9e9dc';
  box('plain',x,y-.23,z,1.36,.258,1.36,'#989383',a);
  box('white',x,y,z,1.27,2.42,1.27,shell,a);
  box('metal',x,y+2.4,z,1.43,.11,1.43,trim,a);
  box('white',x,y+2.48,z,1.46,.047,1.46,frame,a);
  const face=buf('white',x,z);
  for(let j=0;j<4;j++){
    const turn=a+j*Math.PI/2,S=Math.sin(turn),C=Math.cos(turn);
    const at=(u,v,h,w,t,l,col)=>box('white',x+u*C+v*S,y+h,z+v*C-u*S,w,t,l,col,turn);
    const sheet=(u,v,h,w,t,c)=>{
      const p=(d,k)=>[x+(u+d)*C+v*S,y+h+k,z+v*C-(u+d)*S];
      face.quad(p(-w/2,0),p(w/2,0),p(w/2,t),p(-w/2,t),[S,0,C],uv,lin(c));
    };
    if(!j){
      // Hinge at the east jamb. The upper opening in the door is clear.
      at(0,.648,.07,.94,2.1,.044,frame);
      sheet(0,.674,.07,.83,2.025,'#363631');
      const angle=a+1.32,X=x+.415*C+.676*S,Z=z+.676*C-.415*S;
      const leaf=(u,h,w,t)=>box('white',X-u*Math.cos(angle),y+h,Z+u*Math.sin(angle),w,t,.049,frame,angle);
      leaf(.415,.08,.83,.94);
      for(const u of [.044,.786])leaf(u,1.02,.088,.982);
      leaf(.415,2.002,.83,.09);
      box('metal',X-.748*Math.cos(angle),y+.918,Z+.748*Math.sin(angle),.037,.136,.104,steel,angle);
      solid(X-.415*Math.cos(angle),Z+.415*Math.sin(angle),.83,.049,angle);
      continue;
    }
    at(0,.643,.19,1.05,1.93,.04,frame);
    for(const h of [.236,.598]){
      sheet(0,.668,h,.96,.318,'#b8b69d');
      sheet(0,.672,h+.024,.916,.28,shell);
    }
    for(const d of [-1,1]){
      sheet(d*.243,.667,1.027,.455,1.014,'#7c817d');
      sheet(d*.243,.672,1.057,.408,.954,d<0?'#455258':'#273339');
    }
    at(0,.673,1.021,.034,1.059,.035,trim);
    at(0,.66,.949,1.03,.064,.098,frame);
    if(j===3){
      sheet(0,.644,2.168,.32,.163,'#a8473d');
      sheet(-.233,.679,1.38,.248,.373,'#cdc4b3');
      for(const h of [1.45,1.5,1.68])sheet(-.233,.683,h,.184,.021,'#8e7770');
    }
  }
  solid(x,z,1.29,1.29,a);
}

function seat(W,x,z){
  const y=W.ground(x,z);
  for(const d of [-1,1])
    W.box('plain',x,y-.17,z+d*.704,.42,.57,.219,'#877b67');
  W.box('plain',x,y+.4,z,.545,.087,2.1,'#c6b99f');
  W.solid(x,z,.545,2.1);
}

// Dark hooded bins. The one at 576 sits on the sloping approach.
function bin({ground,box,cyl,solid},x,z,lift){
  const y=ground(x,z)+lift;
  cyl('metal',x,y-.08,z,.178,.65,'#263739',8,.22);
  cyl('white',x,y+.57,z,.138,.146,'#141b20',8);
  cyl('metal',x,y+.714,z,.226,.129,'#263739',8,.15);
  box('white',x-.211,y+.187,z,.019,.228,.196,'#cfdbda');
  box('white',x-.224,y+.212,z,.01,.049,.173,'#315472');
  solid(x,z,.45,.45);
}

// Fan the roots of the existing street tree over the edge of the paving.
// The crossing remains clear to the south, at z −103.1.
function roots({buf,lin,ground}){
  const x=-120.9,z=-105.7,m=buf('plain',x,z);
  for(let i=0;i<7;i++){
    const a=i*.898+.14*Math.cos(2*i),c=Math.cos(a),s=Math.sin(a);
    const col=lin(i%2?'#574638':'#493a30');
    const row=(r,h,w)=>[-1,0,1].map(k=>{
      const X=x+c*r-s*w*k,Z=z+s*r+c*w*k;
      return [X,ground(X,Z)+(k?-.026:h),Z];
    });
    let last=row(.12,.92,.157);
    for(const ring of [row(.39,.56,.165),row(.67,.415,.123),
      row(1.08+.19*Math.cos(3*i),c<-.36?.23:-.04,.065)]){
      for(let j=0;j<2;j++){
        const f=j?.63:-.63;
        m.quad(last[j],last[j+1],ring[j+1],ring[j],[.38*c-s*f,.68,.38*s+c*f],uv,col);
      }
      last=ring;
    }
  }
}

function hedge(W){
  const rand=W.rng(576),row=clippedRows(W,rand);
  row([[-122.06,-461.4],[-122.06,-458.5],[-122.02,-455.5],[-121.8,-454.3]],'#dc6d8b',.97,.355);
  const leaves=W.buf('white',-122,-458),colors=['#a93657','#ce496b','#953b55'].map(W.lin);
  for(let j=0;j<48;j++){
    const z=-461.23+rand()*5.65,x=-122.06+Math.max(0,z+458.5)*.023;
    const y=W.ground(x,z)+.81+.19*rand();
    const p=(u,v,h)=>[x-u,y+h,z+v];
    leaves.quad(p(.19,0,-.05),p(.33,-.096,.01),p(.422,.05,.115),p(.31,.089,.015),
      [-.605,.796,0],uv,colors[j%3]);
  }
}

// The walk passes behind the Seventh Street bench, just beyond the
// standard pavement. The northern shelter uses the ramp at path 576.
const a=-121.52,b=-120.88,c=-100.25;
export function shelterLift(x,z){
  return x>=a&&x<=b&&Math.abs(z-c)<=3.2?.265:0;
}
function shelterPaving({ground,buf,lin}){
  const mesh=buf('pave',a,c),top=lin('#c2baad'),edge=lin('#90897e');
  const p=(x,z,h=.265)=>[x,ground(x,z)+h,z];
  for(let i=-4;i<4;i++){
    const z=c+.8*i,Z=z+.8;
    mesh.quad(p(a,z),p(a,Z),p(b,Z),p(b,z),[0,1,0],uv,top);
    mesh.quad(p(b,z),p(b,Z),p(b,Z,-.02),p(b,z,-.02),[1,0,0],uv,edge);
  }
  for(const s of [-1,1]){
    const z=c+s*3.2,x=s>0?a:b,X=s>0?b:a;
    mesh.quad(p(x,z),p(x,z,-.02),p(X,z,-.02),p(X,z),[0,0,s],uv,edge);
  }
}

export function luyiStops(W){
  shelterPaving(W);
  const [[x,z],[u,v]]=avenueStops;
  shelter(W,x,z,true);
  bin(W,-124.11,-460.85,.216);
  hedge(W);
  shelter(W,u,v,false);
  bin(W,-122.62,-96.13,.26);
  roots(W);
  seat(W,-120.78,-108.25);
  booth(W);
  // The other low slab bench stands behind the red hydrant on Sixth.
  cuiyiHydrant(W,-120.85,-74.86,-1);
  seat(W,-116.9,-72.6);
}
