// End of the palm median facing 湖景一街. The three street angles and
// the estimated footprint of the planting are in docs/hujing-median.md.
import {noEntry} from './garden-traffic.js';
import {speedDisc} from './yihu-drive-garden.js';

const x=-137.37,z=840.67,uv=[[0,0],[1,0],[1,1],[0,1]];
export function medianNose(W){
  const {buf,ground,walls,box,cyl,lin}=W;
  // A low stone edge, dark clipped hedge, lime shrubs and purple tips.
  const hedge=buf('hedge',x,z),stone=buf('plain',x,z);
  const colours=[[.52,.52,.457],[.24,.45,.21],[.47,.73,.25],[1.63,1.62,.58],[1.87,1.43,.53]];
  const N=20,profile=[[1,-.05],[1,.23],[.99,.67],[.84,.69],[.77,.97],[0,.995]];
  function section(i){
    const a=2*Math.PI*i/N,X=4.36*Math.sin(a),Z=2.52*Math.cos(a);
    return profile.map(([r,h])=>{
      const A=x+r*X,B=z+r*Z;
      return [A,ground(A,B)+h,B];
    });
  }
  let p=section(0);
  for(let i=1;i<=N;i++){
    const a=(i-.5)*Math.PI*2/N,q=section(i);
    for(let j=0;j<5;j++){
      const face=[p[j],q[j],q[j+1],p[j+1]];
      const n=j===2||j===4?[0,1,0]:[Math.sin(a),0,Math.cos(a)];
      (j?hedge:stone).quad(...face,n,face.map(([u,h,v])=>[u*.53,(v+h)*.53]),colours[j]);
    }
    walls.push([p[0][0],p[0][2],q[0][0],q[0][2]]);
    p=q;
  }
  const leaves=buf('plain',x,z);
  for(let i=0;i<23;i++){
    const X=x-2.62+i*.236,Z=z-.5+.28*Math.sin(i*8),y=ground(X,Z)+.94;
    for(const side of [-1,1]){
      const d=side*(.19+.14*Math.cos(7*i)),h=.23+.25*Math.abs(Math.sin(i+side));
      leaves.quad([X-.065,y,Z],[X+.065,y,Z],[X+d+.027,y+h,Z+.12],[X+d,y+h+.09,Z+.1],
        [0,.2,1],uv,i%2?[.282,.036,.078]:[.144,.017,.045]);
    }
  }
  const Y=ground(x,z);
  cyl('metal',x,Y,z,.089,6.6,'#d2d7d8',9);
  box('metal',x+.23,Y+3.08,z,.32,.52,.34,'#b2bcba');
  box('metal',x,Y+6.47,z+.79,.083,.084,1.59,'#c8cfd1');
  cyl('metal',x,Y+6.17,z+1.52,.115,.32,'#dfdedd',8);
  cyl('metal',x,Y+6.06,z+1.52,.091,.12,'#292b2b',8,.114);
  const west=x-2.18,east=x+3.21,Z=z+1.08;
  cyl('metal',west,ground(west,Z),Z,.044,2.56,'#3d5045',8);
  noEntry(W,west,ground(west,Z)+2.49,Z+.066,-.28);
  speedDisc(W,east,Z);
  // The lower right-hand blue disc carries a faded diagonal arrow.
  const b=buf('white',east,Z),h=ground(east,Z)+1.427;
  const at=(u,v,d=.058)=>[east+u,h+v,Z+d];
  const rim=i=>at(.294*Math.cos(i*Math.PI/10),.294*Math.sin(i*Math.PI/10));
  for(let i=1;i<19;i+=2)b.quad(rim(0),rim(i),rim(i+1),rim(i+2),[0,0,1],uv,lin('#477ea9'));
  const arrow=(...points)=>b.quad(...points.map(([u,v])=>at(u,v,.071)),[0,0,1],uv,lin('#d2dbd5'));
  arrow([-.174,.11],[.078,-.142],[.142,-.078],[-.11,.174]);
  arrow([-.085,-.155],[.155,-.155],[.155,.085],[.034,-.034]);
}
