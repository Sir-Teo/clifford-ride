// E区 walk-ups and villas have a narrow band of trimmed shrubs at the
// base of the wall. Keep the curved corners clear of the sloping steps.
import {equGatePath} from './equ-twenty-two.js';
import {drawEastCourt} from './equ-east-court.js';
import {lin} from './world.js';
import {equPoint} from './equ-site.js';
import {rowDoors} from './equ-row.js';
import {terraceFences} from './equ-gardens.js';

const width=.598;
export function hedgeRuns(s,ground,paths,cars){
  const runs=[],v=s.side*(s.d/2+.856);
  const clear=(x,z)=>paths.clear(x,z,.43)&&cars.every(t=>{
    const dx=x-t.x,dz=z-t.z;
    if(Math.abs(dx)>4||Math.abs(dz)>4)return true;
    const c=Math.cos(t.s),s=Math.sin(t.s);
    return Math.abs(dx*c-dz*s)>1.66||Math.abs(dx*s+dz*c)>3.06;
  });
  let start;
  for(const {l,r,last} of terraceFences(s,rowDoors(s,ground))){
    start??=l;
    if(!last)continue;
    const n=Math.ceil((r-start)/.42),step=(r-start)/n;
    let a;
    for(let i=0;i<=n;i++){
      const u=start+i*step;
      if(i<n&&clear(...equPoint(s,u+step/2,v))){
        a??=u;
      }else if(a!==undefined){
        if(u-a>.71)runs.push({l:a,r:u,v});
        a=undefined;
      }
    }
    start=undefined;
  }
  return runs;
}

export function drawEquHedges({buf,ground},sites,paths,cars){
  drawEastCourt({buf,ground},lin);
  equGatePath({buf,ground},lin);
  for(const s of sites)if(s.side){
    const cos=Math.cos(s.a),sin=Math.sin(s.a);
    for(const {l,r,v} of hedgeRuns(s,ground,paths,cars)){
      const B=buf('hedge',...equPoint(s,l,v)),n=Math.ceil((r-l)/2);
      const h=.49+.079*Math.sin(l*4+s.seed);
      const profile=i=>{
        const u=l+(r-l)*i/n,H=h+.021*Math.cos(i*4+l);
        const [x,z]=equPoint(s,u,v),y=ground(x,z);
        const d=width/2;
        return [[-d,-.09],[-d,H-.073],[.067-d,H],[d-.067,H],[d,H-.073],[d,-.09]]
          .map(([a,b])=>[x-sin*a,y+b,z+cos*a]);
      };
      const cap=(p,d)=>{
        const q=[p[0],p[5],p[4],p[1]];
        B.quad(...q,[cos*d,0,sin*d],q.map(([x,y,z])=>[z*1.11,y*1.11]),[.47,.58,.47]);
        B.quad(p[1],p[4],p[3],p[2],[cos*d,0,sin*d],[[0,0],[.6,0],[.53,.07],[.07,.07]],[.78,.86,.71]);
      };
      let a=profile(0);
      cap(a,-1);
      for(let i=1;i<=n;i++){
        const b=profile(i),run=[0,.56,.66,1.12,1.22,1.78];
        for(let j=0;j<5;j++){
          const q=(j-2)*Math.PI/4,w=Math.sin(q),u=a[j][0],U=b[j][0],t=run[j],T=run[j+1];
          B.quad(a[j],b[j],b[j+1],a[j+1],[-sin*w,Math.cos(q),cos*w],[[u,t],[U,t],[U,T],[u,T]],
            j===2?[.83,1.03,.84]:[.59,.79,.65],undefined,
            j===0?[.27,.27,1,1]:j===4?[1,1,.27,.27]:undefined);
        }
        a=b;
      }
      cap(a,1);
    }
  }
}
