// Eastern service lane, No. 2. The two drives in the November 2019
// panorama sit below the fourth and sixth glazed bays. The mapped
// outline remains the back of the recess, including its collision wall.
import {hospitalLink} from './hospital-link.js';
import {roadProfile,inlet} from './road-wear.js';
import {at,roadCell} from './road-surface.js';
import {wallSeed} from './architecture.js';
const pitch=8.6;
export const eastDrives=[3.5,5.5].map(i=>-648-i*pitch);
export const atEastDrive=(x,z,r=3.55)=>x< -183.1&&x> -191.4&&eastDrives.some(a=>Math.abs(a-z)<r);
const white='#faf9f6',cream='#e1ded7',dark='#212931',bronze='#404544',shade='#afa99f';
const uv=[[0,0],[1,0],[1,1],[0,1]];
const wardUV=[[18,846],[114,846],[114,970],[18,970]].map(([u,v])=>[u/1024,v/1024]);

function elevation(W,t,i){
  const {p,lo,top,floors,podium}=t;
  const [x,z]=p[i],[X,Z]=p[(i+1)%p.length],L=Math.hypot(X-x,Z-z);
  const dx=(X-x)/L,dz=(Z-z)/L,n=[-dz,0,dx],yaw=Math.atan2(-dz,dx);
  const P=(s,y,d)=>[x+s*dx-d*dz,y,z+s*dz+d*dx];
  const box=(s,y,d,w,h,b,c)=>W.box('plain',...P(s,y,d),w,h,b,c,yaw);
  const stone=W.buf('plain',x,z),glass=W.buf('clinicTransom',x,z),ward=W.buf('hosp',x,z);
  const quad=(a,b,y,Y,d,c,m=stone,coords=uv,seed,fade)=>m.quad(P(a,y,d),P(b,y,d),P(b,Y,d),P(a,Y,d),
    n,coords,typeof c==='string'?W.lin(c):c,seed,fade);
  const H=(top-lo-1)/floors,belt=lo+podium*H,upper=belt+2*H;
  const east=i===19,west=i===9,bays=east||west?6:i===17?1:2,span=east||west?pitch:L/bays;
  const sill=lo+5.98,spring=belt-3.16,rail=lo+16.17;
  const bottom=Math.min(W.ground(x,z),W.ground(X,Z))-1;
  // White brick over the granite base, with a shaded strip under the
  // projecting cornice. The short return south of the wing steps back.
  box(L/2,bottom,.083,L,top-bottom,.212,white);
  quad(0,L,bottom,lo+1.4,.21,dark);
  for(const [y,w] of [[belt,.99],[upper,.78],[top-H*2,.68],[top-.88,1.06]]){
    quad(0,L,y-1.4,y-.25,.218,white,stone,uv,undefined,[1,1,.56,.56]);
    box(L/2,y-.39,.42,L+.7,.18,w,shade);
    box(L/2,y-.21,.48,L+.95,.34,w+.13,white);
    box(L/2,y+.13,.49,L+1.14,.17,w+.37,cream);
  }
  const red='#b15341';
  // A pitched red skirt with a pale fascia wraps the six-floor podium.
  const tile=(s,y,d)=>P(s,y+belt,d);
  stone.quad(tile(-1,.29,1.31),tile(L+1,.29,1.31),tile(L,.99,.19),tile(0,.99,.19),
    [-dz*.53,.848,dx*.53],[[0,0],[L/2,0],[L/2,1],[0,1]],W.lin(red));
  box(L/2,belt+.21,1.26,L+2,.16,.15,'#974638');
  const ribs=Math.round(L/.29);
  for(let j=0;j<ribs;j++){
    const s=(j+.5)*L/ribs,a=s+(s/L*2-1),v=j%3;
    stone.quad(tile(a-.046,.305,1.312),tile(a+.046,.305,1.312),tile(s+.046,1,.192),tile(s-.046,1,.192),
      [-dz*.53,.848,dx*.53],uv,W.lin(['#d78c73','#c96c52','#dc8e72'][v]));
  }

  function arcade(s,r){
    const a=s-r,b=s+r;
    const pane=(y,Y,c)=>quad(a,b,y,Y,.258,c,glass);
    pane(lo+1.54,sill-1.29,[.49,.67,.97]);
    pane(sill,rail,[.47,.59,.98]);
    pane(rail,spring,[.54,.66,1.07]);
    // Pale vertical blinds behind the top panes. Leave some bays open
    // and shade each fold independently under the lintel.
    if((s|0)%4!==1){
      const count=W.compact?11:21;
      for(let k=0;k<count;k++){
        const u=a+(k+.5)*2*r/count;
        quad(u-r*.32/count,u+r*.32/count,rail-2.34,rail-.19,.286,'#8195a0',stone,uv,undefined,[.74,.74,.32,.32]);
      }
    }
    // The fanlight continues the jumbo panes across the upper transom.
    const segments=W.compact?8:14;
    for(let k=0;k<segments;k++){
      const u=-1+k*2/segments,v=u+2/segments;
      const A=spring+1.58*Math.sqrt(Math.max(0,1-u*u)),B=spring+1.58*Math.sqrt(Math.max(0,1-v*v));
      const l=s+r*u,h=s+r*v;
      glass.quad(P(l,spring,.258),P(h,spring,.258),P(h,B,.258),P(l,A,.258),n,
        [[(u+1)/2,.62],[(v+1)/2,.62],[(v+1)/2,.62+.2*(B-spring)],[(u+1)/2,.62+.2*(A-spring)]],[.52,.63,.99]);
      stone.quad(P(l,A-.075,.31),P(h,B-.075,.31),P(h,B+.08,.31),P(l,A+.08,.31),n,uv,W.lin(dark));
    }
    for(const u of [-1,-.67,0,.67,1]){
      const f=s+u*r,h=spring+1.58*Math.sqrt(1-u*u);
      quad(f-.064,f+.064,sill,h,.322,dark);
      quad(f-.064,f+.064,lo+1.54,sill-1.29,.32,dark);
    }
    for(const y of [lo+2.64,sill,sill+.86,sill+3.23,sill+4.23,sill+5.23,sill+6.04,rail,rail+1.34,spring])
      quad(a,b,y-.061,y+.061,.33,dark);
    box(s,sill-.18,.33,2*r+.09,.16,.39,cream);
    box(s,rail-.14,.35,2*r+.18,.29,.4,white);
  }

  function service(s,j,r){
    const portal=east&&(j===3||j===5);
    const l=s-r,b=s+r;
    if(portal){
      // Openwork threshold and a dark return over the mouths, masked
      // behind the kerb. There is no surveyed route inside the building.
      const ceiling=lo+1.15;
      quad(l,b,bottom,ceiling,.226,'#090d11');
      for(const side of [-1,1]){
        const u=s+side*(r+.14);
        box(u,bottom,.68,.42,ceiling-bottom,1.05,'#b4b3ae');
        box(u,bottom,.36,.48,ceiling-bottom,.42,bronze);
        quad(u-.198,u+.198,bottom,ceiling,1.22,cream,stone,uv,undefined,[.43,.43,.74,.74]);
      }
      box(s,ceiling,.61,2*r+.81,.57,1.25,dark);
      box(s,ceiling-.14,.77,2*r-.14,.14,.99,'#171b1d');
      for(const side of [-1,1])
        quad(s+side*1.5-.49,s+side*1.5+.49,ceiling-.39,ceiling-.34,.25,[.37,.38,.34],W.buf('clinicLight',x,z));
      const [X,,Z]=P(s,0,.56);
      W.solid(X,Z,2*r+.81,1.15,yaw);
    }else{
      quad(l,b,bottom,lo+.91,.23,'#141d22');
      for(let k=0;k<(W.compact?8:14);k++){
        const y=lo+.73-k*.198;
        quad(l,b,y,y+.07,.26,bronze);
      }
      box(s,lo+.9,.33,2*r,.54,.31,dark);
    }
  }

  for(let j=0;j<bays;j++){
    const s=west?L-span*(j+.5):span*(j+.5),r=span*.354;
    arcade(s,r);
    service(s,j,r);
    // The visible stacks are *pairs* of horizontally proportioned
    // windows, divided by a slim spine between much wider piers.
    for(let f=podium;f<floors;f++){
      const y=lo+f*H+(f===podium?1.09:.54),h=f===floors-1?2.02:H-1.19;
      const width=span*.344;
      for(const side of [-1,1]){
        const a=s+side*span*.193-width/2;
        quad(a,a+width,y,y+h,.251,[.76,.85,.97],ward,wardUV,wallSeed(919,i*72+j*2+(side>0),f));
        quad(a,a+width,y+h-.22,y+h,.269,bronze);
      }
    }
  }
  for(let j=0;j<=bays;j++){
    const s=Math.min(L-.57,Math.max(.57,west?L-j*span:j*span));
    box(s,lo+1.36,.36,1.12,belt-lo-1.63,.49,white);
    for(const y of [rail-.24,rail+.18]){
      box(s,y,.44,1.37,.14,.68,cream);
      box(s,y+.14,.45,1.47,.084,.74,white);
    }
    box(s,belt+.98,.31,.81,top-belt-2,.36,white);
    for(const side of [-1,1])quad(s+side*.47-.042,s+side*.47+.042,belt+.97,top-.95,.404,cream);
  }
  if(east||west){
    const seam=west?L-span*bays-3.04:span*bays+3.04;
    for(let k=0;k<floors;k++){
      const y=lo+k*H;
      quad(seam-.87,seam+.87,y,y+H,.306,[.45,.69,.8],glass);
      quad(seam-.87,seam+.87,y,y+.18,.314,dark);
    }
    for(const d of [-.95,.95])box(seam+d,lo,.306,.16,top-lo-.8,.19,cream);
    box(west?.61:L-.61,lo+1.46,.37,1.16,top-lo-1.85,.49,white);
  }
}

