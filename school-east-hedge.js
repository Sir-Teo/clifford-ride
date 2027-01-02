// Railings, clipped figs and low shrubs along the school side of 福荫路.
// Baidu drive, 2 May 2017. See docs/school-back-north.md.
import {railings,backGate} from './school-east-plan.js';
import {clippedHedge} from './street-hedge.js';
import {yardLevel} from './school-bar-yard.js';

const stone='#d9d7cf',cap='#c9c6bb',iron='#20292a',uv=[[0,0],[1,0],[1,1],[0,1]];

// Pier in grey-white tile with a flat flared cap and a round boss.
export function streetPier({box,buf,ground,lin},x,z,h=2.02,w=.42,body=true){
  const y=ground(x,z);
  if(body)box('white',x,y-.2,z,w,h+.2,w,stone);
  box('plain',x,y+h,z,w+.1,.06,w+.1,cap);
  box('plain',x,y+h+.06,z,w+.3,.085,w+.3,'#dcdad1');
  const u=x+w/2+.012,c=y+h-.38;
  for(const [r,t,col] of [[.135,0,'#77776f'],[.1,.008,'#a3a296']]){
    const p=k=>[u+t,c+r*Math.sin((k+.5)*Math.PI/4),z-r*Math.cos((k+.5)*Math.PI/4)];
    for(const q of [[3,2,1,0],[4,3,0,7],[4,7,6,5]])
      buf('metal',x,z).quad(...q.map(p),[1,0,0],uv,lin(col));
  }
}

// A panel between two piers, on a low plinth. The top band carries a
// short lattice between its rails.
function panel(W,x,a,b){
  const {buf,ground,lin}=W;
  const y=ground(x,a),Y=ground(x,b),at=v=>y+(Y-y)*(v-a)/(b-a),B=buf('metal',x,(a+b)/2),c=lin(iron);
  const bar=(l,r,h,H,col=c)=>B.quad([x,at(l)+h,l],[x,at(r)+h,r],[x,at(r)+H,r],[x,at(l)+H,l],[-1,0,0],uv,col);
  bar(a,b,-.2,.3,lin('#b9b7ac'));
  for(const h of [.36,1.5,1.74])bar(a,b,h,h+.05);
  const n=Math.round((b-a)/.15);
  for(let i=1;i<n;i++){const v=a+(b-a)*i/n;bar(v-.013,v+.013,.36,1.74)}
  fenceBand(W,x,a,b,at,1.55,1.74,n/2);
  fenceCoil(W,x,a-.21,b+.21,v=>at(v)+2.44);
}

// Square openings between the top rails, each with a four-petalled
// flower. Spirit Week 2023, and behind the exercise yard.
export function fenceBand(W,x,a,b,at,h,H,count){
  const n=Math.max(1,Math.round(count)),d=(b-a)/n,B=W.buf('metal',x,(a+b)/2),c=W.lin(iron);
  const r=Math.min(d,H-h)/2,m=(h+H)/2,t=.011;
  for(let i=0;i<n;i++){
    const v=a+(i+.5)*d,y=at(v)+m;
    const q=(pts)=>B.quad(...pts.map(([u,w])=>[x,y+w,v+u]),[-1,0,0],uv,c);
    for(const [s,k] of [[1,1],[1,-1],[-1,-1],[-1,1]]){
      // One leaf out to each corner.
      q([[.1*r*s,0],[.62*r*s,.3*r*k],[r*s,r*k],[.3*r*s,.62*r*k]]);
    }
    q([[-d/2-t,-r],[-d/2+t,-r],[-d/2+t,r],[-d/2-t,r]]);
  }
}
// Spiral wire over the railings, seen along this street side in the
// school's pictures. It shares the strip used on the garden walls.
export function fenceCoil({buf,box,mats,lin},x,a,b,at){
  if(!mats?.gardenCoil)return;
  const C=buf('gardenCoil',x,(a+b)/2),n=8,r=.19,t=(b-a)*4.6;
  for(let j=0;j<n;j++){
    const p=(k,z)=>[x+r*Math.cos(k),at(z)+r*Math.sin(k),z],k=j*2*Math.PI/n,K=k+2*Math.PI/n;
    C.quad(p(k,a),p(k,b),p(K,b),p(K,a),[Math.cos((k+K)/2),Math.sin((k+K)/2),0],
      [[0,j/n],[t,j/n],[t,(j+1)/n],[0,(j+1)/n]],[.82,.83,.82]);
  }
  const B=buf('metal',x,a),c=lin('#8d9192');
  for(const h of [-r,r])B.quad([x,at(a)+h-.004,a],[x,at(b)+h-.004,b],[x,at(b)+h+.004,b],[x,at(a)+h+.004,a],[-1,0,0],uv,c);
}

