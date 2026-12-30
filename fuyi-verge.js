// Southbound 福怡路 at 康怡雅园. Stations match the 3 m road
// samples. The two margins run inland from the outside lane edge.
export const lastTower=[-483,797];
const edges=[
  [546,0,2.1],[549,0,1.46],[552,.13,1.54],[555,1.26,2.63],[558,1.94,3.3],
  [561,2.04,3.39],[564,1.14,2.52],[567,0,1.51],[576,0,1.48],[579,1.57,2.93],
  [582,2.04,3.39],[585,.6,1.98],[588,0,1.49],[606,0,1.46],[609,1.8,3.16],
  [612,2.06,3.4],[615,0,2.1]
];
export function villaRoad(r){
  return r?.i===649&&r.w===9.4&&r.one===1&&r.s&&
    r.p?.slice(-2).join()==='-491.8,523.2,-490.9,839.7';
}
export function villaMargins(r,z){
  z+=.041;
  if(z<=546||z>=615||!villaRoad(r))return;
  let i=1;
  while(edges[i][0]<z)i++;
  const [a,l,h]=edges[i-1],[b,L,H]=edges[i],t=(z-a)/(b-a);
  return [l+t*(L-l),h+t*(H-h)];
}
export function villaOffset([inner,outer],o){
  const t=Math.max(0,Math.min(1,(o-4.87)/1.93));
  return o+inner+(outer-inner-2.1)*t;
}
export function villaPaved([inner,outer],margin){
  return margin<.18||margin>=inner+.12&&margin<outer;
}

const buttress=new Map([[5603,[-4974,5603]],[5785,[-4973,5818]],[6076,[-4972,6112]]]);
export function villaVergePlan(D){
  if(!D.kornvilleEntry?.innerCars||D.fuyiVerge||
    D.roads[649]?.slice(0,5).join()!=='5,9.4,1,1,福怡路'||D.roads[649][5].slice(-2).join()!=='-4909,8397')return D;
  const items=D.items.map(t=>{
    const [x,z,k,s]=t;
    // The eastern kerb is on the left of this southbound carriageway.
    // Use the existing fleet slots. Their procedural half-turn pointed
    // drivers straight into opposing traffic on departure.
    if(k===4&&s===314&&((z>=-5723&&z<=600&&x>=-4910&&x<=-4893)||
        (z>=7730&&z<=8164&&x>=-4874&&x<=-4873)))return [x,z,k,0];
    // Keep the tree and shrubs south and north of the last pylon.
    if(k===0&&x===-4821&&z===7988)return [-4832,8080,k,s];
    if(k===2&&x>=-4833&&x<=-4827&&z>=7943&&z<=7988)
      return [x,z+(z<7960?-54:54),k,s];
    if(k===0&&x>=-4989&&x<=-4987&&z>=5487&&z<=6127)
      return [...(buttress.get(z)??[-5003,z]),k,s];
    if(k===2&&x===-4998&&(z===6117||z===6139))return [-5010,z,k,s];
    if(k===3&&x===-4968&&z===5829)return [-4969,5994,3,0];
    if(k===3&&x===-4865&&z===5509)return [-4968,5667,3,0];
    return t;
  });
  return {...D,items,fuyiVerge:true};
}

// A raised ridge and two low shoulders on each exposed surface root.
// Trim the long roots by the kerb, with the broadest spread along the verge.
export function villaRoots({buf,ground,lin}){
  const uv=[[0,0],[1,0],[1,1],[0,1]],col=[lin('#483929'),lin('#392d24')];
  for(const [X,Z] of buttress.values()){
    const x=X/10,z=Z/10,b=buf('plain',x,z);
    for(let j=0;j<7;j++){
      const a=j*.898+z+.16*Math.sin(j*2.4),dx=Math.cos(a),dz=Math.sin(a),span=.52+.064*(j%3)+.56*Math.abs(dz);
      function rib(d,w,h){
        const p=(s,v)=>{
          s+=.053*Math.sin(6*d+j);
          const u=x+dx*d-dz*s,t=z+dz*d+dx*s;
          return [u,ground(u,t)+v,t];
        };
        return [p(-w,-.013),p(0,h),p(w,-.013)];
      }
      let last=rib(.12,.15,.46);
      for(const next of [rib(.33,.118,.148),rib(.7*span,.052,.063),rib(span,.015,.003)]){
        for(let k=0;k<2;k++){
          const f=k===0?-.62:.62;
          b.quad(last[k],last[k+1],next[k+1],next[k],[-dz*f,.785,dx*f],uv,col[k]);
        }
        last=next;
      }
    }
    // Broken lines of fallen leaves on the bare patches either side
    // of the trunk. Keep the higher tips clear of the paving.
    for(let j=0;j<12;j++){
      const a=z+j*2.4,c=Math.cos(a),s=Math.sin(a);
      const u=x+.35*s,v=z+(j%2?-1:1)*(.71+j*.083);
      function tip(l,w,h){
        const X=u+c*l-s*w,Z=v+s*l+c*w;
        return [X,ground(X,Z)+h,Z];
      }
      b.quad(tip(-.09,0,.018),tip(.01,.039,.01),tip(.071,0,.015),tip(-.012,-.037,.028),
        [0,1,0],uv,lin(['#a37b39','#c3ad69','#80703b','#9b944c'][j%4]));
    }
  }
}
