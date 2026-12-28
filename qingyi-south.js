// 绿怡南路, west arm of the lawn roundabout. See docs/qingyi-south.md.
import {hydrant} from './lakeview-verges.js';
import {yueFringe} from './yue-banks.js';
import {meadowsSign} from './sixteen-sign.js';

export const qiRoad=r=>r?.i===6&&r.n==='绿怡南路'&&r.w===10&&!r.one&&
  r.p[3]?.join()==='-476.9,90.2'&&r.p[4]?.join()==='-185.6,88.7';
export const qiZebra=504.25,qiPole=[-216.22,77.89];
const tilt=1.5/291.3,axis=x=>88.7-(x+185.6)*tilt;
const left=-299.6,right=-214.4,outer=10.72;
export function qiBay(x,z){
  if(x<left||x>right)return false;
  const v=Math.abs(z-axis(x));
  return v>4.996&&v<=outer;
}

// Both rows nose in. The covered strip in the photograph remains free
// of the red compact. The pickup at the other end is moving in that view.
const grey=[.395,.39,.38],milk=[.745,.716,.69],ink=[.026,.032,.043];
const slots=[
  [-1,[[1,grey],[5,milk],[7,grey],[8,grey],[15,grey],[18,grey],[19,ink],
    [20,[.063,.029,.019]],[24,milk],[25,ink],[26,[.53,.011,.008]]]],
  [1,[[2,grey],[6,ink],[12,ink],[18,grey],[20,milk]]]
];
const east=i=>-298.03+3.048*i;
export function qiParking(D){
  const raw=D.roads?.[6];
  if(D.qiBays||raw?.[4]!=='绿怡南路'||raw[1]!==10||raw[3]||
    raw[5]?.join()!=='-7128,912,-4929,889,-4769,902,-1856,887'||!D.items)return D;
  const match=([x,z,k,a])=>x>=-2943&&x<=-2075&&k===4&&a===472&&z>=848&&z<=853;
  if(D.items.filter(match).length!==6)return D;
  const paint=new Map(),cars=[];
  for(const [side,row] of slots)for(const [bay,c] of row){
    const x=east(bay),z=axis(x)+side*7.86;
    const v=[Math.round(x*10),Math.round(z*10),4,side<0?315:1];
    cars.push(v);
    paint.set(v,{c,parkModel:c===milk||c===ink?1:0});
  }
  let next=0;
  const items=D.items.map(t=>{
    if(match(t))return cars[next++];
    const [X,Z,k,a]=t,x=X/10;
    if(k===0&&X===-2081&&Z===813)return [-2052,774,k,a];
    if(k===0&&X===-2078&&Z===963)return [-2048,976,k,a];
    if(k===0&&X===-2123&&Z===777)return [-2134,787,k,a];
    if(k===0&&X===-2154&&Z===813)return [-2179,765,k,a];
    if(x<left||x>right||k!==0&&k!==2&&k!==3)return t;
    const v=Z/10-axis(x),s=Math.sign(v);
    if(Math.abs(v)<4.9||Math.abs(v)>outer+.1)return t;
    // Bases occupy the white dividing line between vacant stalls.
    // The arm still overhangs the running lane, as on the south lip.
    if(k===3)return [X===-2808?-2843:X===-2488?-2477:-2130,Z,k,a];
    const u=k===0?11.92:12.74;
    return [X,Math.round(10*(axis(x)+s*u)),k,a];
  });
  return {...D,items:items.concat(cars.slice(next)),qiBays:{cars,paint}};
}