// One clipped block. Every face is a small grid with its corners pulled
// in and its leaves pushed in and out, so no edge runs dead straight.
function figBlock({buf,ground},x,z0,z1,w,lo,hi,col,seed){
  const B=buf('hedge',x,(z0+z1)/2),n=4,d=z1-z0,h=hi-lo,y=ground(x,(z0+z1)/2)+lo;
  const noise=(a,b,c)=>{const v=Math.sin(a*12.99+b*78.23+c*37.72+seed*9.13)*43758.5;return v-Math.floor(v)-.5};
  const place=(u,v,t)=>{
    const e=Math.max(0,Math.abs(u)-.72)+Math.max(0,Math.abs(v)-.72)+Math.max(0,Math.abs(t)-.72);
    const k=(e>.3?.90:1)+.085*noise(u*2,v*2,t*2);
    return [x+u*w/2*k,y+h/2+v*h/2*k+.05*noise(t,u,v),(z0+z1)/2+t*d/2*(.97+.05*noise(v,t,u))];
  };
  const face=(fn,nn,cols)=>{
    for(let i=0;i<cols;i++)for(let j=0;j<n;j++){
      const g=(a,b)=>[a/cols*2-1,b/n*2-1];
      const q=[g(i,j),g(i+1,j),g(i+1,j+1),g(i,j+1)],P=q.map(([a,b])=>place(...fn(a,b)));
      const k=.24*noise(i+nn[0]*3,j+nn[2]*5,nn[1]),m=[nn[0]+(nn[0]?0:k),nn[1]+.22+(nn[1]?0:k),nn[2]+(nn[2]?0:k)],l=Math.hypot(...m);
      const shade=q.map(([a,b])=>{const v=fn(a,b)[1];return .36+.30*(v+1)+.09*noise(a*5,b*5,nn[0])});
      B.quad(...P,m.map(v=>v/l),q.map(([a,b])=>[a*.9+seed%3,b*.8]),col,undefined,shade);
    }
  };
  face((a,b)=>[1,b,-a],[1,0,0],4);face((a,b)=>[-1,b,a],[-1,0,0],3);
  face((a,b)=>[a,b,1],[0,0,1],2);face((a,b)=>[-a,b,-1],[0,0,-1],2);
  face((a,b)=>[a,1,-b],[0,1,0],2);
}

// Separate fig blocks over a continuous low band. Widths vary a little,
// and here and there a stem shows below the clipped foliage.
export function figScreen(W,x,a,b,seed=0){
  const {box,ground}=W;
  const wave=(i,k)=>Math.sin(i*k+seed);
  let i=0;
  for(let z=a+.25;z<b-1.1;i++){
    const w=Math.min(b-z,1.86+.24*wave(i,2.3)),top=2.52+.13*wave(i,1.7),light=.84+.14*wave(i,3.1);
    figBlock(W,x,z,z+w,1.06+.09*wave(i,4.1),.92+.1*wave(i,5.3),top,[1.28*light,1.34*light,.66*light],i+seed*7);
    for(const s of [.28,.7])box('plain',x+.05*wave(i,7),ground(x,z)-.1,z+w*s,.065,1.25,.065,'#6a5b47');
    z+=w+.34+.16*(1+wave(i,2.9));
  }
  for(let z=a;z<b-.2;z+=7.2){
    const e=Math.min(b,z+7.2);
    clippedHedge(W,()=>x+.66,z,e,.98,.72+.07*Math.sin(z),[.55,.78,.46]);
  }
}