// Slightly flared driveway aprons interrupt the clipped planting. Keep
// local heights attached to the terrain along the side lane's 4 m rise.
function access(W){
  const {ground,lin}=W,road=W.buf('road',-188,-680),stone=W.buf('kerb',-188,-680);
  const P=(x,z,d=.093)=>[x,ground(x,z)+d,z];
  const up=[0,1,0],black=lin('#36383a'),yellow=lin('#e8b63c'),seed=roadProfile({w:6.6},0,true);
  for(const Z of eastDrives){
    const side=x=>3.06+.63*Math.max(0,(x+185)/1.5)**2;
    const y=x=>x> -184.3?.104:.093;
    const part=(x,z,h=0)=>P(x,z,y(x)+h);
    const a=-191.22,N=12;
    const scale=i=>a+(-183.54-a)*i/N;
    const light=x=>.38+.55*Math.min(1,Math.abs(x-a)/3.48);
    for(let j=0;j<N;j++){
      const x=scale(j),X=scale(j+1);
      for(let k=-2;k<2;k++){
        const z=(x,k)=>Z+side(x)*k/2;
        const p=[part(x,z(x,k)),part(x,z(x,k+1)),part(X,z(X,k+1)),part(X,z(X,k))];
        road.quad(...p,up,p.map(([x,,z])=>[z-Z,x-a]),[.83,.81,.78],seed,[light(x),light(x),light(X),light(X)]);
      }
      if(j===N-1)continue;
      for(const sign of [-1,1]){
        const p=(x,d,h)=>part(x,Z+sign*(side(x)+d),h),c=j%2?black:yellow;
        stone.quad(p(x,0,.003),p(X,0,.003),p(X,0,.14),p(x,0,.14),[0,0,-sign],uv,c);
        stone.quad(p(x,0,.14),p(X,0,.14),p(X,.16,.14),p(x,.16,.14),up,uv,c);
        stone.quad(p(x,.16,-.14),p(X,.16,-.14),p(X,.16,.14),p(x,.16,.14),[0,0,sign],uv,c);
      }
    }
    // Narrow drain over the mouth set into the broom-finished concrete.
    const g=Z-2.98;
    stone.quad(P(-185.72,g,.104),P(-185.72,g+5.96,.104),P(-185.44,g+5.96,.104),P(-185.44,g,.104),up,uv,black);
    for(let k=0;k<48;k++){
      const z=g+.123*k;
      stone.quad(P(-185.69,z,.113),P(-185.69,z+.052,.113),P(-185.47,z+.052,.113),P(-185.47,z,.113),up,uv,lin('#858784'));
    }
  }
  for(const [z,end] of [[-715,-699],[-691.48,-681.93],[-674.26,-650]]){
    const x=-189.45,N=Math.ceil((end-z)/2.08),dz=(end-z)/N;
    for(let i=0;i<N;i++){
      const h=z+(i+.5)*dz;
      W.box('hedge',x,ground(x,h)-.21,h,1.44,1.16,dz+.04,[.47,.66,.33]);
      W.box('hedge',x+1.01,ground(x+1,h)-.17,h,.6,.49,dz+.04,[.88,1.01,.37]);
    }
  }
}

