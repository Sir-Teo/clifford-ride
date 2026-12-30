// 康怡居, south of 619. See docs/kangyi-pool.md.
import {clippedHedge} from './street-hedge.js';
import {IcosahedronGeometry} from './lib/three.module.min.js';

const basin=[[-206,497],[-198,498.5],[-190,497],[-181,497],[-180,503],
  [-187,508],[-192,513],[-199,511],[-204,504]];
const corners=[[-211.5,492.6],[-174.5,492.6],[-174.5,517.5],[-211.5,517.5]];
const ivory='#eeeade',uv=[[0,0],[1,0],[1,1],[0,1]];

// A pair of double-sided strips per run replaces two boxes per picket.
// The avenue side has iron bars on a pale sill between capped piers.
function rails({ground,box,walls,buf,lin},compact){
  for(const [i,[x,z]] of corners.entries()){
    const [X,Z]=corners[(i+1)%4],dx=X-x,dz=Z-z,len=Math.hypot(dx,dz);
    const iron=i===1,nx=dz/len,nz=-dx/len;
    const mesh=buf('plain',x,z),col=lin(iron?'#2c3331':ivory);
    const p=(d,h,o=0)=>{
      const a=x+d*dx/len,b=z+d*dz/len;
      return [a+nx*o,ground(a,b)+h,b+nz*o];
    };
    const strip=(a,b,h,H,o=0)=>mesh.quad(p(a,h,o),p(b,h,o),p(b,H,o),p(a,H,o),[nx,0,nz],uv,col);
    const count=Math.round(len/(iron?.21:.34)),pitch=len/count;
    for(let j=0;j<count;j++){
      const u=(j+.5)*pitch,w=iron?.016:.075;
      strip(u-w,u+w,iron?.19:-.065,iron?1.27:.93);
      if(!iron&&!compact)strip(u-.046,u+.046,.93,1);
    }
    // Split long rails on the east rise so they follow the post bases.
    // The level deck ends at -178. Only the final 3.5 m climbs.
    const num=iron?5:dx?2:1;
    const joint=j=>!iron&&j===1&&dx?Math.abs(-178-x):j*len/num;
    for(let j=0;j<num;j++){
      const a=joint(j),b=joint(j+1);
      for(const h of iron?[.33,1.19]:[.25,.7])strip(a,b,h,h+(iron?.046:.078),-.019);
      if(iron){
        const [u,y,v]=p((a+b)/2,0);
        box('plain',u,y-.12,v,.22,.36,b-a,ivory);
      }
    }
    if(iron)for(let j=0;j<=num;j++){
      const [u,y,v]=p(j*len/num,0);
      box('plain',u,y-.13,v,.29,1.54,.31,ivory);
      box('plain',u,y+1.41,v,.39,.064,.41,'#c4bba9');
      box('plain',u,y+1.474,v,.46,.075,.48,ivory);
    }
    walls.push([x,z,X,Z]);
  }
}

function shelter({ground,box,solid,buf,lin}){
  const x=-208.85,z=495.33,y=ground(x,z),h=y+2.73,roof=buf('tile',x,z);
  // Keep the villa tile pitch on the tapered hips. A square UV patch
  // would squeeze entire rows of tiles into the narrow top edge.
  const a=2.23/2.52,b=.09/2.52,v=Math.hypot(2.14,.81)/2.52;
  const courses=[[-a,0],[a,0],[b,v],[-b,v]];
  box('plain',x,y-.16,z,4.05,.256,4.26,'#ccb49a');
  box('plain',x,h-.13,z,4.46,.13,4.46,ivory);
  box('plain',x,h+.803,z,.185,.032,.185,'#bd755a');
  for(const s of [-1,1]){
    for(const t of [-1,1])box('plain',x+s*1.79,y+.084,z+t*1.87,.23,2.56,.23,ivory);
    for(const k of [0,1]){
      const p=(a,b,H)=>[x+(k?b:a),h+H,z+(k?a:b)];
      roof.quad(p(-2.23,2.23*s,0),p(2.23,2.23*s,0),p(.09,.09*s,.81),p(-.09,.09*s,.81),
        k?[.35*s,.937,0]:[0,.937,.35*s],courses,[.73,.61,.69]);
    }
  }
  box('plain',x,y+.09,z+1.22,3.61,2.52,1.3,ivory);
  // Small dark plaque immediately below the east eave. The upper
  // marks and lower stripe are visible but the wording is unresolved.
  const panel=buf('plain',x,z);
  function ink(u,w,H,d,base=false){
    const X=x+(base?1.816:1.825),p=(t,k)=>[X,y+k,z+t];
    panel.quad(p(u,H),p(u,H+d),p(u+w,H+d),p(u+w,H),[1,0,0],uv,lin(base?'#303536':ivory));
  }
  ink(.69,.91,1.96,.52,true);
  ink(.75,.79,2.09,.055);
  for(let i=0;i<4;i++)ink(.81+i*.18,.12,2.24,.098);
  solid(x,z+1.22,3.61,1.3);
}

// Keep the apron on the level shelf. The terrain starts to climb towards
// the avenue east of x=-178. The enclosed deck isn't a public shortcut.
export function kangyiPool(W,compact=false){
  const {patch,speck,pond,box,ground,solid,put,at,blob}=W;
  patch(-211,492.64,-178,517,compact?8:12,(g,w,h)=>{
    g.beginPath();g.roundRect(.3,.3,w-.6,h-.6,4.2);
    g.fillStyle='#d2ab93';g.fill();g.clip();
    g.strokeStyle='rgba(120,80,60,.35)';g.lineWidth=.05;
    g.beginPath();
    for(let i=0;i<w;i+=.8){g.moveTo(i,0);g.lineTo(i,h)}
    for(let i=0;i<h;i+=.8){g.moveTo(0,i);g.lineTo(w,i)}
    g.stroke();speck(g,w,h,compact?1600:5000,.05);
  });
  const y=pond(basin,{c:'#ddc6ae'}),stone=compact?new IcosahedronGeometry(1,0):null;
  for(let i=0;i<9;i++){
    const x=-196+i*1.1,z=497.4+Math.sin(i*2)*.35,scale=[.8,.5+.2*(i%3),.6],c=[.62,.47,.34];
    if(compact)put('plain',stone,at(x,y+.2,z,i,0,0,scale),c);
    else blob(x,y+.2,z,scale,c,i);
  }
  // The avenue views show low foliage inside the iron and another
  // planting strip behind the white chairs at the far end.
  clippedHedge(W,()=>-175.32,493,517,.87,.49,W.lin('#3e602f'));
  clippedHedge(W,()=>-209,498.3,515,.98,.71,W.lin('#52733a'));
  for(const z of [504.5,506.9,507.73,508.56]){
    const x=-207.5,g=ground(x,z);
    box('white',x,g+.385,z,.51,.051,.56,ivory);
    box('white',x-.242,g+.436,z,.049,.436,.56,ivory,0,0,.14);
    for(const t of [-.253,.253]){
      box('white',x,g+.608,z+t,.48,.047,.058,ivory);
      box('white',x+.187,g+.038,z+t,.047,.57,.048,ivory);
      box('white',x-.21,g+.038,z+t,.047,.347,.048,ivory);
    }
    solid(x,z,.6,.57);
  }
  shelter(W);
  rails(W,compact);
}