// Double leaf at the end of the old garden path. Chained shut in 2017.
function gate(W){
  const {box,buf,ground,lin}=W,{n,s}=backGate,x=railings.x,m=(n+s)/2,c=lin(iron);
  const y=ground(x,m)+.05,B=buf('metal',x,m);
  const bar=(l,r,h,H)=>B.quad([x,y+h,l],[x,y+h,r],[x,y+H,r],[x,y+H,l],[-1,0,0],uv,c);
  for(const h of [.07,.82,1.66,1.86])bar(n+.24,s-.24,h,h+.05);
  for(let i=0;i<=17;i++){const v=n+.25+(s-n-.5)*i/17;bar(v-.013,v+.013,.07,1.88)}
  for(let i=1;i<17;i+=2){const v=n+.25+(s-n-.5)*i/17;bar(v-.05,v+.05,1.73,1.83)}
  for(const v of [m-.05,m+.05,n+.25,s-.25])box('metal',x,y+.02,v,.055,1.92,.055,iron);
  box('metal',x+.05,y+.8,m,.05,.16,.42,'#34393a');
  // Cracked apron, and the concrete treads behind climbing to the courts.
  for(let i=0;i<2;i++){
    const l=x+.1+i*.95,r=l+.95,q=(u,v)=>[u,ground(u,v)+.045,v];
    buf('plain',l,m).quad(q(l,n+.25),q(l,s-.25),q(r,s-.25),q(r,n+.25),[0,1,0],uv,lin(i?'#9d978a':'#a8a294'));
  }
  const foot=ground(404.6,m),head=yardLevel(ground),k=Math.max(3,Math.ceil((head-foot)/.165)),d=5.9/k;
  for(let i=0;i<k;i++)box('plain',404.5-(i+.5)*d,foot+(head-foot)*(i+1)/k-.6,m,d+.02,.6,1.9,i%2?'#aba698':'#b3ae9f');
  for(const z of [n-.1,s+.1])clippedHedge(W,()=>z,398.8,404.5,.7,.62,[.55,.86,.38],-.3,true);
}

export function schoolEastHedge(W){
  const {ground,walls}=W,{x,n,s}=railings;
  const stops=[];
  const count=11,end=backGate.n;
  for(let i=0;i<=count;i++)stops.push(n+.25+(end-n-.25)*i/count);
  for(const [i,z] of stops.entries()){
    streetPier(W,x,z);
    if(i<count)panel(W,x,z+.21,stops[i+1]-.21);
  }
  streetPier(W,x,backGate.s);
  panel(W,x,backGate.s+.21,s-.18);
  gate(W);
  walls.push([x,n,x,s],[398.5,s,x,s]);
  // The court railings continue this line. They gain the same caps.
  for(const z of [-388,-382.3,-376.6,-370.9,-365.2,-359.5,-353.8,-337,-332,-328])streetPier(W,x,z,2.33,.4,false);
  figScreen(W,x+.98,n+.4,end-.35,1);
  figScreen(W,x+.98,backGate.s+.3,-349,2);
  figScreen(W,x+.98,-340.8,-326.2,3);
  figScreen(W,399.6,-324.6,-290.6,4);
  walls.push([x+1.6,n+.4,x+1.6,end-.3],[x+1.6,backGate.s+.3,x+1.6,-349],[x+1.6,-340.8,x+1.6,-326.2],[400.9,-324.6,400.9,-290.6]);
  // The mature row behind and between the blocks. Trunks fork low and
  // their crowns meet, so the sky shows only above them.
  let i=0;
  for(const [X,a,b,step] of [[403.1,-418.8,-394,7.3],[402.4,-385,-350,5.2],[402.6,-334,-327,6],[396.9,-322,-292,6.1]])
    for(let z=a;z<b;z+=step,i++){
      const s=.60+.07*Math.sin(i*2.1);
      W.items?.push({x:X+.7*Math.sin(i*1.9),z:z+.8*Math.sin(i*3.7),k:0,crown:1,s,stretch:(.98+.1*Math.cos(i*2.7))/s,
        azimuth:i*2.4,c:[.66,.84,.52],lift:-.05});
    }
}