export function qiPaving({ground,buf,lin}){
  const up=[0,1,0],edge=lin('#9c9689'),fill=lin('#c3c6c5'),white=lin('#fffcee');
  for(const s of [-1,1]){
    function point(x,v,h){
      const z=axis(x)+s*v;
      return [x,ground(x,z)+h,z];
    }
    function band(m,x,X,v,V,y,Y,n,c){
      const a=s===1?x:X,b=s===1?X:x;
      const p=[point(a,v,y),point(a,V,Y),point(b,V,Y),point(b,v,y)];
      buf(m,x,90).quad(...p,n,p.map(([u,,z])=>[u*.31,z*.31]),c);
    }
    for(let i=0;i<56;i++){
      const x=left+i*(right-left)/56,X=left+(i+1)*(right-left)/56;
      band('lane',x,X,4.96,outer,.146,.146,up,fill);
      band('kerb',x,X,outer,outer,.145,.256,[0,0,-s],edge);
      band('kerb',x,X,outer,outer+.16,.256,.256,up,edge);
      band('kerb',x,X,outer+.16,outer+.16,.256,-.04,[0,0,s],edge);
    }
    for(let i=0;i<=27;i++){
      const x=east(i-.5);
      band('paint',x-.047,x+.047,5.57,outer-.03,.157,.157,up,white);
    }
  }
}

export function qiCorner(W){
  const {sign,ground,cyl,box,solid,buf,lin}=W;

  meadowsSign(W,qiPole,.83,'青怡南路');
  hydrant(W,-212.16,80.81,0);
  for(let j=0;j<=11;j++){
    const u=j/11;
    yueFringe(W,-212.6+6.5*u,79.33+.7*Math.sin(u*2.8),1.3*j,.62,.72,true);
    yueFringe(W,-212.6+6.5*u,78.25+.7*Math.sin(u*2.8),2.1*j,.83,.93);
  }
  // Flared roots of the large street tree between the hanging plate
  // and the red hydrant. Sink the toe into the turf on the downhill side.
  const x=-213.4,z=78.7,bark=buf('plain',x,z),tan=lin('#685544'),uv=[[0,0],[1,0],[1,1],[0,1]];
  for(let j=0;j<8;j++){
    const a=j*.7854,q=Math.sin(a),c=Math.cos(a),L=.95+.27*Math.cos(2.067*j);
    function rib(u,v,h){
      const X=x+c*u+q*v,Z=z+q*u-c*v;
      return [X,ground(X,Z)+h,Z];
    }
    for(const k of [-1,1]){
      const r=[rib(.09,k*.176,-.08),rib(.09,0,.6),rib(.47,.02,.174),rib(.48,k*.112,-.052)];
      bark.quad(...(k>0?r:r.reverse()),[-q*k,.62,c*k],uv,tan);
      const tip=[rib(.48,k*.112,-.052),rib(.47,.02,.174),rib(L,0,.014),rib(L,k*.049,-.063)];
      bark.quad(...(k>0?tip:tip.reverse()),[-q*k,.78,c*k],uv,tan);
    }
  }
  // Circular cover in the last vacant bay behind the crossing.
  const cover=buf('iron',-215.5,81.7);
  cover.quad(...[[-216,81.2],[-216,82.2],[-215,82.2],[-215,81.2]].map(([u,v])=>
    [u,ground(u,v)+.157,v]),[0,1,0],uv,[.68,.68,.68]);
  // The south marker faces approaching pedestrians. The arrow points west.
  const X=-211.58,Z=96.79,A=2.77,Y=ground(X,Z),s=Math.sin(A),c=Math.cos(A);
  for(const k of [-1,1]){
    const u=X+c*k*.67,v=Z-s*k*.67;
    cyl('metal',u,Y-.13,v,.036,1.678,'#d3cebe',10);
    solid(u,v,.079,.079);
  }
  box('metal',X,Y+.53,Z,1.3,.92,.055,'#c6c7bb',A);
  sign('',X+s*.036,Y+.99,Z+c*.036,A,1.26,.89,{bg:'#e2e0d5',streetPlate:true,
    pixelsPerMetre:153,glow:.15,draw(g,w,h){
      g.scale(w/180,h/126);
      g.fillStyle='#144c42';g.fillRect(4,4,172,118);
      g.fillStyle='#f0eee2';g.font='bold 34px "PingFang SC", sans-serif';
      g.fillText('康怡雅园',90,47,158);
      g.beginPath();g.moveTo(35,81);g.lineTo(104,81);g.lineTo(104,71);
      g.lineTo(144,91);g.lineTo(104,111);g.lineTo(104,101);g.lineTo(35,101);g.fill();
    }});
}
