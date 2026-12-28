// 半山会所 · uphill return. u runs west towards the blue display.
// See docs/crescent-club.md for the two May 2017 views.
import {yiyunPoint as pos} from './yiyun-parking.js';

const end=[-1044,544],length=Math.hypot(18,7);
const white='#e8e7df',tin='#babfbc',shade='#353d41',cream='#d1cfc6',teal='#1a3843';
const top=34.235,outer=1.783,near=1.15;
// Mate the new tiles exactly to the last row behind the shuttle shelter.
const local=([x,z])=>{
  const a=x-end[0],b=z-end[1];
  return [(-18*a+7*b)/length,(7*a+18*b)/length];
};
const [a,b]=[694.073,692.27].map(d=>local(pos(d,20.672)));
const limit=d=>a[0]+(b[0]-a[0])*(d-a[1])/(b[1]-a[1]);
// Level the lower end against the stair foot. Following the bare
// terrain would leave a 65 cm first riser at the utility end.
const support=(u,y)=>Math.max(.171,Math.min(33.626,33.499+.034*(15.2-u))-y);
export function returnLift(x,z,ground){
  if(z<545||z>554||x< -1058||x> -1043)return 0;
  const [u,d]=local([x,z]);
  return d>=a[1]&&d<=b[1]&&u>=near&&u<=limit(d)?support(u,ground(x,z)):0;
}

function apron({p,W}){
  const B=W.buf('pave',-1051,549),C=W.buf('plain',-1051,549);
  const point=(i,j,h)=>{
    const d=a[1]+(b[1]-a[1])*j/3;
    const u=near+(limit(d)-near)*i/30,[x,,z]=p(u,0,d),y=W.ground(x,z);
    return [x,y+(h??support(u,y)),z];
  };
  const face=(i,j,k,l)=>{
    const A=point(i,j),B=point(k,l);
    const x=B[0]-A[0],z=B[2]-A[2],L=Math.hypot(x,z);
    C.quad(A,B,point(k,l,-.13),point(i,j,-.13),[z/L,0,-x/L],
      [[0,0],[1,0],[1,1],[0,1]],[.241,.197,.162]);
  };
  for(let i=0;i<30;i++)for(let j=0;j<3;j++){
    const q=[point(i,j),point(i+1,j),point(i+1,j+1),point(i,j+1)];
    B.quad(...q,[0,1,0],q.map(([x,,z])=>[x*.643,z*.643]),[.522,.464,.417]);
    if(j===0)face(i+1,j,i,j);
    if(j===2)face(i,j+1,i+1,j+1);
    if(i===0)face(0,j,0,j+1);
  }
}

function stairs({slab,p,wall,W}){
  // The treads continue around both ends of the landing. Keep the
  // front line just inside the path on the uphill side of the shop.
  for(let i=0;i<5;i++){
    const y=top-i*.13,h=.643+i*.285,w=11.7+i*.52;
    slab(10.35,32.37,h/2,w,y-32.37,h,i%2?'#948477':'#9b8879');
    slab(10.35,y-.036,h,w+.018,.035,.036,'#c3b2a0');
    for(const s of [-1,1])slab(10.35+s*w/2,y-.036,h/2,.035,.035,h,'#c3b2a0');
  }
  wall(3.46,17.24,outer);
  for(const u of [3.46,17.24]){
    const [x,,z]=p(u,0,0),[X,,Z]=p(u,0,outer);
    W.walls.push([x,z,X,Z]);
  }
}

function recessedDoor({slab,L}){
  const c=14.26,w=1.93,l=c-w/2,r=c+w/2,roof=36.98,head=36.432;
  // Split the closing wall to leave an actual recess behind the soffit.
  for(const [u,v] of [[0,l],[r,L]])slab((u+v)/2,25.78,-.075,v-u,roof-25.78,.15,white);
  slab(c,head,-.494,w,roof-head,1.084,cream);
  slab(c,top-.098,-.49,w,.098,1.032,'#a59385');
  for(const s of [-1,1]){
    slab(c+s*(w/2+.047),top,-.473,.101,head-top,.971,cream);
    slab(c+.433*s,top,-.889,.852,2.05,.084,'#3b3935','foyer');
    slab(c+.433*s,top,-.83,.839,.227,.057,'#665d4f','metal');
    slab(c+.12*s,top+.786,-.764,.042,.513,.064,tin,'metal');
  }
  slab(c,top,-.982,w,head-top,.132,'#232422');
  for(const u of [c-.866,c,c+.866])slab(u,top,-.818,.052,2.113,.063,shade,'metal');
  for(const y of [.233,1.908,2.078])slab(c,top+y,-.817,1.795,.062,.077,shade,'metal');
  // Dark folded lip and narrow ribs under the canopy.
  slab(13.982,36.526,.682,5.76,.098,1.406,teal,'metal');
  slab(13.982,36.517,1.391,5.792,.167,.078,'#213842','metal');
  for(let i=0;i<7;i++)slab(11.13+.951*i,36.473,.682,.051,.071,1.39,shade,'metal');
  for(const s of [-1,1])slab(13.982+s*2.873,36.517,.702,.069,.167,1.405,teal,'metal');
}

