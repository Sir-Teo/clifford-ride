// The two ends of the walk south of the pool block. See docs/haiqing-pool-walk.md.
import {frondBed} from './haiqing-fronds.js';
import {wheelie} from './shan-walk-kit.js';

const axis=x=>236.6-(x+790)*.5/167.1;
const start=-786.25,end=-626.65;
export function poolLift(x,z){
  return x>=start&&x<=end&&Math.abs(z-axis(x))<=1.401;
}

// A pale bed against the dark tree line. Carry the concrete through
// the stalls to the narrow lip of edging at each end of the garden.
export function poolPaving({buf,ground,lin}){
  const keys=[start,-780.39,-780.21,-633.12,-632.94,end];
  const cell=(x,t)=>{
    const z=axis(x)+t;
    return [x,ground(x,z)+.136,z];
  };
  const margins=[-1.401,-1.218,1.218,1.401];
  for(let j=1;j<keys.length;j++){
    const l=keys[j-1],r=keys[j],n=Math.ceil((r-l)/1.52);
    for(let i=1;i<=n;i++){
      const a=l+(i-1)*(r-l)/n,b=l+i*(r-l)/n;
      const tile=buf('pave',a,axis(a));
      for(let k=1;k<margins.length;k++){
        const u=margins[k-1],v=margins[k],p=[cell(a,u),cell(a,v),cell(b,v),cell(b,u)];
        const col=j%2===0?'#93897b':j!==3?'#cec9bc':k!==2?'#af9e87':'#dfcfb3';
        tile.quad(...p,[0,1,0],p.map(([x,,z])=>[x*.56,z*.56]),lin(col));
        if(k!==2){
          const [S,T]=k===1?[p[3],p[0]]:[p[1],p[2]],foot=([x,y,z])=>[x,y-.201,z];
          tile.quad(S,foot(S),foot(T),T,[0,0,k===1?-1:1],[[0,1],[0,0],[1,0],[1,1]],lin('#a49881'));
        }
      }
    }
  }
}

export function poolMouths(W){
  const {cyl,box,buf,ground,walls,rng}=W;
  const post=(x,z,r)=>walls.push([x,z-r,x,z+r]);
  // The view through the gap beside the grey car shows two fine bars.
  for(const z of [234.75,237.53]){
    const x=-633.08,g=ground(x,z)+.094;
    cyl('metal',x,g,z,.035,.98,'#746f66',8);
    cyl('metal',x,g+.972,z,.042,.021,'#b4b1a3',8);
    post(x,z,.04);
  }
  const x=-629.55,z=234.655,h=ground(x,z)+.061;
  box('plain',x,h,z,.329,.112,.329,'#322f2c');
  for(const d of [-.163,.163])box('plain',x+d,h,z,.013,.107,.113,'#cf9323');
  for(let i=0;i<5;i++)cyl('plain',x,h+.055+.129*i,z,.048,.129,i%2?'#d1a136':'#2b2e2c',8);
  post(x,z,.162);
  const b=-629.4,t=237.68,y=ground(b,t)+.039;
  box('plain',b,y,t,.33,.083,.33,'#262425');
  for(let i=0;i<6;i++)cyl('plain',b,y+.04+i*.094,t,.144-i*.015,.094,i%2?'#b84e5c':'#eee6dc',9,.129-i*.015);
  post(b,t,.166);
  const k=-634.08,p=238.29;
  box('pave',k,ground(k,p)-.047,p,.776,.184,.843,'#cac2b2');
  wheelie({...W,ground:(a,b)=>ground(a,b)+.132},k,p,'black',1,Math.PI/2);
  // A pair of narrow storm grilles beside the covered car on 457.
  for(const q of [243.11,243.73]){
    const a=-786.45,g=ground(a,q)+.159;
    box('metal',a,g-.011,q,.422,.027,.599,'#716e62');
    for(let j=-3;j<=3;j++)box('metal',a,g+.005,q+.077*j,.346,.007,.041,'#393935');
  }
  const r=rng(468115);
  for(const [x,z] of [[-778,233.96],[-778.93,234.27],[-780,234.03],[-779.7,239.44],[-778.49,239.66],
    [-639,233.57],[-638.5,233.43],[-637.1,233.61],[-636.1,233.55],[-635.36,239.46],[-636.47,239.79]]){
    frondBed(buf('dquFoliage',x,z),ground,r)(x,z,.54+r()*.46,.78);
  }
}
