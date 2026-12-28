// The two walks meet behind the wave court in 海晴居. See docs/haiqing-parking.md.
import {herringbone} from './yihu-junction.js';
import {segmentDistance} from './navigation.js';
import {wheelie} from './shan-walk-kit.js';
import {frondBed} from './haiqing-fronds.js';
import {gardenOval} from './haiqing-orchard.js';

const west=-786.47,east=-627.34;
export function waveLift(x,z,r){
  if(x<west||x>east||z<190.4||z>204.22)return false;
  for(let i=1;i<r.p.length;i++){
    if(segmentDistance(x,z,r.p[i-1],r.p[i])<=1.401)return true;
  }
  return false;
}

// Mitre the two bands around the four turns. Match the terrace lips on
// either side and use concrete for the two strips between parking rows.
export function wavePaving({buf,ground,lin,mats,rng},r){
  mats.yihuBond??=herringbone(rng);
  const nodes=r.p.map(([x,z],i)=>{
    const tangent=j=>{
      const [a,b]=r.p[j],[X,Z]=r.p[j+1],l=Math.hypot(X-a,Z-b);
      return [(X-a)/l,(Z-b)/l];
    };
    const [a,b]=tangent(Math.max(0,i-1)),[u,v]=tangent(Math.min(i,r.p.length-2));
    const d=1+a*u+b*v;
    return [x,z,-(b+v)/d,(a+u)/d];
  });
  const span=[-1.401,-1.213,0,1.213,1.401];
  for(let j=1;j<nodes.length;j++){
    const [x,z,a,b]=nodes[j-1],[X,Z,u,v]=nodes[j];
    const at=t=>span.map(w=>{
      const A=x+(X-x)*t+w*(a+(u-a)*t),B=z+(Z-z)*t+w*(b+(v-b)*t);
      return [A,ground(A,B)+.136,B];
    });
    const steps=j===1?[west,-780.48,X].map(q=>(q-x)/(X-x)):
      j===nodes.length-1?[0,...[-633.54,east].map(q=>(q-x)/(X-x))]:[0,1];
    for(let k=1;k<steps.length;k++){
      const s=steps[k-1],t=steps[k];
      const n=Math.ceil((t-s)*Math.hypot(X-x,Z-z)/1.36);
      const apron=j===1&&k===1||j===nodes.length-1&&k===2;
      let p=at(s);
      for(let i=1;i<=n;i++){
        const q=at(s+(t-s)*i/n);
        for(let m=1;m<span.length;m++){
          const rim=m===1||m===4,brick=!rim&&!apron&&j===1&&mats.yihuBond;
          const K=[p[m-1],p[m],q[m],q[m-1]],material=brick?'yihuBond':'pave';
          const c=brick?[1.24,.912,.843]:lin(apron?'#bcb6ac':rim?'#918471':'#dfcfb4');
          buf(material,p[m][0],p[m][2]).quad(...K,[0,1,0],K.map(([x,,z])=>
            brick?[(x+z+500)*.211,(x-z+1070)*.211]:[x*.63,z*.63]),c);
        }
        p=q;
      }
    }
  }
}

function controls({cyl,box,walls,ground},x,z){
  const g=ground(x,z)+.088;
  box('plain',x,g,z,.326,.131,.326,'#3e392d');
  for(const t of [-.162,.162])box('plain',x+t,g,z,.01,.124,.118,'#d7a644');
  for(let i=0;i<5;i++)cyl('plain',x,g+.066+.136*i,z,.044,.137,i%2?'#302d2b':'#d5a531',9);
  cyl('metal',x,g+.745,z,.049,.038,'#413e3a',8);
  walls.push([x,z-.161,x,z+.161]);
}

export function waveEnds(W,compact){
  const {ground,buf,cyl,walls,box,rng}=W;
  controls(W,-628.31,190.44);
  controls(W,-628.31,193.53);
  for(const [x,z] of [[-780.02,192.31],[-633.9,191.98]]){
    for(const s of [-1,1]){
      const h=z+1.386*s,g=ground(x,h)+.085;
      cyl('metal',x,g,h,.035,1.02,'#958e81',8);
      cyl('metal',x,g+1.02,h,.041,.022,'#c1bdad',8);
      walls.push([x,h-.042,x,h+.042]);
    }
  }
  gardenOval(W,-780.33,189.81);
  // Slim painted markers just inside the hedge line at the back
  // of the empty bays. The small grey box on 458 has no legible label.
  for(const [x,z] of [[-779.86,187.73],[-634.18,183.41]]){
    const y=ground(x,z);
    cyl('plain',x,y-.052,z,.061,1.317,'#e7e4d6',8);
    for(const h of [.612,1.173])cyl('plain',x,y+h,z,.065,.097,'#883f37',8);
    walls.push([x,z-.062,x,z+.062]);
  }
  const a=-635.27,f=183.51,y=ground(a,f);
  box('metal',a,y-.099,f,.414,1.55,.622,'#92968b');
  box('metal',a+.208,y+.106,f,.022,1.26,.559,'#acaea4');
  box('metal',a+.229,y+.645,f+.215,.038,.176,.024,'#484e49');
  walls.push([a,f-.312,a,f+.312]);
  for(const [i,key] of ['blue','black'].entries()){
    const x=-779.27+i*.65,z=194.34;
    box('pave',x,ground(x,z)-.123,z,.65,.239,.81,'#c2b4a2');
    wheelie({...W,ground:(a,b)=>ground(a,b)+.118},x,z,key,-1,-Math.PI/2);
  }
  // Twin transverse grilles, by the silver car facing west.
  for(const z of [196.77,197.45]){
    const x=-786.73,y=ground(x,z)+.153;
    box('metal',x,y-.011,z,.47,.034,.633,'#746d65');
    for(let i=-4;i<=4;i++)box('metal',x,y+.009,z+.06*i,.391,.012,.032,'#343432');
  }
  // Broad leaves against the end wall and low fronds by the verge.
  const g=rng(468469);
  for(const [x,z,h] of [[-779.7,177.98,2.73],[-778.76,178.68,3.86],
    [-777.53,189.96,.79],[-778.47,189.88,1.12],[-777.05,195.42,.82],
    [-635.32,189.21,.93],[-636.51,189.32,.77],[-637.76,189.08,1.41],
    [-635.91,194.23,1.02],[-636.67,194.72,.73]])
    frondBed(buf('dquFoliage',x,z),ground,g)(x,z,h,h>2?1.74:.86);
  // A scattering of pale yellow leaves on the east entrance.
  const b=buf('plain',-631,192);
  for(let i=0;i<(compact?86:188);i++){
    const x=-627.46-5.7*g(),z=190.71+2.49*g(),y=ground(x,z)+.148;
    const t=6.28*g(),u=Math.sin(t),v=Math.cos(t),w=.038+g()*.047;
    const p=(a,d)=>[x+(a*u+d*v)*w,y,z+(a*v-d*u)*w];
    b.quad(p(-1,0),p(-.16,.47),p(1,0),p(0,-.47),[0,1,0],[[0,0],[0,1],[1,1],[1,0]],
      g()>.45?[.824,.71,.321]:[.476,.455,.186]);
  }
}