export function hospitalConnection(W,tower){
  elevation(W,tower,9);
  hospitalLink(W,tower);
}

// The November 2019 cameras follow the yellow and black east edge
// between the two bends. Leave the western parking noses and garage
// aprons open. Keep the markings on the road's own cross-slope.
function serviceLane({roads,ground,buf,lin,compact,broadRibbon}){
  const r=roads[610],half=r.w/2;
  const edge=buf('kerb',-181,-680),iron=buf('iron',-181,-680);
  const up=[0,1,0],white=lin('#e8e7da'),black=lin('#323433'),gold=lin('#dfa829');
  const point=(d,v)=>{const [x,z,tx,tz]=at(r,d);return [x-v*tz,z+v*tx]};
  const P=(d,v,h)=>{const [x,z]=point(d,v);return [x,ground(x,z)+h,z]};
  for(let i=0;i<76;i++){
    const a=131+i*1.08,b=a+1.08,c=i%2?black:gold;
    const v=half-.036,w=half+.206;
    edge.quad(P(a,v,.107),P(b,v,.107),P(b,v,.269),P(a,v,.269),[-1,0,0],uv,c);
    edge.quad(P(a,v,.269),P(b,v,.269),P(b,w,.269),P(a,w,.269),up,uv,c);
    edge.quad(P(a,w,-.018),P(b,w,-.018),P(b,w,.269),P(a,w,.269),[1,0,0],uv,c);
  }
  const tint=[1,1,1],wide=broadRibbon(r,compact);
  for(let d=132;d<=210;d+=3){
    const cell=roadCell((u,v)=>point(d+1.5+u,v),r.w,ground,wide);
    const q=(x,y)=>cell(x,y,.144);
    if(d>=165&&d%6===0)
      edge.quad(q(-.86,-.07),q(.86,-.07),q(.86,.07),q(-.86,.07),up,uv,white);
    if(d===174||d===204){
      const s=d===174?1:-1,p=(u,v)=>q(s*u,s*(1.37+v));
      edge.quad(p(-1.4,-.09),p(.45,-.09),p(.45,.09),p(-1.4,.09),up,uv,white);
      edge.quad(p(.42,-.36),p(1.39,-.012),p(1.39,.012),p(.42,.36),up,uv,white);
    }
    if([135,144,156,168,192,201].includes(d)){
      const v=d%2?.71:-.82;
      iron.quad(q(-.37,v-.37),q(.37,v-.37),q(.37,v+.37),q(-.37,v+.37),up,uv,tint);
    }
    if([135,147,162,195,207].includes(d))edge.quad(q(-.425,2.15),q(.425,2.15),
      q(.425,2.7),q(-.425,2.7),up,[[-.425,-.275],[.425,-.275],[.425,.275],[-.425,.275]],tint,inlet);
  }
}

