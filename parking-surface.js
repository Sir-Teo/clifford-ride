// On both sections of the western loop, use the same road coordinates
// for wheel contact, apron paving, the rear kerb and the drain covers.
const up=[0,1,0],ivory=[.88,.85,.768],uv=[[0,0],[1,0],[1,1],[0,1]];
export function paveRows(W,position,courtRows,spacing){
  const {ground,buf}=W;
  const point=(d,t,h)=>{
    const [x,z]=position(d,t);
    return [x,ground(x,z)+h,z];
  };
  // Both shoulders share the road's mitres. A separate back edge closes
  // the pavement against the hillside, including the triangular islands.
  function strip(a,b,c,e,h,mat,tone){
    const steps=Math.ceil((b-a)/.56),cols=Math.ceil((e-c)/.59);
    const B=buf(mat,...position((a+b)/2,(c+e)/2));
    const p=(i,j)=>point(a+(b-a)*i/steps,c+(e-c)*j/cols,h);
    for(let j=0;j<cols;j++)for(let i=0;i<steps;i++){
      const q=[p(i,j),p(i,j+1),p(i+1,j+1),p(i+1,j)];
      B.quad(...q,up,q.map(([x,,z])=>[x*.643,z*.643]),tone);
    }
  }
  // Fold exposed slab edges into the bank. Each end has its own grade.
  function edge(a,b,c,e,top){
    const n=Math.ceil(Math.hypot(c-a,e-b)/.58);
    const B=buf('plain',...position((a+c)/2,(b+e)/2));
    const at=(i,h)=>point(a+(c-a)*i/n,b+(e-b)*i/n,h);
    const rim=j=>at(j,top?top(a+(c-a)*j/n,b+(e-b)*j/n):.17);
    for(let i=0;i<n;i++){
      const p=rim(i),q=rim(i+1),L=Math.hypot(p[0]-q[0],p[2]-q[2]);
      const normal=[(q[2]-p[2])/L,0,(p[0]-q[0])/L];
      const u=at(i,-.136),v=at(i+1,-.136);
      B.quad(u,p,q,v,normal,uv,[.239,.22,.192]);
      B.quad(v,q,p,u,normal.map(k=>-k),uv,[.239,.22,.192]);
    }
  }
  const pave=(a,b,c,e)=>strip(a,b,c,e,.171,'lane',[.353,.326,.314]);
  for(const [a,s,slots] of courtRows){
    const b=a+slots.length*spacing;
    pave(a,b,Math.min(3.76*s,9.594*s),Math.max(3.76*s,9.594*s));
    for(const d of [a,b])edge(d,s*3.77,d,s*9.594);
    const start=s>0?9.52:-9.718;
    strip(a,b,start,start+.198,.278,'plain',[.461,.436,.387]);
    for(let j=0;j<Math.ceil(b-a);j++){
      const d=a+(j+.5)*(b-a)/Math.ceil(b-a),[x,z]=position(d,s*9.624);
      const [X,Z]=position(d+.1,s*9.624);
      W.box('plain',x,ground(x,z)-.131,z,1.056,.396,.182,'#afa394',Math.atan2(z-Z,X-x));
    }
  }
  for(const [a,s,cars] of courtRows){
    for(let j=0;j<=cars.length;j++){
      const d=a+j*spacing+(j?j===cars.length?-.057:0:.057);
      const c=s>0?4.092:-9.447;
      strip(d-.047,d+.047,c,c+5.355,.187,'plain',ivory);
    }
  }
  function covers(lids,grates){
    for(const [d,t] of lids){
      const [x,z]=position(d,t),B=buf('metal',x,z);
      for(const [r,h,c] of [[.408,.177,'#736f64'],[.364,.184,'#282b2a'],[.34,.191,'#55514b']]){
        const q=j=>point(d+Math.cos(j*Math.PI/9)*r,t+Math.sin(j*Math.PI/9)*r,h);
        const centre=point(d,t,h);
        for(let j=0;j<18;j+=2)B.quad(centre,q(j+2),q(j+1),q(j),up,uv,W.lin(c));
      }
      for(let j=-2;j<=2;j++)strip(d-.233,d+.233,t+.098*j-.017,t+.098*j+.017,.195,'metal',[.041,.039,.033]);
    }
    for(const d of grates){
      strip(d-.362,d+.362,-3.743,-3.253,.174,'metal',[.052,.054,.056]);
      for(let j=-5;j<=5;j++){
        const a=d+.062*j;
        strip(a-.019,a+.019,-3.701,-3.289,.183,'metal',[.223,.219,.186]);
      }
    }
  }
  return {point,strip,covers,edge};
}