function fittings({slab}){
  for(const [u,w] of [[17.78,1.371],[11.912,1.591],[6.312,1.726]]){
    slab(u,35.912,.042,w,.618,.086,'#403f39','foyer');
    for(const x of [u-w/2,u,u+w/2])slab(x,35.913,.109,.064,.621,.081,white,'metal');
    for(const h of [35.903,36.512])slab(u,h,.112,w+.11,.046,.103,white,'metal');
    for(const h of [36.096,36.318])slab(u,h,.119,w,.024,.036,tin,'metal');
  }
  // A second, flush utility door beside the vertical rainwater pipe.
  slab(9.119,top,.062,1.094,1.988,.093,shade);
  slab(9.119,top+.018,.125,.992,1.897,.054,cream);
  slab(9.119,top+.708,.158,.989,.032,.025,tin);
  slab(9.526,top+.802,.188,.048,.176,.089,shade,'metal');
  for(const u of [10.276,1.269]){
    slab(u,32.36,.114,.144,4.3,.172,'#d8d6ce');
    for(const h of [34.81,36.19])slab(u,h,.141,.178,.057,.179,tin,'metal');
  }
  for(const u of [18.862,9.85,1.972]){
    slab(u,35.965,.117,.122,.188,.253,shade,'metal');
    slab(u,35.96,.259,.103,.149,.078,'#e9d9a1','white');
    slab(u,36.11,.253,.184,.06,.181,shade,'metal');
    slab(u,36.166,.253,.106,.054,.09,shade,'metal');
  }
}

// The paired grilles beside the small door share a narrow steel frame.
// Supports stand on the landing, behind the front stair nosing.
function grilles({W,p,slab}){
  const B=W.buf('metal',-1049,546),centre=5.682,uv=[[0,0],[0,1],[1,1],[1,0]];
  const [x,,z]=p(0,0,1),n=[x-end[0],0,z-end[1]];
  for(const u of [centre-.96,centre,centre+.96])slab(u,top,.487,.042,1.493,.051,shade,'metal');
  for(let i=0;i<3;i++){
    const y=top+.048+i*.487;
    slab(centre,y-.044,.29,1.99,.047,.513,shade,'metal');
    for(const s of [-1,1]){
      const u=centre+s*.48;
      slab(u,y,.26,.891,.424,.334,'#cccac2','metal');
      for(const [r,h,c] of [[.187,.435,'#444746'],[.062,.448,tin]]){
        const q=j=>p(u+.134+r*Math.cos(j*Math.PI/7),y+.21+r*Math.sin(j*Math.PI/7),h);
        for(let j=0;j<14;j+=2)B.quad(p(u+.134,y+.21,h),q(j+2),q(j+1),q(j),n,uv,W.lin(c));
      }
      for(let j=-2;j<=2;j++)slab(u+.134,y+.197+j*.064,.46,.38,.016,.016,tin,'metal');
      slab(u-.277,y+.237,.439,.124,.04,.016,'#686c6a','metal');
    }
  }
}

function cornerPalms({W,p,wall}){
  const B=W.buf('plain',-1062,551),uv=[[0,0],[1,0],[1,1],[0,1]];
  const colors=['#3d652e','#4a8730','#628c3c','#8ba44a'].map(c=>W.lin(c));
  for(const [u,d,h] of [[19.72,.69,1.493],[20.254,.483,1.126],[18.872,.76,.948],
    [19.36,.863,.691],[20.74,.362,.658],[18.36,.457,1.196],[19.97,.148,1.278]]){
    const [x,,z]=p(u,0,d),y=W.ground(x,z);
    W.cyl('plain',x,y-.081,z,.117,h+.088,'#766341',8,.066);
    for(let i=0;i<13;i++){
      const a=u*3+i*2.4,c=Math.cos(a),s=Math.sin(a),t=i/13;
      const L=(1.183-.71*t)*h;
      const leaf=(r,v=0,k=0)=>[x+L*r*c-v*s,y+h*(1+(.71+.64*t)*r-(.96-.59*t)*r*r)+k,z+L*r*s+v*c];
      const blade=(q,col)=>{
        const n=[c*.572,.821,s*.572];
        B.quad(...q,n,uv,col);
        B.quad(...q.reverse(),n.map(t=>-t),uv,col);
      };
      const col=colors[(i+Math.round(u))%4];
      for(let k=0;k<8;k++){
        const r=k/8,f=r+.125,w=.185*Math.sin(Math.PI*(r+.041));
        blade([leaf(r,-.019),leaf(f,-.012),leaf(f,.012),leaf(r,.019)],col);
        for(const side of [-1,1]){
          blade([leaf(r),leaf(r+.109),leaf(r+.211,side*w,-w*.517),leaf(r+.163,side*w,-w*.492)],col);
        }
      }
    }
  }
  for(let i=0;i<10;i++){
    const [x,,z]=p(17.857+.387*i,0,i%2?.464:.876);
    W.cyl('hedge',x,W.ground(x,z)-.061,z,.432,.612+.069*Math.sin(i),'#85a54c',7,.318);
  }
  wall(17.586,21.62,1.144);
}

export function uphillEntrance(f){
  apron(f);
  stairs(f);
  recessedDoor(f);
  fittings(f);
  grilles(f);
  cornerPalms(f);
}
