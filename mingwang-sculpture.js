// Low flower bed and bronze arcs in the bend of the shop driveway.
// The two dark birds are simplified silhouettes from opposite street views.
import {planterSprays} from './planter-sprays.js';
const TAU=Math.PI*2,X=785,Z=-630.55;
const uv=[[0,0],[1,0],[1,1],[0,1]];
export function birdCourt(W){
  const y=W.ground(X,Z)+.6,R=4.65;
  W.cyl('plain',X,y-1.44,Z,R,1.32,'#847b71',44);
  W.cyl('white',X,y-.12,Z,R+.065,.104,'#e1ccaa',44);
  W.cyl('hedge',X,y-.04,Z,R-.13,.113,[.87,1.14,.59],44);
  const edge=a=>[X+R*Math.cos(a),Z+R*Math.sin(a)];
  for(let i=0;i<24;i++){
    const [x,z]=edge((i+.5)*TAU/24),a=(i+.5)*TAU/24;
    W.solid(x,z,1.23,.121,Math.PI/2-a);
    const q=t=>[X+4.08*Math.cos(t),Z+4.08*Math.sin(t)];
    planterSprays(W,q(i*TAU/24),q((i+1)*TAU/24),y+.06,.82,.43);
  }
  const b=W.buf('metal',X,Z);
  const sides=W.compact?16:26;
  for(let k=0;k<12;k++){
    const a=k*TAU/12-.32,s=Math.sin(a),c=Math.cos(a);
    const high=k%3!==1;
    const p=(t,d,v)=>{
      const q=.44+t*(high?Math.PI-.44:1.37);
      const r=3.79*Math.sin(q)+v*Math.sin(q);
      const w=d*(.253+.21*Math.sin(q))*(high?1-.78*t:1-.37*t);
      return [X+r*c-w*s,y+2.79-3.08*Math.cos(q)-v*Math.cos(q),Z+r*s+w*c];
    };
    const outer=W.lin(k%3?'#deb37a':'#edd3ad'),rim=W.lin('#947253');
    for(let j=0;j<sides;j++){
      const t=j/sides,T=(j+1)/sides,q=.44+.5*(t+T)*(high?Math.PI-.44:1.37);
      for(const d of [-1,1]){
        b.quad(p(t,d,-.049),p(T,d,-.049),p(T,d,.049),p(t,d,.049),[-d*s,0,d*c],uv,rim);
        b.quad(p(t,-1,d*.049),p(t,1,d*.049),p(T,1,d*.049),p(T,-1,d*.049),
          [c*d*Math.sin(q),-d*Math.cos(q),s*d*Math.sin(q)],uv,outer);
      }
    }
    if(!high)b.quad(p(1,-1,-.049),p(1,1,-.049),p(1,1,.049),p(1,-1,.049),
      [c*Math.cos(1.81),Math.sin(1.81),s*Math.cos(1.81)],uv,rim);
  }
  W.cyl('metal',X,y+5.8,Z,.412,.192,'#b29265',16);
  const enamel=W.buf('white',X,Z);
  // Painted ellipsoids share the hardware batch. Tilt each pair of wings
  // out from the centre and taper the tips of the beaks towards the sky.
  for(const side of [-1,1]){
    const a=side>0?.87:3.71,s=Math.sin(a),c=Math.cos(a);
    function part(x,h,z,w,H,d,tilt,col){
      const orient=(u,v,r)=>{
        const q=u*Math.cos(tilt)-v*Math.sin(tilt);
        return [c*q-s*r,v*Math.cos(tilt)+u*Math.sin(tilt),s*q+c*r];
      };
      const off=[X+x*c-z*s,y+h,Z+x*s+z*c],tint=W.lin(col);
      const P=(i,j)=>{
        const u=i*TAU/10,v=j*Math.PI/6;
        return orient(w*Math.cos(u)*Math.cos(v),H*Math.sin(v),d*Math.sin(u)*Math.cos(v)).map((v,k)=>v+off[k]);
      };
      for(let i=0;i<10;i++)for(let j=-3;j<3;j++){
        const u=(i+.5)*TAU/10,v=(j+.5)*Math.PI/6;
        enamel.quad(P(i,j),P(i+1,j),P(i+1,j+1),P(i,j+1),
          orient(Math.cos(u)*Math.cos(v),Math.sin(v),Math.sin(u)*Math.cos(v)),uv,tint);
      }
    }
    part(.35,6.13,0,.59,.105,.13,.35,'#725331');
    part(.61,6.39,0,.49,.263,.28,.72,'#26333a');
    part(.88,6.77,0,.24,.26,.23,.11,'#163540');
    part(1.264,6.79,0,.397,.16,.129,.19,'#e59929');
    part(1.518,6.838,0,.16,.143,.126,.15,'#be4731');
    for(const d of [-1,1]){
      part(.9,6.813,.208*d,.054,.051,.033,0,'#f4e399');
      part(.474,6.376,.23*d,.409,.177,.098,.38,'#182734');
    }
  }
}

// The white low barrier follows the forecourt edge, leaving the garage
// entrance, zebra crossing and all three travel lanes outside it.
export function courtRail(W){
  const path=[[770.5,-617.68],[783,-617.68],[788,-619],[791,-622],[794,-628],[796,-637]];
  for(let j=1;j<path.length;j++){
    const [x,z]=path[j-1],[u,v]=path[j],dx=u-x,dz=v-z;
    const L=Math.hypot(dx,dz),n=Math.ceil(L/2.76),a=Math.atan2(-dz,dx);
    const at=t=>[x+t*dx,z+t*dz];
    for(let i=0;i<n;i++){
      const p=at(i/n),q=at((i+1)/n),[m,b]=at((i+.5)/n);
      const y=W.ground(...p)+.063,Y=W.ground(...q)+.063;
      for(const h of [.13,.498])W.box('white',m,(y+Y)*.5+h,b,Math.hypot(L/n,Y-y)+.023,.06,.058,
        '#eeede8',a,0,Math.atan2(Y-y,L/n));
      for(let k=0;k<=(i===n-1&&j===path.length-1?7:6);k++){
        const [r,t]=at((i+k/7)/n),H=y+(Y-y)*k/7;
        if(k===0||k===7){
          W.box('metal',r,H-.086,t,.19,.16,.26,'#414147',a);
          W.box('white',r,H,t,.071,.64,.081,'#f1f0e8',a);
        }else W.box('white',r,H+.16,t,.03,.35,.033,'#d3d2ce',a);
      }
      W.solid(m,b,L/n,.091,a);
    }
  }
}