export function hospitalAvenue(W,tower){
  serviceLane(W);
  access(W);
  median(W);
  for(const i of [16,17,18,19])elevation(W,tower,i);
}

// December 2022 panorama and orthophoto. The two southern beds carry
// the low red foliage under a row of palms. The two near the north
// intersection have smaller trees. Leave each break open to the street.
const beds=[[-665.7,-645.3,4],[-763.2,-676.5,15],[-833.3,-782.5,8],[-872,-856,3]];
const centre=z=>-144.33+(z+771)*-.004;
function median(W){
  const hedge=W.buf('hedge',-144,-742);
  const c=[.82,.99,.62],up=[0,1,0];
  for(const [a,b] of beds){
    const N=Math.ceil((b-a)/1.68),dz=(b-a)/N;
    const P=(k,u,h)=>{
      const z=a+dz*k,x=centre(z)+u;
      return [x,W.ground(x,z)+h,z];
    };
    const layer=(l,r,y,Y)=>{
      // Several successive samples often lie on a single terrain plane.
      // Merge only where both longitudinal slopes and the crossfall
      // agree. UVs still run by station, including over tile boundaries.
      const rows=Array.from({length:N+1},(_,k)=>[P(k,l,y),P(k,r,y),P(k,l,Y),P(k,r,Y)]);
      let start=0;
      for(let k=1;k<=N;k++){
        const a=rows[start],b=rows[k];
        if(k<N){
          const slope=(b[0][1]-a[0][1])/(k-start),next=rows[k+1];
          if(Math.abs(b[1][1]-a[1][1]-slope*(k-start))<1e-8&&
            Math.abs(next[0][1]-b[0][1]-slope)<1e-8&&
            Math.abs(next[1][1]-b[1][1]-slope)<1e-8)continue;
        }
        const d=start*dz*.72,D=k*dz*.72;
        const uv=[[d,0],[D,0],[D,.7],[d,.7]];
        for(let j=0;j<2;j++)hedge.quad(a[j],b[j],b[j+2],a[j+2],[j?1:-1,0,0],uv,c,undefined,[.36,.36,.93,.93]);
        hedge.quad(a[2],b[2],b[3],a[3],up,
          [[d,0],[D,0],[D,(r-l)*.72],[d,(r-l)*.72]],c);
        start=k;
      }
      for(const k of [0,N])hedge.quad(P(k,l,y),P(k,r,y),P(k,r,Y),P(k,l,Y),[0,0,k===0?-1:1],uv,c);
    };
    layer(-1.91,1.91,-.17,.59);
    if(a> -780)layer(-1.18,1.18,.54,.81);
  }
}

