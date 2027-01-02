// The rounded palm islands on the surface beyond the 鸿福隧道 portal.
// Measurements and panorama links are in docs/hongfu-gardens.md.
import {kerbstone,streetFinish} from './road-wear.js';

const up=[0,1,0],halfTurn=Math.PI/2;
const westSlope=-1.9/262.8,eastSlope=1/185.4;
// The two carriageways diverge. Their inner edges set the changing
// width of the planted median, including the space for the painted line.
const north=x=>-611.5+(x-598.4)*westSlope+4.5*Math.hypot(1,westSlope);
const south=x=>-595.9+(x-415.3)*eastSlope-4.5*Math.hypot(1,eastSlope);
const middle=x=>(north(x)+south(x))/2;

function crossover({buf,ground,roads}){
  // Underlap the adjacent road ribbons by a handspan. The narrow
  // dark seam at each side lies just below their asphalt surface.
  const road=buf(streetFinish(roads[11])[0],525,-603);
  function row(x){
    const a=north(x),b=south(x),c=middle(x);
    return [a-.15,a+.16,(a+c)/2,c,(b+c)/2,b-.16,b+.15].map((z,i)=>
      [x,ground(x,z)+(i===0||i===6?.141:.165),z]);
  }
  let prev=row(477.5);
  for(let x=479;x<=585.5;x+=1.5){
    const next=row(x);
    for(let i=1;i<next.length;i++){
      const q=[prev[i-1],prev[i],next[i],next[i-1]];
      road.quad(...q,up,q.map(([x,,z])=>[x*.21,z*.21]),[.97,.97,.98]);
    }
    prev=next;
  }
}

// Cross section moving inward from the edge line, over the stone,
// the light-green outer hedge, then the taller central planting.
export function palmBed({ground,buf,mats,walls},start,end,axis=middle,radius=x=>(south(x)-north(x))*.5-.35){
  const kerb=buf('kerb',start,-603),paint=buf('white',start,-603);
  const leaves=buf(mats?.fuyiLeaves?'fuyiLeaves':'hedge',start,-603);
  const centre=buf('hedge',start,-603);
  // The radius changes along the road. Evaluate it at the centre of
  // each semicircle so its far edge lands flush at the given station.
  let a=start,b=end;
  for(let i=0;i<3;i++){
    a=start+radius(a);
    b=end-radius(b);
  }
  const n=Math.ceil((b-a)/1.32);
  let distance=0;
  function row(x,t){
    const z=axis(x),u=Math.cos(t),v=Math.sin(t),r=radius(x);
    const points=[];
    function add(R,h){
      const X=x+u*R,Z=z+v*R;
      points.push([X,ground(X,Z)+h,Z]);
    }
    add(r+.166,.184);add(r+.048,.184);
    add(r,.115);add(r,.308);add(r-.154,.312);
    const ripples=.029*Math.sin(3.7*x+t*7)+.023*Math.sin(2.91*x-5*t);
    add(r-.175,.566+ripples);add(r-.26,.65+ripples);
    add(r-.835,.675+ripples);add(r-1.04,.615+ripples);
    add(r-1.07,.826+ripples);add(r-1.19,.91+ripples);
    add(0,.969+.021*Math.cos(1.7*x));
    return points;
  }
  function connect(L,R){
    const [x,,z]=L[2],[X,,Z]=R[2],len=Math.hypot(X-x,Z-z),u=(Z-z)/len,v=(x-X)/len;
    walls.push([x,z,X,Z]);
    const out=[u,0,v],rim=[u*.71,.705,v*.71];
    function segment(batch,j,normal,colour){
      const q=[L[j],L[j+1],R[j+1],R[j]];
      const uv=batch===kerb?[[distance,0],[distance,.17],[distance+len,.17],[distance+len,0]]
        :normal===up?q.map(([x,,z])=>[x*.68,z*.68])
        :q.map(([,y],i)=>[(distance+(i>=2?len:0))*.62,y*.62]);
      if(j===10&&Math.abs(L[11][0]-R[11][0])<.001){
        // Each semicircle of leaves closes at a single centre.
        const indices=[0,1,3].map(i=>batch.v(...q[i],...up,...uv[i],...colour));
        batch.tri(...indices);
      }else batch.quad(...q,normal,uv,colour,batch===kerb?kerbstone:undefined);
    }
    segment(paint,0,up,[.66,.652,.61]);
    segment(kerb,2,out,[.37,.35,.33]);
    segment(kerb,3,up,[.685,.646,.57]);
    segment(leaves,4,out,[.31,.39,.235]);
    segment(leaves,5,rim,[.59,.69,.355]);
    segment(leaves,6,up,[.624,.81,.472]);
    segment(leaves,7,up,[.447,.598,.26]);
    segment(centre,8,out,[.285,.317,.243]);
    segment(centre,9,rim,[.384,.447,.274]);
    segment(centre,10,up,[.593,.602,.396]);
    distance+=len;
  }
  const northRows=[],southRows=[];
  for(let i=0;i<=n;i++){
    const x=a+(b-a)*i/n;
    northRows.push(row(x,-halfTurn));
    southRows.push(row(x,halfTurn));
    if(i){
      connect(northRows[i-1],northRows[i]);
      connect(southRows[i],southRows[i-1]);
    }
  }
  for(const [x,t] of [[a,halfTurn],[b,-halfTurn]]){
    let previous=row(x,t);
    for(let j=1;j<=14;j++){
      const next=row(x,t+Math.PI*j/14);
      connect(previous,next);
      previous=next;
    }
  }
}

export function hongfuGardens(site){
  const {roads,tunnel,ground}=site;
  if(!tunnel||roads[11]?.p[6]?.join()!=='415.3,-595.9'||
    roads[568]?.p[2]?.join()!=='598.4,-611.5')return [];
  crossover(site);
  const items=[];
  for(const [a,b,n] of [[481.92,514,5],[536,580,7]]){
    palmBed(site,a,b);
    for(let i=0;i<n;i++){
      const x=a+4+(b-a-8)*i/(n-1),z=middle(x),y=ground(x,z);
      items.push({k:1,x,z,y:y+.32,s:.86+.081*Math.cos(i*2.42+a),stretch:.92+.061*Math.sin(x),
        c:[.921,1.043,.84],azimuth:i*2.47});
      if(i%2===0){
        const X=x+.48,Z=z+(i%4===0?-1:1)*1.26;
        items.push({k:2,x:X,z:Z,y:ground(X,Z)+.588,s:1.1+.146*Math.sin(i*1.86+.7),
          c:i===2?[2.51,.27,.691]:[.54,.84,.457],azimuth:i*1.57});
      }
    }
  }
  return items;
}
