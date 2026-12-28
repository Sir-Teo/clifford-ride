// Walk above the annex on 海晴居 457. See docs/haiqing-upper.md.
import {herringbone} from './yihu-junction.js';
import {wheelie} from './shan-walk-kit.js';
import {upperLine,upperWidth,upperAxis} from './haiqing-upper-plan.js';

const start=-793.55,end=upperLine.at(-1)[0],height=.132;
const span=x=>upperWidth/2+(x> -798.4?.22*(x+798.4)/(start+798.4):
  x> -804.4?.1*Math.min(1,-798.4-x,x+804.4):
  x> -886.3&&x< -880?.075*Math.min(1,-880-x,x+886.3):0);

export function upperLift(x,z){
  if(x<end||x>start||z<270||z>277)return 0;
  return Math.abs(z-upperAxis(x))<=span(x)?height:0;
}

// Grey outer setts and two narrow charcoal courses beside the brick.
// Share the herringbone texture with the lake. Continuous world UVs
// keep the bond aligned through the short jog at the mouth.
export function upperPaving(W){
  brickCourse(W,upperLine,upperAxis,span,start,[-799.34,-799.51,-809.55,-814.86]);
}
export function brickCourse({buf,ground,mats,rng,lin},line,axis,width,x0,caps){
  mats.yihuBond??=herringbone(rng);
  const pale=lin('#dbccba'),dark=lin('#82786d'),red=[1.38,.885,.902];
  const stations=[x0,...line.slice(1).map(p=>p[0]),...caps].sort((a,b)=>b-a);
  const row=x=>{
    const h=width(x),z=axis(x);
    return [-h,.062-h,.237-h,0,h-.237,h-.062,h].map(t=>[x,ground(x,z+t)+height,z+t]);
  };
  let a=row(x0);
  for(let i=1;i<stations.length;i++){
    const l=stations[i-1],r=stations[i],n=Math.ceil((l-r)/1.38);
    for(let j=1;j<=n;j++){
      const x=l+j/n*(r-l),z=axis(x),b=row(x);
      const slab=caps.some((u,k)=>k%2===0&&l<=u&&r>=caps[k+1]);
      for(let k=0;k<6;k++){
        const q=[a[k],b[k],b[k+1],a[k+1]],brick=!slab&&(k===2||k===3);
        const uv=q.map(([u,,v])=>brick?[(u+v+500)*.211,(u-v+1070)*.211]:[u*.74,v*.74]);
        buf(brick?'yihuBond':'pave',x,z).quad(...q,[0,1,0],uv,brick?red:k===0||k===5?dark:pale);
      }
      a=b;
    }
  }
}

// White posts and coping under the trees. The view does not establish
// the length or contents of the channel, so stop at the bank returns.
function crossing({ground,box,beam,V,walls,buf,lin},compact){
  const beds=[];
  const cap='#e9e1d6',wall='#c8b89d';
  for(const side of [-1,1]){
    let last;
    const point=(x,w)=>[x,upperAxis(x)+side*w];
    for(let j=0;j<=3;j++){
      const [x,z]=point(-809.55-1.77*j,1.421),y=ground(x,z)+height;
      box('plain',x,y-.139,z,.26,1.027,.26,wall);
      box('plain',x,y+.878,z,.307,.089,.307,cap);
      if(!compact)box('plain',x,y+.796,z,.282,.061,.282,'#a69b88');
      if(last){
        const [u,h,v]=last;
        const rail=(b,w,H,c)=>beam('plain',V(u,h+b,v),V(x,y+b,z),w,H,c);
        rail(.04,.185,.366,wall);
        rail(.239,.218,.076,cap);
        rail(.703,.134,.096,cap);
        if(!compact)for(let k=1;k<5;k++)
          box('plain',u+(x-u)*k/5,h+(y-h)*k/5+.271,v+(z-v)*k/5,.046,.409,.046,'#807762');
        walls.push([u,v,x,z]);
      }
      last=[x,y,z];
    }
    // A three-metre glimpse of buff aggregate, widening at the outer
    // banks. The final strip drops under the planted verge.
    let left;
    for(let j=0;j<5;j++){
      const w=1.41+j*1.06,d=.084*j*j;
      const p=[];
      for(let k=0;k<=4;k++){
        const [x,z]=point(-809.55+d-(5.31+2*d)*k/4,w);
        const y=ground(x,z);
        p.push([x,y+(j===4?-.08:.077),z]);
        if(!j||k!==0&&k!==4||j===4)continue;
        const [u,,v]=left[k],h=ground(u,v);
        beam('plain',V(u,h+.032,v),V(x,y+.032,z),.232,.312,'#a47d58');
        beam('plain',V(u,h+.196,v),V(x,y+.196,z),.276,.064,'#cdaa7e');
        walls.push([u,v,x,z]);
      }
      if(j)for(let k=0;k<4;k++){
        const q=[left[k],left[k+1],p[k+1],p[k]];
        if(side<0)q.reverse();
        buf('pave',p[k][0],p[k][2]).quad(...q,[0,1,0],
          q.map(([x,,z])=>[x*2.94,z*2.94]),lin('#dfb888'));
      }
      if(j===4)for(let i=0;i<7;i++){
        const [x,z]=point(-808.6-1.21*i,w+.026+.318*Math.cos(i*1.7));
        beds.push({x,z,k:2,s:.976+.24*Math.cos(i*3.74+side),
          c:i%3?[.67,.84,.49]:[1.1,1.28,.63]});
      }
      left=p;
    }
  }
  return beds;
}

export function upperGarden(W,compact){
  const {box,cyl,walls,ground}=W;
  const beds=crossing(W,compact);
  const x=-794.58,z=270.42,y=ground(x,z)+height;
  box('plain',x,y,z,.33,.061,.33,'#252932');
  for(let i=0;i<5;i++)
    cyl('plain',x,y+.06+i*.125,z,.153-.022*i,.125,i%2?'#f2f1eb':'#213870',8,.131-.022*i);
  walls.push([x,z-.132,x,z+.132]);
  box('pave',-800.83,ground(-800.83,274.09)-.034,274.09,.89,.166,.83,'#bcad98',.31);
  wheelie({...W,ground:(a,b)=>ground(a,b)+height},-800.83,274.09,'blue',1,-.29);
  return beds;
}