// Keep the outer rows and original lamp positions. Reuse the closest
// existing instances in the middle, leaving the crossing and curb walk
// free. Both sidewalk centre lines remain at least 1 m off the hedge.
export function avenuePlants(items){
  const trees=[],shrubs=[];
  for(const t of items){
    if(t.k>2||t.z< -873.9||t.z> -640.2)continue;
    if(Math.abs(t.x-centre(t.z))<3.19){
      (t.k===2?shrubs:trees).push(t);
    }else if(t.k===0&&t.x> -163&&t.x< -160&&t.z> -753){
      // The taller trees stand on the hospital side of the verge.
      t.x-=3.2+.9*Math.cos(t.z);
      t.s=.49+.12*Math.sin(t.z*2.6);
    }else if(t.k===0&&t.x> -190&&t.x< -184&&t.z> -718&&t.z< -648){
      t.s=.48;t.x=-187.16;
    }
  }
  let m=0;
  for(const [a,b,count] of beds){
    for(let k=0;k<count;k++){
      const t=trees[m++];
      if(!t)break;
      t.z=a+(b-a)*(k+.5)/count;
      t.x=centre(t.z)+.21*Math.sin(k);
      if(a> -780){
        t.k=1;t.s=.82+.09*Math.cos(k*1.6);t.horizonEntry=true;
      }else{
        t.s=.55+.13*Math.cos(k*3.6);
      }
    }
  }
  // Flank the east drive with small rounded trees. Continue the
  // remaining crowns behind the eastern pavement in the forest strip.
  const verge=[-653.8,-661,-669.9,-683.7,-704.9];
  for(let i=m;i<trees.length;i++){
    const t=trees[i],j=i-m;
    if(j<verge.length){
      t.x=-187.29;t.z=verge[j];t.s=.448+.032*Math.cos(j);
    }else{
      t.x=-123.66+2.1*Math.sin(j*2.4);t.z=-648-148*(j-verge.length+.5)/(trees.length-m-verge.length);
      t.s=.75+.23*Math.cos(j*1.4);
    }
  }
  for(let i=0;i<shrubs.length;i++){
    const t=shrubs[i],d=(i+.5)*107.1/shrubs.length;
    t.z=d<20.4?-645.3-d:-676.5-(d-20.4);
    t.x=centre(t.z)+.76*Math.sin(i*2.46);
    t.c=[3.33+1.44*Math.sin(i),.19,.53];
    t.lift=.69;t.s=.79+.13*Math.sin(i*2.33);
  }
}
